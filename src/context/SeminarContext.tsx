'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AdminConfig, Category, Seminar, ToastMessage } from '@/types';
import {
  loadAdminAuthState,
  loadStoredAdminConfig,
  loadStoredCategories,
  loadStoredSeminars,
  resetToDefaultData,
  saveAdminAuthState,
  saveStoredAdminConfig,
  saveStoredCategories,
  saveStoredSeminars,
} from '@/lib/storage';
import { INITIAL_ADMIN_CONFIG, INITIAL_CATEGORIES, getInitialSeminars } from '@/lib/initialData';

interface SeminarContextType {
  seminars: Seminar[];
  categories: Category[];
  adminConfig: AdminConfig;
  isAdminLoggedIn: boolean;
  activeFilterCategoryId: string | 'all';
  selectedSeminarForDetail: Seminar | null;
  toasts: ToastMessage[];
  isLoaded: boolean;
  
  // セミナー操作
  addSeminar: (data: Omit<Seminar, 'id' | 'createdAt' | 'updatedAt'>) => Seminar;
  updateSeminar: (id: string, updates: Partial<Seminar>) => void;
  quickUpdateArchive: (id: string, archiveUrl?: string, archivePasscode?: string, materialsUrl?: string, notes?: string) => void;
  deleteSeminar: (id: string) => void;
  
  // カテゴリー操作
  addCategory: (name: string, color?: string) => Category;
  updateCategory: (id: string, name: string, color?: string) => void;
  deleteCategory: (id: string) => { success: boolean; error?: string };
  
  // 認証 & 設定
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;
  updateAdminConfig: (config: Partial<AdminConfig>) => void;
  resetAllData: () => void;
  
  // フィルター & モーダル状態
  setActiveFilterCategoryId: (id: string | 'all') => void;
  openSeminarDetail: (seminar: Seminar | null) => void;
  
  // トースト & クリップボード
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
  copyToClipboard: (text: string, label?: string) => Promise<boolean>;
}

const SeminarContext = createContext<SeminarContextType | undefined>(undefined);

const CATEGORY_COLORS = ['rose', 'lavender', 'mint', 'sky', 'amber', 'emerald', 'indigo', 'pink'];

