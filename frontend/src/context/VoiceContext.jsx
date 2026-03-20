import React, { createContext, useContext, useState, useRef } from 'react';

const VoiceContext = createContext();
export const useVoice = () => useContext(VoiceContext);

export const VoiceProvider = ({ children }) => {
  const [appState, setAppState] = useState('off');   // off | idle | listening | thinking | speaking
  const [isAwake, setIsAwake] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [transcript, setTranscript] = useState('');

  const recognitionRef = useRef(null);
  const micEnabledRef = useRef(false);
  const appStateRef = useRef('off');
  const isAwakeRef = useRef(false);

  const toggleVoice = () => setVoiceOn(v => !v);

  // Keep refs in sync
  const updateAppState = (state) => {
    appStateRef.current = state;
    setAppState(state);
  };

  const updateIsAwake = (val) => {
    isAwakeRef.current = val;
    setIsAwake(val);
  };

  return (
    <VoiceContext.Provider value={{
      appState, setAppState: updateAppState,
      isAwake, setIsAwake: updateIsAwake,
      voiceOn, setVoiceOn, toggleVoice,
      transcript, setTranscript,
      recognitionRef, micEnabledRef,
      appStateRef, isAwakeRef
    }}>
      {children}
    </VoiceContext.Provider>
  );
};
