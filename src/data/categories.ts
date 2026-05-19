import { Category } from '@/types';

export const beginnerCategories: Category[] = [
  {
    id: 'chatgpt-basics',
    name: 'ChatGPTの始め方',
    icon: '💬',
    level: 'beginner',
    description: 'アカウント作成から基本的な使い方まで、一から丁寧に教えます',
  },
  {
    id: 'find-your-way',
    name: '自分に合うAI活用の見つけ方',
    icon: '🔍',
    level: 'beginner',
    description: '自分の仕事・生活スタイルに合ったAIの使い道を一緒に探します',
  },
  {
    id: 'study-ai',
    name: '勉強・学業でのAI活用',
    icon: '📚',
    level: 'beginner',
    description: '学習効率を上げるAI活用術。レポート・語学・資格勉強まで対応',
  },
  {
    id: 'job-hunting-ai',
    name: '就活でのAI活用',
    icon: '💼',
    level: 'beginner',
    description: '自己PR・ESの書き方から面接準備まで、就活をAIでサポート',
  },
  {
    id: 'work-easier',
    name: '仕事を少し楽にするAI活用',
    icon: '⚡',
    level: 'beginner',
    description: 'メール作成・資料まとめなど、日常業務をAIで時短する方法を学ぶ',
  },
  {
    id: 'sns-ai',
    name: 'SNS・発信でのAI活用',
    icon: '📱',
    level: 'beginner',
    description: 'SNS投稿の文章作成やアイデア出しをAIで効率化する方法',
  },
];

export const intermediateCategories: Category[] = [
  {
    id: 'prompt-improvement',
    name: 'プロンプト改善',
    icon: '✏️',
    level: 'intermediate',
    description: '精度の高い出力を得るためのプロンプト設計・改善テクニック',
  },
  {
    id: 'work-efficiency',
    name: '作業効率化',
    icon: '🚀',
    level: 'intermediate',
    description: 'AIを使って作業時間を大幅に短縮する実践的なワークフロー構築',
  },
  {
    id: 'writing-quality',
    name: '文章・資料作成の精度向上',
    icon: '📝',
    level: 'intermediate',
    description: '提案書・レポート・ブログなど各種文章の品質をAIで引き上げる',
  },
  {
    id: 'sns-operations',
    name: 'SNS運用の効率化',
    icon: '📊',
    level: 'intermediate',
    description: 'コンテンツカレンダー作成から投稿文生成まで、SNS運用を自動化',
  },
  {
    id: 'ai-tools',
    name: 'AIツールの使い分け',
    icon: '🔧',
    level: 'intermediate',
    description: 'ChatGPT・Claude・Geminiなど複数AIの特性を理解し使い分ける',
  },
  {
    id: 'template-creation',
    name: '定型業務のテンプレ化',
    icon: '📋',
    level: 'intermediate',
    description: '繰り返し作業をテンプレート化して、誰でも再現できる仕組み作り',
  },
];

export const allCategories: Category[] = [...beginnerCategories, ...intermediateCategories];

export function getCategoryById(id: string): Category | undefined {
  return allCategories.find((c) => c.id === id);
}

export function getCategoriesByLevel(level: 'beginner' | 'intermediate'): Category[] {
  return level === 'beginner' ? beginnerCategories : intermediateCategories;
}
