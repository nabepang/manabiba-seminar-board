'use client';

import React, { useState, useEffect } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Seminar } from '@/types';
import { Modal } from '../ui/Modal';
import { ParsedZoomResult } from '@/lib/zoom-parser';
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  FileText,
  PlayCircle,
  FolderOpen,
  Plus,
  Layers,
  AlertCircle,
  Save,
} from 'lucide-react';

interface SeminarFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSeminar?: Seminar | null;
  parsedData?: ParsedZoomResult | null;
  onOpenCategoryManager?: () => void;
}

export const SeminarFormModal: React.FC<SeminarFormModalProps> = ({
  isOpen,
  onClose,
  initialSeminar,
  parsedData,
  onOpenCategoryManager,
}) => {
  const { categories, addSeminar, updateSeminar, showToast } = useSeminar();

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('20:00');
  const [endTime, setEndTime] = useState('21:30');
  const [zoomUrl, setZoomUrl] = useState('');
  const [zoomId, setZoomId] = useState('');
  const [zoomPasscode, setZoomPasscode] = useState('');
  const [archiveUrl, setArchiveUrl] = useState('');
  const [archivePasscode, setArchivePasscode] = useState('');
  const [materialsUrl, setMaterialsUrl] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // フォーム初期化
  useEffect(() => {
    if (!isOpen) return;

    if (initialSeminar) {
      // 既存セミナーの編集
      setTitle(initialSeminar.title);
      setCategoryId(initialSeminar.categoryId);
      setDate(initialSeminar.date);
      setStartTime(initialSeminar.startTime);
      setEndTime(initialSeminar.endTime);
      setZoomUrl(initialSeminar.zoomUrl);
      setZoomId(initialSeminar.zoomId || '');
      setZoomPasscode(initialSeminar.zoomPasscode || '');
      setArchiveUrl(initialSeminar.archiveUrl || '');
      setArchivePasscode(initialSeminar.archivePasscode || '');
      setMaterialsUrl(initialSeminar.materialsUrl || '');
      setDescription(initialSeminar.description || '');
      setNotes(initialSeminar.notes || '');
    } else if (parsedData) {
      // Zoomパース結果からの新規作成
      setTitle(parsedData.title || '');
      setCategoryId(categories[0]?.id || '');
      setDate(parsedData.date || new Date().toISOString().split('T')[0]);
      setStartTime(parsedData.startTime || '20:00');
      setEndTime(parsedData.endTime || '21:30');
      setZoomUrl(parsedData.zoomUrl || '');
      setZoomId(parsedData.zoomId || '');
      setZoomPasscode(parsedData.zoomPasscode || '');
      setArchiveUrl('');
      setArchivePasscode('');
      setMaterialsUrl('');
      setDescription('');
      setNotes('');
    } else {
      // 完全新規
      setTitle('');
      setCategoryId(categories[0]?.id || '');
      const today = new Date().toISOString().split('T')[0];
      setDate(today);
      setStartTime('20:00');
      setEndTime('21:30');
      setZoomUrl('');
      setZoomId('');
      setZoomPasscode('');
      setArchiveUrl('');
      setArchivePasscode('');
      setMaterialsUrl('');
      setDescription('');
      setNotes('');
    }
    setErrors({});
  }, [isOpen, initialSeminar, parsedData, categories]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'セミナー題名を入力してください';
    if (!categoryId) errs.categoryId = '講座種別（カテゴリー）を選択してください';
    if (!date) errs.date = '開催日を選択してください';
    if (!startTime) errs.startTime = '開始時間を入力してください';
    if (!endTime) errs.endTime = '終了時間を入力してください';
    if (!zoomUrl.trim()) {
      errs.zoomUrl = 'Zoom参加URLを入力してください';
    } else if (!zoomUrl.startsWith('http')) {
      errs.zoomUrl = '有効なURL形式（https://...）で入力してください';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('入力内容にエラーがあります。必須項目をご確認ください。', 'error');
      return;
    }

    if (initialSeminar) {
      updateSeminar(initialSeminar.id, {
        title: title.trim(),
        categoryId,
        date,
        startTime,
        endTime,
        zoomUrl: zoomUrl.trim(),
        zoomId: zoomId.trim() || undefined,
        zoomPasscode: zoomPasscode.trim() || undefined,
        archiveUrl: archiveUrl.trim() || undefined,
        archivePasscode: archivePasscode.trim() || undefined,
        materialsUrl: materialsUrl.trim() || undefined,
        description: description.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    } else {
      addSeminar({
        title: title.trim(),
        categoryId,
        date,
        startTime,
        endTime,
        zoomUrl: zoomUrl.trim(),
        zoomId: zoomId.trim() || undefined,
        zoomPasscode: zoomPasscode.trim() || undefined,
        archiveUrl: archiveUrl.trim() || undefined,
        archivePasscode: archivePasscode.trim() || undefined,
        materialsUrl: materialsUrl.trim() || undefined,
        description: description.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2 text-rose-700">
          <CalendarIcon className="w-5 h-5" />
          <span>{initialSeminar ? 'セミナー情報の編集' : '新規セミナーの登録'}</span>
        </div>
      }
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 基本情報セクション */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100 pb-1">
            基本情報（必須）
          </h4>

          {/* タイトル */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              セミナー題名 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例: 【実践】ChatGPTでサクッと作る！福祉施設だより作成術"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none transition-all ${
                errors.title
                  ? 'border-red-400 focus:ring-2 focus:ring-red-100 bg-red-50/20'
                  : 'border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white'
              }`}
            />
            {errors.title && <p className="text-xs text-red-500 mt-1 font-medium">{errors.title}</p>}
          </div>

          {/* カテゴリー選択 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-gray-700">
                  講座種別（カテゴリー） <span className="text-rose-500">*</span>
                </label>
                {onOpenCategoryManager && (
                  <button
                    type="button"
                    onClick={onOpenCategoryManager}
                    className="text-xs text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1 font-medium"
                  >
                    <Plus className="w-3 h-3" />
                    <span>カテゴリー追加/管理</span>
                  </button>
                )}
              </div>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none transition-all bg-white ${
                  errors.categoryId
                    ? 'border-red-400 focus:ring-2 focus:ring-red-100'
                    : 'border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100'
                }`}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && <p className="text-xs text-red-500 mt-1 font-medium">{errors.categoryId}</p>}
            </div>

            {/* 開催日 */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                開催日 <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none transition-all bg-white ${
                  errors.date
                    ? 'border-red-400 focus:ring-2 focus:ring-red-100'
                    : 'border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100'
                }`}
              />
              {errors.date && <p className="text-xs text-red-500 mt-1 font-medium">{errors.date}</p>}
            </div>
          </div>

          {/* 開始時間・終了時間 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                開始時間 <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none transition-all bg-white ${
                  errors.startTime
                    ? 'border-red-400 focus:ring-2 focus:ring-red-100'
                    : 'border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100'
                }`}
              />
              {errors.startTime && <p className="text-xs text-red-500 mt-1 font-medium">{errors.startTime}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                終了時間 <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none transition-all bg-white ${
                  errors.endTime
                    ? 'border-red-400 focus:ring-2 focus:ring-red-100'
                    : 'border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100'
                }`}
              />
              {errors.endTime && <p className="text-xs text-red-500 mt-1 font-medium">{errors.endTime}</p>}
            </div>
          </div>
        </div>

        {/* Zoom接続情報セクション */}
        <div className="space-y-4 pt-2">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100 pb-1">
            Zoom接続情報
          </h4>

          {/* Zoom参加URL */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Zoom参加URL <span className="text-rose-500">*</span>
            </label>
            <input
              type="url"
              value={zoomUrl}
              onChange={(e) => setZoomUrl(e.target.value)}
              placeholder="https://us02web.zoom.us/j/123456789?pwd=..."
              className={`w-full px-4 py-2.5 rounded-xl border text-sm font-mono focus:outline-none transition-all ${
                errors.zoomUrl
                  ? 'border-red-400 focus:ring-2 focus:ring-red-100 bg-red-50/20'
                  : 'border-gray-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white'
              }`}
            />
            {errors.zoomUrl && <p className="text-xs text-red-500 mt-1 font-medium">{errors.zoomUrl}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* ミーティングID */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                ミーティングID (任意)
              </label>
              <input
                type="text"
                value={zoomId}
                onChange={(e) => setZoomId(e.target.value)}
                placeholder="例: 891 2345 6789"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white"
              />
            </div>

            {/* パスコード */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                パスコード (任意)
              </label>
              <input
                type="text"
                value={zoomPasscode}
                onChange={(e) => setZoomPasscode(e.target.value)}
                placeholder="例: manabiba2026"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white"
              />
            </div>
          </div>
        </div>

        {/* アーカイブ・資料情報 (後から登録可能) */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-gray-100 pb-1">
            <h4 className="text-xs font-bold text-purple-700 uppercase tracking-wider">
              アーカイブ・配布資料（開催後に追加可能）
            </h4>
            <span className="text-[11px] text-gray-400">※一覧画面でインライン登録も可能</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* アーカイブ動画URL */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                アーカイブ動画URL (Zoom/Vimeo/YouTube等)
              </label>
              <input
                type="url"
                value={archiveUrl}
                onChange={(e) => setArchiveUrl(e.target.value)}
                placeholder="https://vimeo.com/..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 bg-white"
              />
            </div>

            {/* アーカイブ視聴PW */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                アーカイブ視聴パスコード
              </label>
              <input
                type="text"
                value={archivePasscode}
                onChange={(e) => setArchivePasscode(e.target.value)}
                placeholder="例: pass123"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 bg-white"
              />
            </div>
          </div>

          {/* 配布資料URL */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              配布資料・スライドURL (Google Drive / Canva等)
            </label>
            <input
              type="url"
              value={materialsUrl}
              onChange={(e) => setMaterialsUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 bg-white"
            />
          </div>
        </div>

        {/* 説明文・詳細 */}
        <div className="space-y-4 pt-2">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100 pb-1">
            セミナー詳細・アジェンダ
          </h4>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              簡単な説明文・アジェンダ (任意)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="セミナーの目的や当日学べること、アジェンダなどを入力..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              事前注意事項・持ち物メモ (任意)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="例: Canvaの無料アカウントをご用意ください"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white"
            />
          </div>
        </div>

        {/* ボタンアクション */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-sm font-bold shadow-md shadow-rose-500/20 transition-all hover:scale-[1.02]"
          >
            <Save className="w-4 h-4" />
            <span>{initialSeminar ? '更新を保存する' : 'セミナーを登録する'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
