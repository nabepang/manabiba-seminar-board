'use client';

import React, { useState } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Seminar } from '@/types';
import { formatFullJapaneseDate, getSeminarStatus } from '@/lib/status';
import { generateGoogleCalendarUrl } from '@/lib/calendar';
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  PlayCircle,
  Search,
  ExternalLink,
  ChevronRight,
  Filter,
} from 'lucide-react';

export const ListView: React.FC = () => {
  const { seminars, categories, activeFilterCategoryId, openSeminarDetail } = useSeminar();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'past'>('all');

  // フィルタリング
  const filteredSeminars = seminars
    .filter((s) => {
      // カテゴリフィルター
      if (activeFilterCategoryId !== 'all' && s.categoryId !== activeFilterCategoryId) {
        return false;
      }
      // 検索クエリ
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = s.title.toLowerCase().includes(q);
        const descMatch = (s.description || '').toLowerCase().includes(q);
        if (!titleMatch && !descMatch) return false;
      }
      // 開催状態タブ
      const status = getSeminarStatus(s);
      if (activeTab === 'upcoming' && status === 'completed') return false;
      if (activeTab === 'past' && status !== 'completed') return false;

      return true;
    })
    .sort((a, b) => {
      // 開催予定・開催中は昇順、過去は降順
      if (activeTab === 'past') {
        return `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`);
      }
      return `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`);
    });

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-rose-100/80 shadow-soft space-y-5">
      {/* リストコントロール: 検索バー & タブ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-1.5 p-1 bg-gray-100/80 rounded-2xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'all'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            すべて表示
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'upcoming'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            開催予定のみ
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('past')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'past'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            アーカイブ・過去
          </button>
        </div>

        {/* 検索窓 */}
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="タイトルや内容で検索..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all bg-gray-50/50"
          />
        </div>
      </div>

      {/* リスト一覧 */}
      {filteredSeminars.length === 0 ? (
        <div className="py-12 text-center text-gray-400 text-sm">
          該当するセミナーが見つかりませんでした。
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {filteredSeminars.map((seminar) => {
            const status = getSeminarStatus(seminar);
            const category = categories.find((c) => c.id === seminar.categoryId);
            const googleCalUrl = generateGoogleCalendarUrl(seminar);

            return (
              <div
                key={seminar.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-rose-50/20 px-2 rounded-2xl transition-colors group"
              >
                {/* 左側: 日程・情報 */}
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                      {category?.name || '講座'}
                    </span>

                    <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                      <CalendarIcon className="w-3.5 h-3.5 text-rose-400" />
                      {formatFullJapaneseDate(seminar.date)}
                    </span>

                    <span className="text-xs text-gray-500 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3 text-gray-400" />
                      {seminar.startTime}〜{seminar.endTime}
                    </span>

                    {status === 'ongoing' && (
                      <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-rose-600 text-white animate-pulse">
                        🔴 開催中
                      </span>
                    )}
                  </div>

                  <h4
                    onClick={() => openSeminarDetail(seminar)}
                    className="text-base font-bold text-gray-800 group-hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    {seminar.title}
                  </h4>

                  {seminar.description && (
                    <p className="text-xs text-gray-500 line-clamp-1">
                      {seminar.description}
                    </p>
                  )}
                </div>

                {/* 右側: アクションボタン群 */}
                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => openSeminarDetail(seminar)}
                    className="px-3 py-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold border border-gray-200 transition-colors"
                  >
                    詳細
                  </button>

                  {status === 'ongoing' ? (
                    <a
                      href={seminar.zoomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 animate-pulse"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Zoom参加</span>
                    </a>
                  ) : status === 'upcoming' ? (
                    <a
                      href={seminar.zoomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Zoom参加</span>
                    </a>
                  ) : seminar.archiveUrl ? (
                    <a
                      href={seminar.archiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>録画視聴</span>
                    </a>
                  ) : null}

                  {status !== 'completed' && (
                    <a
                      href={googleCalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Googleカレンダーに追加"
                    >
                      <CalendarIcon className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
