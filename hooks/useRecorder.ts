'use client';
import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * MediaRecorder wrapper. Records browser mic to an audio Blob URL.
 * Cost: $0 (purely browser-side).
 */
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [audioUrl,  setAudioUrl]  = useState<string | null>(null);
  const [duration,  setDuration]  = useState(0);            // seconds
  const [error,     setError]     = useState<string | null>(null);

  const recorderRef  = useRef<MediaRecorder | null>(null);
  const chunksRef    = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const tickRef      = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioUrlRef  = useRef<string | null>(null);

  // Mirror audioUrl into ref so cleanup doesn't need it in deps
  useEffect(() => { audioUrlRef.current = audioUrl; }, [audioUrl]);

  // Cleanup any object URL on unmount
  useEffect(() => () => {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    if (tickRef.current) clearInterval(tickRef.current);
  }, []);

  const start = useCallback(async () => {
    if (recording) return;
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
        setAudioUrl(URL.createObjectURL(blob));
        setDuration(Math.round((Date.now() - startedAtRef.current) / 1000));
        stream.getTracks().forEach(t => t.stop());
      };
      recorder.start();
      recorderRef.current = recorder;
      startedAtRef.current = Date.now();
      setRecording(true);
      setDuration(0);

      // Live duration counter
      tickRef.current = setInterval(() => {
        setDuration(Math.round((Date.now() - startedAtRef.current) / 1000));
      }, 250);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Microphone access denied';
      setError(msg);
      setRecording(false);
    }
  }, [recording]);

  const stop = useCallback(() => {
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
    recorderRef.current?.stop();
    setRecording(false);
  }, []);

  const reset = useCallback(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
    setDuration(0);
    setError(null);
    chunksRef.current = [];
  }, []);

  return { start, stop, reset, recording, audioUrl, duration, error };
}
