/**
 * コンサルタントデータ
 * ダミーデータは削除済み。実際のデータはSupabaseから取得します。
 * src/lib/consultants-db.ts を参照してください。
 */
import { Consultant } from '@/types';

// ダミーデータなし（全てSupabaseから取得）
export const consultants: Consultant[] = [];

// 後方互換用ヘルパー（既存コードが壊れないよう残す）
export function getConsultantById(id: string): Consultant | undefined {
  return consultants.find((c) => c.id === id);
}

export function getConsultantsByLevel(level: 'beginner' | 'intermediate'): Consultant[] {
  return consultants.filter((c) => c.level === level);
}

export function getConsultantsByCategory(categoryId: string): Consultant[] {
  return consultants.filter((c) => c.specialties.includes(categoryId));
}

export function getFilteredConsultants(opts: {
  level?: string;
  category?: string;
  query?: string;
}): Consultant[] {
  let result = [...consultants];
  if (opts.level) result = result.filter((c) => c.level === opts.level);
  if (opts.category) result = result.filter((c) => c.specialties.includes(opts.category!));
  if (opts.query) {
    const q = opts.query.toLowerCase();
    result = result.filter((c) =>
      c.name.includes(q) || c.bio.toLowerCase().includes(q)
    );
  }
  return result;
}
