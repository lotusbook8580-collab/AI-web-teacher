import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

/** 予約詳細取得（ログインユーザー本人のみ） */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('bookings')
      .select(`
        id,
        consultant_id,
        menu_duration,
        menu_price,
        scheduled_date,
        scheduled_time,
        status,
        payment_type,
        concern,
        goal,
        created_at,
        consultants(id, name, initials, avatar_color, level, bio),
        payments(payment_status, bank_transfer_deadline, paid_at)
      `)
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: '予約が見つかりません' }, { status: 404 });
    }

    return NextResponse.json({ booking: data });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}

/** 予約キャンセル */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    if (action === 'cancel') {
      // キャンセル可否チェック：24時間以上前かつ awaiting_payment or confirmed
      const { data: booking } = await supabase
        .from('bookings')
        .select('status, scheduled_date, scheduled_time')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (!booking) {
        return NextResponse.json({ error: '予約が見つかりません' }, { status: 404 });
      }

      const bookingDateTime = new Date(`${booking.scheduled_date}T${booking.scheduled_time}+09:00`);
      const hoursUntil = (bookingDateTime.getTime() - Date.now()) / (1000 * 60 * 60);

      if (!['awaiting_payment', 'confirmed'].includes(booking.status)) {
        return NextResponse.json({ error: 'この予約はキャンセルできません' }, { status: 400 });
      }
      if (hoursUntil <= 24) {
        return NextResponse.json({ error: 'キャンセル期限（24時間前）を過ぎています' }, { status: 400 });
      }

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', id)
        .eq('user_id', user.id);

      if (updateError) {
        return NextResponse.json({ error: 'キャンセルに失敗しました' }, { status: 500 });
      }

      // 支払いもcancelledに更新
      await supabase
        .from('payments')
        .update({ payment_status: 'cancelled' })
        .eq('booking_id', id);

      return NextResponse.json({ success: true });
    }

    if (action === 'notify_transfer') {
      // 振込完了通知：payment_statusをbank_transfer_pendingに
      const { error: updateError } = await supabase
        .from('payments')
        .update({ payment_status: 'bank_transfer_pending' })
        .eq('booking_id', id);

      if (updateError) {
        return NextResponse.json({ error: '通知に失敗しました' }, { status: 500 });
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: '不正なアクションです' }, { status: 400 });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
