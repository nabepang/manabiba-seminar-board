'use client';

import React, { useState } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Seminar } from '@/types';
import { ParsedZoomResult } from '@/lib/zoom-parser';
import { ZoomParserSection } from './ZoomParserSection';
import { AdminSeminarTable } from './AdminSeminarTable';
import { SeminarFormModal } from './SeminarFormModal';
import { CategoryManagerModal } from './CategoryManagerModal';
import { Modal } from '../ui/Modal';
import {
  ShieldCheck,
  Plus,
  Layers,
  Settings,
  Calendar,
  Video,
  PlayCircle,
  FileText,
  Key,
  LogOut,
  Sparkles,
  RefreshCw,
  Save,
} from 'lucide-react';
import { getSeminarStatus } from '@/lib/status';

// 会員ログインID・PW設定機能の有効化フラグ (現在は無効化・非表示)
const SHOW_MEMBER_PLATFORM_CONFIG = false;

interface AdminDashboardProps {
  onBackToPublic: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToPublic }) => {
  const {
    seminars,
    categories,
    adminConfig,
    updateAdminConfig,
    logoutAdmin,
    resetAllData,
  } = useSeminar();

  // モーダル管理状態
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingSeminar, setEditingSeminar] = useState<Seminar | null>(null);
  const [parsedDataForForm, setParsedDataForForm] = useState<ParsedZoomResult | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // サイト設定編集用状態
  const [newPassword, setNewPassword] = useState('');
  const [memberId, setMemberId] = useState(adminConfig.memberId || '');
  const [memberPw, setMemberPw] = useState(adminConfig.memberPw || '');
  const [learningUrl, setLearningUrl] = useState(adminConfig.learningPlatformUrl || '');

  // 統計集計
  const totalSeminars = seminars.length;
  const upcomingCount = seminars.filter((s) => getSeminarStatus(s) !== 'completed').length;
  const archivedCount = seminars.filter((s) => !!s.archiveUrl).length;

  const handleOpenCreateForm = () => {
    setEditingSeminar(null);
    setParsedDataForForm(null);
    setIsFormModalOpen(true);
  };

  const handleEditSeminar = (seminar: Seminar) => {
    setEditingSeminar(seminar);
    setParsedDataForForm(null);
    setIsFormModalOpen(true);
  };

  const handleApplyParsedData = (data: ParsedZoomResult) => {
    setEditingSeminar(null);
    setParsedDataForForm(data);
    setIsFormModalOpen(true);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminConfig({
      adminPasswordHash: newPassword ? newPassword : adminConfig.adminPasswordHash,
      memberId: memberId.trim(),
      memberPw: memberPw.trim(),
      learningPlatformUrl: learningUrl.trim(),
    });
    setNewPassword('');
    setIsConfigModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* 管理画面トップバー & 統計 */}
      <div className="bg-white rounded-3xl p-6 border border-rose-100 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-white shadow-md shadow-rose-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  管理者セッション中
                </span>
                <span className="text-xs text-gray-400">ログイン認証済</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mt-0.5">
                管理者コントロールパネル
              </h2>
            </div>
          </div>

          {/* クイックアクションボタン群 */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenCreateForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-rose-500/20 transition-all hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>新規セミナー登録</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCategoryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-semibold border border-rose-200 transition-colors"
            >
              <Layers className="w-4 h-4" />
              <span>カテゴリー管理</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMemberId(adminConfig.memberId || '');
                setMemberPw(adminConfig.memberPw || '');
                setLearningUrl(adminConfig.learningPlatformUrl || '');
                setIsConfigModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs sm:text-sm font-medium border border-gray-200 transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>設定・PW</span>
            </button>
          </div>
        </div>

        {/* 統計ミニカード */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100/80">
            <span className="text-xs font-semibold text-rose-700 block">総セミナー数</span>
            <span className="text-2xl font-bold text-gray-900 mt-1 block">{totalSeminars}</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/80">
            <span className="text-xs font-semibold text-emerald-700 block">開催予定・開催中</span>
            <span className="text-2xl font-bold text-gray-900 mt-1 block">{upcomingCount}</span>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100/80">
            <span className="text-xs font-semibold text-purple-700 block">アーカイブ登録済</span>
            <span className="text-2xl font-bold text-gray-900 mt-1 block">{archivedCount}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-xs font-semibold text-slate-600 block">登録カテゴリー数</span>
            <span className="text-2xl font-bold text-gray-900 mt-1 block">{categories.length}</span>
          </div>
        </div>
      </div>

      {/* Zoom招待文自動解析機能 */}
      <ZoomParserSection onApplyParsedData={handleApplyParsedData} />

      {/* 登録セミナー管理テーブル（インライン編集機能付き） */}
      <AdminSeminarTable onEditSeminar={handleEditSeminar} />

      {/* 新規・編集モーダル */}
      <SeminarFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingSeminar(null);
          setParsedDataForForm(null);
        }}
        initialSeminar={editingSeminar}
        parsedData={parsedDataForForm}
        onOpenCategoryManager={() => {
          setIsCategoryModalOpen(true);
        }}
      />

      {/* カテゴリーマスター管理モーダル */}
      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />

      {/* サイト設定・PW変更モーダル */}
      <Modal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        title={
          <div className="flex items-center gap-2 text-rose-700">
            <Settings className="w-5 h-5" />
            <span>サイト設定・管理者パスワード変更</span>
          </div>
        }
        maxWidth="md"
      >
        <form onSubmit={handleSaveConfig} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              管理者パスワード変更 (変更する場合のみ入力)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="新しいパスワードを入力"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />
          </div>

          {/* 会員プラットフォーム設定 (必要に応じて SHOW_MEMBER_PLATFORM_CONFIG を true に切り替え可能) */}
          {SHOW_MEMBER_PLATFORM_CONFIG && (
            <>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  会員案内 共通ログインID
                </label>
                <input
                  type="text"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  placeholder="例: manabiba-member"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  会員案内 共通初期PW
                </label>
                <input
                  type="text"
                  value={memberPw}
                  onChange={(e) => setMemberPw(e.target.value)}
                  placeholder="例: ai2026welfare"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  学習プラットフォームURL
                </label>
                <input
                  type="url"
                  value={learningUrl}
                  onChange={(e) => setLearningUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                />
              </div>
            </>
          )}

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                if (confirm('データをまっさらに初期化しますか？')) {
                  resetAllData();
                  setIsConfigModalOpen(false);
                }
              }}
              className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1 font-medium"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>データを初期化</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsConfigModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-gray-600 hover:bg-gray-100"
              >
                キャンセル
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold shadow-xs hover:from-rose-600 hover:to-pink-600"
              >
                保存する
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
