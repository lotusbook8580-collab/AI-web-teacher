import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase-server';
import { getAdminSession } from '@/lib/auth';

/** 管理者：全ユーザー一覧取得 */
export async function GET() {
  try {
    const isAdmin = await getAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: '管理者権限が必要です' }, { status: 403 });
    }

    const supabase = createAdminSupabaseClient();

    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('id, name, email, role, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: '取得に失敗しました' }, { status: 500 });
    }

    // 各ユーザーの予約数を取得
    const userIds = (profiles ?? []).map((p) => p.id);
    const bookingCounts = new Map<string, number>();
    if (userIds.length > 0) {
      const { data: bookings } = await supabase
        .from('bookings')
        .select('user_id')
        .in('user_id', userIds);
      for (const b of bookings ?? []) {
        bookingCounts.set(b.user_id, (bookingCounts.get(b.user_id) ?? 0) + 1);
      }
    }

    const users = (profiles ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      role: p.role,
      joinDate: p.created_at.slice(0, 10),
      status: 'active' as const,
      bookings: bookingCounts.get(p.id) ?? 0,
    }));

    return NextResponse.json({ users });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
