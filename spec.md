# Product Requirement Document (PRD) / Specification

## 1. Overview & Goal
- **プロジェクト名:** 福祉・教育AIまなびば セミナー予定共有掲示板
- **目的:** 
  - 福祉・教育現場で働くメンバーが、迷わず1クリックでZoomセミナーに参加でき、過去のアーカイブ動画や配布資料をいつでも手軽に確認できる環境を提供する。
  - 管理者がZoom招待文を貼り付けるだけで自動登録でき、セミナー終了後のアーカイブ・資料登録も即座に行える省力化・自動化された運用体制を構築する。
- **ターゲットユーザー:**
  - 福祉・教育現場の職員・学習者（女性比率が高く、ITツールに不慣れな方でも直感的に使えるUIが必須）
  - コミュニティ管理者（パスワード1つで簡単に管理画面へアクセスし、更新作業を行いたい）

---

## 2. System Architecture & Tech Stack (推奨スタック)
- **Frontend / Fullstack:** Next.js (App Router, TypeScript) または React (Vite + TypeScript)
- **Styling:** Tailwind CSS + Lucide React (アイコン)
- **UI Components:** Radix UI / shadcn/ui ベースのモダンなコンポーネント設計
- **データ永続化 (Storage):** 
  - プロトタイプ / スタンドアロン: `localStorage` または JSON Server
  - 本番運用: Supabase (PostgreSQL) または Firebase Firestore / Cloudflare D1
- **認証:** 共通管理者パスワードによる簡易セッション認証（Cookie または LocalStorage トークン管理）

---

## 3. Data Model & Schema Definition

### 3.1. Seminar (セミナー情報)
```typescript
interface Seminar {
  id: string;                    // UUID または タイムスタンプID
  title: string;                 // セミナー題名 (必須)
  categoryId: string;            // 講座種別ID (必須)
  date: string;                  // 開催日 (YYYY-MM-DD) (必須)
  startTime: string;             // 開始時間 (HH:mm) (必須)
  endTime: string;               // 終了時間 (HH:mm) (必須)
  
  // Zoom接続情報
  zoomUrl: string;               // Zoom参加URL (必須)
  zoomId?: string;               // ミーティングID (任意)
  zoomPasscode?: string;         // パスコード (任意)
  
  // アーカイブ・資料情報 (後から登録可能)
  archiveUrl?: string;           // アーカイブ動画URL (Zoom, Vimeo, YouTube等)
  archivePasscode?: string;      // アーカイブ視聴パスコード
  materialsUrl?: string;         // 配布資料URL (Google Drive, Canva等)
  notes?: string;                // 配布資料メモ・受講前の注意点
  
  // 詳細説明
  description?: string;          // 簡単な説明文・アジェンダ
  
  createdAt: string;             // 作成日時 (ISO8601)
  updatedAt: string;             // 更新日時 (ISO8601)
}
```

### 3.2. Category (講座種別マスター)
```typescript
interface Category {
  id: string;                    // カテゴリーID
  name: string;                  // カテゴリー名 (例: "プロンプト講座", "AIツール講座", "福祉DX実践")
  sortOrder: number;             // 表示順
}
```

### 3.3. AdminConfig (管理者設定)
```typescript
interface AdminConfig {
  adminPasswordHash: string;     // 管理者パスワード (ハッシュ化または平文比較)
  siteTitle: string;             // "福祉・教育AIまなびば"
  subTitle: string;              // "セミナー予定"
  catchphrase: string;           // "福祉と教育の未来をひらく、やさしいAI活用"
}
```

---

## 4. UI / UX Design Guidelines (女性向け・やわらかくモダンなデザイン)

### 4.1. カラーパレット
- **Primary (メイン):** ローズピンク / コーラルピンク (`#F43F5E`〜`#FB7185` または `#E11D48`)
- **Secondary (サブ・アクセント):** ラベンダーパープル (`#8B5CF6`〜`#A78BFA`)、ソフトミント (`#10B981`〜`#34D399`)
- **Background (背景):** ほんのり温かみのあるソフトピンク〜ホワイトのグラデーション (`bg-gradient-to-b from-rose-50/40 via-white to-pink-50/30`)
- **Card Background:** ピュアホワイト (`#FFFFFF`)、角丸 `rounded-2xl`、やわらかなシャドウ `shadow-sm hover:shadow-md transition-shadow`
- **Text:** 
  - 本文: チャコールグレー (`#374151`, `text-gray-700`) ※真っ黒は避け、柔らかい印象に
  - 見出し: ディープスレート / ローズネイビー (`#1F2937`, `#881337`)

