-- ============================================================
-- 福祉・教育AIまなびば セミナー掲示板 Supabase スキーマ定義
-- ============================================================

-- 1. categories テーブル (講座種別マスター)
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

-- RLSポリシー (全ユーザー閲覧・登録・更新・削除)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access on categories" ON categories;
CREATE POLICY "Public full access on categories" ON categories FOR ALL USING (true) WITH CHECK (true);

-- 初期カテゴリーの投入
INSERT INTO categories (id, name, sort_order) VALUES
  ('cat_prompt', 'プロンプト講座', 1),
  ('cat_aitool', 'AIツール講座', 2),
  ('cat_hp', 'ホームページ作成講座', 3),
  ('cat_manga', '漫画講座', 4),
  ('cat_other', 'その他', 5)
ON CONFLICT (id) DO NOTHING;

-- 2. seminars テーブル (セミナー情報)
CREATE TABLE IF NOT EXISTS seminars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category_id TEXT NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  zoom_url TEXT NOT NULL,
  zoom_id TEXT,
  zoom_passcode TEXT,
  archive_url TEXT,
  archive_passcode TEXT,
  materials_url TEXT,
  notes TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLSポリシー (全ユーザー閲覧・登録・更新・削除)
ALTER TABLE seminars ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public full access on seminars" ON seminars;
CREATE POLICY "Public full access on seminars" ON seminars FOR ALL USING (true) WITH CHECK (true);
