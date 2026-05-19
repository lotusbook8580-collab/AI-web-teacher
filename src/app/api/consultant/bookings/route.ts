import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

/** ログイン中コンサルタントの予約一覧取得 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    // コンサルタントレコードを取得
    const { data: consultant, error: consultantError } = await supabase
      .from('consultants')
      .select('id, name, initials, avatar_color, level, rating, review_count')
      .eq('user_id', user.id)
      .single();

    if (consultantError || !consultant) {
      return NextResponse.json({ error: 'コンサルタント登録が見つかりません' }, { status: 404 });
    }

    // 予約一覧（ユーザー情報 + 支払い情報）
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select(`
        id,
        user_id,
        menu_duration,
        menu_price,
        scheduled_date,
        scheduled_time,
        status,
        concern,
        created_at,
        payments(payment_status, bank_transfer_deadline, paid_at)
      `)
      .eq('consultant_id', consultant.id)
      .order('scheduled_date', { ascending: true });

    if (bookingsError) {
      return NextResponse.json({ error: '予約の取得に失敗しました' }, { status: 500 });
    }

    return NextResponse.json({
      consultant,
      bookings: bookings ?? [],
    });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
