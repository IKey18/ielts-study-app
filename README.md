# IELTS Study App

自分の IELTS スコアアップのために作った、4技能統合の自己学習アプリです。
英語学習 → 学習アプリ開発 という流れで作りました。

---

## 主な機能

| 機能 | 詳細 |
|------|------|
| **単語 SRS** | 2,800語超の Academic / C1 / C2 語彙を Modified SM-2（Anki方式）で管理。シンプル/Ankiモード切替可 |
| **Reading** | 8パッセージ + フルテスト3本（60分タイマー）。True/False/NG・見出し選択・多択・空欄補充 |
| **Listening** | 8セクション + フルテスト2本（40分タイマー）。フォーム記入・多択・ノート記入 + Web Speech API TTS |
| **Writing** | Task 1 / Task 2 練習 + フルテスト3本（60分）+ **Claude API による AI 採点**（4基準・誤り指摘・語彙提案） |
| **Speaking** | Part 1 / 2 / 3 練習 + モデル解答 TTS 再生 + **Claude API による AI 採点** |
| **Dashboard** | 連続日数・予測 Overall バンドスコア・習得済み語数・週次グラフ |
| **Stats** | 技能別バンド推移・Overall推定・語彙進捗・14日間学習量 |

---

## 技術スタック

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4**（`@theme {}` によるCSS-firstトークン管理）
- **React 19**
- **Claude API**（`@anthropic-ai/sdk`）— Writing / Speaking の AI 採点
  - モデル: **Claude Sonnet 5**（adaptive thinking, `effort: medium`）
  - **structured output**（Zod スキーマ）で採点 JSON の形をサーバー側で保証 — regex 抽出なし
- **Auth.js v5**（Google ログイン）— AI 採点は `ALLOWED_EMAILS` のアカウントのみ（オーナーの API クレジット保護）
- **PWA** — `manifest.webmanifest` + アイコン。スマホの「ホーム画面に追加」でアプリとして起動
- **Web Speech API** — Listening 音声再生（話者ごとに声を変えて再生）/ Speaking 録音 + ライブ転写
- **localStorage** — `useSyncExternalStore` ベースの購読可能ストア。他タブの変更も即反映
- **SRS アルゴリズム** — Modified SM-2（ease factor / interval / lapse管理）
- **Vitest** — 採点判定・SRS・スコア計算・認証ゲートの単体テスト（`npm run verify` で typecheck + lint + test）

---

## ローカル起動

```bash
git clone <repo>
cd ielts-app
npm install
cp .env.local.example .env.local   # ANTHROPIC_API_KEY だけ設定すれば動く
npm run dev
# → http://localhost:3000
```

ローカルでは **`AUTH_SECRET` を設定しなければ認証はスキップ**され、ログインなしで AI 採点まで使える（自分の学習用途）。本番では `NODE_ENV=production` のため必ず認証が有効になる。

### 環境変数

| 変数 | 必須 | 用途 |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ | Writing / Speaking の AI 採点 |
| `AUTH_SECRET` | 本番のみ | Auth.js のセッション署名。`npx auth secret` で生成 |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | 本番のみ | Google OAuth クライアント |
| `ALLOWED_EMAILS` | 本番のみ | AI 採点を許可する Google アカウント（カンマ区切り）。空なら誰も使えない |
| `AUTH_URL` | 本番のみ | 正規オリジン（例 `https://your-app.vercel.app`）。デプロイ個別 URL 経由でも redirect_uri を固定する |
| `DATABASE_URL` | 任意 | 端末間同期用の Postgres。未設定なら同期機能だけが無効になり、他は従来どおり動く |

### 品質チェック

```bash
npm run verify   # tsc --noEmit → eslint → vitest
npm run test:coverage
```

---

## ディレクトリ構成

