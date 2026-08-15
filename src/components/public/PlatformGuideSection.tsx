'use client';

import React from 'react';
import { useSeminar } from '@/context/SeminarContext';
import {
  GraduationCap,
  ExternalLink,
  Copy,
  Gift,
  Key,
  ShieldAlert,
  Sparkles,
  BookOpen,
  Video,
} from 'lucide-react';

export const PlatformGuideSection: React.FC = () => {
  const { adminConfig, copyToClipboard } = useSeminar();

  const memberId = adminConfig.memberId || 'manabiba-member';
  const memberPw = adminConfig.memberPw || 'ai2026welfare';
  const platformUrl = adminConfig.learningPlatformUrl || 'https://school.example.com/manabiba-login';

  return (
    <section className="mt-16 space-y-6">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white shadow-xs">
          <GraduationCap className="w-4.5 h-4.5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            会員専用学習プラットフォーム & 特典コンテンツ
          </h2>
          <p className="text-xs text-gray-500">
            いつでも復習できる動画ライブラリ・プロンプト集をご利用いただけます
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* カード1: 学習サイトログイン情報 */}
        <div className="md:col-span-2 bg-gradient-to-br from-white via-rose-50/20 to-purple-50/30 rounded-3xl p-6 border border-rose-100/90 shadow-soft flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100/80 text-rose-700 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                動画見放題学習サイト
              </span>
              <span className="text-xs text-gray-400 font-medium">メンバー限定アクセス</span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900">
                福祉・教育AIまなびば オンライン学習アカデミー
              </h3>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                過去の全セミナー動画アーカイブ、実践プロンプト集、資料スライドがいつでも見放題です。下記の共通アカウントでログインしてください。
              </p>
            </div>

            {/* ログインID・初期PWコピーカード */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 bg-white rounded-2xl border border-rose-100/80 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-gray-500 block">共通ログインID</span>
                  <span className="text-sm font-mono font-bold text-gray-800">{memberId}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(memberId, 'ログインID')}
                  className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1 text-xs font-semibold"
                  title="IDをコピー"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>コピー</span>
                </button>
              </div>

              <div className="p-3.5 bg-white rounded-2xl border border-rose-100/80 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-gray-500 block">初期パスワード</span>
                  <span className="text-sm font-mono font-bold text-gray-800">{memberPw}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(memberPw, 'パスワード')}
                  className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1 text-xs font-semibold"
                  title="PWをコピー"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>コピー</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-5 flex items-center justify-end">
            <a
              href={platformUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-rose-500/20 transition-all hover:scale-[1.02]"
            >
              <span>学習サイトへログイン</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* カード2: 特典コンテンツ */}
        <div className="bg-gradient-to-br from-purple-500 via-indigo-600 to-purple-700 text-white rounded-3xl p-6 shadow-soft flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold backdrop-blur-xs">
                <Gift className="w-3.5 h-3.5 text-amber-300" />
                入会特典
              </span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">
                すぐ使える！福祉・教育AI活用マスターパック
              </h3>
              <ul className="text-xs text-purple-100 mt-3 space-y-2">
                <li className="flex items-start gap-2">
                  <BookOpen className="w-4 h-4 text-purple-200 shrink-0 mt-0.5" />
                  <span>現場特化型ChatGPTプロンプト100選チートシート</span>
                </li>
                <li className="flex items-start gap-2">
                  <Video className="w-4 h-4 text-purple-200 shrink-0 mt-0.5" />
                  <span>「超初心者向けAIスタートアップ講座」限定動画</span>
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <span>月次AIアップデートレポート（PDF）</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-5">
            <a
              href="https://drive.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>特典フォルダを開く</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
