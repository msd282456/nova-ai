const ChatSession = require('../models/ChatSession');
const { generateAISummary } = require('../services/geminiService');
const { success, error } = require('../utils/apiResponse');

// ── Create a new chat session ──────────────────────────────────
exports.createSession = async (req, res) => {
  try {
    const session = await ChatSession.create({ title: 'New Chat', messages: [] });
    return res.status(201).json(success(session, 'Chat created'));
  } catch {
    return res.status(500).json(error('Failed to create session'));
  }
};

// ── Add a message to an existing session ───────────────────────
exports.addMessage = async (req, res) => {
  try {
    const { sessionId, role, content } = req.body;
    if (!sessionId || !role || !content) {
      return res.status(400).json(error('sessionId, role and content are required'));
    }
    const session = await ChatSession.findById(sessionId);
    if (!session) return res.status(404).json(error('Session not found'));

    session.messages.push({ role, content });
    await session.save();
    return res.status(200).json(success({ id: session._id }, 'Message added'));
  } catch {
    return res.status(500).json(error('Failed to add message'));
  }
};

// ── Get all sessions (no messages, for sidebar) ────────────────
exports.getAllSessions = async (req, res) => {
  try {
    const sessions = await ChatSession.find({})
      .sort({ createdAt: -1 })
      .select('-messages')
      .lean();
    return res.status(200).json(success(sessions));
  } catch {
    return res.status(500).json(error('Failed to fetch sessions'));
  }
};

// ── Get single session by ID (messages included) ───────────────
exports.getSessionById = async (req, res) => {
  try {
    const session = await ChatSession.findById(req.params.id).lean();
    if (!session) return res.status(404).json(error('Session not found'));
    return res.status(200).json(success(session));
  } catch {
    return res.status(500).json(error('Failed to fetch session'));
  }
};

// ── Delete a session ───────────────────────────────────────────
exports.deleteSession = async (req, res) => {
  try {
    const deleted = await ChatSession.findByIdAndDelete(req.params.chatId);
    if (!deleted) return res.status(404).json(error('Session not found'));
    return res.status(200).json(success(null, 'Chat deleted'));
  } catch {
    return res.status(500).json(error('Failed to delete session'));
  }
};

// ── Toggle pin ─────────────────────────────────────────────────
exports.pinSession = async (req, res) => {
  try {
    const session = await ChatSession.findById(req.params.chatId);
    if (!session) return res.status(404).json(error('Session not found'));
    session.isPinned = !session.isPinned;
    await session.save();
    return res.status(200).json(success({ isPinned: session.isPinned }));
  } catch {
    return res.status(500).json(error('Failed to toggle pin'));
  }
};

// ── Toggle favourite ───────────────────────────────────────────
exports.favouriteSession = async (req, res) => {
  try {
    const session = await ChatSession.findById(req.params.chatId);
    if (!session) return res.status(404).json(error('Session not found'));
    session.isFavourite = !session.isFavourite;
    await session.save();
    return res.status(200).json(success({ isFavourite: session.isFavourite }));
  } catch {
    return res.status(500).json(error('Failed to toggle favourite'));
  }
};

// ── Move chat to folder ────────────────────────────────────────
exports.moveToFolder = async (req, res) => {
  try {
    const { folderId } = req.body;
    const session = await ChatSession.findByIdAndUpdate(
      req.params.chatId,
      { folderId: folderId || null },
      { new: true }
    );
    if (!session) return res.status(404).json(error('Session not found'));
    return res.status(200).json(success({ folderId: session.folderId }));
  } catch {
    return res.status(500).json(error('Failed to move chat'));
  }
};

// ── Rename a session ───────────────────────────────────────────
exports.renameSession = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title?.trim()) return res.status(400).json(error('Title is required'));
    const session = await ChatSession.findByIdAndUpdate(
      req.params.chatId,
      { title: title.trim() },
      { new: true }
    );
    if (!session) return res.status(404).json(error('Session not found'));
    return res.status(200).json(success({ title: session.title }));
  } catch {
    return res.status(500).json(error('Failed to rename session'));
  }
};

// ── Generate AI summary ────────────────────────────────────────
exports.summarizeSession = async (req, res) => {
  try {
    const session = await ChatSession.findById(req.params.chatId);
    if (!session) return res.status(404).json(error('Session not found'));
    if (!session.messages?.length) return res.status(400).json(error('No messages to summarize'));

    const { title, summary } = await generateAISummary(session.messages);
    session.title = title || session.title;
    session.summary = summary || session.summary;
    await session.save();

    return res.status(200).json(success({ title: session.title, summary: session.summary }));
  } catch {
    return res.status(500).json(error('Failed to generate summary'));
  }
};
