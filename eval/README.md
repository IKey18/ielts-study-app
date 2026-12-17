# Grading eval

How far can the app's AI grades be trusted? This folder measures the grader the
site uses, with the same request (`writingRequest` / `speakingRequest` in
`lib/grading.ts`), on answers whose quality is already known.

## The answers

| Set | Answers | What it can show |
|---|---|---|
| Official IELTS Writing samples with examiner bands | 9 (2 Task 1, 7 Task 2) | Distance from the real band |
| [ELLIPSE](https://github.com/scrosseye/ELLIPSE-Corpus) learner essays, each scored by two people (CC BY 4.0) | 60, ten at each of six score levels | Whether better essays get better grades |
| Speaking answers written for this eval: 15 planted mistakes in five, none in the sixth | 6 | Whether mistakes are found, and whether correct English is left alone |
| Task 1 answers written for this eval: 6 wrong figures in two, none in the third | 3 (v2 only) | Whether the figures are checked |

## Results, 17 December 2026 (`claude-sonnet-5`, effort medium)

`baseline` is the grader as it was. `v2` is the grader now in `lib/grading.ts`.

| Question | baseline (3 rounds) | v2 (2 rounds) |
|---|---|---|
| Mean distance from the examiner, official samples | 1.06 bands | **1.06 bands: no better** |
| Average direction | 0.83 too low | 0.94 too low |
| Highest Writing band given (samples go up to 8.5) | 6 | 6.5 |
| Rank agreement with one human rater (the two raters: 0.72) | 0.77 | 0.78 |
| Two grades of the same answer are identical | 86% | **67%: worse** (never more than half a band apart) |
| Planted Speaking mistakes found | 42 of 45 | 30 of 30 |
| "Mistakes" reported in the Speaking answer that has none | 3 every time | 1 in two rounds |
| Wrong Task 1 figures found | could not be checked | 12 of 12, with 1 needless correction |
| Overall band not the average of its criteria | 5 of 225 | 0, now done in code |
| Corrections quoting words that are not in the answer | 2 of 668 | 9 of 441: worse, so code now drops them |
| Vocabulary advice doing the same | 31 of 672 | 14 of 440, now dropped too |
| Cost and time on the site | $0.011, about 10 s | $0.015, about 9 s |

For scale, a "grader" that always answers 6 is 1.28 bands from the examiner. The
95% interval for the distance is 0.61–1.56 (baseline) and 0.53–1.67 (v2).

**The order is right and the corrections are better. The band is still too low for
good answers.** Official samples at 7.5, 8 and 8.5 got 5.5 to 6.

### What changed in v2

- The prompt describes each band (`lib/rubric.ts`, our own wording) instead of
  saying "be strict; do not inflate".
- The app sends the Task 1 figures. Before, the grader could not check them.
- "Up to three" mistakes instead of three, and only real ones.
- Code works out the overall band and drops corrections that misquote the answer.

### Tried and not kept

None of these moved the nine official samples. The first two were tried on them once.

| Change | Mean distance |
|---|---|
| Telling the grader how lenient examiners are in practice, from their published comments | 1.06 |
| More thinking (effort high), with the text above, at about twice the cost | 1.06 |
| Stretching the bands in code, fitted to eight samples and tested on the ninth | 0.78, but it turns 6.5 into 9 |

So this model's idea of a Band 8 does not shift with instructions. It gives the app's
own polished model answers 7 to 8.5, so it can use the top of the scale; it seems to
save it for near-native English, where examiners accept a dozen small slips.

### Would another model do better?

The nine samples had been used to choose between versions, so eight more official
answers (bands 5 to 7) were kept unread until one candidate was fixed. The candidate,
the best of five set-ups on the nine, shows the grader the official samples with their
bands and makes it write down a comparison first.

| Grader | Nine practice answers | Eight unread answers | Cost per grade |
|---|---|---|---|
| Sonnet 5 (v2, in use) | 1.06 | 0.97 | $0.013 |
| Candidate: Sonnet 5 with reference answers | **0.72** | **0.91** | $0.030 |
| Sonnet 5.5 | 1.17 | 1.00 | $0.013 |
| Opus 5.5 | 1.00 | 0.75 | $0.035 |
| Always answering 6 | 1.28 | 0.63 | |

(Mean distance from the examiner, in bands. Sonnet 5 and the candidate graded the eight
twice; the two 5.5 models once, after the candidate's result was known. Every band is in
[`results/models.json`](results/models.json).)

- **The candidate was not adopted.** Most of its gain on the nine did not carry over to
  answers it had not been chosen on, and it costs more than twice as much.
- **No model fixes the level.** All of them are 0.8 to 1.1 bands low over the 17 answers,
  and none of the three gave more than 6, including to the 7.5, 8 and 8.5. Opus 5.5 is
  0.13 closer than Sonnet 5 (95% interval 0.01 to 0.29) at 2.7 times the cost.
- **A correction in code did carry over.** The one fitted to the nine before the eight
  were opened (4.5→5, 5→6, 5.5→7, 6→8) is 0.56 from the examiner on the eight, against
  0.97 uncorrected. On answers this close together, always saying 6 does nearly as well
  (0.63), and above a raw 6 there are no exam answers to fit it to.

### What the app shows

For Writing, the app shows an estimate of the examiner's band, with Claude's own band
and the evidence in smaller print under it. The four criteria stay as Claude gave them.

| Claude says | Estimate | Examiners gave | Answers |
|---|---|---|---|
| 4 | 4 | 4 to 5 | 2 |
| 4.5 | 5 | 4 to 6 | 4 |
| 5 | 6 | 5 to 7 | 9 |
| 5.5 | 7 | 5.5 to 8 | 3 |
| 6 | 7.5 or higher | 7.5 to 8.5 | 2 |
| 6.5 to 9 | 7.5 or higher | no answers | 0 |

(An answer whose two grades differed counts in two rows.)

The line fitted to the first nine answers and the line fitted to all 17 give the same
estimates up to 5.5. Over the 17 the distance falls from 1.01 to 0.59; on the eight that
took no part in the fit, from 0.97 to 0.56.

What to keep in mind:

- It rests on 17 answers, and on two or three of them for every strong grade.
- It doubles the wobble. Claude's band moves by half a band on about a third of repeat
  grades, and the estimate then moves by up to a whole band.
- It is a correction for this model and these instructions only. The table is in
  `lib/rubric.ts`; tests check it against `results/models.json`, and another fails if
  the grading model changes without a new measurement.
- Grades saved before this keep their old band and are marked 補正前. Speaking is not
  corrected, because there is nothing to fit it to.

### Corrections, read one by one

All 203 Writing corrections from the first round of each version were read against the
essays by Claude Opus 5.5, not by a person.

- baseline: three would mislead a learner (one stated the opposite of the chart's
  figures, one said personal examples do not belong in an IELTS essay, one marked a
  correct sentence wrong). Six more were not language mistakes.
- v2: none found that would mislead. Five were not language mistakes; code now drops
  three of them.

The Japanese explanations were not scored separately. Some are muddled, and one in
baseline gives a wrong rule (it calls "debate" uncountable).

## Limits

- 17 official samples is a small number, and the publisher of the first nine says they "should not
  be regarded as definitive examples" of a band. The intervals are wide for that reason.
- Five of the nine and all of the eight are handwritten and were typed out for this eval.
  Three are hard to read; where a letter was unclear the correct spelling was assumed.
- The eight are from a 2007 booklet, before the current band descriptors.
- Official samples are widely copied online, so any of these models may have seen them.
- The six official Task 1 samples were graded without figures, because the original
  chart's values could not be confirmed.
- ELLIPSE writers are US secondary-school students and the scale is 1–5, not IELTS
  bands, so it is used for order only. The corpus names each topic but not the exact
  question. Spreading the sample evenly over the scores makes agreement look higher
  than it would on the corpus as it stands, for the human raters as well.
- No Speaking answers with official bands were found, so Speaking bands are untested.
- v2 was stopped after two rounds: a third could not have changed the conclusion.

## Running it

    python eval/pick-ellipse.py                                      # free; needs two files, see the script
    node --env-file=.env.local eval/run.mjs batch 1 --run v2 --dry   # free
    node --env-file=.env.local eval/run.mjs dev --run v2             # spends credit
    node --env-file=.env.local eval/run.mjs batch 1 --run v2         # spends credit, half price
    node eval/analyze.mjs --run v2                                   # free

To try another set-up on the official answers (spends credit, full price):

    node --env-file=.env.local eval/run.mjs dev --run <name> --set official --model claude-opus-5-5
    node --env-file=.env.local eval/run.mjs dev --run <name> --set official --anchors --place

`--set heldout` grades the eight. They have been used once now, so the next candidate
needs new ones.

`eval/.local/` is not committed. It holds the official samples, which are not ours
to republish, and the model's raw output about them. `eval/results/` has the scores.
