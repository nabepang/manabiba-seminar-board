'use client';

import React, { useState } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { PickupSection } from '@/components/public/PickupSection';
import { CategoryFilter } from '@/components/public/CategoryFilter';
import { CalendarView } from '@/components/public/CalendarView';
import { ListView } from '@/components/public/ListView';
import { PlatformGuideSection } from '@/components/public/PlatformGuideSection';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { Calendar, List, Sparkles, HeartHandshake, BookOpen } from 'lucide-react';

// 会員専用学習プラットフォーム・特典エリアの表示フラグ (現在は非表示)
const SHOW_PLATFORM_GUIDE = false;

export default function HomePage() {
  const { adminConfig, isAdminLoggedIn, isLoaded } = useSeminar();
  const [isAdminView, setIsAdminView] = useState(false);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-rose-50 to-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-500 flex items-center justify-center text-white animate-bounce shadow-lg shadow-rose-500/20">
            <HeartHandshake className="w-7 h-7" />
          </div>
          <p className="text-sm font-semibold text-rose-700 animate-pulse">
            まなびば掲示板を読み込み中...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* 共通ヘッダー */}
      <Header isAdminView={isAdminView} setIsAdminView={setIsAdminView} />

      {/* メインコンテンツ */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {isAdminLoggedIn && isAdminView ? (
          /* 管理者ダッシュボードビュー */
          <AdminDashboard onBackToPublic={() => setIsAdminView(false)} />
        ) : (
          /* 一般参加者向けポータルビュー */
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* ヒーローブランドバナー */}
            <div className="relative overflow-hidden bg-gradient-to-r from-rose-400 via-pink-500 to-rose-500 rounded-3xl p-6 sm:p-10 text-white shadow-soft">
              <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/3 -mb-10 w-48 h-48 bg-rose-300/20 rounded-full blur-xl pointer-events-none" />

              <div className="relative z-10 max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold text-white">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>福祉・教育現場のやさしいAIコミュニティ</span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                  {adminConfig.siteTitle} <br className="hidden sm:inline" />
                  <span className="text-rose-100 font-bold">{adminConfig.subTitle}</span>
                </h1>

                <p className="text-sm sm:text-base text-rose-50 font-medium leading-relaxed">
                  {adminConfig.catchphrase}。定期セミナーへのワンクリック参加や、過去の録画アーカイブ・配布資料の確認がここからいつでも行えます。
                </p>
              </div>
            </div>

            {/* 直近2週間セミナー ピックアップ */}
            <PickupSection />

            {/* カレンダー & リスト ビュー切り替えセクション */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-rose-500" />
                    <span>セミナー一覧・スケジュール</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    カレンダーまたは一覧リストからお好みの表示方法をお選びいただけます
                  </p>
                </div>

                {/* 表示切り替えトグル */}
                <div className="flex items-center gap-1.5 p-1 bg-gray-100/80 rounded-2xl self-start sm:self-auto border border-gray-200/60 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('calendar')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      viewMode === 'calendar'
                        ? 'bg-white text-rose-600 shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>カレンダー表示</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      viewMode === 'list'
                        ? 'bg-white text-rose-600 shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>リスト表示</span>
                  </button>
                </div>
              </div>

              {/* カテゴリーフィルターバー */}
              <CategoryFilter />

              {/* カレンダー または リストビュー */}
              {viewMode === 'calendar' ? <CalendarView /> : <ListView />}
            </div>

            {/* 会員専用学習プラットフォーム & 特典案内エリア（現在は非表示） */}
            {SHOW_PLATFORM_GUIDE && <PlatformGuideSection />}
          </div>
        )}
      </main>

      {/* 共通フッター */}
      <Footer />
    </div>
  );
}
