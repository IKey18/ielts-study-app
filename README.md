# IELTS Study App

IELTS の4技能（Reading / Listening / Writing / Speaking）と単語 SRS を1つにまとめた学習アプリ。
**自分が IELTS 7.5 を取るために作って、毎日使っています。**

Writing と Speaking は Claude API が採点し、学習データは Google アカウントに紐づいて
PC とスマホの間で同期されます。

🔗 **https://ielts-app-chi.vercel.app**

> 練習問題・単語 SRS・録音・モデル解答は誰でも使えます。
> AI 採点はオーナー専用です（自分の API クレジットで動いているため）。
> 実際の採点結果は **[採点サンプル](https://ielts-app-chi.vercel.app/samples)** で見られます。

---

## 画面

### Writing — Claude による採点

4基準のバンドスコア、最重要課題、誤りの指摘（原文 → 修正 → 日本語解説）、語彙の言い換え提案、構成講評まで返します。
下の画像は、サンプル用の答案を実際に採点した結果です（出力は手直ししていません）。
この答案の推定バンド「7.5+」は、裏づける公式答案がなく、高すぎるおそれがあります。採点の誤りも含めて[採点サンプル](https://ielts-app-chi.vercel.app/samples)に注記しています。

![AI採点](docs/screenshots/04-writing-feedback.png)

### ダッシュボードと単語 SRS

学習記録の数字は撮影用のデモデータです。

| 今日やることが1画面に集約 | Anki モードの4段階採点 |
|---|---|
| ![ダッシュボード](docs/screenshots/01-dashboard.png) | ![フラッシュカード](docs/screenshots/05-flashcard.png) |

| バンドスコアの推移 | 2,762語を状態別に管理 |
|---|---|
| ![統計](docs/screenshots/03-stats.png) | ![単語リスト](docs/screenshots/02-vocabulary.png) |

### スマホ（PWA・ダークモード）

ホーム画面に追加するとアプリとして起動します。同じアカウントでログインすれば PC と同じデータです。

<img src="docs/screenshots/06-mobile-dark.png" width="320" alt="スマホ表示">

---

## なぜ作ったか

IELTS の勉強を始めたとき、単語アプリ・問題集・添削サービス・スピーキング練習が全部バラバラで、
**「今日何をやるべきか」が毎回わからなくなる**のが一番のストレスでした。

市販アプリは4技能のどれかに特化していて、横断的な進捗が見えない。
添削は1回1,000円以上かかるので気軽に回数を打てない。

なので「毎日開く1画面」に全部を寄せました。実際に自分の学習ツールとして使っているので、
使いにくい所は自分が困り、そのまま直っていきます。

---

## 主な機能

| 機能 | 詳細 |
|------|------|
| **単語 SRS** | 2,762語を Modified SM-2 で管理。Simple（○×）と Anki（4段階）を切替 |
| **Reading** | 8パッセージ + フルテスト3本（60分タイマー）。True/False/NG・見出し選択・多択・空欄補充 |
| **Listening** | 8セクション + フルテスト2本（40分）。Web Speech API で読み上げ、**話者ごとに声・ピッチ・速度を変える** |
| **Writing** | Task 1 / 2 練習 + フルテスト3本 + **Claude による AI 採点**（4基準・誤り指摘・語彙提案・構成講評） |
| **Speaking** | Part 1 / 2 / 3 + **音声録音とライブ転写**（Web Speech API、追加コスト0円）+ AI 採点 |
| **端末間同期** | ログインすれば PC とスマホで同じデータ。競合はサーバー側でマージ |
| **Dashboard / Stats** | 連続日数・予測 Overall バンド・技能別スコア推移・14日間の学習量 |
| **PWA** | ホーム画面に追加でアプリとして起動。ダークモード対応 |

---

## アーキテクチャ

```mermaid
flowchart LR
  subgraph browser["ブラウザ"]
    UI["画面<br/>Dashboard / 4技能 / SRS"]
    LS[("localStorage<br/>購読可能ストア")]
    UI <--> LS
  end

  subgraph vercel["Next.js on Vercel"]
    AUTH["/api/auth<br/>Auth.js v5"]
    GRADE["/api/writing/grade<br/>/api/speaking/grade"]
    SYNC["/api/sync"]
  end

  CLAUDE["Claude API<br/>Sonnet 5"]
  NEON[("Neon Postgres<br/>sync_state")]
  GOOGLE["Google OAuth"]

  UI -->|"採点したい"| GRADE
  LS -->|"3秒デバウンス"| SYNC
  UI --> AUTH
  AUTH <--> GOOGLE
  GRADE -->|"許可リストを通過した場合のみ"| CLAUDE
  SYNC <--> NEON
  SYNC -->|"マージ結果を返す"| LS
```

サーバーは**採点・認証・同期の3つだけ**で、画面の状態は持ちません。
問題データは静的ファイルなので、DB が落ちても学習そのものは止まりません。

---

## 設計で考えたこと

### 他人に自分の API クレジットを使わせない

公開すると誰でも AI 採点を叩けてしまい、請求は自分に来ます。
かといって全機能をログイン必須にすると、**自分が毎日使うときの導線が重くなる**。

- サインインは誰でも可。**AI 採点だけ** `ALLOWED_EMAILS` で制限
- 弾かれた人には、オーナー専用であることと**採点サンプルへのリンク**を表示（アクセス拒否画面にしない）
- サンプルは一度だけ採点して保存した JSON。**何度開かれても API は呼ばれない**
- ローカルは `AUTH_SECRET` 未設定なら認証をスキップ。**自分の学習はゼロ設定で続く**
- 本番は `NODE_ENV=production` で必ず有効。設定を間違えても**閉じる側に倒れる**

401 / 403 / 空リスト / dev バイパス / 本番では絶対バイパスしないことを単体テストで固定しています。

### 採点 JSON のパースをやめた

以前は「JSON で返して」とプロンプトで頼み、正規表現で抜き出していました。
モデルが前置きを書くと壊れます。

今は **structured output**（Zod スキーマ）でサーバー側が形を保証しています。

ただし「パース失敗が原理的に消えた」と書いていたのは誤りでした。出力が `max_tokens` で
途中で切れれば JSON も途中で切れます。しかも `messages.parse()` は `stop_reason` を見る前に
本文を JSON として読むので、「採点が途中で切れました」と返すはずの分岐に届かず、
汎用の 500 になっていました。SDK を 1.x に上げるときに通信部分をスタブした契約テストを書いて、
初めてこれに気づきました（旧コードでは 8件中3件が失敗）。

今は `messages.create()` で受け取り、**先に `stop_reason` を確認してから**スキーマで読みます。
拒否・打ち切り・形の不一致は、それぞれ別の 502 になります。

### AI の採点を、人間の採点と比べて測った

AI の点数がどこまで信用できるかを、答えの分かっている答案75本（公式サンプル9本、
人間2人が採点した英作文60本、間違いを仕込んだ Speaking 6本）で測りました。

- **順位づけは人間の採点者並み**。採点者1人との順位相関は 0.78（人間どうしは 0.72）
- **点数そのものは低すぎる**。公式サンプルとの差は平均 1.06。7.5〜8.5 の答案にも 5.5〜6 を付ける

測ったことで、Task 1 のグラフの数値を AI に渡していなかったことや、間違いが無い答案にも
必ず3つ指摘していたことが見つかり、直しました。仕込んだ数値の誤り6か所は、2回とも全部見つけました。
一方、**点数の低さは、指示文を直しても上位モデルに替えても直りませんでした**。

いちばん良く見えた改良案は、調整に使った9本では差を 1.06 → 0.72 に縮めました。しかし、
案を決めるまで開かずにおいた公式答案8本では 0.97 → 0.91 で、費用は2倍以上。**採用しませんでした**。

そこで AI を変えるのをやめ、**コードで補正した「推定バンド」を Writing の主な点数にしました**。
9本から作った補正は、未読の8本で差を 0.97 → 0.56 に縮めています。画面には AI の元の点と、根拠にした
公式答案の本数も出します。高い点は根拠が少ないので「7.5以上」までしか言いません。
効かなかった方法と、悪くなった点も含めて [`eval/README.md`](eval/README.md) に残しています。

### 端末間同期は「上書き」ではなく「マージ」

素直に実装すると、後から同期した端末が勝ってもう片方の学習が消えます。
そこで**根拠を持つデータは根拠で、持たないものだけ時計で**決めました。

| データ | 判定 |
|---|---|
| 単語カード | 単語ごとに「より進んでいる方」 |
| テスト結果 | 多重集合の union |
| AI 採点履歴 | entry id で union |
| 連続日数・学習語数 | 大きい方 |
| 設定（目標バンド等） | 最後に編集した端末 |

肝は **`reps + lapses` が単調増加すること**に気づいた点です。SRS は「もう一回」でも
`lapses` が増えるので、この和は決して減らない。**タイムスタンプ列を足さずにバージョン番号が手に入り、
2端末の時計が合っている必要もなくなりました。**

同期キーは `id` ではなく **単語そのもの**です。`id` は静的語彙ファイル内の位置から採番しているため、
単語を1つ追加しただけで全員の進捗が別の単語にずれてしまいます。

送るのは**学習済みカードだけ**。残り約2,700語は静的ファイルにある情報しか持たないので、
1MB 近いアップロードが数KBになります。テーマと CBT モードは端末ごとの設定なので同期しません。

マージ関数は純粋関数に切り出してテストしています。特に効いたのは次の2つで、
分散同期で最初に壊れるのがここだからです。

- **どちらの端末が先にアップロードしても結果が同じ**（可換性）
- **マージ済みをもう一度マージしても変わらない**（冪等性）

### 同期の身元をどこに置くか

最初は Auth.js の `token.sub` を同期キーにしていました。壊れました。

DBアダプタを使わない構成では、Auth.js は `user.id`（=`token.sub`）に
**ログインのたびにランダムUUID**を振ります。意図的な設計で、
「idはアプリ側のユーザーテーブルに属するもので、プロバイダに依存させない」ため。

結果、同じアカウントでも端末ごとに別の行と同期し、**両方が「同期済み」と表示**しました。
通信も認証もマージも表示も、どの層も自分の契約は果たしていた。

今はログイン中のメールアドレスをキーにしています。このアプリが既に
アイデンティティとして使っている値（`ALLOWED_EMAILS` が照合しているのも同じ）で、
端末をまたいで同一、既存セッションでも再ログイン不要で効きます。

原因を特定できたのは、同期カードに**実際に同期した語数を表示**したからでした。
`399` と `0` が並んだ瞬間に「同じ行を見ていない」が確定します
（マージは和集合なので、同じ行なら数字が食い違うことは原理的にありえない）。
**成功表示は正しさの証拠にならない**、というのがこの機能で一番高くついた学びです。

### localStorage を React の外部ストアとして扱う

`useState` + `useEffect` で読み書きすると、SSR とのズレ・タブ間の不整合・
更新の取りこぼしが起きます。`useSyncExternalStore` に寄せて解決しました。

- 参照が安定したスナップショット（毎レンダー新オブジェクトを返すと無限ループになる）
- `storage` イベントで**他タブの変更も購読**
- サーバースナップショットを別に持つので、SSR と初回クライアントレンダーが一致

同期機能もこの購読チャネルに乗っているだけなので、**各画面は同期の存在を知りません。**

### TypeScript を2つのバージョンで併用している理由

型チェックは **TypeScript 7**（Go で書き直されたネイティブコンパイラ）で回しています。
このリポジトリでは大きな語彙 JSON（計測時は約1MB）を `resolveJsonModule` で型付けしているため、
TS 6 だと約31秒かかる全体チェックが **約1.6秒**になりました（どちらも型エラー0件、Windows・ウォーム状態の実測）。

ただし TS 7.0 にはまだ公開 JS API がありません。typescript-eslint と `next build` は
その API で TypeScript を読み込むので、`typescript` パッケージ本体は API を持つ **6.0** に据え置き、
7 は `typescript7` という別名で入れています。

- `npm run typecheck` → TS 7（CI もこれ）
- `npm run typecheck:ts6` → 比較・切り分け用
- ESLint / `next build` → TS 6（7.1 で API が入ったら一本化する）

6.0 を選んだのは、7.0 と同じ非推奨・既定値の変更を先取りしたバージョンだからです。
5.x のままだと、2つのコンパイラで判定が食い違う余地が残ります。

---

## 技術スタック

| レイヤー | 選定 |
|---|---|
| Framework | **Next.js 16.5**（App Router / Turbopack）+ **React 19.3** + TypeScript strict |
| 型チェック | **TypeScript 7**（Go ネイティブ）。ESLint と `next build` は TS 6.0 の JS API を使用 |
| UI | **Tailwind CSS v4**（`@theme {}` の CSS-first トークン）、ダークモード対応 |
| AI | **Claude Sonnet 5** — adaptive thinking, `effort: medium`, **structured output**（Zod） |
| 認証 | **Auth.js v5**（Google）+ 許可リストによる採点ゲート |
| DB | **Neon (Postgres)** — 同期スナップショット 1ユーザー1行 |
| 音声 | **Web Speech API**（合成・認識）+ **MediaRecorder** — いずれも追加コスト0円 |
| 永続化 | localStorage（`useSyncExternalStore` ベース）+ 語彙 JSON（約0.8MB）の動的 import |
| テスト | **Vitest 5** — 247件。**GitHub Actions** で型・lint・テスト・ビルドを毎 push 検査 |
| Hosting | **Vercel**（Hobby） |

---

## ローカル起動

```bash
npm install
cp .env.local.example .env.local   # ANTHROPIC_API_KEY だけ設定すれば動く
npm run dev                        # → http://localhost:3000
```

ローカルでは **`AUTH_SECRET` を設定しなければ認証はスキップ**され、ログインなしで AI 採点まで使えます。

### 環境変数

| 変数 | 必須 | 用途 |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ | Writing / Speaking の AI 採点 |
| `AUTH_SECRET` | 本番のみ | Auth.js のセッション署名。`npx auth secret` で生成 |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | 本番のみ | Google OAuth クライアント |
| `ALLOWED_EMAILS` | 本番のみ | AI 採点を許可する Google アカウント（カンマ区切り）。空なら誰も使えない |
| `AUTH_URL` | 本番のみ | 正規オリジン。デプロイ個別 URL 経由でも redirect_uri を固定する |
| `DATABASE_URL` | 任意 | 端末間同期用の Postgres。未設定なら同期だけが無効になり、他は従来どおり動く |

### 開発コマンド

```bash
npm run verify              # TS 7 型チェック → eslint → vitest（247件）
npm run test:coverage
node scripts/screenshots.mjs   # README のスクショを再生成（dev サーバー起動中に）
node --env-file=.env.local scripts/grade-samples.mjs --force   # 採点サンプルを作り直す（API 2回分の料金がかかる）
```

---

## ディレクトリ構成

```
ielts-app/
├── app/
│   ├── layout.tsx              # SessionProvider → SyncProvider → AppShell
│   ├── dashboard/ vocabulary/ reading/ listening/
│   ├── writing/ speaking/ stats/ settings/
│   ├── samples/                # 採点サンプル（保存済みの結果だけ。API は呼ばない）
│   └── api/
│       ├── auth/[...nextauth]/ # Auth.js
│       ├── writing/grade/      # POST — Claude 採点（structured output）
│       ├── speaking/grade/     # POST — 同上
│       └── sync/               # GET/POST — 端末間同期（マージして返す）
├── components/
│   ├── layout/ ui/             # AppShell, BottomNav / Btn, Card, Chip, ...
│   ├── vocabulary/ reading/ listening/ writing/ speaking/ dashboard/
│   ├── auth/                   # AuthStatus, GraderGate
│   ├── samples/                # SampleLink（未ログイン時だけ表示）
│   └── sync/                   # SyncProvider, SyncCard
├── hooks/
│   ├── useVocabStore.ts        # SRS 状態 + localStorage
│   ├── useSync.ts              # 同期ループ（デバウンス・再入防止・タブ復帰）
│   ├── useLocalStorage.ts      # useSyncExternalStore ラッパ
│   ├── useCountdown.ts         # タイマー各種
│   ├── useAudio.ts             # TTS（話者ごとに声を変える）
│   ├── useRecorder.ts / useSpeechRecognition.ts   # 録音・ライブ転写
│   └── useDarkMode.ts / useCBTMode.ts / useLatest.ts
├── lib/
│   ├── grading.ts              # Claude 採点の集約（Zod スキーマ）
│   ├── rubric.ts quotes.ts     # 各バンドの基準・総合点の計算 / 引用が答案にあるかの確認
│   ├── srs.ts                  # schedule(), buildQueue(), predictBand()
│   ├── checkAnswer.ts          # 答え合わせ（slash 区切り・語境界 prefix）
│   ├── scoring.ts skillScores.ts writingHistory.ts speakingHistory.ts
│   ├── storage.ts              # 購読可能な localStorage ストア
│   ├── authGate.ts allowlist.ts apiGuard.ts       # 採点ゲート・同一オリジン制限
│   └── sync/
│       ├── merge.ts            # マージ規則（純粋関数・テスト済み）
│       ├── validate.ts         # 受信スナップショットの形検査
│       ├── local.ts            # localStorage ⇄ スナップショット
│       ├── store.ts            # Neon 読み書き
│       └── types.ts
├── eval/                       # 採点の精度を測るスクリプトと結果（README あり）
├── data/                       # 語彙2,762語 + Reading/Listening/Writing/Speaking 問題 + 採点サンプル
├── scripts/
│   ├── screenshots.mjs         # README 用スクショ生成（Playwright）
│   ├── grade-samples.mjs       # 採点サンプルの生成
│   └── make-icons.mjs          # PWA アイコン生成（依存ライブラリなし）
└── types/index.ts
```

---

## Vercel デプロイ

Hobby プラン（無料・非商用）で動きます。採点ルートは `maxDuration = 60` を宣言済み。

1. **Google OAuth クライアントを作る** — [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → OAuth クライアント ID（ウェブアプリケーション）
   - 承認済みリダイレクト URI: `https://<your-app>.vercel.app/api/auth/callback/google`
2. **Vercel にインポート**して Environment Variables を設定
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
   （`<project>-<hash>-<team>.vercel.app`）でも同じアプリを配信します。
   そちらを開いたままログインすると Google に未登録の redirect_uri が飛び、
   `redirect_uri_mismatch` で弾かれます。`AUTH_URL` を入れると
   どのホスト名から来ても callback が正規オリジンに固定されます。
5. **端末間同期（任意）** — Storage タブ → Create Database → **Neon (Postgres)** の Free
   → プロジェクトに接続すると `DATABASE_URL` が自動で入る。**再デプロイで有効になります**
   （環境変数を足しただけでは既存の関数に渡りません）。
   テーブルは初回アクセス時に `create table if not exists` で作られるので、マイグレーション操作は不要です。

---

## 現状と、これから

作り切って終わりではなく、自分の受験までは使い続けながら直していく予定です。

- [x] 4技能 + 単語 SRS
- [x] Claude による Writing / Speaking 採点
- [x] 認証ゲート（自分の API クレジット保護）
- [x] PWA / ダークモード
- [x] 端末間データ同期
- [ ] 弱点分析（「TFNG が苦手」などをデータから検出する）
- [ ] E2E テスト（Playwright — スクショ生成で導入済み）

---

## ライセンス / 素材について

個人の学習用プロジェクトで、IELTS の運営団体とは関係ありません。

- 練習問題は、公式のサンプル問題を転載せず、このアプリ用に用意したものです。
- 単語データ（`data/vocabulary-data.json`）の先頭1,129語は、
  [NGSL 1.2](https://www.newgeneralservicelist.com/new-general-service-list) と
  [NAWL 1.2](https://www.newgeneralservicelist.com/new-academic-word-list)
  （Browne, C., Culligan, B., & Phillips, J.）に照らして選び直し、
  使用頻度順に並べました（859語が両リストに含まれ、残りは IELTS での重要度から残した語です）。
  意味・類義語・例文は、このアプリ用に書き下ろしたものです（Claude で作成）。
  両リストは [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ja) で公開されており、
  この1,129語の部分も同じライセンスで提供します。
- Writing Task 1 — A の数値は英国統計局（ONS）の
  [2011 Census analysis](https://www.ons.gov.uk/peoplepopulationandcommunity/housing/articles/homeownershipdownandrentingupforfirsttimeinacentury/2015-06-19)
  に基づきます（[Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)）。
- このリポジトリを公開するにあたり、第三者の教材に由来するデータと個人のメールアドレスを、過去のコミットからも
  取り除きました。そのため、初期のコミットでは README の語数と実際のデータ件数が一致しません。
