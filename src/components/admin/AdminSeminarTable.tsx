'use client';

import React, { useState } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Seminar } from '@/types';
import { formatJapaneseDate, getSeminarStatus } from '@/lib/status';
import {
  Edit,
  Trash2,
  Save,
  Check,
  Search,
  ExternalLink,
  Video,
  PlayCircle,
  FileText,
  Clock,
  ArrowUpDown,
  Filter,
  Layers,
  Sparkles,
} from 'lucide-react';

interface AdminSeminarTableProps {
  onEditSeminar: (seminar: Seminar) => void;
}

export const AdminSeminarTable: React.FC<AdminSeminarTableProps> = ({ onEditSeminar }) => {
  const { seminars, categories, deleteSeminar, quickUpdateArchive, showToast } = useSeminar();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // インライン編集用の一時状態マップ (seminarId -> { archiveUrl, archivePasscode, materialsUrl, notes, isDirty })
  const [inlineValues, setInlineValues] = useState<
    Record<
      string,
      {
        archiveUrl: string;
        archivePasscode: string;
        materialsUrl: string;
        notes: string;
        isDirty: boolean;
      }
    >
  >({});

  // 変更検知とインライン値更新
  const handleInlineChange = (
    id: string,
    field: 'archiveUrl' | 'archivePasscode' | 'materialsUrl' | 'notes',
    value: string,
    currentSeminar: Seminar
  ) => {
    setInlineValues((prev) => {
      const existing = prev[id] || {
        archiveUrl: currentSeminar.archiveUrl || '',
        archivePasscode: currentSeminar.archivePasscode || '',
        materialsUrl: currentSeminar.materialsUrl || '',
        notes: currentSeminar.notes || '',
        isDirty: false,
      };

      return {
        ...prev,
        [id]: {
          ...existing,
          [field]: value,
          isDirty: true,
        },
      };
    });
  };

  // インライン即時保存
  const handleQuickSave = (seminar: Seminar) => {
    const inline = inlineValues[seminar.id];
    if (!inline) return;

    quickUpdateArchive(
      seminar.id,
      inline.archiveUrl.trim() || undefined,
      inline.archivePasscode.trim() || undefined,
      inline.materialsUrl.trim() || undefined,
      inline.notes.trim() || undefined
    );

    setInlineValues((prev) => ({
      ...prev,
      [seminar.id]: {
        ...prev[seminar.id],
        isDirty: false,
      },
    }));
  };

  // 削除ハンドラ
  const handleDelete = (seminar: Seminar) => {
    if (window.confirm(`セミナー「${seminar.title}」を本当に削除しますか？`)) {
      deleteSeminar(seminar.id);
    }
  };

  // フィルタリング & ソート
  const filteredSeminars = seminars
    .filter((s) => {
      if (selectedCategory !== 'all' && s.categoryId !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = s.title.toLowerCase().includes(q);
        const matchDesc = (s.description || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const dateA = `${a.date}T${a.startTime}`;
      const dateB = `${b.date}T${b.startTime}`;
      return sortOrder === 'desc'
        ? dateB.localeCompare(dateA)
        : dateA.localeCompare(dateB);
    });

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-rose-100/80 shadow-soft space-y-5">
      {/* テーブル上部バー */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div>
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <span>登録セミナー一覧 & クイックアーカイブ編集</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-semibold">
              {filteredSeminars.length}件
            </span>
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            セミナー終了後は、一覧から直接アーカイブURLや資料URLを入力し「💾」を押すだけで即時更新されます。
          </p>
        </div>

        {/* 検索・ソート・カテゴリフィルター */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* カテゴリ */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:border-rose-400"
          >
            <option value="all">すべてのカテゴリー</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* ソート切り替え */}
          <button
            type="button"
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 font-medium"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{sortOrder === 'desc' ? '開催日 (新しい順)' : '開催日 (古い順)'}</span>
          </button>

          {/* 検索入力 */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="検索..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-rose-400 max-w-[150px] sm:max-w-xs"
            />
          </div>
        </div>
      </div>

      {/* セミナー一覧テーブル */}
      {filteredSeminars.length === 0 ? (
        <div className="py-12 text-center text-gray-400 text-sm">
          登録されているセミナーがありません。
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-rose-50/50 text-gray-700 font-bold border-b border-rose-100">
                <th className="py-3 px-3 rounded-l-xl">日程・状態</th>
                <th className="py-3 px-3">セミナー基本情報</th>
                <th className="py-3 px-3 min-w-[280px]">
                  <span className="flex items-center gap-1 text-purple-800">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    クイックアーカイブ・資料登録
                  </span>
                </th>
                <th className="py-3 px-3 text-right rounded-r-xl">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSeminars.map((seminar) => {
                const status = getSeminarStatus(seminar);
                const category = categories.find((c) => c.id === seminar.categoryId);
                const inline = inlineValues[seminar.id] || {
                  archiveUrl: seminar.archiveUrl || '',
                  archivePasscode: seminar.archivePasscode || '',
                  materialsUrl: seminar.materialsUrl || '',
                  notes: seminar.notes || '',
                  isDirty: false,
                };

                return (
                  <tr
                    key={seminar.id}
                    className="hover:bg-rose-50/20 transition-colors group"
                  >
                    {/* 日程・状態 */}
                    <td className="py-4 px-3 align-top whitespace-nowrap">
                      <div className="space-y-1">
                        <span className="font-bold text-gray-800 block text-xs">
                          {formatJapaneseDate(seminar.date)}
                        </span>
                        <span className="text-[11px] text-gray-500 font-mono block">
                          {seminar.startTime}〜{seminar.endTime}
                        </span>
                        {status === 'ongoing' && (
                          <span className="inline-block px-2 py-0.2 rounded-full text-[10px] font-bold bg-rose-600 text-white animate-pulse">
                            🔴 開催中
                          </span>
                        )}
                        {status === 'upcoming' && (
                          <span className="inline-block px-2 py-0.2 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            開催前
                          </span>
                        )}
                        {status === 'completed' && (
                          <span className="inline-block px-2 py-0.2 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600">
                            終了済
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 基本情報 */}
                    <td className="py-4 px-3 align-top">
                      <div className="space-y-1.5 max-w-sm">
                        <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                          {category?.name || '未分類'}
                        </span>
                        <h4 className="font-bold text-sm text-gray-800 leading-snug">
                          {seminar.title}
                        </h4>
                        <div className="text-[11px] text-gray-500 font-mono flex items-center gap-2 truncate">
                          <span>Zoom: {seminar.zoomUrl}</span>
                          {seminar.zoomPasscode && <span>(PW: {seminar.zoomPasscode})</span>}
                        </div>
                      </div>
                    </td>

                    {/* インライン・クイック編集エリア */}
                    <td className="py-4 px-3 align-top bg-purple-50/15 rounded-xl border border-transparent group-hover:border-purple-100 transition-all">
                      <div className="space-y-2">
                        {/* アーカイブURL入力 */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-purple-700 w-16 shrink-0 flex items-center gap-1">
                            <PlayCircle className="w-3 h-3" />
                            録画URL
                          </span>
                          <input
                            type="url"
                            value={inline.archiveUrl}
                            onChange={(e) =>
                              handleInlineChange(seminar.id, 'archiveUrl', e.target.value, seminar)
                            }
                            placeholder="https://vimeo.com/... または Zoom録画URL"
                            className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-purple-200 focus:outline-none focus:ring-1 focus:ring-purple-400 bg-white font-mono"
                          />
                        </div>

                        {/* アーカイブPW & 資料URL */}
                        <div className="grid grid-cols-2 gap-1.5">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-semibold text-gray-500 shrink-0">PW:</span>
                            <input
                              type="text"
                              value={inline.archivePasscode}
                              onChange={(e) =>
                                handleInlineChange(seminar.id, 'archivePasscode', e.target.value, seminar)
                              }
                              placeholder="視聴PW"
                              className="w-full px-2 py-1 text-xs rounded-lg border border-purple-200 focus:outline-none focus:ring-1 focus:ring-purple-400 bg-white font-mono"
                            />
                          </div>

                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-semibold text-gray-500 shrink-0 flex items-center gap-0.5">
                              <FileText className="w-2.5 h-2.5" />
                              資料:
                            </span>
                            <input
                              type="url"
                              value={inline.materialsUrl}
                              onChange={(e) =>
                                handleInlineChange(seminar.id, 'materialsUrl', e.target.value, seminar)
                              }
                              placeholder="Google Drive等"
                              className="w-full px-2 py-1 text-xs rounded-lg border border-purple-200 focus:outline-none focus:ring-1 focus:ring-purple-400 bg-white font-mono"
                            />
                          </div>
                        </div>

                        {/* クイック保存ボタン */}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] text-gray-400">
                            {inline.isDirty ? (
                              <span className="text-amber-600 font-bold">● 未保存の変更あり</span>
                            ) : seminar.archiveUrl ? (
                              <span className="text-emerald-600 font-semibold flex items-center gap-0.5">
                                <Check className="w-3 h-3" />
                                登録済み
                              </span>
                            ) : (
                              '未登録'
                            )}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleQuickSave(seminar)}
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                              inline.isDirty
                                ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-xs animate-pulse hover:scale-105'
                                : 'bg-purple-100 hover:bg-purple-200 text-purple-800'
                            }`}
                            title="このセミナーのアーカイブ・資料情報を即時保存"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>保存</span>
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* 操作ボタン */}
                    <td className="py-4 px-3 align-top text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditSeminar(seminar)}
                          className="p-2 rounded-xl text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="全項目をモーダルで編集"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(seminar)}
                          className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="セミナーを削除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
