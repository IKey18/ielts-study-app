/**
 * Capture the README screenshots.
 *
 *   npm run dev            # in one terminal
 *   node scripts/screenshots.mjs
 *
 * The app keeps study data in localStorage, so an untouched browser shows every
 * counter at zero — accurate, and useless as a picture of what the app does.
 * Seeding a fortnight of plausible study first makes the shots show the screens
 * as they actually look in use, and makes them reproducible: same data, same
 * dates relative to today, same images every run.
 */
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const OUT  = 'docs/screenshots';

const day = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * Real entries from the vocabulary file, carried far enough to look studied.
 *
 * Built from the actual data rather than invented, so the shots show real
 * words, meanings and examples — and so each card keeps the id `initCards`
 * would give it. Making up ids would collide with the untouched cards and
 * duplicate React keys.
 */
const PROGRESS = [
  // word          state        interval reps lapses
  ['withdraw',    'mastered',   30, 9, 0],
  ['exploration', 'mastered',   24, 8, 1],
  ['equality',    'review',      9, 5, 0],
  ['ambitious',   'review',      6, 4, 1],
  ['grasp',       'review',      4, 3, 0],
  ['harsh',       'learning',    1, 2, 1],
  ['coherent',    'learning',    1, 1, 0],
  ['inevitable',  'review',     12, 6, 2],
  ['sustain',     'mastered',   21, 7, 0],
];

const RAW = JSON.parse(await readFile('data/vocabulary-data.json', 'utf8'));
const SAMPLES = JSON.parse(await readFile('data/grading-samples.json', 'utf8'));

const studied = PROGRESS.flatMap(([word, state, interval, reps, lapses]) => {
  const index = RAW.findIndex(e => e.word.toLowerCase() === word);
  if (index === -1) return [];
  const e = RAW[index];
  return [{
    id: index + 1,
    word: e.word, meaning: e.meaning, level: e.level ?? 'Academic',
    pos: e.pos ?? '', ipa: e.ipa ?? '', example: e.example ?? '',
    example_ja: e.example_ja ?? '', synonyms: e.synonyms ?? [],
    frequency: e.frequency ?? 3, collocations: e.collocations ?? [],
    topic: e.topic ?? '', note: e.note ?? '',
    state, ease: 2.5, interval, due: day(state === 'learning' ? 0 : -1), reps, lapses,
  }];
});

const seed = {
  theme: 'light',
  ielts_user: {
    name: '', targetScore: 7.5, targetDate: day(64), dailyMins: 25, dailyNewWords: 20,
    streak: 14, lastStudyDate: day(0), doneToday: 18, recentAccuracy: 0.78,
    srsMode: 'anki',
    reminders: { morning: true, morningTime: '07:30', night: true, nightTime: '22:30', noon: false },
    dailyLog: Array.from({ length: 14 }, (_, i) => ({
      date: day(i - 13),
      words: [12, 20, 18, 25, 0, 22, 30, 16, 24, 20, 28, 14, 26, 18][i],
    })),
  },
  ielts_cards: studied,
  ielts_skill_scores: {
    reading: [
      { skill: 'reading', date: day(-11), correct: 26, total: 40, band: '6.0', testType: 'fulltest' },
      { skill: 'reading', date: day(-6),  correct: 29, total: 40, band: '6.5', testType: 'fulltest' },
      { skill: 'reading', date: day(-2),  correct: 32, total: 40, band: '7.0', testType: 'fulltest' },
    ],
    listening: [
      { skill: 'listening', date: day(-9), correct: 28, total: 40, band: '6.5', testType: 'fulltest' },
      { skill: 'listening', date: day(-3), correct: 31, total: 40, band: '7.0', testType: 'fulltest' },
    ],
  },
  // Grades are never invented: these are what Claude returned for the sample
  // answers (see scripts/grade-samples.mjs).
  ielts_writing_history: [{
    id: 'demo-w1', date: day(-1), taskType: 'task2', taskId: SAMPLES.writing.taskId,
    taskLabel: 'Task 2 — B', wordCount: SAMPLES.writing.answer.trim().split(/\s+/).length,
    prompt: SAMPLES.writing.prompt, answer: SAMPLES.writing.answer, feedback: SAMPLES.writing.feedback,
  }],
  ielts_speaking_history: [{
    id: 'demo-s1', date: day(-1), part: SAMPLES.speaking.part,
    question: SAMPLES.speaking.question, answer: SAMPLES.speaking.answer, feedback: SAMPLES.speaking.feedback,
  }],
};

const shots = [
  { name: '01-dashboard',  path: '/dashboard' },
  { name: '02-vocabulary', path: '/vocabulary' },
  { name: '03-stats',      path: '/stats' },
];

async function shoot(page, name, waitFor) {
  if (waitFor) await page.waitForTimeout(waitFor);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('  ✓', `${OUT}/${name}.png`);
}

const run = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();

  const desktop = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    locale: 'ja-JP',
    colorScheme: 'light',
  });
  await desktop.addInitScript(data => {
    for (const [k, v] of Object.entries(data)) {
      localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }, seed);

  const page = await desktop.newPage();
  console.log('desktop');
  for (const { name, path } of shots) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await shoot(page, name, 1200);
  }

  // The AI feedback is the feature that justifies the Claude bill. `/samples`
  // is where a visitor sees it, so the README shows the same page.
  await page.goto(BASE + '/samples', { waitUntil: 'networkidle' });
  await page.locator('#writing h3').evaluate(el => el.scrollIntoView());
  await shoot(page, '04-writing-feedback', 1200);

  // The flashcard is the screen the app is really about, and it only exists
  // once a session has been started.
  try {
    await page.goto(BASE + '/vocabulary', { waitUntil: 'networkidle' });
    await page.getByText('練習', { exact: true }).first().click();
    await page.waitForTimeout(600);
    await page.getByRole('button', { name: /開始|スタート|始める/ }).first().click();
    await page.waitForTimeout(600);
    // Flip to the answer side: the front is just the word, the back is where
    // the meaning, the example and the grading buttons live.
    await page.keyboard.press('Space');
    await shoot(page, '05-flashcard', 1200);
  } catch {
    console.log('  – skipped 05-flashcard (could not reach the session screen)');
  }

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: 'ja-JP',
    colorScheme: 'dark',
  });
  await mobile.addInitScript(data => {
    for (const [k, v] of Object.entries(data)) {
      localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }, { ...seed, theme: 'dark' });

  const phone = await mobile.newPage();
  console.log('mobile');
  await phone.goto(BASE + '/dashboard', { waitUntil: 'networkidle' });
  await shoot(phone, '06-mobile-dark', 1200);

  await browser.close();
};

run().catch(err => { console.error(err); process.exit(1); });
