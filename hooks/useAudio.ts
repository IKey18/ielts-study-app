'use client';
import { useState, useRef, useCallback } from 'react';

/* ── Voice loading ───────────────────────────────────────────── */

async function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const immediate = speechSynthesis.getVoices();
  if (immediate.length > 0) return immediate;
  return new Promise(resolve => {
    let resolved = false;
    const done = (voices: SpeechSynthesisVoice[]) => {
      if (resolved) return;
      resolved = true;
      resolve(voices);
    };
    speechSynthesis.onvoiceschanged = () => done(speechSynthesis.getVoices());
    setTimeout(() => done(speechSynthesis.getVoices()), 1000);
  });
}

/** Pick a single voice — prefer en-GB Google, fallback chain. */
function pickPrimary(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  return (
    voices.find(v => v.lang === 'en-GB' && v.name.toLowerCase().includes('google')) ||
    voices.find(v => v.lang === 'en-US' && v.name.toLowerCase().includes('google')) ||
    voices.find(v => v.lang === 'en-GB') ||
    voices.find(v => v.lang === 'en-US') ||
    voices.find(v => v.lang.startsWith('en-')) ||
    null
  );
}

/**
 * Get a list of distinct English voices for multi-speaker dialogue.
 * Tries hard to maximize audible variety: alternate gender, alternate engine,
 * alternate accent.
 */
function pickVoiceRoster(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const en = voices.filter(v => v.lang.startsWith('en-'));
  if (en.length === 0) return voices.slice(0, 4);

  // Gender heuristic — many platforms include it in the voice name
  const femaleHints = /female|hazel|kate|samantha|serena|fiona|tessa|karen|moira|veena|susan|zoe|amy|emma|joanna|salli|kimberly|zira|aria|jenny|ana|libby|maisie|sonia/i;
  const maleHints   = /male|daniel|george|alex|tom|fred|oliver|aaron|brian|justin|kevin|matthew|joey|arthur|david|mark|guy|james|ryan|thomas|liam|ethan/i;

  function gender(v: SpeechSynthesisVoice): 'F' | 'M' | '?' {
    if (femaleHints.test(v.name)) return 'F';
    if (maleHints.test(v.name))   return 'M';
    return '?';
  }
  function engine(v: SpeechSynthesisVoice): string {
    const n = v.name.toLowerCase();
    if (n.includes('google')) return 'google';
    if (n.includes('microsoft')) return 'ms';
    if (n.includes('apple') || n.includes('siri')) return 'apple';
    return 'other';
  }

  // Bucket by gender. Within each bucket, prefer voices from DIFFERENT engines first
  // (Microsoft → Google → Apple → other) so back-to-back picks sound timbrally different.
  function diversifyByEngine(list: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
    const byEngine = new Map<string, SpeechSynthesisVoice[]>();
    for (const v of list) {
      const k = engine(v);
      if (!byEngine.has(k)) byEngine.set(k, []);
      byEngine.get(k)!.push(v);
    }
    const out: SpeechSynthesisVoice[] = [];
    const keys = [...byEngine.keys()];
    let idx = 0;
    while (out.length < list.length) {
      const k = keys[idx % keys.length];
      const arr = byEngine.get(k)!;
      if (arr.length > 0) out.push(arr.shift()!);
      idx++;
      if (keys.every(kk => byEngine.get(kk)!.length === 0)) break;
    }
    return out;
  }

  const female = diversifyByEngine(en.filter(v => gender(v) === 'F'));
  const male   = diversifyByEngine(en.filter(v => gender(v) === 'M'));
  const other  = diversifyByEngine(en.filter(v => gender(v) === '?'));

  // Zip them: F, M, F, M, ... then fall back to other
  const roster: SpeechSynthesisVoice[] = [];
  const max = Math.max(female.length, male.length);
  for (let i = 0; i < max; i++) {
    if (female[i]) roster.push(female[i]);
    if (male[i])   roster.push(male[i]);
  }
  roster.push(...other);
  return roster.length > 0 ? roster : en;
}

/* ── Script parsing ──────────────────────────────────────────── */

interface ScriptLine {
  speaker: string | null;
  text:    string;
}

/**
 * Parse a script like:
 *   Receptionist: Good morning.
 *   Jake: Hello.
 * into structured lines. The "Speaker:" label is stripped from the spoken text.
 */
