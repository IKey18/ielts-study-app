"""Pick the ELLIPSE essays used by the grading eval. Costs nothing.

    python eval/pick-ellipse.py

Needs two files from https://github.com/scrosseye/ELLIPSE-Corpus (CC BY 4.0):
ELLIPSE_Final_github_train.csv as eval/.local/ellipse.csv, and the zip of
individual ratings as eval/.local/raters.zip (its password is published in the
corpus README). Writes the chosen ids and human scores to eval/ellipse-sample.json (committed) and the essay text to
eval/.local/ellipse.json (not committed).

Ten essays at each of six overall scores, so the sample covers the whole range
evenly. The real corpus bunches around 3, where every grader looks alike. An
evenly spread sample makes a correlation higher than it would be on the corpus
as it stands; quote it as "on a score-balanced sample".
"""
import csv, io, json, random, re, zipfile

LEVELS, PER_LEVEL, SEED = ['2', '2.5', '3', '3.5', '4', '4.5'], 10, 20261217
csv.field_size_limit(10**9)
with open('eval/.local/ellipse.csv', encoding='utf-8-sig', newline='') as f:
    rows = list(csv.DictReader(f))

def usable(r):
    words = len(r['full_text'].split())
    # 250+ words: an IELTS grader must mark a short Task 2 answer down, which
    # would measure length instead of language. No anonymisation placeholders,
    # which a grader could read as mistakes. No letters: not an essay task.
    return (250 <= words <= 450 and r['prompt'] != 'Letter to employer'
            and not re.search(r'[A-Za-z]_[A-Za-z]', r['full_text']))

pool, rng, picked = [r for r in rows if usable(r)], random.Random(SEED), []
for level in LEVELS:
    group = sorted((r for r in pool if r['Overall'] == level), key=lambda r: r['text_id_kaggle'])
    print(f'overall {level}: {len(group)} usable')
    picked += rng.sample(group, PER_LEVEL)

# Each essay was scored by two people; the corpus score combines them.
archive = zipfile.ZipFile('eval/.local/raters.zip')
raw = archive.read('ellipsis_raw_rater_scores_anon_all_essay.csv', pwd=b'ellipse_raw_data')
people = {r['text_id_kaggle']: r for r in csv.DictReader(io.StringIO(raw.decode('utf-8-sig', 'replace'), newline=''))}

SCORES = ['Overall', 'Cohesion', 'Syntax', 'Vocabulary', 'Phraseology', 'Grammar', 'Conventions']
meta = [{'id': r['text_id_kaggle'], 'topic': r['prompt'], 'words': len(r['full_text'].split()),
         **{s.lower(): float(r[s]) for s in SCORES},
         'raters': [float(people[r['text_id_kaggle']][f'Overall_{n}']) for n in (1, 2)]} for r in picked]
with open('eval/ellipse-sample.json', 'w', encoding='utf-8', newline='\n') as f:
    f.write('[\n' + ',\n'.join('  ' + json.dumps(m) for m in meta) + '\n]\n')
with open('eval/.local/ellipse.json', 'w', encoding='utf-8', newline='\n') as f:
    json.dump({r['text_id_kaggle']: r['full_text'].strip() for r in picked}, f, ensure_ascii=False, indent=1)
print(len(meta), 'essays written')
