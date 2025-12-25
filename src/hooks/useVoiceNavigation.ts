import { useState, useCallback, useRef, useEffect } from 'react';

export function useVoiceNavigation() {
  const [isMuted, setIsMuted] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      setIsSupported(true);
    }
  }, []);

  const speak = useCallback((text: string, options?: { priority?: 'high' | 'normal', delay?: number }) => {
    if (!synthRef.current || isMuted) return;

    const speakNow = () => {
      // Cancel any ongoing speech (unless it's high priority)
      if (!options?.priority || options.priority === 'normal') {
        synthRef.current?.cancel();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // Slightly slower for clarity
      utterance.pitch = 1.0;
      utterance.volume = 0.9; // Slightly louder

      // Try to use a natural voice
      const voices = synthRef.current?.getVoices() || [];
      const preferredVoice = voices.find(
        v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Enhanced'))
      ) || voices.find(v => v.lang.startsWith('en'));
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      // Add event listeners for better control
      utterance.onstart = () => {
        utteranceRef.current = utterance;
      };

      utterance.onend = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
        }
      };

      utterance.onerror = (event) => {
        console.warn('Speech synthesis error:', event);
      };

      utteranceRef.current = utterance;
      synthRef.current?.speak(utterance);
    };

    if (options?.delay) {
      setTimeout(speakNow, options.delay);
    } else {
      speakNow();
    }
  }, [isMuted]);

  const stop = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      if (!prev) {
        // If muting, stop current speech
        stop();
      }
      return !prev;
    });
  }, [stop]);

  return {
    speak,
    stop,
    isMuted,
    toggleMute,
    isSupported,
  };
}
