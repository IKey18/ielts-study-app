'use client';
import type { ReadingGroup } from '@/types';
import { checkAnswer } from '@/lib/checkAnswer';

interface Props {
  groups:    ReadingGroup[];
  answers:   Record<number, string>;
  onChange:  (id: number, val: string) => void;
  submitted?: boolean;
}

const TFNG_OPTIONS = ['TRUE', 'FALSE', 'NOT GIVEN'] as const;

export function QuestionPanel({ groups, answers, onChange, submitted = false }: Props) {
  return (
    <div className="space-y-8">
      {groups.map((g, gi) => (
        <section key={gi}>
          <p className="text-[12px] font-ui font-bold text-ink mb-1">{g.title}</p>
          <p className="text-[11px] font-ui text-ink-faint whitespace-pre-line mb-4 leading-relaxed">{g.instruction}</p>

          {/* TRUE / FALSE / NOT GIVEN */}
          {g.type === 'tfng' && g.questions.map(q => (
            <div key={q.id} className="mb-4">
              <p className="text-[12px] font-en text-ink mb-2">
                <span className="font-bold mr-1">{q.id}.</span>{q.text}
              </p>
              <div className="flex gap-2 flex-wrap">
                {TFNG_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    disabled={submitted}
                    onClick={() => onChange(q.id, opt)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-ui font-medium border transition-colors
                      ${answers[q.id] === opt
                        ? submitted
                          ? opt === q.answer ? 'bg-success text-white border-success' : 'bg-danger text-white border-danger'
                          : 'bg-ink text-surface border-ink'
                        : submitted && opt === q.answer
                          ? 'bg-success/20 text-success border-success'
                          : 'bg-surface text-ink-soft border-border hover:border-border-strong'}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {submitted && (
                <p className="text-[11px] font-ui text-ink-faint mt-1 leading-relaxed">{q.explanation}</p>
              )}
            </div>
          ))}

          {/* Matching Headings */}
          {g.type === 'matching_headings' && (
            <>
              <div className="bg-surface-alt rounded-xl p-3 mb-4">
                <p className="text-[10px] font-ui font-bold text-ink-faint uppercase tracking-wide mb-2">List of Headings</p>
                <div className="space-y-1">
                  {g.headings.map(h => (
                    <p key={h.code} className="text-[12px] font-en text-ink-soft">
                      <span className="font-bold mr-1">{h.code}</span>{h.text}
                    </p>
                  ))}
                </div>
              </div>
              {g.questions.map(q => (
                <div key={q.id} className="flex items-center gap-3 mb-3">
                  <span className="text-[12px] font-bold text-ink w-6 shrink-0">{q.id}.</span>
                  <span className="text-[12px] font-en text-ink-soft">Paragraph {q.paragraph}</span>
                  <select
                    disabled={submitted}
                    value={answers[q.id] ?? ''}
                    onChange={e => onChange(q.id, e.target.value)}
                    className={`flex-1 text-[12px] font-en border rounded-lg px-2 py-1.5 outline-none bg-surface transition-colors
                      ${submitted
                        ? answers[q.id] === q.answer
                          ? 'border-success text-success'
                          : 'border-danger text-danger'
                        : 'border-border focus:border-border-strong text-ink'}`}
                  >
                    <option value="">— 選択 —</option>
                    {g.headings.map(h => (
                      <option key={h.code} value={h.code}>{h.code} — {h.text}</option>
                    ))}
                  </select>
                  {submitted && answers[q.id] !== q.answer && (
                    <span className="text-[11px] font-mono text-success shrink-0">→ {q.answer}</span>
                  )}
                </div>
              ))}
            </>
          )}

          {/* Multiple Choice */}
          {g.type === 'multiple_choice' && g.questions.map(q => (
            <div key={q.id} className="mb-5">
              <p className="text-[12px] font-en text-ink mb-2">
                <span className="font-bold mr-1">{q.id}.</span>{q.text}
              </p>
              <div className="space-y-1.5">
                {q.options.map(opt => (
                  <button
                    key={opt.code}
                    disabled={submitted}
                    onClick={() => onChange(q.id, opt.code)}
                    className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-lg border text-left transition-colors
                      ${answers[q.id] === opt.code
                        ? submitted
                          ? opt.code === q.answer ? 'bg-success/10 border-success text-success' : 'bg-danger/10 border-danger text-danger'
                          : 'bg-ink text-surface border-ink'
                        : submitted && opt.code === q.answer
                          ? 'bg-success/10 border-success text-success'
                          : 'bg-surface border-border hover:border-border-strong text-ink'}`}
                  >
                    <span className="text-[11px] font-bold shrink-0 mt-0.5">{opt.code}</span>
                    <span className="text-[12px] font-en">{opt.text}</span>
                  </button>
                ))}
              </div>
              {submitted && (
                <p className="text-[11px] font-ui text-ink-faint mt-1.5 leading-relaxed">{q.explanation}</p>
              )}
            </div>
          ))}

          {/* Sentence Completion */}
          {g.type === 'sentence_completion' && g.questions.map(q => {
            const isCorrect = checkAnswer(answers[q.id] ?? '', q.answer, 'sentence_completion');
            return (
              <div key={q.id} className="mb-4">
                <p className="text-[12px] font-bold text-ink mb-1.5">{q.id}.</p>
                <p className="text-[12px] font-en text-ink leading-relaxed">
                  {q.before}{' '}
                  <input
                    type="text"
                    disabled={submitted}
                    value={answers[q.id] ?? ''}
                    onChange={e => onChange(q.id, e.target.value)}
                    placeholder="___"
                    className={`inline-block border-b-2 bg-transparent outline-none px-1 text-center min-w-[80px] font-en transition-colors
                      ${submitted
                        ? isCorrect
                          ? 'border-success text-success'
                          : 'border-danger text-danger'
                        : 'border-border-strong focus:border-ink text-ink'}`}
                  />{' '}{q.after}
                </p>
                {submitted && !isCorrect && (
                  <p className="text-[11px] font-en text-success mt-1">正解: {q.answer}</p>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
