import { AdminConfig, Category, Seminar } from '@/types';
import { INITIAL_ADMIN_CONFIG, INITIAL_CATEGORIES, getInitialSeminars } from './initialData';

const SEMINARS_STORAGE_KEY = 'manabiba_seminars_v2';
const CATEGORIES_STORAGE_KEY = 'manabiba_categories_v2';
const ADMIN_CONFIG_STORAGE_KEY = 'manabiba_admin_config_v2';
const ADMIN_AUTH_STORAGE_KEY = 'manabiba_admin_auth_v2';

export function loadStoredSeminars(): Seminar[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(SEMINARS_STORAGE_KEY);
    if (!data) {
      const initial = getInitialSeminars();
      saveStoredSeminars(initial);
      return initial;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load seminars from localStorage:', err);
    return getInitialSeminars();
  }
}

export function saveStoredSeminars(seminars: Seminar[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SEMINARS_STORAGE_KEY, JSON.stringify(seminars));
  } catch (err) {
    console.error('Failed to save seminars to localStorage:', err);
  }
}

export function loadStoredCategories(): Category[] {
  if (typeof window === 'undefined') return INITIAL_CATEGORIES;
  try {
    const data = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!data) {
      saveStoredCategories(INITIAL_CATEGORIES);
      return INITIAL_CATEGORIES;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load categories from localStorage:', err);
    return INITIAL_CATEGORIES;
  }
}

export function saveStoredCategories(categories: Category[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error('Failed to save categories to localStorage:', err);
  }
}

export function loadStoredAdminConfig(): AdminConfig {
  if (typeof window === 'undefined') return INITIAL_ADMIN_CONFIG;
  try {
    const data = localStorage.getItem(ADMIN_CONFIG_STORAGE_KEY);
    if (!data) {
      saveStoredAdminConfig(INITIAL_ADMIN_CONFIG);
      return INITIAL_ADMIN_CONFIG;
    }
    return { ...INITIAL_ADMIN_CONFIG, ...JSON.parse(data) };
  } catch (err) {
    console.error('Failed to load admin config from localStorage:', err);
    return INITIAL_ADMIN_CONFIG;
  }
}

export function saveStoredAdminConfig(config: AdminConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ADMIN_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch (err) {
    console.error('Failed to save admin config to localStorage:', err);
  }
}

export function loadAdminAuthState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(ADMIN_AUTH_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAdminAuthState(isLoggedIn: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (isLoggedIn) {
      sessionStorage.setItem(ADMIN_AUTH_STORAGE_KEY, 'true');
    } else {
      sessionStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
    }
  } catch (err) {
    console.error('Failed to save auth state:', err);
  }
}

export function resetToDefaultData(): { seminars: Seminar[]; categories: Category[]; adminConfig: AdminConfig } {
  if (typeof window === 'undefined') {
    return { seminars: getInitialSeminars(), categories: INITIAL_CATEGORIES, adminConfig: INITIAL_ADMIN_CONFIG };
  }
  const seminars = getInitialSeminars();
  const categories = INITIAL_CATEGORIES;
  const adminConfig = INITIAL_ADMIN_CONFIG;

  saveStoredSeminars(seminars);
  saveStoredCategories(categories);
  saveStoredAdminConfig(adminConfig);

  return { seminars, categories, adminConfig };
}
