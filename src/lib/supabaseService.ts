import { supabase } from './supabase';
import { Category, Seminar } from '@/types';

export interface DBSeminar {
  id: string;
  title: string;
  category_id: string;
  date: string;
  start_time: string;
  end_time: string;
  zoom_url: string;
  zoom_id: string | null;
  zoom_passcode: string | null;
  archive_url: string | null;
  archive_passcode: string | null;
  materials_url: string | null;
  notes: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface DBCategory {
  id: string;
  name: string;
  sort_order: number;
}

export const DEFAULT_INITIAL_CATEGORIES = [
  { id: 'cat_prompt', name: 'プロンプト講座', sort_order: 1 },
  { id: 'cat_aitool', name: 'AIツール講座', sort_order: 2 },
  { id: 'cat_hp', name: 'ホームページ作成講座', sort_order: 3 },
  { id: 'cat_manga', name: '漫画講座', sort_order: 4 },
  { id: 'cat_other', name: 'その他', sort_order: 5 },
];

export function mapDBSeminarToSeminar(db: DBSeminar): Seminar {
  return {
    id: db.id,
    title: db.title,
    categoryId: db.category_id,
    date: db.date,
    startTime: db.start_time ? db.start_time.slice(0, 5) : '00:00',
    endTime: db.end_time ? db.end_time.slice(0, 5) : '00:00',
    zoomUrl: db.zoom_url,
    zoomId: db.zoom_id || undefined,
    zoomPasscode: db.zoom_passcode || undefined,
    archiveUrl: db.archive_url || undefined,
    archivePasscode: db.archive_passcode || undefined,
    materialsUrl: db.materials_url || undefined,
    notes: db.notes || undefined,
    description: db.description || undefined,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

export function mapDBCategoryToCategory(db: DBCategory): Category {
  return {
    id: db.id,
    name: db.name,
    sortOrder: db.sort_order,
  };
}

/**
 * カテゴリー一覧の取得（未投入の場合は初期マスターを投入）
 */
export async function getCategoriesFromDB(): Promise<Category[]> {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      console.warn('Error fetching categories from Supabase:', error.message);
      return DEFAULT_INITIAL_CATEGORIES.map(mapDBCategoryToCategory);
    }

    if (!data || data.length === 0) {
      // 初期カテゴリーを自動投入
      const { data: inserted, error: insertError } = await supabase
        .from('categories')
        .upsert(DEFAULT_INITIAL_CATEGORIES)
        .select('*')
        .order('sort_order', { ascending: true });

      if (insertError) {
        console.warn('Error seeding categories:', insertError.message);
        return DEFAULT_INITIAL_CATEGORIES.map(mapDBCategoryToCategory);
      }
      return (inserted || []).map(mapDBCategoryToCategory);
    }

    return data.map(mapDBCategoryToCategory);
  } catch (err) {
    console.error('Failed to get categories from Supabase:', err);
    return DEFAULT_INITIAL_CATEGORIES.map(mapDBCategoryToCategory);
  }
}

/**
 * カテゴリーの作成
 */
export async function createCategoryInDB(name: string, sortOrder: number): Promise<Category | null> {
  const id = `cat_${Date.now()}`;
  const { data, error } = await supabase
    .from('categories')
    .insert([{ id, name, sort_order: sortOrder }])
    .select('*')
    .single();

  if (error) {
    console.error('Error creating category in Supabase:', error);
    throw error;
  }
  return data ? mapDBCategoryToCategory(data) : null;
}

/**
 * カテゴリーの更新
 */
export async function updateCategoryInDB(id: string, name: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .update({ name })
    .eq('id', id);

  if (error) {
    console.error('Error updating category in Supabase:', error);
    throw error;
  }
}

/**
 * カテゴリーの削除
 */
export async function deleteCategoryFromDB(id: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting category from Supabase:', error);
    throw error;
  }
}

/**
 * セミナー一覧の取得
 */
export async function getSeminarsFromDB(): Promise<Seminar[]> {
  try {
    const { data, error } = await supabase
      .from('seminars')
      .select('*')
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) {
      console.warn('Error fetching seminars from Supabase:', error.message);
      return [];
    }

    return (data || []).map(mapDBSeminarToSeminar);
  } catch (err) {
    console.error('Failed to get seminars from Supabase:', err);
    return [];
  }
}

/**
 * セミナーの新規作成
 */
export async function createSeminarInDB(
  seminar: Omit<Seminar, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Seminar> {
  const formattedStartTime =
    seminar.startTime.length === 5 ? `${seminar.startTime}:00` : seminar.startTime;
  const formattedEndTime =
    seminar.endTime.length === 5 ? `${seminar.endTime}:00` : seminar.endTime;

  const row = {
    title: seminar.title,
    category_id: seminar.categoryId,
    date: seminar.date,
    start_time: formattedStartTime,
    end_time: formattedEndTime,
    zoom_url: seminar.zoomUrl,
    zoom_id: seminar.zoomId || null,
    zoom_passcode: seminar.zoomPasscode || null,
    archive_url: seminar.archiveUrl || null,
    archive_passcode: seminar.archivePasscode || null,
    materials_url: seminar.materialsUrl || null,
    notes: seminar.notes || null,
    description: seminar.description || null,
  };

  const { data, error } = await supabase
    .from('seminars')
    .insert([row])
    .select('*')
    .single();

  if (error) {
    console.error('Error creating seminar in Supabase:', error);
    throw error;
  }

  return mapDBSeminarToSeminar(data);
}

/**
 * セミナーの更新
 */
export async function updateSeminarInDB(id: string, updates: Partial<Seminar>): Promise<Seminar> {
  const rowUpdates: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.title !== undefined) rowUpdates.title = updates.title;
  if (updates.categoryId !== undefined) rowUpdates.category_id = updates.categoryId;
  if (updates.date !== undefined) rowUpdates.date = updates.date;
  if (updates.startTime !== undefined) {
    rowUpdates.start_time =
      updates.startTime.length === 5 ? `${updates.startTime}:00` : updates.startTime;
  }
  if (updates.endTime !== undefined) {
    rowUpdates.end_time =
      updates.endTime.length === 5 ? `${updates.endTime}:00` : updates.endTime;
  }
  if (updates.zoomUrl !== undefined) rowUpdates.zoom_url = updates.zoomUrl;
  if (updates.zoomId !== undefined) rowUpdates.zoom_id = updates.zoomId || null;
  if (updates.zoomPasscode !== undefined) rowUpdates.zoom_passcode = updates.zoomPasscode || null;
  if (updates.archiveUrl !== undefined) rowUpdates.archive_url = updates.archiveUrl || null;
  if (updates.archivePasscode !== undefined) rowUpdates.archive_passcode = updates.archivePasscode || null;
  if (updates.materialsUrl !== undefined) rowUpdates.materials_url = updates.materialsUrl || null;
  if (updates.notes !== undefined) rowUpdates.notes = updates.notes || null;
  if (updates.description !== undefined) rowUpdates.description = updates.description || null;

  const { data, error } = await supabase
    .from('seminars')
    .update(rowUpdates)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    console.error('Error updating seminar in Supabase:', error);
    throw error;
  }

  return mapDBSeminarToSeminar(data);
}

/**
 * セミナーの削除
 */
export async function deleteSeminarFromDB(id: string): Promise<void> {
  const { error } = await supabase
    .from('seminars')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting seminar from Supabase:', error);
    throw error;
  }
}
