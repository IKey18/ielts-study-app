import type { Metadata } from 'next';
import { GRADING_SAMPLES } from '@/data/gradingSamples';
import { WritingFeedbackPanel } from '@/components/writing/WritingFeedbackPanel';
import { SpeakingFeedbackPanel } from '@/components/speaking/SpeakingFeedbackPanel';
import { writingBandText } from '@/lib/skillScores';

export const metadata: Metadata = {
  title: 'AI採点サンプル — IELTS Study',
  description: 'IELTS の Writing と Speaking を Claude が採点した実際の結果',
};

export default function SamplesPage() {
  const { model, gradedOn, writing, speaking } = GRADING_SAMPLES;

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-[22px] font-ui font-bold text-ink mb-1">AI採点サンプル</h1>
        <p className="text-[13px] font-jp text-ink-soft leading-relaxed mb-4">
          AI採点はオーナー専用なので、実際の採点結果を保存して載せています。このページを開いても採点は実行されません。
        </p>

        <dl className="bg-surface border border-border rounded-2xl p-4 mb-5 space-y-2 text-[12px] font-jp">
          <Fact label="解答">このページのために用意した例文です。日本人学習者によくある誤りをわざと入れています。</Fact>
          <Fact label="採点結果">Claude の出力を手直しせずに載せています。</Fact>
          <Fact label="モデル"><span className="font-mono">{model}</span>（{gradedOn.replaceAll('-', '/')} に採点）</Fact>
        </dl>

        <nav className="flex gap-2 mb-10">
          <JumpLink href="#writing" band={writingBandText(writing.feedback)}>Writing</JumpLink>
          <JumpLink href="#speaking" band={speaking.feedback.band.toFixed(1)}>Speaking</JumpLink>
        </nav>

        <section id="writing" className="scroll-mt-6 mb-14">
          <SampleHeading>Writing — Task 2</SampleHeading>
          <TextCard label="問題">{writing.prompt}</TextCard>
          <TextCard label="解答例">{writing.answer}</TextCard>
          <ResultHeading />
          <WritingFeedbackPanel feedback={writing.feedback} />
        </section>

        <section id="speaking" className="scroll-mt-6">
          <SampleHeading>Speaking — Part {speaking.part}</SampleHeading>
          <TextCard label="問題">
            {`${speaking.question}\n\nYou should say:\n${speaking.points.map(p => `• ${p}`).join('\n')}`}
          </TextCard>
          <TextCard label="解答例（話し言葉の原稿）">{speaking.answer}</TextCard>
          <ResultHeading />
          <SpeakingFeedbackPanel feedback={speaking.feedback} />

          {/* Our own commentary, kept visibly apart from what Claude wrote. */}
          <aside className="mt-4 border border-dashed border-border-strong rounded-2xl p-4">
            <p className="text-[12px] font-jp font-semibold text-ink mb-2">この採点で正しくなかった点（開発者の注記）</p>
            <ul className="list-disc pl-5 space-y-1.5 text-[12px] font-jp text-ink-soft leading-relaxed">
              <li>
                3つ目の修正文は英語として誤りです。正しくは
                <span className="font-en"> a trip I took to Kanazawa </span>で、解説文のほうが合っています。
              </li>
              <li>
                語彙の提案は <span className="font-en">very beautiful</span> などを引用していますが、解答にその表現はありません（実際は <span className="font-en">really beautiful</span> など）。
              </li>
            </ul>
          </aside>
        </section>
      </div>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="w-16 shrink-0 text-ink-faint">{label}</dt>
      <dd className="text-ink leading-relaxed">{children}</dd>
    </div>
  );
}

function JumpLink({ href, band, children }: { href: string; band: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="text-[12px] font-ui font-semibold text-ink-soft bg-surface-alt rounded-lg px-4 py-1.5 hover:text-ink transition-colors"
    >
      {children} <span className="font-mono text-ink">Band {band}</span>
    </a>
  );
}

function SampleHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-[17px] font-ui font-bold text-ink mb-4">{children}</h2>;
}

function ResultHeading() {
  return <h3 className="text-[14px] font-jp font-semibold text-ink mt-8 mb-3">Claude の採点結果</h3>;
}

function TextCard({ label, children }: { label: string; children: string }) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-4 mb-3">
      <p className="text-[11px] font-jp text-ink-faint mb-2">{label}</p>
      <p className="text-[13px] font-en text-ink leading-relaxed whitespace-pre-line">{children}</p>
    </div>
  );
}
