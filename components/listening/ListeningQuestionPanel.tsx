'use client';
import type { ListeningGroup } from '@/types';
import { checkAnswer } from '@/lib/checkAnswer';

interface Props {
  groups:    ListeningGroup[];
  answers:   Record<number, string>;
  onChange:  (id: number, val: string) => void;
  submitted?: boolean;
}

export function ListeningQuestionPanel({ groups, answers, onChange, submitted = false }: Props) {
  return (
    <div className="space-y-8">
      {groups.map((g, gi) => (
        <section key={gi}>
          <p className="text-[12px] font-ui font-bold text-ink mb-1">{g.title}</p>
          <p className="text-[11px] font-ui text-ink-faint whitespace-pre-line mb-4 leading-relaxed">{g.instruction}</p>

          {/* Form Completion */}
          {g.type === 'form_completion' && (
            <div className="bg-surface border border-border rounded-xl overflow-hidden">
              <div className="bg-cbt-head text-white px-4 py-2">
                <p className="text-[12px] font-ui font-bold">{g.formTitle}</p>
              </div>
              <div className="divide-y divide-border">
                {g.fields.map((field, fi) => {
                  if (field.id === undefined) {
                    return (
                      <div key={fi} className="flex items-center px-4 py-2.5 bg-surface-alt">
                        <span className="text-[12px] font-ui text-ink-faint w-[160px] shrink-0">{field.label}</span>
                        <span className="text-[12px] font-en text-ink-faint italic">{field.given}</span>
                      </div>
                    );
                  }
                  const correct = checkAnswer(answers[field.id] ?? '', field.answer ?? '');
                  return (
                    <div key={fi} className="flex items-center px-4 py-2.5">
                      <span className="text-[11px] font-mono text-ink-faint w-5 shrink-0">{field.id}</span>
                      <span className="text-[12px] font-ui text-ink-soft w-[155px] shrink-0">{field.label}</span>
                      <div className="flex-1">
                        <input
                          type="text"
                          disabled={submitted}
                          value={answers[field.id] ?? ''}
                          onChange={e => onChange(field.id!, e.target.value)}
                          placeholder={field.hint ?? '___'}
                          className={`w-full text-[12px] font-en border-b-2 bg-transparent outline-none px-1 transition-colors
                            ${submitted
                              ? correct ? 'border-success text-success' : 'border-danger text-danger'
                              : 'border-border-strong focus:border-ink text-ink'}`}
                        />
                        {submitted && !correct && field.answer && (
                          <p className="text-[10px] font-en text-success mt-0.5">正解: {field.answer}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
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

          {/* Note Completion */}
          {g.type === 'note_completion' && (
            <div className="bg-surface border border-border rounded-xl overflow-hidden">
              <div className="bg-surface-alt px-4 py-2 border-b border-border">
                <p className="text-[11px] font-ui font-bold text-ink-soft">{g.noteTitle}</p>
              </div>
              <div className="px-4 py-3 space-y-3">
                {g.questions.map(q => {
                  const correct = checkAnswer(answers[q.id] ?? '', q.answer);
                  return (
                    <div key={q.id} className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-mono text-ink-faint shrink-0">{q.id}.</span>
                      <span className="text-[12px] font-en text-ink">{q.before}</span>
                      <input
                        type="text"
                        disabled={submitted}
                        value={answers[q.id] ?? ''}
                        onChange={e => onChange(q.id, e.target.value)}
                        placeholder={q.hint ?? '___'}
                        className={`border-b-2 bg-transparent outline-none px-1 text-center text-[12px] font-en min-w-[60px] max-w-[120px] transition-colors
                          ${submitted
                            ? correct ? 'border-success text-success' : 'border-danger text-danger'
                            : 'border-border-strong focus:border-ink text-ink'}`}
                      />
                      {q.after && <span className="text-[12px] font-en text-ink">{q.after}</span>}
                      {submitted && !correct && (
                        <span className="text-[10px] font-en text-success">→ {q.answer}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
