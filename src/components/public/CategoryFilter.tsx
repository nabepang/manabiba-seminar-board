'use client';

import React from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { Sparkles, Layers } from 'lucide-react';

export const CategoryFilter: React.FC = () => {
  const { categories, seminars, activeFilterCategoryId, setActiveFilterCategoryId } = useSeminar();

  const getCategoryCount = (categoryId: string) => {
    return seminars.filter((s) => s.categoryId === categoryId).length;
  };

  return (
    <div className="w-full flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none py-1">
      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 mr-1 shrink-0">
        <Layers className="w-4 h-4 text-rose-400" />
        <span>絞り込み:</span>
      </div>

      {/* すべてボタン */}
      <button
        type="button"
        onClick={() => setActiveFilterCategoryId('all')}
        className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all shadow-xs flex items-center gap-1.5 ${
          activeFilterCategoryId === 'all'
            ? 'bg-rose-600 text-white shadow-rose-500/20 font-semibold ring-2 ring-rose-300 ring-offset-1'
            : 'bg-white text-gray-700 hover:bg-rose-50 hover:text-rose-600 border border-gray-200/80'
        }`}
      >
        <span>すべて</span>
        <span
          className={`px-1.5 py-0.2 rounded-full text-[10px] ${
            activeFilterCategoryId === 'all'
              ? 'bg-white/20 text-white'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          {seminars.length}
        </span>
      </button>

      {/* 各カテゴリボタン */}
      {categories.map((cat) => {
        const count = getCategoryCount(cat.id);
        const isActive = activeFilterCategoryId === cat.id;

        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveFilterCategoryId(cat.id)}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all shadow-xs flex items-center gap-1.5 ${
              isActive
                ? 'bg-rose-600 text-white shadow-rose-500/20 font-semibold ring-2 ring-rose-300 ring-offset-1'
                : 'bg-white text-gray-700 hover:bg-rose-50 hover:text-rose-600 border border-gray-200/80'
            }`}
          >
            <span>{cat.name}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                isActive ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-700 font-medium'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
};
