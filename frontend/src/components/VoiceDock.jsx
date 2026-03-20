import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useVoice } from '../context/VoiceContext';

const MicIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" y1="19" x2="12" y2="22"/>
  </svg>
);

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>
  </svg>
);

const VoiceDock = ({ inputValue, setInputValue, handleSend, toggleMicSystem }) => {
  const { appState, voiceOn, toggleVoice } = useVoice();
  const inputRef = useRef(null);

  const isListening = appState === 'listening';
  const isThinking = appState === 'thinking';
  const isSpeaking = appState === 'speaking';
  const isOff = appState === 'off';

  const micClass = isListening ? 'listening' : isSpeaking ? 'speaking' : isThinking ? 'thinking' : isOff ? '' : 'idle';

  const placeholder = isListening
    ? 'Listening... speak now'
    : isThinking
    ? 'Nova is thinking...'
    : isSpeaking
    ? 'Nova is speaking...'
    : isOff
    ? 'Click 🎤 to enable voice engine'
    : 'Message Nova... (Enter to send)';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (inputValue.trim()) handleSend(e);
    }
  };

  const micTitle = isOff
    ? 'Enable Voice Engine'
    : isListening
    ? 'Listening (click to stop)'
    : isSpeaking
    ? 'Nova is speaking'
    : isThinking
    ? 'Nova is thinking'
    : 'Disable Voice Engine';

  return (
    <motion.div
      className="voice-dock"
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.1 }}
    >
      {/* Mic Button */}
      <motion.button
        className={`mic-btn ${micClass}`}
        onClick={toggleMicSystem}
        title={micTitle}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
      >
        <MicIcon />
      </motion.button>

      {/* Waveform when listening */}
      {isListening && (
        <motion.div
          className="waveform"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <span style={{ height: 8 }}/>
          <span style={{ height: 16 }}/>
          <span style={{ height: 24 }}/>
          <span style={{ height: 16 }}/>
          <span style={{ height: 8 }}/>
        </motion.div>
      )}

      {/* Text Input */}
      <div className="dock-input-area">
        <textarea
          ref={inputRef}
          className="dock-input"
          placeholder={placeholder}
          value={inputValue}
          onChange={e => {
            setInputValue(e.target.value);
            // Auto-resize
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
          }}
          onKeyDown={handleKeyDown}
          disabled={isThinking || isSpeaking}
          rows={1}
          style={{ resize: 'none', overflowY: 'auto', lineHeight: '1.5' }}
        />
      </div>

      {/* Voice On/Off toggle */}
      <motion.button
        className={`dock-tts-btn ${voiceOn ? 'on' : ''}`}
        onClick={toggleVoice}
        title={voiceOn ? 'Mute TTS' : 'Enable TTS'}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        {voiceOn ? '🔊' : '🔇'}
      </motion.button>

      {/* Send Button */}
      <motion.button
        className="dock-send-btn"
        onClick={handleSend}
        disabled={!inputValue.trim() || isThinking}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        title="Send (Enter)"
      >
        <SendIcon />
      </motion.button>
    </motion.div>
  );
};

export default VoiceDock;
