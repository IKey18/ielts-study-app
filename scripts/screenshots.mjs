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
  ielts_writing_history: [{
    id: 'demo-w1', date: day(-1), taskType: 'task2', taskId: 't2-1',
    taskLabel: 'Task 2 — Education', wordCount: 198,
    prompt: 'Some people believe that university education should be free for everyone. To what extent do you agree or disagree?',
    answer: [
      'It is often argued that higher education ought to be provided at no cost to students.',
      'While I accept that tuition fees deter some capable applicants, I believe that a fully',
      'free system would be difficult to sustain, and that targeted support is a better answer.',
      '',
      'Those who favour free universities point to social mobility. Education are important for',
      'society, and a student from a low-income household should not be excluded from medicine',
      'or engineering simply because of the cost. In nowadays, many students graduate with debts',
      'that shape their choices for a decade, which is hardly an efficient outcome for the country.',
      '',
      'However, universities are expensive to run, and the money has to come from somewhere.',
      'Where tuition is abolished, the burden falls on general taxation, including on people who',
      'never attend university themselves. It can bring many benefit, but it is also regressive.',
      'A means-tested grant reaches the students who actually need help at a fraction of the cost.',
      '',
      'In conclusion, although free education is an attractive principle, I would argue that',
      'well-designed financial support achieves the same goal more sustainably.',
    ].join(' ').replace(/ {2,}/g, ' '),
    feedback: {
      band: 7.0, ta: 7.0, cc: 7.0, lr: 7.5, gra: 6.5,
      focus: '主張は一貫しているが、反論への言及が薄い。',
      errors: [
        { original: 'Education are important for society.', corrected: 'Education is important for society.', explanation: 'education は不可算名詞なので単数扱い。' },
        { original: 'In nowadays, many students...', corrected: 'Nowadays, many students...', explanation: 'nowadays は副詞なので前置詞は不要。' },
        { original: 'It can bring many benefit.', corrected: 'It can bring many benefits.', explanation: 'many のあとは可算名詞の複数形。' },
      ],
      vocab: [
        { weak: 'good', strong: 'beneficial' },
        { weak: 'a lot of', strong: 'a substantial number of' },
        { weak: 'think', strong: 'contend' },
      ],
      structure: '導入・本論2段落・結論の型は守れている。本論2の具体例が一般論に留まっているので、統計や実例を1つ入れると Task Response が上がる。',
      strengths: '複文の運用が安定しており、譲歩表現（Although / While）が自然に使えている。',
    },
  }],
  ielts_speaking_history: [{
    id: 'demo-s1', date: day(-1), part: 2,
    question: 'Describe a skill you would like to learn.',
    answer: '',
    feedback: {
      band: 6.5, fc: 6.5, lr: 6.5, gra: 6.0,
      focus: '流暢さは十分。語彙の幅がやや不足。',
      errors: [], vocab: [], strengths: '2分間を言い淀みなく話し切れている。',
    },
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

  // The AI feedback is the feature that justifies the Claude bill, and it only
  // renders inside an expanded history entry.
  try {
    await page.goto(BASE + '/writing', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: '履歴' }).first().click();
    await page.waitForTimeout(500);
    await page.getByText('Task 2 — Education').first().click();
    await shoot(page, '04-writing-feedback', 1200);
  } catch {
    console.log('  – skipped 04-writing-feedback (could not open the feedback panel)');
  }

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
