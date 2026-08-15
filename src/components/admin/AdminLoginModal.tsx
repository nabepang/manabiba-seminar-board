'use client';

import React, { useState } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Modal } from '../ui/Modal';
import { Lock, KeyRound, ArrowRight } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { loginAdmin } = useSeminar();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    const ok = loginAdmin(password);
    if (ok) {
      setPassword('');
      setError(false);
      if (onSuccess) onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2 text-rose-700">
          <Lock className="w-5 h-5" />
          <span>管理者ログイン</span>
        </div>
      }
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="text-center py-2">
          <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto text-rose-500 mb-3 border border-rose-100 shadow-inner">
            <KeyRound className="w-7 h-7" />
          </div>
          <p className="text-sm text-gray-600">
            セミナーの登録・クイック編集・カテゴリー管理を行うには管理者パスワードを入力してください。
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            管理者パスワード
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(false);
            }}
            placeholder="パスワードを入力"
            className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all ${
              error
                ? 'border-red-400 focus:ring-red-300 bg-red-50/30'
                : 'border-gray-200 focus:border-rose-400 focus:ring-rose-200 bg-gray-50/50'
            }`}
            autoFocus
          />
          {error && (
            <p className="text-xs text-red-500 mt-1.5 font-medium">
              パスワードが正しくありません。再度ご確認ください。
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-sm font-semibold shadow-md shadow-rose-500/20 transition-all hover:scale-[1.02]"
          >
            <span>ログイン</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </Modal>
  );
};
