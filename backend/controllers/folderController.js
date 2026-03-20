const Folder = require('../models/Folder');
const { success, error } = require('../utils/apiResponse');

// ── Create a folder ────────────────────────────────────────────
exports.createFolder = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json(error('Folder name is required'));

    const existing = await Folder.findOne({ name: name.trim() });
    if (existing) return res.status(400).json(error('A folder with this name already exists'));

    const folder = await Folder.create({ name: name.trim(), chats: [] });
    return res.status(201).json(success(folder, 'Folder created'));
  } catch {
    return res.status(500).json(error('Failed to create folder'));
  }
};

// ── Get all folders ────────────────────────────────────────────
exports.getAllFolders = async (req, res) => {
  try {
    const folders = await Folder.find({}).sort({ createdAt: -1 }).lean();
    return res.status(200).json(success(folders));
  } catch {
    return res.status(500).json(error('Failed to fetch folders'));
  }
};

// ── Add chat to a folder ───────────────────────────────────────
exports.addChatToFolder = async (req, res) => {
  try {
    const { folderId, chatId } = req.body;
    if (!folderId || !chatId) return res.status(400).json(error('folderId and chatId are required'));

    const folder = await Folder.findById(folderId);
    if (!folder) return res.status(404).json(error('Folder not found'));

    if (!folder.chats.includes(chatId)) {
      folder.chats.push(chatId);
      await folder.save();
    }
    return res.status(200).json(success(folder));
  } catch {
    return res.status(500).json(error('Failed to add chat to folder'));
  }
};

// ── Delete a folder ────────────────────────────────────────────
exports.deleteFolder = async (req, res) => {
  try {
    const deleted = await Folder.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json(error('Folder not found'));
    return res.status(200).json(success(null, 'Folder deleted'));
  } catch {
    return res.status(500).json(error('Failed to delete folder'));
  }
};
