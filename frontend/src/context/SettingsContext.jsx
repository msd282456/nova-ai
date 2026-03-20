import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();
export const useSettings = () => useContext(SettingsContext);

const DEFAULTS = {
  theme: 'dark',          // 'dark' | 'light'
  persona: 'friendly',   // 'friendly' | 'professional' | 'concise'
  lang: 'en-US',         // recognition language
  ttsSpeed: 0.95,        // speech rate 0.5–2.0
  wakeWord: 'maha',      // custom wake word
  streaming: true,       // streaming responses on/off
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('nova-settings');
      return saved ? { ...DEFAULTS, ...JSON.parse(saved) } : DEFAULTS;
    } catch { return DEFAULTS; }
  });

  useEffect(() => {
    localStorage.setItem('nova-settings', JSON.stringify(settings));
    // Apply theme to document root
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const toggleTheme = () => updateSetting('theme', settings.theme === 'dark' ? 'light' : 'dark');

  const personaPrompts = {
    friendly:     'You are Nova — a warm, friendly AI voice assistant. You use casual, conversational language and add personality.',
    professional: 'You are Nova — a sharp, professional AI assistant. You are concise, accurate, and formal. No emojis.',
    concise:      'You are Nova — an ultra-concise AI. Reply in 1-2 sentences maximum. Always direct and helpful.',
  };

  return (
    <SettingsContext.Provider value={{
      settings, updateSetting, toggleTheme,
      personaPrompt: personaPrompts[settings.persona]
    }}>
      {children}
    </SettingsContext.Provider>
  );
};
