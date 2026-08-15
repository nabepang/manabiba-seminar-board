'use client';

import React from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { getSeminarStatus, formatJapaneseDate, isWithinNextTwoWeeks } from '@/lib/status';
import { generateGoogleCalendarUrl } from '@/lib/calendar';
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  PlayCircle,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Info,
} from 'lucide-react';
import { Seminar } from '@/types';

export const PickupSection: React.FC = () => {
  const { seminars, categories, activeFilterCategoryId, openSeminarDetail } = useSeminar();

  // 直近2週間のセミナー（今日含む、または開催予定・開催中）をフィルタリング
  const pickupSeminars = seminars
    .filter((s) => {
      // カテゴリ絞り込み
      if (activeFilterCategoryId !== 'all' && s.categoryId !== activeFilterCategoryId) {
        return false;
      }
      // 直近2週間以内 または 開催中・直近開催予定
      const status = getSeminarStatus(s);
      return status === 'ongoing' || isWithinNextTwoWeeks(s.date);
    })
    .sort((a, b) => {
      // 日付と時間順にソート
      const dateA = `${a.date}T${a.startTime}`;
      const dateB = `${b.date}T${b.startTime}`;
      return dateA.localeCompare(dateB);
    });

  if (pickupSeminars.length === 0) {
    return null; // 直近セミナーがない場合は非表示または静かに案内
  }

  return (
    <section className="mb-12">
      {/* セクション見出し */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-500 to-pink-400 flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span>直近のセミナー予定</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                直近2週間
              </span>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              気になるセミナーはワンクリックでZoom参加またはGoogleカレンダーに登録できます
            </p>
          </div>
        </div>
      </div>

      {/* ピックアップカードグリッド */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {pickupSeminars.map((seminar) => (
          <PickupCard
            key={seminar.id}
            seminar={seminar}
            onOpenDetail={() => openSeminarDetail(seminar)}
          />
        ))}
      </div>
    </section>
  );
};

interface PickupCardProps {
  seminar: Seminar;
  onOpenDetail: () => void;
}

const PickupCard: React.FC<PickupCardProps> = ({ seminar, onOpenDetail }) => {
  const { categories } = useSeminar();
  const status = getSeminarStatus(seminar);
  const category = categories.find((c) => c.id === seminar.categoryId);
  const googleCalUrl = generateGoogleCalendarUrl(seminar);

  return (
    <div
      className={`group relative bg-white rounded-3xl p-5 border transition-all duration-300 flex flex-col justify-between hover:shadow-hover ${
        status === 'ongoing'
          ? 'border-rose-300 ring-2 ring-rose-400/50 shadow-md bg-gradient-to-b from-rose-50/20 to-white'
          : 'border-rose-100/80 shadow-soft hover:border-rose-200'
      }`}
    >
      <div>
        {/* 上部バッジエリア: カテゴリー & 日程 */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
            {category?.name || '講座'}
          </span>

          <div className="flex items-center gap-2">
            {status === 'ongoing' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                開催中
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              <CalendarIcon className="w-3 h-3 text-slate-500" />
              {formatJapaneseDate(seminar.date)}
            </span>
          </div>
        </div>

        {/* セミナー題名 */}
        <h3
          onClick={onOpenDetail}
          className="text-base font-bold text-gray-800 group-hover:text-rose-600 transition-colors leading-snug line-clamp-2 cursor-pointer mb-2"
        >
          {seminar.title}
        </h3>

        {/* 時間 */}
        <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium mb-3">
          <Clock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          <span>{seminar.startTime} 〜 {seminar.endTime}</span>
        </div>

        {/* 説明文 (最大2行) */}
        {seminar.description && (
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4">
            {seminar.description}
          </p>
        )}
      </div>

      {/* フッターアクションエリア */}
      <div className="pt-3 border-t border-gray-100 space-y-2">
        {/* 主要アクションボタン */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenDetail}
            className="flex-1 py-2 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold border border-gray-200 transition-colors text-center"
          >
            詳細を見る
          </button>

          {/* 状態別Zoom・アーカイブボタン */}
          {status === 'ongoing' ? (
            <a
              href={seminar.zoomUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[1.5] py-2 px-3 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white text-xs font-bold shadow-sm shadow-rose-500/30 flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.02] animate-pulse"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Zoomに参加</span>
            </a>
          ) : status === 'upcoming' ? (
            <a
              href={seminar.zoomUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[1.5] py-2 px-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.02]"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Zoomに参加</span>
            </a>
          ) : seminar.archiveUrl ? (
            <a
              href={seminar.archiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[1.5] py-2 px-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.02]"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>アーカイブ視聴</span>
            </a>
          ) : (
            <span className="flex-[1.5] py-2 px-3 rounded-xl bg-gray-100 text-gray-400 text-xs font-medium text-center cursor-not-allowed">
              録画準備中
            </span>
          )}
        </div>

        {/* Googleカレンダー追加リンク */}
        <div className="flex items-center justify-end">
          <a
            href={googleCalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-rose-600 font-medium transition-colors"
          >
            <CalendarIcon className="w-3 h-3 text-gray-400" />
            <span>Googleカレンダーに追加</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
        </div>
      </div>
    </div>
  );
};