### 4.2. タイポグラフィ & パーツ仕様
- **Font Family:** `Noto Sans JP`, `Hiragino Sans`, `sans-serif`
- **角丸 (Border Radius):** ボタン・カード・モーダルはすべて大きめの角丸 (`rounded-xl` / `rounded-2xl`)
- **ボタンデザイン:**
  - Zoom参加ボタン: ローズピンクのグラデーションボタン (`bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-medium shadow-sm rounded-xl`)
  - アーカイブ視聴ボタン: ラベンダーパープル (`bg-gradient-to-r from-violet-500 to-purple-500 text-white`)
  - コピー用ボタン: ワンクリックで「コピー完了！」のツールチップが出るマイクロインタラクション

---

## 5. Detailed Feature Specifications

### 5.1. 参加者向けトップ画面 (Public Portal)

#### ① ヘッダー & ブランドエリア
- コミュニティロゴ・タイトル（「福祉・教育AIまなびば セミナー予定」）
- キャッチコピー・メッセージ
- 右上に「管理者用ページ」ボタン（南京錠アイコン付きの控えめなピルボタン）

#### ② 直近セミナー ピックアップ（直近2週間）
- 直近2週間以内に開催されるセミナーをカード形式でグリッド表示（2列〜3列、スマホは1列）。
- **カード内要素:**
  - 講座種別バッジ（ピル型） & 開催日バッジ (`MM/DD(曜日)`)
  - セミナー題名（太字）
  - 開催時間（時計アイコン `21:00 〜 22:00`）
  - 説明文・概要（最大2〜3行で省略表示）
  - **アクションボタン（状態自動切り替え）:**
    - **【開催前】:** 「詳細」ボタン ＋ 「🎥 Zoomに参加」ボタン（ワンクリックでZoom起動）
    - **【開催中（当日開始〜終了時間）】:** 「🔴 開催中！Zoomに参加」ボタン（パルスアニメーション）
    - **【終了後（アーカイブあり）】:** 「詳細」ボタン ＋ 「🎬 アーカイブを視聴」ボタン
    - **【終了後（アーカイブ未登録）】:** 「詳細」ボタン ＋ 「アーカイブ準備中」（非活性）
  - **Googleカレンダー追加ボタン:** ワンクリックでGoogleカレンダー登録画面へ遷移。

#### ③ 月間カレンダー & リスト表示
- **ビュー切り替えタブ:** 「カレンダー表示」と「リスト表示」のトグル切り替え。
- **カテゴリーフィルター:** 登録されている講座種別バッジをクリックして、特定カテゴリーのみ絞り込み表示。
- **月切り替えナビゲーション:** `< 前月`, `今月`, `次月 >`
- **カレンダーセル表示:**
  - 各日付に開始時間＋セミナー名をピル表示。
  - 日曜日は赤系、土曜日は青系のやわらかな色味。
  - 日付またはセミナーピルをクリックすると、**セミナー詳細モーダル**がポップアップ。
- **セミナー詳細モーダル:**
  - タイトル、日時、講座種別、詳細説明文
  - Zoom URL、ID、パスコード（コピーボタン付き）
  - Googleカレンダーに追加するボタン
  - アーカイブURL、パスコード、配布資料URL（開催後のみ表示）

#### ④ 特典 & 学習プラットフォーム共通案内エリア（画面下部）
- メンバー専用プラットフォーム（動画学習サイト等）のログインID・初期PW案内カード（ワンクリックコピー機能）。
- 「学習サイトへログイン ↗」外部リンクボタン。
- 特典動画視聴カード。

---

### 5.2. 管理者向け機能 (Admin Dashboard)

#### ① 共通パスワード認証
- 管理者ページアクセス時にパスワード入力モーダルまたはログイン画面を表示。
- 1つの共通パスワードが一致すれば管理権限を付与（セッション保持）。
- ログアウトボタンでセッション破棄。

#### ② Zoom招待文 自動解析（ペースト入力）機能
- 「Zoom招待文を貼り付けて自動入力」テキストエリアを用意。
- Zoomからコピーしたテキストを貼り付けると、正規表現で以下を自動抽出して各入力欄に自動セット：
  - **Zoom URL:** `https://.*\.zoom\.us/j/[0-9]+(\?pwd=[a-zA-Z0-9]+)?`
  - **ミーティングID:** `ミーティングID:\s*([0-9\s]+)`
  - **パスコード:** `パスコード:\s*([a-zA-Z0-9]+)`
  - **日時:** 日時表記があれば開催日・時間を自動推定

#### ③ 新規セミナー登録フォーム
- **入力項目:**
  - セミナー題名（必須）
  - 講座種別（プルダウン選択＋「新規カテゴリー追加」リンク）
  - 開催日（カレンダーピッカー）
  - 開始時間 / 終了時間（タイムピッカー）
  - ZoomリンクURL（必須）、Zoom ID、パスコード
  - アーカイブ動画URL、アーカイブパスコード
  - 配布資料・メモ（URLやGoogleドライブ共有リンク、注意点）
  - 簡単な説明文（複数行テキスト）
