import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { calcTransferDeadline } from '@/lib/payment-constants';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    // ログインチェック
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: '予約にはログインが必要です' }, { status: 401 });
    }

    const body = await req.json();
    const { consultantId, menuDuration, menuPrice, scheduledDate, scheduledTime, concern, goal } = body;

    // 入力バリデーション
    if (!consultantId || !menuDuration || !menuPrice || !scheduledDate || !scheduledTime || !concern) {
      return NextResponse.json({ error: '必須項目が不足しています' }, { status: 400 });
    }

    // コンサルタントの存在確認
    const { data: consultant, error: consultantError } = await supabase
      .from('consultants')
      .select('id')
      .eq('id', consultantId)
      .eq('is_approved', true)
      .single();

    if (consultantError || !consultant) {
      return NextResponse.json({ error: 'コンサルタントが見つかりません' }, { status: 404 });
    }

    // 予約作成
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        consultant_id: consultantId,
        user_id: user.id,
        menu_duration: menuDuration,
        menu_price: menuPrice,
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime,
        concern: concern,
        goal: goal ?? null,
        status: 'awaiting_payment',
        payment_type: 'prepay',
      })
      .select('id')
      .single();

    if (bookingError || !booking) {
      console.error('Booking insert error:', bookingError);
      return NextResponse.json({ error: '予約の作成に失敗しました' }, { status: 500 });
    }

    // 支払いレコード作成（7日後が振込期限）
    const deadline = calcTransferDeadline();
    const { error: paymentError } = await supabase
      .from('payments')
      .insert({
        booking_id: booking.id,
        user_id: user.id,
        consultant_id: consultantId,
        amount: menuPrice,
        payment_method: 'bank_transfer',
        payment_status: 'unpaid',
        bank_transfer_deadline: deadline.toISOString(),
      });

    if (paymentError) {
      // 支払いレコード作成に失敗した場合は予約もロールバック
      console.error('Payment insert error:', paymentError);
      await supabase.from('bookings').delete().eq('id', booking.id);
      return NextResponse.json({ error: '支払い情報の作成に失敗しました' }, { status: 500 });
    }

    return NextResponse.json({ bookingId: booking.id }, { status: 201 });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}

/** ログイン中ユーザーの予約一覧取得 */
export async function GET() {
  try {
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
        concern,
        created_at,
        consultants(name, initials, avatar_color, level),
        payments(payment_status, bank_transfer_deadline, paid_at)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: '予約の取得に失敗しました' }, { status: 500 });
    }

    return NextResponse.json({ bookings: data ?? [] });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
