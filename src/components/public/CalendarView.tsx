'use client';

import React, { useState } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Seminar } from '@/types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { getSeminarStatus } from '@/lib/status';

export const CalendarView: React.FC = () => {
  const { seminars, categories, activeFilterCategoryId, openSeminarDetail } = useSeminar();

  // 現在表示中の年月
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // 月変更操作
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleCurrentMonth = () => {
    setCurrentDate(new Date());
  };

  // 月初日と総日数
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0: Sun, 1: Mon, ...
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // カレンダーセル用グリッド配列 (前月パディング + 当月 + 次月パディング)
  const calendarCells = [];

  // 前月の日付
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    calendarCells.push({
      dateStr: '',
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      isToday: false,
      seminars: [] as Seminar[],
    });
  }

  // 当月の日付
  const today = new Date();
  for (let d = 1; d <= daysInMonth; d++) {
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(d).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;

    const isToday =
      today.getFullYear() === year &&
      today.getMonth() === month &&
      today.getDate() === d;

    // この日のセミナーを抽出
    const daySeminars = seminars.filter((s) => {
      if (s.date !== dateStr) return false;
      if (activeFilterCategoryId !== 'all' && s.categoryId !== activeFilterCategoryId) {
        return false;
      }
      return true;
    }).sort((a, b) => a.startTime.localeCompare(b.startTime));

    calendarCells.push({
      dateStr,
      day: d,
      isCurrentMonth: true,
      isToday,
      seminars: daySeminars,
    });
  }

  // 次月のパディング (グリッドが7の倍数になるよう調整)
  const remaining = (7 - (calendarCells.length % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    calendarCells.push({
      dateStr: '',
      day: i,
      isCurrentMonth: false,
      isToday: false,
      seminars: [] as Seminar[],
    });
  }

  const WEEK_DAYS = [
    { label: '日', colorClass: 'text-rose-500 bg-rose-50/50' },
    { label: '月', colorClass: 'text-gray-700 bg-gray-50/50' },
    { label: '火', colorClass: 'text-gray-700 bg-gray-50/50' },
    { label: '水', colorClass: 'text-gray-700 bg-gray-50/50' },
    { label: '木', colorClass: 'text-gray-700 bg-gray-50/50' },
    { label: '金', colorClass: 'text-gray-700 bg-gray-50/50' },
    { label: '土', colorClass: 'text-sky-600 bg-sky-50/50' },
  ];

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-rose-100/80 shadow-soft">
      {/* カレンダーヘッダー: 月切り替え & タイトル */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              {year}年 <span className="text-rose-600">{month + 1}月</span>
            </h3>
            <p className="text-xs text-gray-500">セミナーの予定一覧</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-2 rounded-xl text-gray-600 hover:text-rose-600 hover:bg-rose-50 border border-gray-200 transition-colors"
            title="前月"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleCurrentMonth}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-700 hover:text-rose-600 hover:bg-rose-50 border border-gray-200 transition-colors"
          >
            今月
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-2 rounded-xl text-gray-600 hover:text-rose-600 hover:bg-rose-50 border border-gray-200 transition-colors"
            title="次月"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 曜日ヘッダー */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 mt-4 text-center">
        {WEEK_DAYS.map((wd, index) => (
          <div
            key={index}
            className={`py-2 rounded-xl text-xs sm:text-sm font-bold ${wd.colorClass}`}
          >
            {wd.label}
          </div>
        ))}
      </div>

      {/* カレンダーセルグリッド */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 mt-2">
        {calendarCells.map((cell, idx) => {
          const isSun = idx % 7 === 0;
          const isSat = idx % 7 === 6;

          return (
            <div
              key={idx}
              className={`min-h-[85px] sm:min-h-[110px] p-1.5 sm:p-2 rounded-2xl border transition-all flex flex-col justify-between ${
                !cell.isCurrentMonth
                  ? 'bg-gray-50/40 border-transparent text-gray-300 opacity-60'
                  : cell.isToday
                  ? 'bg-rose-50/40 border-rose-300 ring-2 ring-rose-200 shadow-xs'
                  : 'bg-white border-gray-100 hover:border-rose-200 hover:shadow-xs'
              }`}
            >
              {/* 日付数字 */}
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`text-xs sm:text-sm font-bold inline-flex items-center justify-center w-6 h-6 rounded-full ${
                    cell.isToday
                      ? 'bg-rose-600 text-white shadow-xs'
                      : !cell.isCurrentMonth
                      ? 'text-gray-300'
                      : isSun
                      ? 'text-rose-500'
                      : isSat
                      ? 'text-sky-600'
                      : 'text-gray-700'
                  }`}
                >
                  {cell.day}
                </span>

                {cell.seminars.length > 0 && (
                  <span className="hidden sm:inline-block text-[10px] text-rose-500 font-semibold">
                    {cell.seminars.length}件
                  </span>
                )}
              </div>

              {/* セミナーピル一覧 */}
              <div className="flex-1 flex flex-col gap-1 overflow-hidden">
                {cell.seminars.map((s) => {
                  const status = getSeminarStatus(s);
                  const isOngoing = status === 'ongoing';

                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => openSeminarDetail(s)}
                      className={`w-full text-left p-1 sm:p-1.5 rounded-lg text-[11px] font-medium leading-tight transition-transform hover:scale-[1.02] truncate shadow-2xs border ${
                        isOngoing
                          ? 'bg-rose-500 text-white border-rose-600 animate-pulse font-bold'
                          : 'bg-rose-50/90 text-rose-900 border-rose-200 hover:bg-rose-100'
                      }`}
                      title={`${s.startTime} ${s.title}`}
                    >
                      <span className="font-semibold block sm:inline mr-1 text-[10px] opacity-85 font-mono">
                        {s.startTime}
                      </span>
                      <span>{s.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
