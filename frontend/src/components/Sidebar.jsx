import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../context/ChatContext';
import { useUI } from '../context/UIContext';

const listItem = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { duration: 0.18 } },
  exit: { opacity: 0, x: -8, transition: { duration: 0.12 } }
};

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  } else {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
};

// ──────────────────────────────────────────────
const ChatItem = ({ chat, isActive, onSelect, onPin, onFav, onDelete, onMove, folders }) => {
  const [showMove, setShowMove] = useState(false);

  return (
    <motion.div
      variants={listItem}
      layout
      className={`chat-item ${isActive ? 'active' : ''}`}
      onClick={() => onSelect(chat._id)}
      draggable
      onDragStart={(e) => e.dataTransfer.setData('chatId', chat._id)}
    >
      <div className="chat-item-left">
        <span className="chat-title">{chat.title || 'New Chat'}</span>
        <span className="chat-date">{formatDate(chat.createdAt)}</span>
      </div>

      {/* Badges — only show when NOT hovering (actions take that space) */}
      <div className="chat-item-badges">
        {chat.pinned && <span className="chat-badge">📌</span>}
        {chat.isFavourite && <span className="chat-badge">⭐</span>}
      </div>

      {/* Hover Actions */}
      <div className="chat-item-actions" onClick={e => e.stopPropagation()}>
        <button
          className="action-btn"
          onClick={() => onFav(chat._id)}
          title={chat.isFavourite ? 'Remove favourite' : 'Add to favourites'}
        >
          {chat.isFavourite ? '⭐' : '☆'}
        </button>
        <button
          className="action-btn"
          onClick={() => onPin(chat._id)}
          title={chat.pinned ? 'Unpin' : 'Pin to top'}
        >
          📌
        </button>
        {folders.length > 0 && (
          <div style={{ position: 'relative' }}>
            <button className="action-btn" onClick={() => setShowMove(p => !p)} title="Move to folder">
              📂
            </button>
            <AnimatePresence>
              {showMove && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    position: 'absolute', right: 0, bottom: '110%',
                    background: 'rgba(10,15,30,0.98)', border: '1px solid rgba(255,255,255,0.09)',
                    borderRadius: 10, padding: '0.35rem', minWidth: 150, zIndex: 300,
                    boxShadow: '0 12px 40px rgba(0,0,0,0.6)'
                  }}
                >
                  <div style={{ padding: '3px 10px 5px', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Move to folder
                  </div>
                  {folders.map(f => (
                    <button
                      key={f._id}
                      onClick={() => { onMove(chat._id, f._id); setShowMove(false); }}
                      className="folder-move-item"
                    >
                      📁 {f.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        <button className="action-btn danger" onClick={() => onDelete(chat._id)} title="Delete">
          🗑
        </button>
      </div>
    </motion.div>
  );
};

// ──────────────────────────────────────────────
const Sidebar = () => {
  const {
    chatList, folders, currentChatId,
    loadChat, handleNewChat, handleDeleteChat,
    handlePinChat, handleFavouriteChat, handleMoveToFolder
  } = useChat();

  const { searchQuery, setSearchQuery, setFolderModalOpen, toggleSidebar } = useUI();
  const [openFolders, setOpenFolders] = useState({});

  const filtered = React.useMemo(() => {
    if (!searchQuery.trim()) return chatList;
    const q = searchQuery.toLowerCase();
    return chatList.filter(c => (c.title || '').toLowerCase().includes(q));
  }, [chatList, searchQuery]);

  // Group chats
  const pinned = filtered.filter(c => c.pinned);
  const favs = filtered.filter(c => c.isFavourite && !c.pinned);
  const folderChatIds = new Set(folders.flatMap(f => f.chats || []));
  const recent = filtered.filter(c => !c.pinned && !c.isFavourite);

  const toggleFolder = (id) => setOpenFolders(p => ({ ...p, [id]: !p[id] }));

  const handleFolderDrop = (e, folderId) => {
    e.preventDefault();
    const chatId = e.dataTransfer.getData('chatId');
    if (chatId) handleMoveToFolder(chatId, folderId);
    e.currentTarget.classList.remove('drop-zone-active');
  };

  const commonProps = {
    onSelect: loadChat,
    onPin: handlePinChat,
    onFav: handleFavouriteChat,
    onDelete: handleDeleteChat,
    onMove: handleMoveToFolder,
    folders
  };

  const renderSection = (label, chats, emoji) => {
    if (chats.length === 0) return null;
    return (
      <motion.div className="sidebar-section" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="sidebar-section-header">{emoji} {label}</div>
        <motion.div layout>
          <AnimatePresence>
            {chats.map(c => (
              <ChatItem key={c._id} chat={c} isActive={c._id === currentChatId} {...commonProps} />
            ))}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <motion.button
          className="new-chat-btn"
          onClick={handleNewChat}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Chat
        </motion.button>

        <div className="search-input-wrap">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="sidebar-body">

        {/* Pinned */}
        <AnimatePresence>{renderSection('Pinned', pinned, '📌')}</AnimatePresence>

        {/* Favourites */}
        <AnimatePresence>{renderSection('Favourites', favs, '⭐')}</AnimatePresence>

        {/* Folders */}
        <div className="sidebar-section">
          <div className="sidebar-section-header">
            📁 Folders
            <button onClick={() => setFolderModalOpen(true)} title="Create Folder">＋</button>
          </div>

          {folders.length === 0 ? (
            <div
              className="empty-state"
              style={{ fontSize: '0.72rem', padding: '0.4rem 1rem', cursor: 'pointer' }}
              onClick={() => setFolderModalOpen(true)}
            >
              Click ＋ to create a folder
            </div>
          ) : (
            <AnimatePresence>
              {folders.map(folder => {
                const folderChats = chatList.filter(c => folder.chats && folder.chats.map(String).includes(String(c._id)));
                return (
                  <motion.div
                    key={folder._id}
                    className="folder-item"
                    variants={listItem}
                    initial="hidden" animate="show" exit="exit"
                    onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('drop-zone-active'); }}
                    onDragLeave={e => e.currentTarget.classList.remove('drop-zone-active')}
                    onDrop={e => handleFolderDrop(e, folder._id)}
                  >
                    <div className="folder-header" onClick={() => toggleFolder(folder._id)}>
                      <motion.span
                        className="folder-chevron"
                        animate={{ rotate: openFolders[folder._id] ? 90 : 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        ▶
                      </motion.span>
                      <span className="folder-name">{folder.name}</span>
                      <span className="folder-count">{folderChats.length}</span>
                    </div>

                    <AnimatePresence>
                      {openFolders[folder._id] && (
                        <motion.div
                          className="folder-chats"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: 'easeInOut' }}
                          style={{ overflow: 'hidden' }}
                        >
                          {folderChats.length === 0
                            ? <div className="empty-state" style={{ padding: '0.5rem 0.75rem', fontSize: '0.7rem' }}>
                                Drop chats here
                              </div>
                            : folderChats.map(c => (
                                <ChatItem key={c._id} chat={c} isActive={c._id === currentChatId} {...commonProps} />
                              ))
                          }
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* Recent */}
        <div className="sidebar-section" style={{ flex: 1 }}>
          <div className="sidebar-section-header">🕘 Recent</div>
          {recent.length === 0 ? (
            <div className="empty-state">
              {searchQuery ? 'No results found' : 'No chats yet. Click + New Chat!'}
            </div>
          ) : (
            <motion.div layout>
              <AnimatePresence>
                {recent.map(c => (
                  <ChatItem key={c._id} chat={c} isActive={c._id === currentChatId} {...commonProps} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Sidebar;
