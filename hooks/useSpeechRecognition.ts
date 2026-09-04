'use client';
import { useState, useRef, useCallback, useEffect, useSyncExternalStore } from 'react';

// Web Speech API isn't in TS standard lib types
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onend:    (() => void) | null;
  onerror:  ((e: { error: string }) => void) | null;
}

function getCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Web Speech API (SpeechRecognition) wrapper.
 * Live speech-to-text in the browser. $0 cost.
 * Browser support: Chrome / Edge / Safari (with prefix). Firefox: no.
 */
export function useSpeechRecognition(lang = 'en-GB') {
  const [transcript, setTranscript] = useState('');
  const [listening,  setListening]  = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  // Feature detection is client-only browser state, so it is read through
  // useSyncExternalStore instead of hydrating via an effect. It never changes
  // during a session, hence the no-op subscribe.
  const supported = useSyncExternalStore(
    () => () => {},
    () => getCtor() !== null,
    () => false,
  );

  const recRef       = useRef<SpeechRecognitionLike | null>(null);
  const finalTextRef = useRef('');

  useEffect(() => () => { recRef.current?.abort(); }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) { setError('Browser does not support Web Speech API'); return; }
    setError(null);
    setTranscript('');
    finalTextRef.current = '';

    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalTextRef.current += t + ' ';
        else interim += t;
      }
      setTranscript((finalTextRef.current + interim).trim());
    };
    rec.onerror = (e) => {
      setError(e.error || 'recognition error');
      setListening(false);
    };
    rec.onend = () => setListening(false);

    try {
      rec.start();
      recRef.current = rec;
      setListening(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'failed to start');
    }
  }, [lang]);

  const stop = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  const reset = useCallback(() => {
    finalTextRef.current = '';
    setTranscript('');
    setError(null);
  }, []);

  // Allow parent to override the live transcript (e.g. manual edit)
  const overrideTranscript = useCallback((text: string) => {
    finalTextRef.current = text + ' ';
    setTranscript(text);
  }, []);

  return { start, stop, reset, transcript, listening, supported, error, overrideTranscript };
}
