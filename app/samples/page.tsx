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
          <Fact label="採点結果">1回だけ採点した Claude の出力を、手直しせずに載せています。Writing の推定バンドは、AI の点からアプリが計算したものです。</Fact>
          <Fact label="モデル"><span className="font-mono">{model}</span>（{gradedOn.replaceAll('-', '/')} に採点）</Fact>
        </dl>

        <nav className="flex gap-2 mb-10">
          <JumpLink href="#writing" band={`推定 ${writingBandText(writing.feedback)}`}>Writing</JumpLink>
          <JumpLink href="#speaking" band={`Band ${speaking.feedback.band.toFixed(1)}`}>Speaking</JumpLink>
        </nav>

        <section id="writing" className="scroll-mt-6 mb-14">
          <SampleHeading>Writing — Task 2</SampleHeading>
          <TextCard label="問題">{writing.prompt}</TextCard>
          <TextCard label="解答例">{writing.answer}</TextCard>
          <ResultHeading />
          <WritingFeedbackPanel feedback={writing.feedback} />
          <DeveloperNotes>
            <li>
              推定バンドの「7.5以上」は高すぎるおそれがあります。この解答は、バンド6前後の人がしやすい誤りを入れて書いたものです。AI の点の 6.5 は、補正に使った公式の答案17本のどれにも付かなかった点なので、この推定を裏づける答案がありません。
            </li>
            <li>
              指摘は最大3つなので、ほかの誤りは出ていません。たとえば <En>regretted about it</En> は <En>regretted it</En>、<En>had a time</En> は <En>had time</En> が正しい形です。
            </li>
            <li>
              <En>informations</En> は文法の誤りですが、「要修正」ではなく語彙の提案に入っています。
            </li>
          </DeveloperNotes>
        </section>

        <section id="speaking" className="scroll-mt-6">
          <SampleHeading>Speaking — Part {speaking.part}</SampleHeading>
          <TextCard label="問題">
            {`${speaking.question}\n\nYou should say:\n${speaking.points.map(p => `• ${p}`).join('\n')}`}
          </TextCard>
          <TextCard label="解答例（話し言葉の原稿）">{speaking.answer}</TextCard>
          <ResultHeading />
          <SpeakingFeedbackPanel feedback={speaking.feedback} />

          <DeveloperNotes>
            <li>
              3つ目の指摘は誤りです。<En>the thing I remember the most</En> は正しい英語です。
            </li>
            <li>
              1つ目は、修正文は正しいのに解説が違います。<En>had died</En> は「バスが行った後に切れた」ではなく、「その時にはもう切れていた」という意味です。
            </li>
            <li>
              2つ目の修正文は、前の語から続けて <En>a trip I took to Kanazawa</En> と読むと正しい形です。ただし、直す理由は動詞の繰り返しではなく、<En>take a trip</En> と言うからです。
            </li>
          </DeveloperNotes>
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
      {children} <span className="font-mono text-ink">{band}</span>
    </a>
  );
}

/** Our own commentary on this one result, kept visibly apart from what Claude wrote. */
function DeveloperNotes({ children }: { children: React.ReactNode }) {
  return (
    <aside className="mt-4 border border-dashed border-border-strong rounded-2xl p-4">
      <p className="text-[12px] font-jp font-semibold text-ink mb-2">この採点で気をつける点（開発者の注記）</p>
      <ul className="list-disc pl-5 space-y-1.5 text-[12px] font-jp text-ink-soft leading-relaxed">{children}</ul>
    </aside>
  );
}

function En({ children }: { children: string }) {
  return <span className="font-en">{children}</span>;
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
