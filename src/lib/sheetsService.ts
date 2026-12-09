import { Category, Seminar } from '@/types';

export interface SheetSeminarRow {
  id: string;
  title: string;
  category_id: string;
  date: string;
  start_time: string;
  end_time: string;
  zoom_url: string;
  zoom_id?: string | null;
  zoom_passcode?: string | null;
  archive_url?: string | null;
  archive_passcode?: string | null;
  materials_url?: string | null;
  notes?: string | null;
  description?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SheetCategoryRow {
  id: string;
  name: string;
  sort_order: number | string;
}

export class UnauthorizedError extends Error {
  constructor(message = '管理者認証に失敗しました') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

const API_ENDPOINT = '/api/seminars';

function normalizeTime(value: unknown): string {
  const str = String(value ?? '').trim();
  if (!str) return '00:00';
  const match = str.match(/^(\d{1,2}):(\d{2})/);
  if (match) {
    return `${match[1].padStart(2, '0')}:${match[2]}`;
  }
  return str.slice(0, 5);
}

function normalizeDate(value: unknown): string {
  const str = String(value ?? '').trim();
  if (!str) return '';
  const match = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (match) {
    return `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
  }
  return str;
}

function optionalStr(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  const s = String(value);
  return s === '' ? undefined : s;
}

export function mapRowToSeminar(row: SheetSeminarRow): Seminar {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    categoryId: String(row.category_id ?? ''),
    date: normalizeDate(row.date),
    startTime: normalizeTime(row.start_time),
    endTime: normalizeTime(row.end_time),
    zoomUrl: String(row.zoom_url ?? ''),
    zoomId: optionalStr(row.zoom_id),
    zoomPasscode: optionalStr(row.zoom_passcode),
    archiveUrl: optionalStr(row.archive_url),
    archivePasscode: optionalStr(row.archive_passcode),
    materialsUrl: optionalStr(row.materials_url),
    notes: optionalStr(row.notes),
    description: optionalStr(row.description),
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
  };
}

export function mapRowToCategory(row: SheetCategoryRow): Category {
  const orderNum = Number(row.sort_order);
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    sortOrder: Number.isNaN(orderNum) ? 0 : orderNum,
  };
}

async function postToApi<T>(payload: Record<string, unknown>): Promise<T> {
  const res = await fetch(API_ENDPOINT, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    throw new UnauthorizedError(data?.error || '管理者パスワードが正しくありません');
  }
  if (!res.ok || data?.ok === false) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

/**
 * 同期XMLHttpRequestでサーバー側の ADMIN_PASSWORD と照合する
 */
export function verifyAdminPasswordSync(password: string): boolean {
  if (!password) return false;
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', API_ENDPOINT, false);
    xhr.setRequestHeader('Content-Type', 'text/plain;charset=utf-8');
    xhr.send(
      JSON.stringify({
        action: 'verifyAuth',
        adminPassword: password,
      })
    );
    if (xhr.status !== 200) {
      return false;
    }
    const data = JSON.parse(xhr.responseText);
    return data?.ok === true;
  } catch (err) {
    console.error('Failed to verify admin password:', err);
    return false;
  }
}

/**
 * スプレッドシートからセミナー一覧とカテゴリー一覧を取得する
 */
export async function fetchBoardData(): Promise<{ seminars: Seminar[]; categories: Category[] }> {
  const res = await fetch(API_ENDPOINT, {
    method: 'GET',
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.ok === false) {
    throw new Error(data?.error || `データの取得に失敗しました (${res.status})`);
  }

  const categories = (Array.isArray(data.categories) ? data.categories : [])
    .map((row: SheetCategoryRow) => mapRowToCategory(row))
    .sort((a: Category, b: Category) => a.sortOrder - b.sortOrder);

  const seminars = (Array.isArray(data.seminars) ? data.seminars : [])
    .map((row: SheetSeminarRow) => mapRowToSeminar(row))
    .sort((a: Seminar, b: Seminar) =>
      `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`)
    );

  return { seminars, categories };
}

/**
 * セミナーの新規作成
 */
export async function createSeminarInSheet(
  seminar: Omit<Seminar, 'id' | 'createdAt' | 'updatedAt'>,
  adminPassword: string
): Promise<Seminar> {
  const nowIso = new Date().toISOString();
  const row: SheetSeminarRow = {
    id: crypto.randomUUID(),
    title: seminar.title,
    category_id: seminar.categoryId,
    date: seminar.date,
    start_time: seminar.startTime,
    end_time: seminar.endTime,
    zoom_url: seminar.zoomUrl,
    zoom_id: seminar.zoomId || '',
    zoom_passcode: seminar.zoomPasscode || '',
    archive_url: seminar.archiveUrl || '',
    archive_passcode: seminar.archivePasscode || '',
    materials_url: seminar.materialsUrl || '',
    notes: seminar.notes || '',
    description: seminar.description || '',
    created_at: nowIso,
    updated_at: nowIso,
  };

  const data = await postToApi<{ ok: true; seminar: SheetSeminarRow }>({
    action: 'createSeminar',
    adminPassword,
    seminar: row,
  });

  return mapRowToSeminar(data.seminar || row);
}

/**
 * セミナーの更新（updated_at のみ現在時刻に更新）
 */
export async function updateSeminarInSheet(
  id: string,
  updates: Partial<Seminar>,
  adminPassword: string
): Promise<Seminar> {
  const rowUpdates: Record<string, string> = {
    updated_at: new Date().toISOString(),
  };

  if ('title' in updates && updates.title !== undefined) rowUpdates.title = updates.title;
  if ('categoryId' in updates && updates.categoryId !== undefined) rowUpdates.category_id = updates.categoryId;
  if ('date' in updates && updates.date !== undefined) rowUpdates.date = updates.date;
  if ('startTime' in updates && updates.startTime !== undefined) rowUpdates.start_time = updates.startTime;
  if ('endTime' in updates && updates.endTime !== undefined) rowUpdates.end_time = updates.endTime;
  if ('zoomUrl' in updates && updates.zoomUrl !== undefined) rowUpdates.zoom_url = updates.zoomUrl;
  if ('zoomId' in updates) rowUpdates.zoom_id = updates.zoomId ?? '';
  if ('zoomPasscode' in updates) rowUpdates.zoom_passcode = updates.zoomPasscode ?? '';
  if ('archiveUrl' in updates) rowUpdates.archive_url = updates.archiveUrl ?? '';
  if ('archivePasscode' in updates) rowUpdates.archive_passcode = updates.archivePasscode ?? '';
  if ('materialsUrl' in updates) rowUpdates.materials_url = updates.materialsUrl ?? '';
  if ('notes' in updates) rowUpdates.notes = updates.notes ?? '';
  if ('description' in updates) rowUpdates.description = updates.description ?? '';

  const data = await postToApi<{ ok: true; seminar: SheetSeminarRow }>({
    action: 'updateSeminar',
    adminPassword,
    id,
    updates: rowUpdates,
  });

  return mapRowToSeminar(data.seminar);
}

/**
 * セミナーの削除
 */
export async function deleteSeminarFromSheet(id: string, adminPassword: string): Promise<void> {
  await postToApi<{ ok: true; id: string }>({
    action: 'deleteSeminar',
    adminPassword,
    id,
  });
}

/**
 * カテゴリーの新規作成
 */
export async function createCategoryInSheet(
  name: string,
  sortOrder: number,
  adminPassword: string
): Promise<Category> {
  const row: SheetCategoryRow = {
    id: crypto.randomUUID(),
    name: name.trim(),
    sort_order: sortOrder,
  };

  const data = await postToApi<{ ok: true; category: SheetCategoryRow }>({
    action: 'createCategory',
    adminPassword,
    category: row,
  });

  return mapRowToCategory(data.category || row);
}

/**
 * カテゴリーの更新
 */
export async function updateCategoryInSheet(
  id: string,
  name: string,
  adminPassword: string
): Promise<void> {
  await postToApi<{ ok: true; category: SheetCategoryRow }>({
    action: 'updateCategory',
    adminPassword,
    id,
    updates: {
      name: name.trim(),
    },
  });
}

/**
 * カテゴリーの削除
 */
export async function deleteCategoryFromSheet(id: string, adminPassword: string): Promise<void> {
  await postToApi<{ ok: true; id: string }>({
    action: 'deleteCategory',
    adminPassword,
    id,
  });
}
