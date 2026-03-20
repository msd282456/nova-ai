import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { API } from '../config/api';

const ChatContext = createContext();
export const useChat = () => useContext(ChatContext);

const POST_JSON = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const PATCH_JSON = (body) => ({
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const ChatProvider = ({ children }) => {
  const [chatList,         setChatList]         = useState([]);
  const [folders,          setFolders]          = useState([]);
  const [currentChatId,    setCurrentChatId]    = useState(null);
  const [currentChatTitle, setCurrentChatTitle] = useState('Nova');
  const [messages,         setMessages]         = useState([]);
  const [isChatLoading,    setIsChatLoading]    = useState(false);
  const [toasts,           setToasts]           = useState([]);

  // Track all scheduled toast timers for cleanup on unmount
  const toastTimers = useRef([]);

  useEffect(() => {
    fetchChats();
    fetchFolders();
    return () => toastTimers.current.forEach(clearTimeout);
  }, []);

  // ── Toast System ───────────────────────────────────────────
  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    const timer = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
    toastTimers.current.push(timer);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // ── Data Fetching ──────────────────────────────────────────
  const fetchChats = useCallback(async () => {
    try {
      const res = await fetch(API.CHAT_ALL);
      if (res.ok) {
        const json = await res.json();
        setChatList(json.data || json);
      }
    } catch { /* Network error — silently skip */ }
  }, []);

  const fetchFolders = useCallback(async () => {
    try {
      const res = await fetch(API.FOLDER_ALL);
      if (res.ok) {
        const json = await res.json();
        setFolders(json.data || json);
      }
    } catch { /* Network error — silently skip */ }
  }, []);

  // ── Chat Operations ────────────────────────────────────────
  const loadChat = useCallback(async (id) => {
    if (id === currentChatId) return;
    setIsChatLoading(true);
    try {
      const res = await fetch(API.CHAT_BY_ID(id));
      if (res.ok) {
        const json = await res.json();
        const data = json.data || json;
        setCurrentChatId(id);
        setCurrentChatTitle(data.title || 'Chat');
        setMessages(data.messages.map(m => ({
          id: m._id, role: m.role, content: m.content, timestamp: m.timestamp,
        })));
      }
    } catch { showToast('Error loading chat', 'error'); }
    finally    { setIsChatLoading(false); }
  }, [currentChatId, showToast]);

  const handleNewChat = useCallback(async () => {
    try {
      const res  = await fetch(API.CHAT_CREATE, { method: 'POST' });
      const json = await res.json();
      const data = json.data || json;
      const id   = data._id || data.sessionId;
      setCurrentChatId(id);
      setCurrentChatTitle('New Chat');
      setMessages([]);
      fetchChats();
    } catch { showToast('Failed to create chat', 'error'); }
  }, [fetchChats, showToast]);

  const handleDeleteChat = useCallback(async (id) => {
    try {
      await fetch(API.CHAT_DELETE(id), { method: 'DELETE' });
      setChatList(prev => prev.filter(c => c._id !== id));
      if (currentChatId === id) {
        setCurrentChatId(null);
        setMessages([]);
        setCurrentChatTitle('Nova');
      }
      showToast('Chat deleted', 'success');
    } catch { showToast('Delete failed', 'error'); }
  }, [currentChatId, showToast]);

  const handlePinChat = useCallback(async (id) => {
    // Optimistic update
    setChatList(prev => prev.map(c =>
      c._id === id ? { ...c, isPinned: !c.isPinned } : c
    ));
    try {
      const res = await fetch(API.CHAT_PIN(id), { method: 'PATCH' });
      if (!res.ok) throw new Error();
    } catch { fetchChats(); showToast('Pin failed', 'error'); }
  }, [fetchChats, showToast]);

  const handleFavouriteChat = useCallback(async (id) => {
    // Optimistic update
    setChatList(prev => prev.map(c =>
      c._id === id ? { ...c, isFavourite: !c.isFavourite } : c
    ));
    try {
      const res = await fetch(API.CHAT_FAVOURITE(id), { method: 'PATCH' });
      if (!res.ok) throw new Error();
    } catch { fetchChats(); showToast('Favourite failed', 'error'); }
  }, [fetchChats, showToast]);

  const handleMoveToFolder = useCallback(async (chatId, folderId) => {
    try {
      await fetch(API.CHAT_MOVE(chatId), PATCH_JSON({ folderId }));
      await fetch(API.FOLDER_ADD_CHAT, POST_JSON({ folderId, chatId }));
      await Promise.all([fetchFolders(), fetchChats()]);
      showToast('Moved to folder ✓', 'success');
    } catch { showToast('Move failed', 'error'); }
  }, [fetchChats, fetchFolders, showToast]);

  const handleCreateFolder = useCallback(async (name) => {
    try {
      const res  = await fetch(API.FOLDER_CREATE, POST_JSON({ name }));
      const json = await res.json();
      if (json.success) {
        setFolders(prev => [json.data, ...prev]);
        showToast('Folder created ✓', 'success');
        return true;
      }
      showToast(json.message || 'Failed to create folder', 'error');
      return false;
    } catch { showToast('Network error', 'error'); return false; }
  }, [showToast]);

  const summarizeChat = useCallback(async (id) => {
    try {
      const res  = await fetch(API.CHAT_SUMMARIZE(id), { method: 'POST' });
      if (!res.ok) throw new Error();
      const json = await res.json();
      const data = json.data || json;
      setChatList(prev => prev.map(c => c._id === id ? { ...c, title: data.title } : c));
      if (currentChatId === id) setCurrentChatTitle(data.title);
      return data;
    } catch {
      showToast('Summary failed', 'error');
      throw new Error('Summary failed');
    }
  }, [currentChatId, showToast]);

  return (
    <ChatContext.Provider value={{
      chatList, folders,
      currentChatId, setCurrentChatId,
      currentChatTitle, setCurrentChatTitle,
      messages, setMessages,
      isChatLoading,
      loadChat, handleNewChat, handleDeleteChat,
      handlePinChat, handleFavouriteChat,
      handleMoveToFolder, handleCreateFolder,
      summarizeChat, fetchChats, fetchFolders,
      toasts, dismissToast, showToast,
    }}>
      {children}
    </ChatContext.Provider>
  );
};
