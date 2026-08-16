'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AdminConfig, Category, Seminar, ToastMessage } from '@/types';
import {
  getCategoriesFromDB,
  getSeminarsFromDB,
  createSeminarInDB,
  updateSeminarInDB,
  deleteSeminarFromDB,
  createCategoryInDB,
  updateCategoryInDB,
  deleteCategoryFromDB,
  DEFAULT_INITIAL_CATEGORIES,
} from '@/lib/supabaseService';
import { INITIAL_ADMIN_CONFIG } from '@/lib/initialData';
import { supabase } from '@/lib/supabase';

interface SeminarContextType {
  seminars: Seminar[];
  categories: Category[];
  adminConfig: AdminConfig;
  isAdminLoggedIn: boolean;
  activeFilterCategoryId: string | 'all';
  selectedSeminarForDetail: Seminar | null;
  toasts: ToastMessage[];
  isLoaded: boolean;
  isLoading: boolean;
  
  // セミナー操作
  addSeminar: (data: Omit<Seminar, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Seminar | null>;
  updateSeminar: (id: string, updates: Partial<Seminar>) => Promise<void>;
  quickUpdateArchive: (id: string, archiveUrl?: string, archivePasscode?: string, materialsUrl?: string, notes?: string) => Promise<void>;
  deleteSeminar: (id: string) => Promise<void>;
  refetchSeminars: () => Promise<void>;
  
  // カテゴリー操作
  addCategory: (name: string) => Promise<Category | null>;
  updateCategory: (id: string, name: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<{ success: boolean; error?: string }>;
  
  // 認証 & 設定
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;
  updateAdminConfig: (config: Partial<AdminConfig>) => void;
  
  // フィルター & モーダル状態
  setActiveFilterCategoryId: (id: string | 'all') => void;
  openSeminarDetail: (seminar: Seminar | null) => void;
  
  // トースト & クリップボード
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
  copyToClipboard: (text: string, label?: string) => Promise<boolean>;
}

const SeminarContext = createContext<SeminarContextType | undefined>(undefined);

export const SeminarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [seminars, setSeminars] = useState<Seminar[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(INITIAL_ADMIN_CONFIG);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [activeFilterCategoryId, setActiveFilterCategoryId] = useState<string | 'all'>('all');
  const [selectedSeminarForDetail, setSelectedSeminarForDetail] = useState<Seminar | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const copyToClipboard = useCallback(async (text: string, label?: string): Promise<boolean> => {
    try {
      if (navigator?.clipboard) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      showToast(label ? `${label}をコピーしました！` : 'クリップボードにコピーしました！', 'success');
      return true;
    } catch {
      showToast('コピーに失敗しました', 'error');
      return false;
    }
  }, [showToast]);

  // データ初期ロード (Supabaseから取得)
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cats, sems] = await Promise.all([
        getCategoriesFromDB(),
        getSeminarsFromDB(),
      ]);
      setCategories(cats);
      setSeminars(sems);
    } catch (err) {
      console.error('Failed to load data from Supabase:', err);
      showToast('クラウドデータベースからのデータ読み込みに失敗しました', 'error');
    } finally {
      setIsLoaded(true);
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();

    // 簡易セッション確認
    try {
      const auth = sessionStorage.getItem('manabiba_admin_auth');
      if (auth === 'true') {
        setIsAdminLoggedIn(true);
      }
    } catch {}

    // Supabase リアルタイム購読
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'seminars' },
        async () => {
          const freshSeminars = await getSeminarsFromDB();
          setSeminars(freshSeminars);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        async () => {
          const freshCategories = await getCategoriesFromDB();
          setCategories(freshCategories);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData]);

  const refetchSeminars = useCallback(async () => {
    const fresh = await getSeminarsFromDB();
    setSeminars(fresh);
  }, []);

  const addSeminar = useCallback(
    async (data: Omit<Seminar, 'id' | 'createdAt' | 'updatedAt'>): Promise<Seminar | null> => {
      try {
        const created = await createSeminarInDB(data);
        setSeminars((prev) => [created, ...prev.filter((s) => s.id !== created.id)]);
        showToast('セミナーを登録しました（Supabaseに保存）', 'success');
        return created;
      } catch (err) {
        console.error('Failed to add seminar:', err);
        showToast('セミナー登録に失敗しました', 'error');
        return null;
      }
    },
    [showToast]
  );

  const updateSeminar = useCallback(
    async (id: string, updates: Partial<Seminar>) => {
      try {
        const updated = await updateSeminarInDB(id, updates);
        setSeminars((prev) =>
          prev.map((s) => (s.id === id ? updated : s))
        );
        if (selectedSeminarForDetail && selectedSeminarForDetail.id === id) {
          setSelectedSeminarForDetail(updated);
        }
        showToast('セミナー情報を更新しました', 'success');
      } catch (err) {
        console.error('Failed to update seminar:', err);
        showToast('セミナー更新に失敗しました', 'error');
      }
    },
    [selectedSeminarForDetail, showToast]
  );