function parseScript(script: string): ScriptLine[] {
  return script
    .trim()
    .split('\n')
    .map(line => {
      const trimmed = line.trim();
      if (!trimmed) return null;
      const colonIdx = trimmed.indexOf(':');
      // Speaker label heuristic: colon within first 25 chars, no internal whitespace > 2 words
      if (colonIdx > 0 && colonIdx < 25) {
        const candidate = trimmed.slice(0, colonIdx);
        const wordCount = candidate.split(/\s+/).length;
        if (wordCount <= 3) {
          return { speaker: candidate.trim(), text: trimmed.slice(colonIdx + 1).trim() };
        }
      }
      return { speaker: null, text: trimmed };
    })
    .filter((l): l is ScriptLine => l !== null && l.text.length > 0);
}

/* ── Hook ────────────────────────────────────────────────────── */

export function useAudio(rate = 0.85) {
  const [playing,  setPlaying]  = useState(false);
  const [finished, setFinished] = useState(false);
  const stoppedRef = useRef(false);

  /** Play raw text with the primary voice. (Same as before.) */
  const play = useCallback(async (text: string) => {
    if (typeof window === 'undefined') return;
    speechSynthesis.cancel();
    stoppedRef.current = false;
    setPlaying(true);
    setFinished(false);

    const voices = await loadVoices();
    const voice  = pickPrimary(voices);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    u.rate = rate;
    if (voice) u.voice = voice;
    u.onend = () => {
      if (!stoppedRef.current) {
        setPlaying(false);
        setFinished(true);
      }
    };
    speechSynthesis.speak(u);
  }, [rate]);

  /**
   * Play a multi-speaker dialogue script.
   * Strips "Speaker:" labels and assigns a distinct voice + pitch per speaker
   * so the same voice engine still sounds clearly different.
   */
  const playScript = useCallback(async (script: string) => {
    if (typeof window === 'undefined') return;
    speechSynthesis.cancel();
    stoppedRef.current = false;
    setPlaying(true);
    setFinished(false);

    const lines = parseScript(script);
    if (lines.length === 0) {
      setPlaying(false);
      return;
    }

    const voices  = await loadVoices();
    const roster  = pickVoiceRoster(voices);
    const primary = pickPrimary(voices);

    // Build a profile per speaker = (voice, pitch, rate) to maximize audible difference.
    // Pitch range 0.6–1.4 is the audible sweet spot; outside that it sounds robotic.
    const pitchOffsets = [1.0, 0.65, 1.35, 0.8, 1.2, 0.9];   // alternating low/high
    const rateOffsets  = [1.0, 0.95, 1.05, 0.92, 1.08, 0.97]; // subtle rate variety

    interface SpeakerProfile {
      voice: SpeechSynthesisVoice | null;
      pitch: number;
      rate:  number;
    }
    const profiles = new Map<string, SpeakerProfile>();
    const speakers = [...new Set(lines.map(l => l.speaker).filter((s): s is string => s !== null))];
    speakers.forEach((s, i) => {
      profiles.set(s, {
        voice: roster.length > 0 ? roster[i % roster.length] : primary,
        pitch: pitchOffsets[i % pitchOffsets.length],
        rate:  rate * rateOffsets[i % rateOffsets.length],
      });
    });

    // Voice availability varies a lot by OS/browser; log the assignment in dev
    // so a "both speakers sound the same" report can be diagnosed quickly.
    if (process.env.NODE_ENV === 'development') {
      console.debug('[playScript] speakers:', speakers.map(s => ({
        speaker: s,
        voice:   profiles.get(s)?.voice?.name ?? '(default)',
        pitch:   profiles.get(s)?.pitch,
      })));
    }

    for (const line of lines) {
      if (stoppedRef.current) break;
      await new Promise<void>(resolve => {
        const u = new SpeechSynthesisUtterance(line.text);
        u.lang = 'en-GB';
        const p = line.speaker ? profiles.get(line.speaker) : null;
        u.rate  = p?.rate  ?? rate;
        u.pitch = p?.pitch ?? 1.0;
        u.voice = p?.voice ?? primary;
        u.onend   = () => resolve();
        u.onerror = () => resolve();
        speechSynthesis.speak(u);
      });
    }

    if (!stoppedRef.current) {
      setPlaying(false);
      setFinished(true);
    }
  }, [rate]);

  const stop = useCallback(() => {
    stoppedRef.current = true;
    speechSynthesis.cancel();
    setPlaying(false);
    setFinished(false);
  }, []);

  const speakWord = useCallback(async (word: string) => {
    if (typeof window === 'undefined') return;
    speechSynthesis.cancel();
    const voices = await loadVoices();
    const voice = pickPrimary(voices);
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = 0.9;
    if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  }, []);

  return { play, playScript, stop, playing, finished, speakWord };
}
