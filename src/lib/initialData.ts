import { Category, Seminar, AdminConfig } from '@/types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat_prompt', name: 'プロンプト講座', sortOrder: 1 },
  { id: 'cat_aitool', name: 'AIツール講座', sortOrder: 2 },
  { id: 'cat_hp', name: 'ホームページ作成講座', sortOrder: 3 },
  { id: 'cat_manga', name: '漫画講座', sortOrder: 4 },
  { id: 'cat_other', name: 'その他', sortOrder: 5 },
];

export const INITIAL_ADMIN_CONFIG: AdminConfig = {
  adminPasswordHash: '', // サーバー環境変数 ADMIN_PASSWORD で照合
  siteTitle: '福祉・教育AIまなびば',
  subTitle: 'セミナー予定共有掲示板',
  catchphrase: '福祉と教育の未来をひらく、やさしいAI活用',
  memberId: 'manabiba-member',
  memberPw: 'ai2026welfare',
  learningPlatformUrl: 'https://school.example.com/manabiba-login',
};

export function getInitialSeminars(): Seminar[] {
  return [];
}
