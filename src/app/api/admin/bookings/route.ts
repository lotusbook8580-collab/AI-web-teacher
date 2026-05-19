import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase-server';
import { getAdminSession } from '@/lib/auth';

/** 管理者：全予約一覧取得 */
export async function GET() {
  try {
    const isAdmin = await getAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: '管理者権限が必要です' }, { status: 403 });
    }

    const supabase = createAdminSupabaseClient();

    // bookings + profiles(user) + consultants を結合
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        id, user_id, consultant_id, menu_duration, menu_price,
        scheduled_date, scheduled_time, status, payment_type, created_at
      `)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: '取得に失敗しました' }, { status: 500 });
    }

    // ユーザー名とコンサルタント名を取得
    const userIds = [...new Set((bookings ?? []).map((b) => b.user_id))];
    const consultantIds = [...new Set((bookings ?? []).map((b) => b.consultant_id))];

    const [profilesRes, consultantsRes] = await Promise.all([
      userIds.length > 0
        ? supabase.from('profiles').select('id, name, email').in('id', userIds)
        : { data: [] },
      consultantIds.length > 0
        ? supabase.from('consultants').select('id, name, initials, avatar_color').in('id', consultantIds)
        : { data: [] },
    ]);

    const profileMap = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));
    const consultantMap = new Map((consultantsRes.data ?? []).map((c) => [c.id, c]));

    const result = (bookings ?? []).map((b) => {
      const profile = profileMap.get(b.user_id);
      const consultant = consultantMap.get(b.consultant_id);
      return {
        id: b.id,
        userId: b.user_id,
        consultantId: b.consultant_id,
        userName: profile?.name ?? '不明',
        userEmail: profile?.email ?? '',
        consultantName: consultant?.name ?? '不明',
        consultantInitials: consultant?.initials ?? '？',
        consultantAvatarColor: consultant?.avatar_color ?? 'bg-slate-400',
        menuDuration: b.menu_duration,
        menuPrice: b.menu_price,
        scheduledDate: b.scheduled_date,
        scheduledTime: b.scheduled_time,
        status: b.status,
        paymentType: b.payment_type,
        createdAt: b.created_at,
      };
    });

    return NextResponse.json({ bookings: result });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
