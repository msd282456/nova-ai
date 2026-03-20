import { useRef, useCallback } from 'react';
import { useVoice } from '../context/VoiceContext';
import { useSettings } from '../context/SettingsContext';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

/**
 * Custom hook that encapsulates all Web Speech API logic.
 * Returns: { initRecognition, toggleMicSystem, speakText }
 */
export const useVoiceEngine = ({ onWake, onSleep, onUtterance }) => {
  const { appState, setAppState, setIsAwake, recognitionRef, micEnabledRef, appStateRef, isAwakeRef } = useVoice();
  const { settings } = useSettings();

  const voiceOnRef = useRef(true);
  // Keep voiceOnRef in sync with context
  const syncVoiceOn = useCallback((v) => { voiceOnRef.current = v; }, []);

  // ── Play activation chime ────────────────────────────────────
  const playChime = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch { /* AudioContext not available */ }
  };

  // ── Finish speaking cycle: resume listening or go idle ───────
  const finishSpeakingCycle = useCallback(() => {
    if (isAwakeRef.current) setAppState('listening');
    else setAppState('idle');
    setTimeout(() => {
      if (micEnabledRef.current && appStateRef.current !== 'thinking' && appStateRef.current !== 'speaking') {
        try { recognitionRef.current?.start(); } catch { }
      }
    }, 800);
  }, [isAwakeRef, appStateRef, micEnabledRef, recognitionRef, setAppState]);

  // ── Speak text using Web Speech API ─────────────────────────
  const speakText = useCallback((text, messageId, onStart, onEnd) => {
    window.speechSynthesis.cancel();
    if (!voiceOnRef.current) {
      onEnd?.(null);
      finishSpeakingCycle();
      return;
    }
    setAppState('speaking');
    onStart?.(messageId);

    // Strip markdown symbols before speaking
    const plain = text.replace(/[`*_#>\-[\]()]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400);
    const utt = new SpeechSynthesisUtterance(plain);
    utt.lang = settings.lang;
    utt.rate = settings.ttsSpeed;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v =>
      v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google'))
    );
    if (preferred) utt.voice = preferred;

    utt.onend  = () => { onEnd?.(null); finishSpeakingCycle(); };
    utt.onerror = () => { onEnd?.(null); finishSpeakingCycle(); };
    window.speechSynthesis.speak(utt);
  }, [settings.lang, settings.ttsSpeed, finishSpeakingCycle, setAppState]);

  // ── Initialize speech recognition ───────────────────────────
  const initRecognition = useCallback(() => {
    if (!SpeechRecognition) return;
    recognitionRef.current?.stop();

    const rec = new SpeechRecognition();
    rec.lang = settings.lang;
    rec.continuous = true;
    rec.interimResults = false;

    rec.onresult = (event) => {
      const text = event.results[event.resultIndex][0].transcript.toLowerCase().trim();
      if (appStateRef.current === 'speaking' || appStateRef.current === 'thinking') return;

      if (!isAwakeRef.current) {
        if (text.includes(settings.wakeWord) || text.includes('nova')) {
          playChime();
          setIsAwake(true);
          setAppState('listening');
          onWake?.();
          const query = text.replace(new RegExp(settings.wakeWord, 'gi'), '').replace(/nova/gi, '').trim();
          if (query) onUtterance?.(query);
        }
      } else {
        if (['stop listening', 'sleep', 'go to sleep'].some(k => text.includes(k))) {
          setIsAwake(false);
          setAppState('idle');
          onSleep?.();
          return;
        }
        if (text) onUtterance?.(text);
      }
    };

    rec.onend = () => {
      if (micEnabledRef.current && appStateRef.current !== 'thinking' && appStateRef.current !== 'speaking') {
        try { rec.start(); } catch { }
      }
    };

    recognitionRef.current = rec;
    try { rec.start(); } catch { }
  }, [settings.lang, settings.wakeWord, appStateRef, isAwakeRef, micEnabledRef, recognitionRef, setAppState, setIsAwake, onWake, onSleep, onUtterance]);

  // ── Toggle mic on/off ────────────────────────────────────────
  const toggleMicSystem = useCallback(() => {
    if (appStateRef.current === 'off') {
      micEnabledRef.current = true;
      setAppState('idle');
      initRecognition();
    } else {
      micEnabledRef.current = false;
      setIsAwake(false);
      setAppState('off');
      recognitionRef.current?.stop();
      window.speechSynthesis.cancel();
    }
  }, [appStateRef, micEnabledRef, recognitionRef, setAppState, setIsAwake, initRecognition]);

  return { speakText, initRecognition, toggleMicSystem, syncVoiceOn };
};
