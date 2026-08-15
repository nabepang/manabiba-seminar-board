export interface Seminar {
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

export interface Category {
  id: string;                    // カテゴリーID
  name: string;                  // カテゴリー名 (例: "プロンプト講座", "AIツール講座", "福祉DX実践")
  color?: string;                // バッジカラーテーマ
  sortOrder: number;             // 表示順
}

export interface AdminConfig {
  adminPasswordHash: string;     // 管理者パスワード
  siteTitle: string;             // "福祉・教育AIまなびば"
  subTitle: string;              // "セミナー予定共有掲示板"
  catchphrase: string;           // "福祉と教育の未来をひらく、やさしいAI活用"
  memberId?: string;             // 会員共通ID (例: "manabiba-member")
  memberPw?: string;             // 会員初期PW (例: "ai2026welfare")
  learningPlatformUrl?: string;  // 学習プラットフォームURL
}

export type SeminarStatus = 'upcoming' | 'ongoing' | 'completed';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}