```
ielts-app/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # AppShell（サイドバー + モバイルBottomNav）
│   ├── dashboard/          # ダッシュボード
│   ├── vocabulary/         # 単語SRS（フラッシュカード / 単語リスト）
│   ├── reading/            # リーディング演習 + フルテスト
│   ├── listening/          # リスニング演習 + フルテスト
│   ├── writing/            # Writing 練習 + フルテスト + 履歴
│   ├── speaking/           # Speaking Part 1-3 + フレーズ集
│   ├── stats/              # 技能別スコア・進捗
│   ├── settings/           # ユーザー設定・リセット
│   └── api/
│       ├── writing/grade/  # POST /api/writing/grade — AI採点 (stream)
│       └── speaking/grade/ # POST /api/speaking/grade — AI採点 (stream)
├── components/
│   ├── layout/             # AppShell, サイドバー, BottomNav
│   ├── ui/                 # Btn, Card, Chip, ProgressBar, Toggle, ...
│   ├── vocabulary/         # FlashcardSession, WordList, WordDetail
│   ├── reading/            # ReadingHome, ReadingSession, FullTestSession, ...
│   ├── listening/          # ListeningHome, ListeningSession, ListeningFullTest, ...
│   ├── writing/            # WritingPractice, WritingFullTest, WritingFeedbackPanel, ...
│   ├── speaking/           # Part1/2/3Practice, SpeakingAIFeedback, ...
│   └── dashboard/          # Dashboard
├── data/
│   ├── vocabulary-data.json # 2,800語超の生データ
│   ├── vocabulary.ts        # 型付きエクスポート
│   ├── reading.ts           # 8パッセージ + 3テストセット
│   ├── listening.ts         # 8セクション + 2テストセット
│   ├── writing.ts           # T1×3 + T2×3 + 3テストセット
│   └── speaking.ts          # Part 1/2/3 + フレーズ集
├── hooks/
│   ├── useVocabStore.ts    # SRS状態管理 + localStorage同期
│   ├── useTimer.ts         # カウントダウンタイマー
│   ├── useCBTMode.ts       # CBT 配色切替
│   └── useAudio.ts         # Web Speech API TTS
├── lib/
│   ├── srs.ts              # schedule(), buildQueue(), predictBand()
│   ├── checkAnswer.ts      # 答え合わせロジック（slash区切り・prefix対応）
│   ├── scoring.ts          # estimateBand(), fmt(), wc(), todayStr()
│   ├── skillScores.ts      # 技能別スコア履歴
│   ├── writingHistory.ts   # Writing 履歴
│   ├── speakingHistory.ts  # Speaking 履歴
│   └── storage.ts          # localStorage ラッパ
└── types/
    └── index.ts            # 全型定義
```

---

## デザインシステム

Tailwind v4 の `@theme {}` でデザイントークンを一元管理。

| トークン | 値 |
|---------|-----|
| `bg` | `#F7F6F2`（ウォームベージュ） |
| `surface` | `#FFFFFF` |
| `ink` | `#1A1916` |
| `success` / `danger` | `#3F6B4E` / `#9A3A2E` |
| CBT ヘッダー | `#003B5C`（テストモード時のみ） |

フォント: Inter + IBM Plex Sans JP + JetBrains Mono（いずれも `next/font/google`）

ダークモード対応（`.dark` クラス based）。

---

## Vercel デプロイ

Hobby プラン（無料・非商用）で動く。採点ルートは `maxDuration = 60` を宣言済み。

1. **Google OAuth クライアントを作る** — [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → 認証情報 → OAuth クライアント ID（ウェブアプリケーション）
   - 承認済みリダイレクト URI: `https://<your-app>.vercel.app/api/auth/callback/google`
2. **Vercel にインポート**して、Environment Variables に以下を設定
   ```
   ANTHROPIC_API_KEY   = sk-ant-...
   AUTH_SECRET         = （npx auth secret の出力）
   AUTH_GOOGLE_ID      = （手順1）
   AUTH_GOOGLE_SECRET  = （手順1）
   ALLOWED_EMAILS      = you@gmail.com
   ```
3. Deploy → `https://<your-app>.vercel.app`
4. **`AUTH_URL` を Production に追加**して再デプロイ
   ```
   AUTH_URL = https://<your-app>.vercel.app
   ```
   Vercel は本番エイリアスとは別に、デプロイごとの固有ホスト名
   （`<project>-<hash>-<team>.vercel.app`）でも同じアプリを配信する。
   そちらを開いたままログインすると Google に未登録の redirect_uri が飛び、
   `redirect_uri_mismatch` で弾かれる。`AUTH_URL` を入れておくと
   どのホスト名から来ても callback が正規オリジンに固定される。

5. **端末間同期を有効にする（任意）** — Storage タブ → Create Database → **Neon (Postgres)** の Free プラン
   → プロジェクトに接続すると `DATABASE_URL` が自動で入る。再デプロイで有効になる。

公開後の挙動：
- 誰でも練習問題・単語 SRS・録音・モデル解答は使える
- 「AI採点」を押すとログインを求められ、`ALLOWED_EMAILS` 以外のアカウントには「オーナー限定」と表示される
- スマホなら「ホーム画面に追加」でアプリとして起動できる
- `DATABASE_URL` があれば、ログインした端末どうしで学習データが同期される（AI採点とは別で、こちらは誰でも使える）
