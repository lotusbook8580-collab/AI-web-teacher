/**
 * ConsultantRepository — データ層の抽象化
 *
 * Supabase を使った SupabaseConsultantRepository を使用。
 */

import { Consultant, Level } from '@/types';
import { fetchConsultants, fetchConsultantById } from '@/lib/consultants-db';

export interface ConsultantFilters {
  level?: Level;
  categoryId?: string;
  query?: string;
  maxPrice?: number;
}

export interface IConsultantRepository {
  findAll(): Promise<Consultant[]>;
  findById(id: string): Promise<Consultant | null>;
  findFiltered(filters: ConsultantFilters): Promise<Consultant[]>;
  findPopular(limit?: number): Promise<Consultant[]>;
}

// -----------------------------------------------------------------
// Supabase実装
// -----------------------------------------------------------------
export class SupabaseConsultantRepository implements IConsultantRepository {
  async findAll(): Promise<Consultant[]> {
    return fetchConsultants();
  }

  async findById(id: string): Promise<Consultant | null> {
    return fetchConsultantById(id);
  }

  async findFiltered(filters: ConsultantFilters): Promise<Consultant[]> {
    let result = await fetchConsultants({
      level: filters.level,
      category: filters.categoryId,
    });

    if (filters.query) {
      const q = filters.query.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.bio.toLowerCase().includes(q) ||
          (c.canSolve ?? []).some((s) => s.toLowerCase().includes(q))
      );
    }

    if (filters.maxPrice !== undefined) {
      result = result.filter((c) =>
        c.menus.some((m) => m.price <= filters.maxPrice!)
      );
    }

    return result;
  }

  async findPopular(limit = 3): Promise<Consultant[]> {
    const all = await fetchConsultants();
    return all.filter((c) => c.isPopular).slice(0, limit);
  }
}

// -----------------------------------------------------------------
// シングルトン
// -----------------------------------------------------------------
export const consultantRepository: IConsultantRepository =
  new SupabaseConsultantRepository();
