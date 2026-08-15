'use client';

import React from 'react';
import { useSeminar } from '@/context/SeminarContext';
import { HeartHandshake, Sparkles, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { adminConfig } = useSeminar();

  return (
    <footer className="mt-20 border-t border-rose-100 bg-white/70 backdrop-blur-xs py-10 text-gray-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-800 text-sm">
                {adminConfig.siteTitle}
              </p>
              <p className="text-xs text-rose-600 font-medium">
                {adminConfig.catchphrase}
              </p>
            </div>
          </div>

          <div className="text-xs text-gray-400 text-center sm:text-right">
            <p>© 2026 福祉・教育AIまなびば. All rights reserved.</p>
            <p className="mt-0.5 text-[11px] text-gray-400">
              福祉と教育の現場に、やさしさとテクノロジーを。
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
