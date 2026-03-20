import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettings } from '../context/SettingsContext';

const LANGS = [
  { code: 'en-US', label: '🇺🇸 English (US)' },
  { code: 'en-GB', label: '🇬🇧 English (UK)' },
  { code: 'hi-IN', label: '🇮🇳 Hindi' },
  { code: 'es-ES', label: '🇪🇸 Spanish' },
  { code: 'fr-FR', label: '🇫🇷 French' },
  { code: 'de-DE', label: '🇩🇪 German' },
  { code: 'ja-JP', label: '🇯🇵 Japanese' },
];

const SettingsPanel = ({ isOpen, onClose }) => {
  const { settings, updateSetting, toggleTheme } = useSettings();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="settings-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="settings-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          >
            <div className="settings-header">
              <h2>⚙️ Settings</h2>
              <button className="settings-close" onClick={onClose}>✕</button>
            </div>

            <div className="settings-body">

              {/* Theme */}
              <div className="settings-section">
                <label className="settings-label">🎨 Theme</label>
                <div className="theme-toggle-row">
                  <button
                    className={`theme-btn ${settings.theme === 'dark' ? 'active' : ''}`}
                    onClick={() => updateSetting('theme', 'dark')}
                  >🌙 Dark</button>
                  <button
                    className={`theme-btn ${settings.theme === 'light' ? 'active' : ''}`}
                    onClick={() => updateSetting('theme', 'light')}
                  >☀️ Light</button>
                </div>
              </div>

              {/* Persona */}
              <div className="settings-section">
                <label className="settings-label">🧠 AI Persona</label>
                <select
                  className="settings-select"
                  value={settings.persona}
                  onChange={e => updateSetting('persona', e.target.value)}
                >
                  <option value="friendly">😊 Friendly & Casual</option>
                  <option value="professional">💼 Professional</option>
                  <option value="concise">⚡ Ultra-Concise</option>
                </select>
              </div>

              {/* Language */}
              <div className="settings-section">
                <label className="settings-label">🌐 Recognition Language</label>
                <select
                  className="settings-select"
                  value={settings.lang}
                  onChange={e => updateSetting('lang', e.target.value)}
                >
                  {LANGS.map(l => (
                    <option key={l.code} value={l.code}>{l.label}</option>
                  ))}
                </select>
              </div>

              {/* TTS Speed */}
              <div className="settings-section">
                <label className="settings-label">🔊 Voice Speed: {settings.ttsSpeed}x</label>
                <input
                  type="range"
                  className="settings-slider"
                  min="0.5" max="2.0" step="0.05"
                  value={settings.ttsSpeed}
                  onChange={e => updateSetting('ttsSpeed', parseFloat(e.target.value))}
                />
                <div className="slider-labels"><span>Slow</span><span>Normal</span><span>Fast</span></div>
              </div>

              {/* Wake Word */}
              <div className="settings-section">
                <label className="settings-label">🎤 Wake Word</label>
                <input
                  type="text"
                  className="settings-input"
                  value={settings.wakeWord}
                  onChange={e => updateSetting('wakeWord', e.target.value.toLowerCase())}
                  placeholder="e.g. maha, nova, hey nova"
                />
                <p className="settings-hint">Say this word to activate voice mode</p>
              </div>

              {/* Streaming Toggle */}
              <div className="settings-section">
                <label className="settings-label">⚡ Streaming Responses</label>
                <div className="toggle-row">
                  <span className="settings-hint" style={{ flex: 1 }}>Real-time word-by-word output</span>
                  <button
                    className={`toggle-switch ${settings.streaming ? 'on' : ''}`}
                    onClick={() => updateSetting('streaming', !settings.streaming)}
                  >
                    <span className="toggle-knob" />
                  </button>
                </div>
              </div>

            </div>

            <div className="settings-footer">
              <p className="settings-hint">Changes are saved automatically</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SettingsPanel;
