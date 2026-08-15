'use client';

import React, { useState } from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Modal } from '../ui/Modal';
import { Category } from '@/types';
import { Layers, Plus, Trash2, Edit2, Check, X, Tag, AlertTriangle } from 'lucide-react';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { categories, addCategory, updateCategory, deleteCategory, seminars } = useSeminar();

  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory(newCatName.trim());
    setNewCatName('');
  };

  const startEdit = (category: Category) => {
    setEditingCatId(category.id);
    setEditingCatName(category.name);
  };

  const handleSaveEdit = (id: string) => {
    if (!editingCatName.trim()) return;
    updateCategory(id, editingCatName.trim());
    setEditingCatId(null);
  };

  const handleDelete = (id: string, name: string) => {
    const usageCount = seminars.filter((s) => s.categoryId === id).length;
    if (usageCount > 0) {
      alert(`カテゴリー「${name}」は ${usageCount}件 のセミナーで使用されているため削除できません。先にセミナーのカテゴリーを変更してください。`);
      return;
    }
    if (confirm(`カテゴリー「${name}」を削除しますか？`)) {
      deleteCategory(id);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2 text-rose-700">
          <Layers className="w-5 h-5" />
          <span>講座種別（カテゴリー）マスター管理</span>
        </div>
      }
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* 新規カテゴリー追加フォーム */}
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="新しいカテゴリー名を入力 (例: プロンプト応用講座)"
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
          />
          <button
            type="submit"
            disabled={!newCatName.trim()}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              newCatName.trim()
                ? 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-xs'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>追加</span>
          </button>
        </form>

        {/* カテゴリー一覧 */}
        <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
          {categories.map((cat) => {
            const usageCount = seminars.filter((s) => s.categoryId === cat.id).length;
            const isEditing = editingCatId === cat.id;

            return (
              <div
                key={cat.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/70 border border-gray-100 hover:border-rose-100 transition-colors"
              >
                {isEditing ? (
                  <div className="flex-1 flex items-center gap-2 mr-2">
                    <input
                      type="text"
                      value={editingCatName}
                      onChange={(e) => setEditingCatName(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-rose-300 text-sm focus:outline-none bg-white"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(cat.id)}
                      className="p-1.5 bg-rose-600 text-white rounded-lg hover:bg-rose-700"
                      title="保存"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCatId(null)}
                      className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
                      title="キャンセル"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <Tag className="w-4 h-4 text-rose-400" />
                    <span className="text-sm font-bold text-gray-800">{cat.name}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-100/60 text-rose-700 font-medium">
                      {usageCount}件のセミナー
                    </span>
                  </div>
                )}

                {!isEditing && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="名前を変更"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id, cat.name)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="削除"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </Modal>
  );
};
