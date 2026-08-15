import { Category, Seminar, AdminConfig } from '@/types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'プロンプト講座', color: 'rose', sortOrder: 1 },
  { id: 'cat-2', name: 'AIツール実践', color: 'lavender', sortOrder: 2 },
  { id: 'cat-3', name: '福祉DX実践', color: 'mint', sortOrder: 3 },
  { id: 'cat-4', name: '教育・現場AI活用', color: 'sky', sortOrder: 4 },
  { id: 'cat-5', name: '初心者質問・相談会', color: 'amber', sortOrder: 5 },
];

export const INITIAL_ADMIN_CONFIG: AdminConfig = {
  adminPasswordHash: 'manabiba123', // 初期管理者パスワード
  siteTitle: '福祉・教育AIまなびば',
  subTitle: 'セミナー予定共有掲示板',
  catchphrase: '福祉と教育の未来をひらく、やさしいAI活用',
  memberId: 'manabiba-member',
  memberPw: 'ai2026welfare',
  learningPlatformUrl: 'https://school.example.com/manabiba-login',
};

export function getInitialSeminars(): Seminar[] {
  // サンプルデータは削除し、初期状態は空配列
  return [];
}
