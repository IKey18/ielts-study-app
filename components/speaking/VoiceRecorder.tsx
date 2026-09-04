'use client';
import { useEffect } from 'react';
import { useRecorder } from '@/hooks/useRecorder';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { fmt } from '@/lib/scoring';

interface Props {
  /** Called whenever live transcript updates and on reset. */
  onChange: (text: string) => void;
  /** Hard cap on recording length in seconds (auto-stop). */
  maxSecs?: number;
  /** Optional callback to report final recording duration (seconds) when stopped. */
  onDurationChange?: (secs: number) => void;
}

/**
 * Recorder + live transcription panel for IELTS Speaking practice.
 * Phase A: record + playback via MediaRecorder (free).
 * Phase B: live transcript via Web Speech API (free).
 * Falls back gracefully on browsers without SpeechRecognition.
 */
export function VoiceRecorder({ onChange, maxSecs = 180, onDurationChange }: Props) {
  const rec    = useRecorder();
  const speech = useSpeechRecognition('en-GB');

  // Pipe live transcript into the answer field while recording.
  useEffect(() => {
    if (rec.recording && speech.listening) {
      onChange(speech.transcript);
    }
  }, [speech.transcript, rec.recording, speech.listening, onChange]);

  // Auto-stop at maxSecs
  useEffect(() => {
    if (rec.recording && rec.duration >= maxSecs) {
      rec.stop();
      speech.stop();
    }
  }, [rec.duration, rec.recording, maxSecs, rec, speech]);

  // Report final duration to parent after stopping
  useEffect(() => {
    if (!rec.recording && rec.audioUrl && onDurationChange) {
      onDurationChange(rec.duration);
    }
  }, [rec.recording, rec.audioUrl, rec.duration, onDurationChange]);

  const handleStart = async () => {
    await rec.start();
    if (speech.supported) speech.start();
  };

  const handleStop = () => {
    rec.stop();
    speech.stop();
  };

  const handleReset = () => {
    rec.reset();
    speech.reset();
    onChange('');
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 space-y-3">
      {/* Status bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`inline-block w-2 h-2 rounded-full ${rec.recording ? 'bg-danger animate-pulse' : 'bg-ink-faint'}`} />
          <span className="text-[12px] font-ui font-medium text-ink">
            {rec.recording ? '録音中…' : rec.audioUrl ? '録音完了' : '🎤 録音して練習'}
          </span>
        </div>
        <span className="text-[13px] font-mono text-ink-soft">
          {fmt(rec.duration)} / {fmt(maxSecs)}
        </span>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        {!rec.recording ? (
          <button
            onClick={handleStart}
            className="flex-1 bg-danger text-white rounded-xl py-2.5 text-[13px] font-ui font-semibold hover:opacity-90 transition-opacity"
          >
            ● {rec.audioUrl ? '録音し直す' : '録音開始'}
          </button>
        ) : (
          <button
            onClick={handleStop}
            className="flex-1 bg-ink text-surface rounded-xl py-2.5 text-[13px] font-ui font-semibold hover:bg-ink-soft transition-colors"
          >
            ■ 停止
          </button>
        )}
        {rec.audioUrl && !rec.recording && (
          <button
            onClick={handleReset}
            className="px-3 border border-border rounded-xl text-[12px] font-ui text-ink-soft hover:border-border-strong transition-colors"
          >
            クリア
          </button>
        )}
      </div>

      {/* Playback */}
      {rec.audioUrl && !rec.recording && (
        <audio controls src={rec.audioUrl} className="w-full h-9" />
      )}

      {/* Live / final transcript hint */}
      {rec.recording && speech.listening && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
          <p className="text-[10px] font-ui font-bold uppercase text-blue-700 mb-0.5">Live transcript</p>
          <p className="text-[12px] font-en text-blue-900 leading-relaxed min-h-[1.4em]">
            {speech.transcript || <span className="text-blue-400">話し始めてください…</span>}
          </p>
        </div>
      )}

      {/* Browser/permission warnings */}
      {rec.error && (
        <p className="text-[11px] font-jp text-red-500">
          🎤 マイクにアクセスできません: {rec.error}
        </p>
      )}
      {!speech.supported && (
        <p className="text-[11px] font-jp text-ink-faint">
          ※ このブラウザは音声認識非対応です（Chrome / Edge / Safari 推奨）。録音のみ可能 — 採点用テキストは手入力してください。
        </p>
      )}
      {speech.error && speech.supported && (
        <p className="text-[11px] font-jp text-yellow-600">
          ⚠️ 音声認識エラー: {speech.error}（録音は継続中）
        </p>
      )}

    </div>
  );
}