export const SeminarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [seminars, setSeminars] = useState<Seminar[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(INITIAL_ADMIN_CONFIG);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [activeFilterCategoryId, setActiveFilterCategoryId] = useState<string | 'all'>('all');
  const [selectedSeminarForDetail, setSelectedSeminarForDetail] = useState<Seminar | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // 初期データロード
  useEffect(() => {
    const loadedSeminars = loadStoredSeminars();
    const loadedCategories = loadStoredCategories();
    const loadedConfig = loadStoredAdminConfig();
    const loadedAuth = loadAdminAuthState();

    setSeminars(loadedSeminars.length > 0 ? loadedSeminars : getInitialSeminars());
    setCategories(loadedCategories.length > 0 ? loadedCategories : INITIAL_CATEGORIES);
    setAdminConfig(loadedConfig);
    setIsAdminLoggedIn(loadedAuth);
    setIsLoaded(true);
  }, []);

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

  const addSeminar = useCallback((data: Omit<Seminar, 'id' | 'createdAt' | 'updatedAt'>): Seminar => {
    const nowIso = new Date().toISOString();
    const newSeminar: Seminar = {
      ...data,
      id: `sem-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setSeminars((prev) => {
      const updated = [newSeminar, ...prev];
      saveStoredSeminars(updated);
      return updated;
    });

    showToast('セミナーを登録しました', 'success');
    return newSeminar;
  }, [showToast]);

  const updateSeminar = useCallback((id: string, updates: Partial<Seminar>) => {
    setSeminars((prev) => {
      const updated = prev.map((s) => {
        if (s.id === id) {
          const mod = {
            ...s,
            ...updates,
            updatedAt: new Date().toISOString(),
          };
          if (selectedSeminarForDetail && selectedSeminarForDetail.id === id) {
            setSelectedSeminarForDetail(mod);
          }
          return mod;
        }
        return s;
      });
      saveStoredSeminars(updated);
      return updated;
    });
    showToast('セミナー情報を更新しました', 'success');
  }, [selectedSeminarForDetail, showToast]);

  const quickUpdateArchive = useCallback((
    id: string,
    archiveUrl?: string,
    archivePasscode?: string,
    materialsUrl?: string,
    notes?: string
  ) => {
    setSeminars((prev) => {
      const updated = prev.map((s) => {
        if (s.id === id) {
          const mod: Seminar = {
            ...s,
            archiveUrl: archiveUrl !== undefined ? archiveUrl : s.archiveUrl,
            archivePasscode: archivePasscode !== undefined ? archivePasscode : s.archivePasscode,
            materialsUrl: materialsUrl !== undefined ? materialsUrl : s.materialsUrl,
            notes: notes !== undefined ? notes : s.notes,
            updatedAt: new Date().toISOString(),
          };
          return mod;
        }
        return s;
      });
      saveStoredSeminars(updated);
      return updated;
    });
    showToast('アーカイブ・資料情報を即時保存しました 💾', 'success');
  }, [showToast]);

  const deleteSeminar = useCallback((id: string) => {
    setSeminars((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      saveStoredSeminars(updated);
      return updated;
    });
    if (selectedSeminarForDetail?.id === id) {
      setSelectedSeminarForDetail(null);
    }
    showToast('セミナーを削除しました', 'info');
  }, [selectedSeminarForDetail, showToast]);

  const addCategory = useCallback((name: string, color?: string): Category => {
    const defaultColor = color || CATEGORY_COLORS[categories.length % CATEGORY_COLORS.length];
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      color: defaultColor,
      sortOrder: categories.length + 1,
    };
    const updated = [...categories, newCategory];
    setCategories(updated);
    saveStoredCategories(updated);
    showToast(`カテゴリー「${name}」を追加しました`, 'success');
    return newCategory;
  }, [categories, showToast]);

  const updateCategory = useCallback((id: string, name: string, color?: string) => {
    const updated = categories.map((c) =>
      c.id === id ? { ...c, name: name.trim(), color: color || c.color } : c
    );
    setCategories(updated);
    saveStoredCategories(updated);
    showToast('カテゴリーを更新しました', 'success');
  }, [categories, showToast]);

  const deleteCategory = useCallback((id: string): { success: boolean; error?: string } => {
    const isUsed = seminars.some((s) => s.categoryId === id);
    if (isUsed) {
      const errorMsg = 'このカテゴリーを使用しているセミナーが存在するため削除できません。';
      showToast(errorMsg, 'error');
      return { success: false, error: errorMsg };
    }
    const updated = categories.filter((c) => c.id !== id);
    setCategories(updated);
    saveStoredCategories(updated);
    if (activeFilterCategoryId === id) {
      setActiveFilterCategoryId('all');
    }
    showToast('カテゴリーを削除しました', 'info');
    return { success: true };
  }, [seminars, categories, activeFilterCategoryId, showToast]);

  const loginAdmin = useCallback((password: string): boolean => {
    if (password === adminConfig.adminPasswordHash) {
      setIsAdminLoggedIn(true);
      saveAdminAuthState(true);
      showToast('管理者としてログインしました', 'success');
      return true;
    }
    showToast('パスワードが正しくありません', 'error');
    return false;
  }, [adminConfig.adminPasswordHash, showToast]);

  const logoutAdmin = useCallback(() => {
    setIsAdminLoggedIn(false);
    saveAdminAuthState(false);
    showToast('管理者からログアウトしました', 'info');
  }, [showToast]);

  const updateAdminConfig = useCallback((updates: Partial<AdminConfig>) => {
    setAdminConfig((prev) => {
      const updated = { ...prev, ...updates };
      saveStoredAdminConfig(updated);
      return updated;
    });
    showToast('サイト設定を更新しました', 'success');
  }, [showToast]);

  const resetAllData = useCallback(() => {
    const result = resetToDefaultData();
    setSeminars(result.seminars);
    setCategories(result.categories);
    setAdminConfig(result.adminConfig);
    setActiveFilterCategoryId('all');
    setSelectedSeminarForDetail(null);
    showToast('サンプル初期データを復元しました', 'success');
  }, [showToast]);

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
        addSeminar,
        updateSeminar,
        quickUpdateArchive,
        deleteSeminar,
        addCategory,
        updateCategory,
        deleteCategory,
        loginAdmin,
        logoutAdmin,
        updateAdminConfig,
        resetAllData,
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
