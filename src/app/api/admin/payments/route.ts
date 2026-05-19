import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase-server';
import { getAdminSession } from '@/lib/auth';

/** 管理者：全支払い一覧取得 */
export async function GET() {
  try {
    const isAdmin = await getAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: '管理者権限が必要です' }, { status: 403 });
    }

    const supabase = createAdminSupabaseClient();

    const { data: payments, error } = await supabase
      .from('payments')
      .select(`
        id, booking_id, user_id, consultant_id, amount,
        payment_method, payment_status, bank_transfer_deadline,
        paid_at, admin_memo, created_at, updated_at
      `)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: '取得に失敗しました' }, { status: 500 });
    }

    // ユーザー・コンサルタント名を取得
    const userIds = [...new Set((payments ?? []).map((p) => p.user_id))];
    const consultantIds = [...new Set((payments ?? []).map((p) => p.consultant_id))];
    const bookingIds = (payments ?? []).map((p) => p.booking_id);

    const [profilesRes, consultantsRes, bookingsRes] = await Promise.all([
      userIds.length > 0
        ? supabase.from('profiles').select('id, name, email').in('id', userIds)
        : { data: [] },
      consultantIds.length > 0
        ? supabase.from('consultants').select('id, name').in('id', consultantIds)
        : { data: [] },
      bookingIds.length > 0
        ? supabase.from('bookings').select('id, menu_duration').in('id', bookingIds)
        : { data: [] },
    ]);

    const profileMap = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));
    const consultantMap = new Map((consultantsRes.data ?? []).map((c) => [c.id, c.name]));
    const bookingMap = new Map((bookingsRes.data ?? []).map((b) => [b.id, b.menu_duration as 30 | 60]));

    const result = (payments ?? []).map((p) => {
      const profile = profileMap.get(p.user_id);
      return {
        id: p.id,
        bookingId: p.booking_id,
        userName: profile?.name ?? '不明',
        userEmail: profile?.email ?? '',
        consultantName: consultantMap.get(p.consultant_id) ?? '不明',
        amount: p.amount,
        paymentStatus: p.payment_status,
        bankTransferDeadline: p.bank_transfer_deadline,
        paidAt: p.paid_at,
        bookedAt: p.created_at,
        adminMemo: p.admin_memo ?? '',
        duration: bookingMap.get(p.booking_id) ?? 30,
      };
    });

    return NextResponse.json({ payments: result });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}

/** 管理者：支払いステータス・メモ更新 */
export async function PATCH(req: NextRequest) {
  try {
    const isAdmin = await getAdminSession();
    if (!isAdmin) {
      return NextResponse.json({ error: '管理者権限が必要です' }, { status: 403 });
    }

    const supabase = createAdminSupabaseClient();
    const body = await req.json();
    const { id, paymentStatus, adminMemo } = body as {
      id: string;
      paymentStatus?: string;
      adminMemo?: string;
    };

    if (!id) {
      return NextResponse.json({ error: 'IDが必要です' }, { status: 400 });
    }

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (paymentStatus !== undefined) updates.payment_status = paymentStatus;
    if (adminMemo !== undefined) updates.admin_memo = adminMemo;
    if (paymentStatus === 'paid') updates.paid_at = new Date().toISOString();

    const { error } = await supabase
      .from('payments')
      .update(updates)
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: '更新に失敗しました: ' + error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
