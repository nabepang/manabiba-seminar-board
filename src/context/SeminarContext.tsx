'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { AdminConfig, Category, Seminar, ToastMessage } from '@/types';
import {
  fetchBoardData,
  createSeminarInSheet,
  updateSeminarInSheet,
  deleteSeminarFromSheet,
  createCategoryInSheet,
  updateCategoryInSheet,
  deleteCategoryFromSheet,
  verifyAdminPasswordSync,
  UnauthorizedError,
} from '@/lib/sheetsService';
import { INITIAL_ADMIN_CONFIG } from '@/lib/initialData';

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

const ADMIN_SESSION_KEY = 'manabiba_admin_password';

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

  const adminPasswordRef = useRef<string>('');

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

  const handleAuthError = useCallback((err: unknown): boolean => {
    if (err instanceof UnauthorizedError) {
      adminPasswordRef.current = '';
      setIsAdminLoggedIn(false);
      try {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
      } catch {}
      showToast('管理者認証に失敗しました。再度ログインしてください。', 'error');
      return true;
    }
    return false;
  }, [showToast]);

  // データ初期ロード (Googleスプレッドシート / Apps Script経由)
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const { categories: cats, seminars: sems } = await fetchBoardData();
      setCategories(cats);
      setSeminars(sems);
    } catch (err) {
      console.error('Failed to load data from Google Sheets:', err);
      showToast('スプレッドシートからのデータ読み込みに失敗しました', 'error');
    } finally {
      setIsLoaded(true);
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();

    // 簡易セッション確認
    try {
      const savedPassword = sessionStorage.getItem(ADMIN_SESSION_KEY);
      if (savedPassword) {
        adminPasswordRef.current = savedPassword;
        setIsAdminLoggedIn(true);
      }
    } catch {}
  }, [loadData]);

  const refetchSeminars = useCallback(async () => {
    setIsLoading(true);
    try {
      const { categories: cats, seminars: sems } = await fetchBoardData();
      setCategories(cats);
      setSeminars(sems);
    } catch (err) {
      console.error('Failed to refresh data:', err);
      showToast('最新データの再取得に失敗しました', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const addSeminar = useCallback(
    async (data: Omit<Seminar, 'id' | 'createdAt' | 'updatedAt'>): Promise<Seminar | null> => {
      try {
        const created = await createSeminarInSheet(data, adminPasswordRef.current);
        setSeminars((prev) => [created, ...prev.filter((s) => s.id !== created.id)]);
        showToast('セミナーを登録しました（スプレッドシートに保存）', 'success');
        return created;
      } catch (err) {
        console.error('Failed to add seminar:', err);
        if (!handleAuthError(err)) {
          showToast('セミナー登録に失敗しました', 'error');
        }
        return null;
      }
    },
    [handleAuthError, showToast]
  );

  const updateSeminar = useCallback(
    async (id: string, updates: Partial<Seminar>) => {
      try {
        const updated = await updateSeminarInSheet(id, updates, adminPasswordRef.current);
        setSeminars((prev) =>
          prev.map((s) => (s.id === id ? updated : s))
        );
        if (selectedSeminarForDetail && selectedSeminarForDetail.id === id) {
          setSelectedSeminarForDetail(updated);
        }
        showToast('セミナー情報を更新しました', 'success');
      } catch (err) {
        console.error('Failed to update seminar:', err);
        if (!handleAuthError(err)) {
          showToast('セミナー更新に失敗しました', 'error');
        }
      }
    },
    [selectedSeminarForDetail, handleAuthError, showToast]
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
        const updated = await updateSeminarInSheet(
          id,
          {
            archiveUrl,
            archivePasscode,
            materialsUrl,
            notes,
          },
          adminPasswordRef.current
        );
        setSeminars((prev) =>
          prev.map((s) => (s.id === id ? updated : s))
        );
        if (selectedSeminarForDetail && selectedSeminarForDetail.id === id) {
          setSelectedSeminarForDetail(updated);
        }
        showToast('アーカイブ・資料情報を即時保存しました 💾', 'success');
      } catch (err) {
        console.error('Failed to quick update archive:', err);
        if (!handleAuthError(err)) {
          showToast('アーカイブ情報の保存に失敗しました', 'error');
        }
      }
    },
    [selectedSeminarForDetail, handleAuthError, showToast]
  );

  const deleteSeminar = useCallback(
    async (id: string) => {
      try {
        await deleteSeminarFromSheet(id, adminPasswordRef.current);
        setSeminars((prev) => prev.filter((s) => s.id !== id));
        if (selectedSeminarForDetail?.id === id) {
          setSelectedSeminarForDetail(null);
        }
        showToast('セミナーを削除しました', 'info');
      } catch (err) {
        console.error('Failed to delete seminar:', err);
        if (!handleAuthError(err)) {
          showToast('セミナー削除に失敗しました', 'error');
        }
      }
    },
    [selectedSeminarForDetail, handleAuthError, showToast]
  );

  const addCategory = useCallback(
    async (name: string): Promise<Category | null> => {
      try {
        const maxSortOrder = categories.reduce((max, c) => Math.max(max, c.sortOrder || 0), 0);
        const created = await createCategoryInSheet(name, maxSortOrder + 1, adminPasswordRef.current);
        setCategories((prev) => [...prev, created]);
        showToast(`カテゴリー「${name}」を追加しました`, 'success');
        return created;
      } catch (err) {
        console.error('Failed to add category:', err);
        if (!handleAuthError(err)) {
          showToast('カテゴリー追加に失敗しました', 'error');
        }
        return null;
      }
    },
    [categories, handleAuthError, showToast]
  );

  const updateCategory = useCallback(
    async (id: string, name: string) => {
      try {
        await updateCategoryInSheet(id, name, adminPasswordRef.current);
        setCategories((prev) =>
          prev.map((c) => (c.id === id ? { ...c, name: name.trim() } : c))
        );
        showToast('カテゴリーを更新しました', 'success');
      } catch (err) {
        console.error('Failed to update category:', err);
        if (!handleAuthError(err)) {
          showToast('カテゴリー更新に失敗しました', 'error');
        }
      }
    },
    [handleAuthError, showToast]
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
        await deleteCategoryFromSheet(id, adminPasswordRef.current);
        setCategories((prev) => prev.filter((c) => c.id !== id));
        if (activeFilterCategoryId === id) {
          setActiveFilterCategoryId('all');
        }
        showToast('カテゴリーを削除しました', 'info');
        return { success: true };
      } catch (err) {
        console.error('Failed to delete category:', err);
        if (!handleAuthError(err)) {
          showToast('カテゴリー削除に失敗しました', 'error');
        }
        return { success: false, error: '削除に失敗しました' };
      }
    },
    [seminars, activeFilterCategoryId, handleAuthError, showToast]
  );

  const loginAdmin = useCallback(
    (password: string): boolean => {
      const ok = verifyAdminPasswordSync(password);
      if (ok) {
        adminPasswordRef.current = password;
        setIsAdminLoggedIn(true);
        try {
          sessionStorage.setItem(ADMIN_SESSION_KEY, password);
        } catch {}
        showToast('管理者としてログインしました', 'success');
        return true;
      }
      showToast('パスワードが正しくありません', 'error');
      return false;
    },
    [showToast]
  );

  const logoutAdmin = useCallback(() => {
    adminPasswordRef.current = '';
    setIsAdminLoggedIn(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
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
