import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

const FEE_RATE = 0.15;

/** コンサルタントの売上データを取得 */
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    const { data: consultant } = await supabase
      .from('consultants')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!consultant) {
      return NextResponse.json({ monthly: [], recent: [] });
    }

    // 完了済み予約を全件取得
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('id, user_id, menu_duration, menu_price, scheduled_date, scheduled_time')
      .eq('consultant_id', consultant.id)
      .eq('status', 'completed')
      .order('scheduled_date', { ascending: false });

    if (error || !bookings) {
      return NextResponse.json({ monthly: [], recent: [] });
    }

    // ユーザー名取得
    const userIds = [...new Set(bookings.map((b) => b.user_id))];
    const profileMap = new Map<string, string>();
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, name')
        .in('id', userIds);
      for (const p of profiles ?? []) {
        profileMap.set(p.id, p.name);
      }
    }

    // 月別集計（YYYY-MM）
    const monthMap = new Map<string, { count: number; gross: number }>();
    for (const b of bookings) {
      const key = b.scheduled_date.slice(0, 7);
      const entry = monthMap.get(key) ?? { count: 0, gross: 0 };
      entry.count++;
      entry.gross += b.menu_price;
      monthMap.set(key, entry);
    }

    const monthly = Array.from(monthMap.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 6)
      .map(([key, { count, gross }]) => {
        const [year, month] = key.split('-');
        const fee = Math.round(gross * FEE_RATE);
        const net = gross - fee;
        return {
          month: `${year}年${parseInt(month)}月`,
          gross,
          fee,
          net,
          count,
          status: 'paid' as const,
          payoutDate: null,
        };
      });

    // 最近の取引（最大20件）
    const recent = bookings.slice(0, 20).map((b) => {
      const fee = Math.round(b.menu_price * FEE_RATE);
      return {
        date: b.scheduled_date,
        user: profileMap.get(b.user_id) ?? '匿名ユーザー',
        menu: `${b.menu_duration}分コース`,
        amount: b.menu_price,
        fee,
        net: b.menu_price - fee,
      };
    });

    return NextResponse.json({ monthly, recent });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