  const quickUpdateArchive = useCallback(
    async (
      id: string,
      archiveUrl?: string,
      archivePasscode?: string,
      materialsUrl?: string,
      notes?: string
    ) => {
      try {
        const updated = await updateSeminarInDB(id, {
          archiveUrl,
          archivePasscode,
          materialsUrl,
          notes,
        });
        setSeminars((prev) =>
          prev.map((s) => (s.id === id ? updated : s))
        );
        showToast('アーカイブ・資料情報を即時保存しました 💾', 'success');
      } catch (err) {
        console.error('Failed to quick update archive:', err);
        showToast('アーカイブ情報の保存に失敗しました', 'error');
      }
    },
    [showToast]
  );

  const deleteSeminar = useCallback(
    async (id: string) => {
      try {
        await deleteSeminarFromDB(id);
        setSeminars((prev) => prev.filter((s) => s.id !== id));
        if (selectedSeminarForDetail?.id === id) {
          setSelectedSeminarForDetail(null);
        }
        showToast('セミナーを削除しました', 'info');
      } catch (err) {
        console.error('Failed to delete seminar:', err);
        showToast('セミナー削除に失敗しました', 'error');
      }
    },
    [selectedSeminarForDetail, showToast]
  );

  const addCategory = useCallback(
    async (name: string): Promise<Category | null> => {
      try {
        const created = await createCategoryInDB(name, categories.length + 1);
        if (created) {
          setCategories((prev) => [...prev, created]);
          showToast(`カテゴリー「${name}」を追加しました`, 'success');
        }
        return created;
      } catch (err) {
        console.error('Failed to add category:', err);
        showToast('カテゴリー追加に失敗しました', 'error');
        return null;
      }
    },
    [categories.length, showToast]
  );

  const updateCategory = useCallback(
    async (id: string, name: string) => {
      try {
        await updateCategoryInDB(id, name);
        setCategories((prev) =>
          prev.map((c) => (c.id === id ? { ...c, name: name.trim() } : c))
        );
        showToast('カテゴリーを更新しました', 'success');
      } catch (err) {
        console.error('Failed to update category:', err);
        showToast('カテゴリー更新に失敗しました', 'error');
      }
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    async (id: string): Promise<{ success: boolean; error?: string }> => {
      const isUsed = seminars.some((s) => s.categoryId === id);
      if (isUsed) {
        const errorMsg = 'このカテゴリーを使用しているセミナーが存在するため削除できません。';
        showToast(errorMsg, 'error');
        return { success: false, error: errorMsg };
      }
      try {
        await deleteCategoryFromDB(id);
        setCategories((prev) => prev.filter((c) => c.id !== id));
        if (activeFilterCategoryId === id) {
          setActiveFilterCategoryId('all');
        }
        showToast('カテゴリーを削除しました', 'info');
        return { success: true };
      } catch (err) {
        console.error('Failed to delete category:', err);
        showToast('カテゴリー削除に失敗しました', 'error');
        return { success: false, error: '削除に失敗しました' };
      }
    },
    [seminars, activeFilterCategoryId, showToast]
  );

  const loginAdmin = useCallback(
    (password: string): boolean => {
      if (password === adminConfig.adminPasswordHash) {
        setIsAdminLoggedIn(true);
        try {
          sessionStorage.setItem('manabiba_admin_auth', 'true');
        } catch {}
        showToast('管理者としてログインしました', 'success');
        return true;
      }
      showToast('パスワードが正しくありません', 'error');
      return false;
    },
    [adminConfig.adminPasswordHash, showToast]
  );

  const logoutAdmin = useCallback(() => {
    setIsAdminLoggedIn(false);
    try {
      sessionStorage.removeItem('manabiba_admin_auth');
    } catch {}
    showToast('管理者からログアウトしました', 'info');
  }, [showToast]);

  const updateAdminConfig = useCallback(
    (updates: Partial<AdminConfig>) => {
      setAdminConfig((prev) => ({ ...prev, ...updates }));
      showToast('サイト設定を更新しました', 'success');
    },
    [showToast]
  );

  const openSeminarDetail = useCallback((seminar: Seminar | null) => {
    setSelectedSeminarForDetail(seminar);
  }, []);

  return (
    <SeminarContext.Provider
      value={{
        seminars,
        categories,
        adminConfig,
        isAdminLoggedIn,
        activeFilterCategoryId,
        selectedSeminarForDetail,
        toasts,
        isLoaded,
        isLoading,
        addSeminar,
        updateSeminar,
        quickUpdateArchive,
        deleteSeminar,
        refetchSeminars,
        addCategory,
        updateCategory,
        deleteCategory,
        loginAdmin,
        logoutAdmin,
        updateAdminConfig,
        setActiveFilterCategoryId,
        openSeminarDetail,
        showToast,
        removeToast,
        copyToClipboard,
      }}
    >
      {children}
    </SeminarContext.Provider>
  );
};

export const useSeminar = () => {
  const context = useContext(SeminarContext);
  if (!context) {
    throw new Error('useSeminar must be used within a SeminarProvider');
  }
  return context;
};
