'use client';

import React, { useState } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Sparkles, Lock, ShieldCheck, LogOut, HeartHandshake } from 'lucide-react';
import { AdminLoginModal } from '../admin/AdminLoginModal';

interface HeaderProps {
  onOpenAdminModal?: () => void;
  isAdminView?: boolean;
  setIsAdminView?: (val: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  isAdminView = false,
  setIsAdminView,
}) => {
  const { adminConfig, isAdminLoggedIn, logoutAdmin } = useSeminar();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleAdminButtonClick = () => {
    if (isAdminLoggedIn) {
      if (setIsAdminView) {
        setIsAdminView(!isAdminView);
      }
    } else {
      setIsLoginModalOpen(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-rose-100/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* ブランドロゴ & タイトル */}
            <div
              className="flex items-center gap-3.5 cursor-pointer select-none group"
              onClick={() => setIsAdminView && setIsAdminView(false)}
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 via-pink-500 to-rose-600 flex items-center justify-center text-white shadow-md shadow-rose-500/20 group-hover:scale-105 transition-transform duration-200">
                <HeartHandshake className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100/80 text-rose-700 tracking-wide">
                    コミュニティ掲示板
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-rose-500 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    AIまなびば
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-800 tracking-tight flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-rose-600">{adminConfig.siteTitle}</span>
                  <span className="text-gray-600 font-medium text-sm sm:text-base hidden xs:inline">
                    {adminConfig.subTitle}
                  </span>
                </h1>
              </div>
            </div>

            {/* ナビゲーション & 管理者エリア */}
            <div className="flex items-center gap-2.5">
              {isAdminLoggedIn ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAdminView && setIsAdminView(!isAdminView)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs ${
                      isAdminView
                        ? 'bg-rose-600 text-white shadow-rose-600/20'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    {isAdminView ? '一般画面に戻る' : '管理ダッシュボード'}
                  </button>

                  <button
                    type="button"
                    onClick={logoutAdmin}
                    className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="管理者ログアウト"
                    aria-label="管理者ログアウト"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAdminButtonClick}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-gray-600 hover:text-rose-600 bg-gray-50/80 hover:bg-rose-50 border border-gray-200/80 hover:border-rose-200 transition-all shadow-xs"
                >
                  <Lock className="w-3.5 h-3.5 text-gray-400" />
                  管理者ページ
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 管理者ログインモーダル */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={() => {
          setIsLoginModalOpen(false);
          if (setIsAdminView) setIsAdminView(true);
        }}
      />
    </>
  );
};
