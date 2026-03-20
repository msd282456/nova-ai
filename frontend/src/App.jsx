import React, { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

import { useChat } from './context/ChatContext';
import { useVoice } from './context/VoiceContext';
import { useUI } from './context/UIContext';
import { useSettings } from './context/SettingsContext';
import { useVoiceEngine } from './hooks/useVoiceEngine';

import { API } from './config/api';

import Layout from './components/Layout';
import ChatWindow from './components/ChatWindow';
import VoiceDock from './components/VoiceDock';
import SummaryModal from './components/SummaryModal';
import FolderModal from './components/FolderModal';
import ToastBar from './components/ToastBar';
import SettingsPanel from './components/SettingsPanel';
import KeyboardShortcuts from './components/KeyboardShortcuts';

function App() {
  const {
    currentChatId, setCurrentChatId, messages, setMessages,
    fetchChats, setCurrentChatTitle, handleNewChat,
  } = useChat();

  const { voiceOn } = useVoice();
  const { toggleSidebar, setSearchFocus } = useUI();
  const { settings, personaPrompt } = useSettings();

  const [inputValue,  setInputValue]  = useState('');
  const [speakingId,  setSpeakingId]  = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen,setShortcutsOpen] = useState(false);
  const [isOnline,    setIsOnline]    = useState(navigator.onLine);

  const inputRef   = useRef(null);
  const voiceOnRef = useRef(voiceOn);
  useEffect(() => { voiceOnRef.current = voiceOn; }, [voiceOn]);

  // ── Online/offline detection ────────────────────────────────
  useEffect(() => {
    const up  = () => setIsOnline(true);
    const dn  = () => setIsOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', dn);
    window.speechSynthesis.getVoices(); // preload voices
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', dn);
      window.speechSynthesis.cancel();
    };
  }, []);

  // ── Streaming message flow ──────────────────────────────────
  const handleSendRaw = useCallback(async (text) => {
    const input = text?.trim();
    if (!input) return;

    const { setAppState } = await import('./context/VoiceContext').then(m => ({ setAppState: null }));

    const userMsgId = Date.now();
    setMessages(prev => [...prev, { id: userMsgId, role: 'user', content: input, timestamp: new Date() }]);
    setInputValue('');

    // Ensure a session exists
    let chatId = currentChatId;
    try {
      if (!chatId) {
        const res  = await fetch(API.CHAT_CREATE, { method: 'POST' });
        const json = await res.json();
        const data = json.data || json;
        chatId = data._id || data.sessionId;
        setCurrentChatId(chatId);
        setCurrentChatTitle(input.split(' ').slice(0, 5).join(' ').slice(0, 40));
      }
      fetch(API.CHAT_MESSAGE, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: chatId, role: 'user', content: input }),
      });
    } catch { /* Continue even if persistence fails */ }

    const thinkingId = userMsgId + 1;
    setMessages(prev => [...prev, { id: thinkingId, role: 'assistant', content: '', isThinking: true, timestamp: new Date() }]);

    const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));

    try {
      if (settings.streaming) {
        // ── SSE streaming path ──────────────────────────────
        const resp = await fetch(API.AI_STREAM, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: input, history, persona: personaPrompt }),
        });

        const reader  = resp.body.getReader();
        const decoder = new TextDecoder();
        let fullReply = '';

        setMessages(prev => prev.map(m =>
          m.id === thinkingId ? { ...m, isThinking: false, content: '' } : m
        ));

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const lines = decoder.decode(value, { stream: true }).split('\n').filter(l => l.startsWith('data:'));
          for (const line of lines) {
            try {
              const parsed = JSON.parse(line.slice(5));
              if (parsed.done) break;
              if (parsed.token) {
                fullReply += parsed.token;
                setMessages(prev => prev.map(m =>
                  m.id === thinkingId ? { ...m, content: fullReply } : m
                ));
              }
            } catch { }
          }
        }

        speakText(fullReply, thinkingId, setSpeakingId, () => setSpeakingId(null));
        fetch(API.CHAT_MESSAGE, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: chatId, role: 'assistant', content: fullReply }),
        });
      } else {
        // ── Standard (non-streaming) path ──────────────────
        const res  = await fetch(API.AI_CHAT, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: input, history, persona: personaPrompt }),
        });
        const json = await res.json();
        const reply = json.reply || json.data?.reply || 'I had trouble generating a response.';
        setMessages(prev => prev.map(m =>
          m.id === thinkingId ? { ...m, content: reply, isThinking: false } : m
        ));
        speakText(reply, thinkingId, setSpeakingId, () => setSpeakingId(null));
        fetch(API.CHAT_MESSAGE, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: chatId, role: 'assistant', content: reply }),
        });
      }
      fetchChats();
    } catch {
      setMessages(prev => prev.map(m =>
        m.id === thinkingId ? { ...m, content: 'Something went wrong. Please try again.', isThinking: false } : m
      ));
    }
  }, [currentChatId, messages, settings.streaming, personaPrompt, fetchChats, setCurrentChatId, setCurrentChatTitle, setMessages]);

  // ── Voice engine hook ───────────────────────────────────────
  const { speakText, toggleMicSystem } = useVoiceEngine({
    onWake:      () => {},
    onSleep:     () => speakText(`Going to sleep. Say "${settings.wakeWord}" to wake me.`, null, () => {}, () => {}),
    onUtterance: handleSendRaw,
  });

  const handleSend = (e) => { e?.preventDefault(); handleSendRaw(inputValue); };

  // ── Global keyboard shortcuts ───────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '?' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        setShortcutsOpen(p => !p);
      }
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'n') { e.preventDefault(); handleNewChat(); }
        if (e.key === '/') { e.preventDefault(); inputRef.current?.focus(); }
        if (e.key === 'k') { e.preventDefault(); setSearchFocus(true); }
        if (e.key === 'b') { e.preventDefault(); toggleSidebar(); }
      }
      if (e.key === 'Escape') {
        setSettingsOpen(false);
        setShortcutsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleNewChat, toggleSidebar, setSearchFocus]);

  return (
    <>
      {!isOnline && (
        <div className="offline-banner">
          📡 You are offline — AI responses may be unavailable
        </div>
      )}

      <Layout
        voiceDock={
          <VoiceDock
            inputValue={inputValue}
            setInputValue={setInputValue}
            handleSend={handleSend}
            toggleMicSystem={toggleMicSystem}
            inputRef={inputRef}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenShortcuts={() => setShortcutsOpen(true)}
          />
        }
        summaryModal={<SummaryModal />}
        folderModal={<FolderModal />}
        toastBar={<ToastBar />}
      >
        <ChatWindow
          speakingMessageId={speakingId}
          onSendSuggestion={handleSendRaw}
        />
      </Layout>

      <SettingsPanel  isOpen={settingsOpen}  onClose={() => setSettingsOpen(false)} />
      <KeyboardShortcuts isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </>
  );
}

export default App;
