import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../context/ChatContext';
import { useUI } from '../context/UIContext';
import MessageBubble from './MessageBubble';

const SUGGESTIONS = [
  "What's the weather in London? 🌤",
  "Tell me a surprising fact 🤯",
  "Write a short poem about the ocean 🌊",
  "How does quantum computing work? ⚛️",
  "Give me 5 productivity tips 📋",
  "What's happening in AI this year? 🤖",
];

const ChatWindow = ({ speakingMessageId, onSendSuggestion }) => {
  const { messages, isChatLoading, currentChatId, currentChatTitle, summarizeChat, setMessages } = useChat();
  const { toggleSidebar, openSummaryModal, setSummaryData, setSummaryError } = useUI();
  const endRef = useRef(null);
  const scrollRef = useRef(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [reactions, setReactions] = useState({});
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');

  // Auto-scroll
  useEffect(() => {
    if (endRef.current && !showScrollBtn) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Show scroll-to-bottom button
  const handleScroll = (e) => {
    const el = e.target;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setShowScrollBtn(!atBottom && messages.length > 0);
  };

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollBtn(false);
  };

  const handleSummarize = async () => {
    if (!currentChatId) return;
    openSummaryModal(currentChatId);
    try {
      const data = await summarizeChat(currentChatId);
      setSummaryData(data);
    } catch { setSummaryError('Failed to generate summary.'); }
  };

  const handleReact = (msgId, emoji) => {
    setReactions(prev => ({
      ...prev,
      [msgId]: prev[msgId] === emoji ? null : emoji
    }));
  };

  // Export chat
  const handleExport = () => {
    const txt = messages.map(m => `[${m.role.toUpperCase()}]\n${m.content}`).join('\n\n---\n\n');
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentChatTitle || 'nova-chat'}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRename = () => {
    setRenameValue(currentChatTitle || '');
    setRenaming(true);
  };

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    setRenaming(false);
    // Update title in backend
    if (currentChatId && renameValue.trim()) {
      try {
        await fetch(`http://localhost:8888/api/chat/rename/${currentChatId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: renameValue.trim() })
        });
      } catch { }
    }
  };

  const displayedSuggestions = SUGGESTIONS.sort(() => 0.5 - Math.random()).slice(0, 4);

  return (
    <>
      {/* Top Bar */}
      <div className="chat-topbar">
        <div className="topbar-left">
          <button className="sidebar-toggle-btn" onClick={toggleSidebar} title="Toggle Sidebar (Ctrl+B)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          {renaming ? (
            <form onSubmit={handleRenameSubmit} style={{ display: 'flex', gap: 6 }}>
              <input
                autoFocus
                className="rename-input"
                value={renameValue}
                onChange={e => setRenameValue(e.target.value)}
                onBlur={handleRenameSubmit}
                maxLength={60}
              />
            </form>
          ) : (
            <span className="chat-name" onDoubleClick={handleRename} title="Double-click to rename">
              {currentChatTitle || 'Nova'}
            </span>
          )}
        </div>
        <div className="topbar-right">
          {currentChatId && messages.length > 0 && (
            <button className="topbar-icon-btn" onClick={handleExport} title="Export Chat (Ctrl+E)">⇩</button>
          )}
          {currentChatId && (
            <motion.button className="summary-btn" onClick={handleSummarize} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              ✦ Summary
            </motion.button>
          )}
        </div>
      </div>

      {/* Message Area */}
      <div className="chat-scroll-area" onScroll={handleScroll} ref={scrollRef}>
        {isChatLoading ? (
          <div className="chat-loading"><div className="spinner" /></div>
        ) : messages.length === 0 ? (
          <motion.div className="chat-welcome" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <motion.div className="welcome-orb" animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
              🤖
            </motion.div>
            <h1 className="welcome-title">Nova AI</h1>
            <p className="welcome-sub">
              Your intelligent voice assistant. Say <strong>"Maha"</strong> to wake me up, or start typing below.
            </p>
            <div className="welcome-hints">
              <div className="hint-chip">🎤 Say "Maha" to activate</div>
              <div className="hint-chip">💬 Type any question</div>
              <div className="hint-chip">🌤 "What's the weather?"</div>
            </div>
            {/* Smart Suggestion Cards */}
            <div className="suggestion-grid">
              {displayedSuggestions.map((s, i) => (
                <motion.button
                  key={i}
                  className="suggestion-card"
                  onClick={() => onSendSuggestion(s.replace(/ [^\w\s]/g, '').trim())}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.07 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {s}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            className="message-stream"
            initial="hidden" animate="show"
            variants={{ show: { transition: { staggerChildren: 0.04 } } }}
          >
            <AnimatePresence mode="popLayout">
              {messages.map(msg => (
                <MessageBubble
                  key={msg.id || msg._id}
                  message={msg}
                  speakingMessageId={speakingMessageId}
                  onReact={handleReact}
                  reactions={reactions}
                />
              ))}
            </AnimatePresence>
            <div ref={endRef} />
          </motion.div>
        )}
      </div>

      {/* Scroll to bottom FAB */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            className="scroll-to-bottom"
            onClick={scrollToBottom}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            title="Scroll to latest"
          >
            ↓
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWindow;