- **バリデーション:** タイトル、講座種別、開催日、開始・終了時間、Zoom URLが入力されているかチェック。
- **登録完了時:** トースト通知で「セミナーを登録しました」と表示し、即座に一覧・カレンダーへ反映。

#### ④ 登録済みセミナー管理一覧（クイック編集機能）
- 登録されたセミナーを日付降順/昇順で一覧表示。
- **【超効率化】インライン・クイックアーカイブ登録:**
  - 一覧画面上で「アーカイブURL」「アーカイブパスコード」「配布資料メモ」を直接編集し、横の「💾 保存」アイコンを押すだけで即時更新。
  - 全項目を修正したい場合は「✏️ 編集」ボタンからモーダルで全項目修正可能。
- **削除機能:** 確認ダイアログ付きの「🗑️ 削除」ボタン。

#### ⑤ 講座種別（カテゴリー）マスター管理
- 管理画面内に「カテゴリー管理」セクションを用意。
- カテゴリーの新規追加、名称変更、削除（使用中のセミナーがある場合は警告）が可能。

---

## 6. Business Logic & Utilities (コード実装仕様)

### 6.1. Zoom招待文パーサーロジック (TypeScript)
```typescript
export function parseZoomInvitation(text: string): {
  zoomUrl?: string;
  zoomId?: string;
  zoomPasscode?: string;
} {
  const result: { zoomUrl?: string; zoomId?: string; zoomPasscode?: string } = {};

  // URL抽出 (https://...zoom.us/j/... または https://...zoom.us/w/...)
  const urlMatch = text.match(/https:\/\/[a-zA-Z0-9-]+\.zoom\.us\/[jw]\/[0-9]+(?:\?pwd=[a-zA-Z0-9]+)?/);
  if (urlMatch) {
    result.zoomUrl = urlMatch[0];
  }

  // ミーティングID抽出
  const idMatch = text.match(/(?:ミーティングID|Meeting ID)[:：]\s*([0-9\s]+)/i);
  if (idMatch) {
    result.zoomId = idMatch[1].replace(/\s+/g, '');
  }

  // パスコード抽出
  const pwdMatch = text.match(/(?:パスコード|Passcode|Password)[:：]\s*([a-zA-Z0-9]+)/i);
  if (pwdMatch) {
    result.zoomPasscode = pwdMatch[1].trim();
  }

  return result;
}
```

### 6.2. Googleカレンダー連携URL生成
```typescript
export function generateGoogleCalendarUrl(seminar: Seminar): string {
  const startDateTime = `${seminar.date.replace(/-/g, '')}T${seminar.startTime.replace(':', '')}00`;
  const endDateTime = `${seminar.date.replace(/-/g, '')}T${seminar.endTime.replace(':', '')}00`;
  
  const details = [
    seminar.description || '',
    '',
    `【Zoom参加URL】: ${seminar.zoomUrl}`,
    seminar.zoomId ? `【ミーティングID】: ${seminar.zoomId}` : '',
    seminar.zoomPasscode ? `【パスコード】: ${seminar.zoomPasscode}` : '',
    seminar.materialsUrl ? `【配布資料】: ${seminar.materialsUrl}` : '',
  ].filter(Boolean).join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: seminar.title,
    dates: `${startDateTime}/${endDateTime}`,
    details: details,
    location: seminar.zoomUrl,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
```

### 6.3. セミナーステータス判定ロジック
```typescript
export type SeminarStatus = 'upcoming' | 'ongoing' | 'completed';

export function getSeminarStatus(seminar: Seminar, now: Date = new Date()): SeminarStatus {
  const start = new Date(`${seminar.date}T${seminar.startTime}:00`);
  const end = new Date(`${seminar.date}T${seminar.endTime}:00`);

  if (now < start) return 'upcoming';
  if (now >= start && now <= end) return 'ongoing';
  return 'completed';
}
```

---

## 7. Agent Implementation Guidelines (AIエージェントへのガードレール)
1. **完全動作するコードの生成:**
   - プレースホルダー（`// TODO: 実装する` など）を残さず、全ての機能（カレンダー描画、モーダル、パーサー、CRUD処理、ローカル永続化）を完全に動作する状態で生成すること。
2. **レスポンシブ & アクセシビリティ:**
   - スマートフォン（375px〜）でもPC（1200px〜）でも崩れない完全レスポンシブレイアウトを作成すること。
   - タップターゲット（ボタン等）は指で押しやすい最小44px以上を確保すること。
3. **女性向けデザインの徹底:**
   - 威圧感のある原色や暗すぎるグレーは使わず、パステルトーン（ローズ、ラベンダー、ミント）とやわらかな丸み、上品なフォントスタイルを維持すること。
4. **クイックアーカイブ登録の確実な実装:**
   - 管理者一覧画面で、モーダルを開かなくてもインラインでアーカイブURL・パスコード・資料URLを更新できるUXを必ず実装すること。