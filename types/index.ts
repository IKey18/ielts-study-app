// ── Vocabulary / SRS ──────────────────────────────────────────
export type CardState = 'new' | 'learning' | 'review' | 'mastered';
export type SrsMode   = 'simple' | 'anki';
export type Grade     = 'again' | 'hard' | 'good' | 'easy';

export interface VocabCard {
  id:           number;
  word:         string;
  meaning:      string;
  level:        string;
  pos:          string;
  ipa:          string;
  example:      string;
  example_ja:   string;
  synonyms:     string[];
  frequency:    number;
  collocations: string[];
  topic:        string;
  note:         string;
  // SRS state
  state:    CardState;
  ease:     number;
  interval: number;
  due:      string;   // YYYY-MM-DD
  reps:     number;
  lapses:   number;
}

export interface UserProfile {
  name:           string;
  targetScore:    number;
  targetDate:     string;
  dailyMins:      number;
  dailyNewWords:  number;
  streak:         number;
  lastStudyDate:  string;
  doneToday:      number;
  recentAccuracy: number;
  srsMode:        SrsMode;
  reminders: {
    morning:     boolean;
    morningTime: string;
    night:       boolean;
    nightTime:   string;
    noon:        boolean;
  };
  dailyLog: { date: string; words: number }[];
}

// ── Reading ───────────────────────────────────────────────────
export interface TFNGQuestion {
  id:          number;
  text:        string;
  answer:      'TRUE' | 'FALSE' | 'NOT GIVEN';
  explanation: string;
}

export interface HeadingItem { code: string; text: string; }
export interface HeadingQuestion { id: number; paragraph: string; answer: string; }

export interface MCOption { code: string; text: string; }
export interface MCQuestion {
  id:          number;
  text:        string;
  options:     MCOption[];
  answer:      string;
  explanation: string;
}

export interface SentenceQuestion {
  id:     number;
  before: string;
  after:  string;
  answer: string;
}

export type ReadingGroup =
  | { type: 'tfng';              title: string; instruction: string; questions: TFNGQuestion[] }
  | { type: 'matching_headings'; title: string; instruction: string; headings: HeadingItem[]; questions: HeadingQuestion[] }
  | { type: 'multiple_choice';   title: string; instruction: string; questions: MCQuestion[] }
  | { type: 'sentence_completion'; title: string; instruction: string; questions: SentenceQuestion[] };

export interface Passage {
  id:             number;
  title:          string;
  topic:          string;
  timeLimit:      number;   // seconds
  source?:        string;
  paragraphs:     { label: string; text: string }[];
  questionGroups: ReadingGroup[];
}

export interface ReadingTestSet {
  id:       number;
  label:    string;
  passages: Passage[];
}

// ── Listening ─────────────────────────────────────────────────
export interface FormField {
  id?:     number;
  label:   string;
  answer?: string;
  given?:  string;   // pre-filled value shown to user
  hint?:   string;
}

export interface NoteQuestion {
  id:      number;
  before:  string;
  after:   string;
  answer:  string;
  hint?:   string;
}

export type ListeningGroup =
  | { type: 'form_completion'; title: string; instruction: string; formTitle: string; fields: FormField[] }
  | { type: 'multiple_choice'; title: string; instruction: string; questions: MCQuestion[] }
  | { type: 'note_completion'; title: string; instruction: string; noteTitle: string; questions: NoteQuestion[] };

export interface ListeningSection {
  id:             number;
  title:          string;
  context:        string;
  timeLimit:      number;   // seconds
  globalOffset:   number;   // question number offset for full test
  script:         string;
  questionGroups: ListeningGroup[];
}

// ── Writing ───────────────────────────────────────────────────
export interface WritingTask1 {
  id:          string;
  label:       string;
  topic:       string;
  prompt:      string;
  chartDesc:   string;
  chartData:   { headers: string[]; rows: string[][] };
  modelAnswer: string;
  modelBand:   string;
  keyVocab:    [string, string][];
  structure:   { l: string; d: string }[];
}

export interface WritingTask2 {
  id:          string;
  label:       string;
  topic:       string;
  prompt:      string;
  modelAnswer: string;
  modelBand:   string;
  keyVocab:    [string, string][];
  structure:   { l: string; d: string }[];
}

export interface WritingTestSet {
  id: number;
  t1: WritingTask1;
  t2: WritingTask2;
}

// ── Speaking ──────────────────────────────────────────────────
export interface SpeakingQuestion {
  q:       string;
  answers: string[];
}

export interface SpeakingTopic {
  topic:     string;
  topicEn:   string;
  vocab:     [string, string][];
  questions: SpeakingQuestion[];
}

export interface SpeakingCueCard {
  topic:   string;
  topicEn: string;
  vocab:   [string, string][];
  title:   string;
  points:  string[];
  answers: string[];
}

export interface SpeakingData {
  part1: SpeakingTopic[];
  part2: SpeakingCueCard[];
  part3: SpeakingTopic[];
}

export interface PhraseCategory {
  cat:   string;
  items: string[];
}

// ── Skill scores (R/L practice results) ───────────────────────
export interface SkillScore {
  skill:    'reading' | 'listening';
  date:     string;       // YYYY-MM-DD
  correct:  number;
  total:    number;
  band:     string;       // e.g. "7.0"
  testType: 'practice' | 'fulltest';
}

export type SkillScoreStore = {
  reading:   SkillScore[];
  listening: SkillScore[];
};

// ── Listening test set ────────────────────────────────────────
export interface ListeningTestSet {
  id:       number;
  label:    string;
  sections: ListeningSection[];
}

// ── Speaking AI Feedback ─────────────────────────────────────
export interface SpeakingFeedback {
  band:      number;
  fc:        number;
  lr:        number;
  gra:       number;
  focus:     string;
  errors:    Array<{ original: string; correction: string; explanation: string }>;
  vocab:     Array<{ weak: string; strong: string }>;
  strengths: string;
}

export interface SpeakingHistoryEntry {
  id:       string;
  date:     string;
  part:     1 | 2 | 3;
  question: string;
  answer:   string;
  feedback: SpeakingFeedback;
}

// ── Writing AI Feedback ───────────────────────────────────────
/** What an examiner would probably give, worked out from official samples. */
export interface ExaminerEstimate {
  band:    number;
  /** The estimate is this band or higher. */
  orMore?: boolean;
  /** The bands examiners gave the `answers` official samples that got the same grade here. */
  seen?:   { low: number; high: number; answers: number };
}

export interface WritingFeedback {
  /** Claude's own band. It reads low, so show `writingBand()` from lib/skillScores instead. */
  band:      number;
  /** Absent on grades from before this was measured. */
  examiner?: ExaminerEstimate;
  ta:        number;
  cc:        number;
  lr:        number;
  gra:       number;
  focus:     string;
  errors:    Array<{ original: string; correction: string; explanation: string }>;
  vocab:     Array<{ weak: string; strong: string }>;
  structure: string;
  strengths: string;
}

export interface WritingHistoryEntry {
  id:        string;
  date:      string;
  taskType:  'task1' | 'task2';
  taskId:    string;
  taskLabel: string;
  prompt:    string;
  answer:    string;
  wordCount: number;
  feedback:  WritingFeedback;
}

// ── Navigation ────────────────────────────────────────────────
export type NavId = 'dashboard' | 'vocabulary' | 'listening' | 'reading' | 'writing' | 'speaking' | 'stats' | 'settings';
