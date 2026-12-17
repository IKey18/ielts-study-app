import type { ExaminerEstimate } from '@/types';

/**
 * What each IELTS band looks like, for the grading prompts in `grading.ts`.
 *
 * A short restatement, in our own words, of the public band descriptors
 * (Writing: May 2023, Speaking: 2025, both on ielts.org). The official text is
 * copyrighted, so it is not reproduced here. Bands below 4 are left out because
 * the app's scale starts at 4.0.
 */

const TASK_ACHIEVEMENT = `Task Achievement ("ta")
9: meets every requirement fully; lapses extremely rare.
8: covers everything relevantly; key features skilfully chosen, presented and illustrated; an occasional omission.
7: relevant and accurate, with a clear overview and sensibly grouped data; main trends or differences identified, though they could be illustrated more fully.
6: key features covered adequately and supported with figures; an overview is attempted; some detail may be wrong, missing or excessive.
5: key features not covered well enough; detail listed mechanically, perhaps without figures or the bigger picture; wrong or irrelevant material in important places.
4: few key features chosen; what is there may be irrelevant, repetitive or wrong.`;

const TASK_RESPONSE = `Task Response ("ta")
9: explores the question in depth; a full position that answers it directly; ideas fully extended and supported.
8: covers the question sufficiently; a clear, well-developed position; ideas well extended and supported, with an occasional gap.
7: covers the main parts; a clear, developed position; main ideas extended and supported, though support may over-generalise or lack focus.
6: covers the main parts, some more fully than others; a relevant position, though conclusions may be unclear or repetitive and some ideas thinly developed.
5: covers the main parts incompletely; a position whose development is not always clear; few ideas, limited or partly irrelevant.
4: answers minimally or misses the point; the position is hard to find; ideas unclear, unsupported or repetitive.`;

const WRITING_LANGUAGE = `Coherence & Cohesion ("cc")
9: effortless to follow; cohesion goes unnoticed; paragraphing skilful.
8: easy to follow; ideas in logical order; cohesion and paragraphing well managed; occasional lapses.
7: logically organised, with clear progression throughout; varied linking and reference used flexibly, if sometimes inaccurately or too often.
6: generally coherent, with a clear overall progression; linking helps but can be faulty or mechanical; paragraphing not always logical.
5: some organisation, not wholly logical; ideas can be followed but sentences are not smoothly linked; repetitive; paragraphing may be weak or missing.
4: ideas are there but without clear progression; basic connectives, often inaccurate or repeated.

Lexical Resource ("lr")
9: a wide vocabulary, precise and natural; slips extremely rare.
8: a wide vocabulary used fluently and precisely, including uncommon items; occasional slips in word choice, collocation or spelling.
7: enough range for some flexibility and precision; some less common items; a sense of style and collocation despite some misuse; only a few spelling or word-form errors.
6: adequate for the task; meaning generally clear although the range is restricted or choices imprecise; some spelling or word-form errors that do not block meaning.
5: limited; simple words may be accurate but vary little; frequent poor choices; errors noticeable and sometimes a strain on the reader.
4: basic, repetitive and inadequate for the task; wrong words or spelling may hide the meaning.

Grammatical Range & Accuracy ("gra")
9: a wide range with full control; slips extremely rare.
8: a wide range used flexibly and accurately; most sentences have no error; occasional unsystematic errors.
7: a variety of complex structures; sentences without errors are frequent; a few errors persist but do not get in the way.
6: a mix of simple and complex sentences, the complex ones less accurate; errors occur but rarely get in the way.
5: a limited, repetitive range; complex sentences are attempted but tend to go wrong; errors may be frequent and sometimes a strain on the reader.
4: a very limited range with few subordinate clauses; errors frequent and may hide the meaning.`;

export const WRITING_SCALE = {
  task1: `${TASK_ACHIEVEMENT}\n\n${WRITING_LANGUAGE}`,
  task2: `${TASK_RESPONSE}\n\n${WRITING_LANGUAGE}`,
};

export const SPEAKING_SCALE = `Fluency & Coherence ("fc")
9: fluent; topics developed fully and coherently; hesitates only over ideas.
8: fluent, with very occasional repetition or self-correction; topics developed coherently and relevantly.
7: keeps going through long turns without noticeable effort; some hesitation or self-correction that does not harm coherence; linking used flexibly.
6: willing to speak at length; coherence sometimes lost through hesitation or repetition; a range of linking, not always apt.
5: usually keeps going but relies on repetition, self-correction or simple speech; overuses certain connectives.
4: cannot keep going without noticeable pauses; links simple sentences with repeated connectives; coherence breaks down at times.

Lexical Resource ("lr")
9: total flexibility and precision; idiomatic throughout.
8: a wide vocabulary used readily on any topic; skilful with less common and idiomatic items; occasional inaccuracies; paraphrases well.
7: flexible on a variety of topics; some less common or idiomatic items despite some misuse; paraphrases well.
6: enough to talk at length; some unsuitable choices but the meaning is clear; generally paraphrases successfully.
5: enough for familiar and unfamiliar topics but with little flexibility; paraphrase does not always work.
4: enough for familiar topics; only basic meaning on others; frequent wrong choices.

Grammatical Range & Accuracy ("gra")
9: precise and accurate apart from slips a native speaker makes.
8: a wide range used flexibly; most sentences have no error; occasional slips, and a few basic errors may persist.
7: a range of structures used flexibly; sentences without errors are frequent; simple and complex sentences both work despite some errors.
6: a mix of short and complex sentences with limited flexibility; errors are frequent in complex ones but rarely get in the way.
5: basic sentences fairly accurate; complex ones limited in range and nearly always containing errors.
4: basic sentences and some short accurate phrases; few subordinate clauses; errors frequent.`;

/** IELTS rounds an average to the nearest half band, with .25 and .75 going up. */
export const overallBand = (criteria: number[]) =>
  Math.floor((criteria.reduce((a, b) => a + b, 0) / criteria.length) * 2 + 0.5) / 2;

/**
 * From Claude's Writing band to the band an examiner would probably give.
 *
 * Claude reads about one band low, and neither instructions nor another model
 * fixed it (see eval/README.md), so code corrects the result. `seen` is what
 * examiners gave the official samples that got each band. `band` is a straight
 * line fitted to the first nine samples; on eight others it cut the distance
 * from the examiner from 0.97 to 0.56 bands.
 *
 * Strong answers are the weak spot: two samples got a 6 and none got more, so
 * from 6 up the estimate only says "7.5 or higher".
 *
 * Measured for GRADING_MODEL with the present instructions: change either and
 * this has to be measured again.
 */
const ESTIMATES: Record<number, ExaminerEstimate> = {
  4:   { band: 4,   seen: { low: 4,   high: 5, answers: 2 } },
  4.5: { band: 5,   seen: { low: 4,   high: 6, answers: 4 } },
  5:   { band: 6,   seen: { low: 5,   high: 7, answers: 9 } },
  5.5: { band: 7,   seen: { low: 5.5, high: 8, answers: 3 } },
  6:   { band: 7.5, orMore: true, seen: { low: 7.5, high: 8.5, answers: 2 } },
};

export const examinerEstimate = (band: number): ExaminerEstimate | undefined =>
  band > 6 ? { band: 7.5, orMore: true } : ESTIMATES[band];
