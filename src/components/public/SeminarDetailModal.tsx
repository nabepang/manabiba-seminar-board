'use client';

import React from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Modal } from '../ui/Modal';
import { getSeminarStatus, formatFullJapaneseDate } from '@/lib/status';
import { generateGoogleCalendarUrl } from '@/lib/calendar';
import {
  Video,
  Copy,
  Calendar as CalendarIcon,
  Clock,
  FileText,
  ExternalLink,
  PlayCircle,
  Key,
  Layers,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const SeminarDetailModal: React.FC = () => {
  const { selectedSeminarForDetail, openSeminarDetail, categories, copyToClipboard } = useSeminar();

  if (!selectedSeminarForDetail) return null;

  const seminar = selectedSeminarForDetail;
  const status = getSeminarStatus(seminar);
  const category = categories.find((c) => c.id === seminar.categoryId);
  const googleCalUrl = generateGoogleCalendarUrl(seminar);

  return (
    <Modal
      isOpen={!!selectedSeminarForDetail}
      onClose={() => openSeminarDetail(null)}
      title={
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700">
            {category?.name || '講座'}
          </span>
          <span className="text-sm font-semibold text-gray-500">セミナー詳細</span>
        </div>
      }
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* ステータスバッジ & タイトル */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            {status === 'ongoing' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white animate-pulse">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                🔴 開催中
              </span>
            )}
            {status === 'upcoming' && (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                開催予定
              </span>
            )}
            {status === 'completed' && (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                開催終了
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
            {seminar.title}
          </h2>
        </div>

        {/* 開催日時バー */}
        <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-rose-50/60 via-pink-50/30 to-purple-50/40 border border-rose-100">
          <div className="flex items-center gap-2 text-rose-900 font-semibold text-sm sm:text-base">
            <CalendarIcon className="w-5 h-5 text-rose-500 shrink-0" />
            <span>{formatFullJapaneseDate(seminar.date)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-rose-800 font-medium text-sm sm:text-base">
            <Clock className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{seminar.startTime} 〜 {seminar.endTime}</span>
          </div>

          {/* Googleカレンダー追加 */}
          <div className="ml-auto">
            <a
              href={googleCalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold border border-rose-200 shadow-xs transition-colors"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Googleカレンダーに追加</span>
              <ExternalLink className="w-3 h-3 text-rose-400" />
            </a>
          </div>
        </div>

        {/* Zoom接続情報カード */}
        <div className="p-5 rounded-2xl bg-white border-2 border-rose-100 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
              <Video className="w-4 h-4 text-rose-500" />
              <span>Zoom接続情報</span>
            </h3>
            {status === 'ongoing' ? (
              <span className="text-xs font-bold text-rose-600 animate-pulse">
                今すぐ参加できます！
              </span>
            ) : null}
          </div>

          {/* Zoom参加ボタン */}
          <a
            href={seminar.zoomUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 font-bold text-white shadow-md transition-all ${
              status === 'ongoing'
                ? 'bg-gradient-to-r from-red-500 via-rose-500 to-pink-500 hover:from-red-600 hover:to-pink-600 shadow-rose-500/30 scale-[1.01] animate-pulse'
                : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 shadow-rose-500/25 hover:shadow-lg'
            }`}
          >
            <Video className="w-5 h-5" />
            <span className="text-base">
              {status === 'ongoing' ? '🔴 開催中！今すぐZoomに参加する' : '🎥 Zoomに参加する (1クリックで起動)'}
            </span>
            <ExternalLink className="w-4 h-4 opacity-80" />
          </a>

          {/* ID & PW 情報グリッド */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* ミーティングID */}
            <div className="p-3 bg-gray-50/80 rounded-xl border border-gray-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-gray-500 block">ミーティングID</span>
                <span className="text-sm font-mono font-bold text-gray-800">
                  {seminar.zoomId || 'なし (URL直接参加)'}
                </span>
              </div>
              {seminar.zoomId && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(seminar.zoomId || '', 'ミーティングID')}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="ミーティングIDをコピー"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* パスコード */}
            <div className="p-3 bg-gray-50/80 rounded-xl border border-gray-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-gray-500 block">パスコード</span>
                <span className="text-sm font-mono font-bold text-gray-800">
                  {seminar.zoomPasscode || 'なし (URL埋め込み)'}
                </span>
              </div>
              {seminar.zoomPasscode && (
                <button
                  type="button"
                  onClick={() => copyToClipboard(seminar.zoomPasscode || '', 'パスコード')}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="パスコードをコピー"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Zoom URL直接コピー */}
          <div className="flex items-center justify-between text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-xl">
            <span className="truncate pr-2 font-mono">{seminar.zoomUrl}</span>
            <button
              type="button"
              onClick={() => copyToClipboard(seminar.zoomUrl, 'Zoom参加URL')}
              className="shrink-0 text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 hover:underline"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>URLをコピー</span>
            </button>
          </div>
        </div>

        {/* 講座内容・アジェンダ */}
        {seminar.description && (
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-rose-500" />
              <span>セミナー概要・アジェンダ</span>
            </h3>
            <div className="p-4 rounded-2xl bg-gray-50/70 border border-gray-100 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {seminar.description}
            </div>
          </div>
        )}

        {/* 受講前メモ・注意点 */}
        {seminar.notes && (
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-amber-800">
              <AlertCircle className="w-4 h-4" />
              <span>事前のご案内・注意事項</span>
            </div>
            <p className="leading-relaxed whitespace-pre-wrap pl-5">{seminar.notes}</p>
          </div>
        )}

        {/* アーカイブ動画 & 配布資料エリア (開催後または登録済みのとき) */}
        {(seminar.archiveUrl || seminar.materialsUrl || status === 'completed') && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-50/60 via-lavender-50/40 to-white border border-purple-100 space-y-4">
            <h3 className="text-sm font-bold text-purple-900 flex items-center gap-2">
              <PlayCircle className="w-4.5 h-4.5 text-purple-600" />
              <span>録画アーカイブ・配布資料</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* アーカイブ動画 */}
              <div className="p-3.5 rounded-xl bg-white border border-purple-100 shadow-2xs space-y-2">
                <span className="text-xs font-semibold text-purple-700 flex items-center gap-1.5">
                  <PlayCircle className="w-4 h-4" />
                  アーカイブ動画
                </span>
                {seminar.archiveUrl ? (
                  <div>
                    <a
                      href={seminar.archiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-xs font-semibold shadow-xs transition-all w-full justify-center"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>動画を視聴する ↗</span>
                    </a>
                    {seminar.archivePasscode && (
                      <div className="mt-2 pt-2 border-t border-purple-50 flex items-center justify-between text-xs">
                        <span className="text-gray-500">視聴PW: <code className="font-bold text-purple-700">{seminar.archivePasscode}</code></span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(seminar.archivePasscode || '', '視聴PW')}
                          className="text-purple-600 hover:text-purple-800 p-1"
                          title="PWコピー"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-gray-400 py-2 text-center bg-gray-50 rounded-lg">
                    アーカイブ動画はセミナー終了後に公開されます
                  </div>
                )}
              </div>

              {/* 配布資料 */}
              <div className="p-3.5 rounded-xl bg-white border border-purple-100 shadow-2xs space-y-2">
                <span className="text-xs font-semibold text-purple-700 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  配布資料・スライド
                </span>
                {seminar.materialsUrl ? (
                  <a
                    href={seminar.materialsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-semibold shadow-xs transition-all w-full justify-center"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>資料を開く ↗</span>
                  </a>
                ) : (
                  <div className="text-xs text-gray-400 py-2 text-center bg-gray-50 rounded-lg">
                    配布資料なし（または準備中）
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => openSeminarDetail(null)}
            className="px-6 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </Modal>
  );
};
