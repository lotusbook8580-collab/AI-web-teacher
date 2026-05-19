import { createServerSupabaseClient } from './supabase-server';
import type { Consultant } from '@/types';

/** Supabaseの行データをアプリの Consultant 型に変換 */
function rowToConsultant(row: {
  id: string;
  name: string;
  name_kana: string | null;
  initials: string;
  avatar_color: string;
  level: string;
  bio: string;
  background: string;
  rating: number;
  review_count: number;
  is_popular: boolean;
  is_new: boolean;
  consultant_specialties?: { category_id: string }[];
  consultation_menus?: { duration: number; price: number; description: string | null }[];
  reviews?: { author_name: string; rating: number; comment: string; created_at: string }[];
}): Consultant {
  return {
    id: row.id,
    name: row.name,
    nameKana: row.name_kana ?? '',
    initials: row.initials,
    avatarColor: row.avatar_color,
    level: row.level as 'beginner' | 'intermediate' | 'both',
    bio: row.bio,
    background: row.background,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    isPopular: row.is_popular,
    isNew: row.is_new,
    specialties: (row.consultant_specialties ?? []).map((s) => s.category_id),
    menus: (row.consultation_menus ?? []).map((m) => ({
      duration: m.duration as 30 | 60,
      price: m.price,
      description: m.description ?? '',
    })),
    reviews: (row.reviews ?? []).map((r, i) => ({
      id: `${row.id}-${i}`,
      authorName: r.author_name,
      rating: r.rating,
      comment: r.comment,
      date: r.created_at.slice(0, 10),
    })),
    canSolve: [],
    benefits: [],
  };
}

/** 承認済みコンサルタント一覧を取得 */
export async function fetchConsultants(opts?: {
  level?: string;
  category?: string;
}): Promise<Consultant[]> {
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from('consultants')
    .select(`
      *,
      consultant_specialties(category_id),
      consultation_menus(duration, price, description)
    `)
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  if (opts?.level) {
    query = query.eq('level', opts.level as import('./database.types').ConsultantLevel);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  let result = data.map(rowToConsultant);

  if (opts?.category) {
    result = result.filter((c) => c.specialties.includes(opts.category!));
  }

  return result;
}

/** 単一コンサルタント取得（プロフィールページ用） */
export async function fetchConsultantById(id: string): Promise<Consultant | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from('consultants')
    .select(`
      *,
      consultant_specialties(category_id),
      consultation_menus(duration, price, description),
      reviews(author_name, rating, comment, created_at)
    `)
    .eq('id', id)
    .eq('is_approved', true)
    .single();

  if (error || !data) return null;
  return rowToConsultant(data);
}

/** ログイン中コンサルタントのプロフィールを取得（ダッシュボード用） */
export async function fetchMyConsultantProfile(userId: string): Promise<Consultant | null> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from('consultants')
    .select(`
      *,
      consultant_specialties(category_id),
      consultation_menus(duration, price, description),
      reviews(author_name, rating, comment, created_at)
    `)
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;
  return rowToConsultant(data);
}
