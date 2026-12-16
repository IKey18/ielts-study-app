/**
 * Grade the two showcase answers once and save what Claude returned.
 *
 *   npm run dev                      # in one terminal, no AUTH_SECRET set
 *   node scripts/grade-samples.mjs   # two paid API calls
 *
 * AI grading is limited to the owner, so a visitor to the live site can never
 * see it run. `/samples` shows them this saved output instead: the page reads a
 * file, so opening it costs nothing and cannot reach the API.
 *
 * The output is written exactly as the route returned it. Do not hand-edit it;
 * the page tells visitors it is unedited. Re-running spends credit and replaces
 * the published sample, so it needs `--force` once the file exists.
 */
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { TASK2_LIST } from '../data/writing.ts';
import { SPEAKING_DATA } from '../data/speaking.ts';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const OUT  = 'data/grading-samples.json';

if (existsSync(OUT) && !process.argv.includes('--force')) {
  console.error(`${OUT} already exists. Pass --force to spend API credit and replace it.`);
  process.exit(1);
}

/*
 * Both answers were written for this page, with the kind of mistakes a Japanese
 * learner around band 6 makes. They are not a real candidate's work.
 */
const ESSAY = `Nowadays, many young people choose to take a year off before they enter university. While this choice has some drawbacks, I believe that the advantages are greater than the disadvantages.

On the one hand, there are several problems with taking a gap year. First of all, students may lose their habit of studying. If they do not open a textbook for twelve months, it is difficult for them to come back to academic life, and some of them decide not to go to university at all. In addition, travelling abroad cost a lot of money. Families which have low income cannot support their children for a whole year, so the gap year can makes the difference between rich and poor students bigger.

On the other hand, I think working or travelling gives young people more important benefits. The main reason is that they can learn about the real society. For example, a student who worked at a restaurant for one year will understand how hard it is to earn money, and he will become more responsible person. This kind of experience cannot be learned from school. Moreover, students can think about their future carefully. Many of my friends chose their major without thinking and they regretted about it later. If they had a time to try different things, they would have chosen a suitable subject and studied with stronger motivation.

In conclusion, although a gap year may have negative influence on study habits and family budget, I believe that it has more advantages because young people can become mature and find what they really want to do. Therefore, schools should give more informations about this option to students.`;

const TALK = `I'd like to talk about a trip I went to Kanazawa, um, about two years ago. I went there with my two friends from high school. We took the shinkansen from Tokyo and it took about two and a half hours, so it was very convenient.

We stayed there for two nights. On the first day we visited Kenrokuen, which is a very famous garden, and it was snowing, so the view was, how can I say, really beautiful. I took many many pictures. And on the second day we went to the fish market and I ate a seafood bowl. It was a little bit expensive, but it was the most delicious seafood I have ever eaten in my life.

The reason why it was memorable is, um, we got lost in the night. We wanted to go back to our hotel but the last bus was already gone, and my phone's battery was died. So we walked for one hour in the snow. At that time I was really tired and cold, but we were talking and laughing all the way, and now it is the thing I remember the most. Actually, my friends are very busy now because they started to work, so we can't meet often. So I think that trip was special for me.`;

async function grade(path, body) {
  const started = Date.now();
  const res = await fetch(BASE + path, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', Origin: BASE },
    body:    JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${path} answered ${res.status}: ${JSON.stringify(json)}`);
  console.log(`  ✓ ${path} — band ${json.band} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
  return json;
}

const task = TASK2_LIST.find(t => t.id === 't2-2');
const card = SPEAKING_DATA.part2.find(c => c.topicEn === 'A Memorable Trip');
const model = (await readFile('lib/grading.ts', 'utf8')).match(/GRADING_MODEL = '([^']+)'/)[1];

const [writing, speaking] = await Promise.all([
  grade('/api/writing/grade', { essay: ESSAY, taskType: 'task2', prompt: task.prompt }),
  grade('/api/speaking/grade', { part: 2, qaPairs: [{ question: card.title, answer: TALK }] }),
]);

await writeFile(OUT, JSON.stringify({
  model,
  gradedOn: new Date().toLocaleDateString('sv-SE'),
  writing:  { taskId: task.id, prompt: task.prompt, answer: ESSAY, feedback: writing },
  speaking: { part: 2, topic: card.topicEn, question: card.title, points: card.points, answer: TALK, feedback: speaking },
}, null, 2) + '\n');
console.log(`  ✓ ${OUT}`);
