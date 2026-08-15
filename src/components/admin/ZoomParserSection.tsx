'use client';

import React, { useState } from 'react';
import { parseZoomInvitation, ParsedZoomResult } from '@/lib/zoom-parser';
import { Sparkles, Wand2, ArrowRight, Check, Copy, FileText, Calendar, Clock, Video, Key } from 'lucide-react';

interface ZoomParserSectionProps {
  onApplyParsedData: (data: ParsedZoomResult) => void;
}

const SAMPLE_ZOOM_INVITATION = `福祉・教育AIまなびば があなたを予約されたZoomミーティングに招待しています。

トピック: 【実践】個別支援計画の作成時間を半減させるChatGPTプロンプト活用術
時間: 2026年9月5日 20:00 〜 21:30 大阪、札幌、東京

Zoomミーティングに参加する
https://us02web.zoom.us/j/84920394851?pwd=WelfareEducationAI2026

ミーティングID: 849 2039 4851
パスコード: 772910`;

export const ZoomParserSection: React.FC<ZoomParserSectionProps> = ({ onApplyParsedData }) => {
  const [inputText, setInputText] = useState('');
  const [parsedResult, setParsedResult] = useState<ParsedZoomResult | null>(null);

  const handleParse = (text: string) => {
    setInputText(text);
    if (!text.trim()) {
      setParsedResult(null);
      return;
    }
    const result = parseZoomInvitation(text);
    setParsedResult(result);
  };

  const handleSetSample = () => {
    handleParse(SAMPLE_ZOOM_INVITATION);
  };

  const handleClear = () => {
    setInputText('');
    setParsedResult(null);
  };

  const handleApply = () => {
    if (!parsedResult) return;
    onApplyParsedData(parsedResult);
  };

  return (
    <div className="bg-gradient-to-br from-rose-50/50 via-pink-50/20 to-purple-50/30 rounded-3xl p-5 sm:p-6 border border-rose-100/90 shadow-soft">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-500 to-pink-500 flex items-center justify-center text-white shadow-xs">
            <Wand2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <span>Zoom招待文 自動解析（ペースト入力）</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                省力化機能
              </span>
            </h3>
            <p className="text-xs text-gray-500">
              Zoomからコピーした招待文を貼り付けると、URL・ID・PW・日時・タイトルを自動抽出します
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSetSample}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold border border-rose-200 transition-colors shadow-2xs"
          >
            📋 サンプル招待文を入力
          </button>
          {inputText && (
            <button
              type="button"
              onClick={handleClear}
              className="px-3 py-1.5 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 text-xs font-medium transition-colors"
            >
              クリア
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 左側: テキスト入力エリア */}
        <div>
          <textarea
            value={inputText}
            onChange={(e) => handleParse(e.target.value)}
            placeholder="ここにZoomミーティングの招待文をペーストしてください..."
            rows={6}
            className="w-full p-4 rounded-2xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white font-mono leading-relaxed transition-all shadow-2xs"
          />
        </div>

        {/* 右側: 解析結果プレビュー & 登録反映ボタン */}
        <div className="flex flex-col justify-between p-4 rounded-2xl bg-white border border-rose-100/80 shadow-2xs space-y-3">
          <div>
            <span className="text-xs font-bold text-gray-700 block mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-500" />
              抽出プレビュー
            </span>

            {parsedResult && (parsedResult.zoomUrl || parsedResult.date || parsedResult.title) ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {parsedResult.title && (
                  <div className="sm:col-span-2 p-2 bg-rose-50/50 rounded-xl border border-rose-100">
                    <span className="text-[10px] text-rose-500 font-bold block">タイトル</span>
                    <span className="font-semibold text-gray-800">{parsedResult.title}</span>
                  </div>
                )}
                {parsedResult.date && (
                  <div className="p-2 bg-gray-50 rounded-xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold block">開催日</span>
                    <span className="font-mono font-bold text-gray-800">{parsedResult.date}</span>
                  </div>
                )}
                {(parsedResult.startTime || parsedResult.endTime) && (
                  <div className="p-2 bg-gray-50 rounded-xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold block">時間</span>
                    <span className="font-mono font-bold text-gray-800">
                      {parsedResult.startTime} 〜 {parsedResult.endTime}
                    </span>
                  </div>
                )}
                {parsedResult.zoomUrl && (
                  <div className="sm:col-span-2 p-2 bg-gray-50 rounded-xl border border-gray-100 truncate">
                    <span className="text-[10px] text-gray-400 font-bold block">Zoom URL</span>
                    <span className="font-mono text-[11px] text-gray-700 truncate">{parsedResult.zoomUrl}</span>
                  </div>
                )}
                {parsedResult.zoomId && (
                  <div className="p-2 bg-gray-50 rounded-xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold block">ミーティングID</span>
                    <span className="font-mono font-bold text-gray-800">{parsedResult.zoomId}</span>
                  </div>
                )}
                {parsedResult.zoomPasscode && (
                  <div className="p-2 bg-gray-50 rounded-xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold block">パスコード</span>
                    <span className="font-mono font-bold text-gray-800">{parsedResult.zoomPasscode}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-gray-400">
                招待文を貼り付けると、ここに自動解析結果が表示されます
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              disabled={!parsedResult || !parsedResult.zoomUrl}
              onClick={handleApply}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm ${
                parsedResult && parsedResult.zoomUrl
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-rose-500/20 hover:scale-[1.02]'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              <span>この内容でセミナー登録フォームへ反映</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
