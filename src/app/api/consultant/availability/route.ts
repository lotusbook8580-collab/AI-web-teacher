import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

/** 空き時間の取得（コンサルタント自身） */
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
      return NextResponse.json({ availability: [] });
    }

    // 今日以降のスロットのみ返す
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from('consultant_availability')
      .select('date, time_slot')
      .eq('consultant_id', consultant.id)
      .gte('date', today)
      .order('date')
      .order('time_slot');

    if (error) {
      return NextResponse.json({ error: '取得に失敗しました' }, { status: 500 });
    }

    return NextResponse.json({ availability: data ?? [] });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}

/** 空き時間の一括保存（追加・削除） */
export async function POST(req: NextRequest) {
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
      return NextResponse.json({ error: 'コンサルタント登録が見つかりません' }, { status: 404 });
    }

    const body = await req.json();
    const { slots = [], replaceAll = false } = body as {
      slots: { date: string; time_slot: string }[];
      replaceAll?: boolean;
    };

    if (replaceAll) {
      // 今日以降のスロットを全削除してから再挿入
      const today = new Date().toISOString().slice(0, 10);
      const { error: deleteError } = await supabase
        .from('consultant_availability')
        .delete()
        .eq('consultant_id', consultant.id)
        .gte('date', today);

      if (deleteError) {
        return NextResponse.json({ error: '削除に失敗しました: ' + deleteError.message }, { status: 500 });
      }
    }

    // 挿入
    if (slots.length > 0) {
      const inserts = slots.map((s) => ({
        consultant_id: consultant.id,
        date: s.date,
        time_slot: s.time_slot,
      }));

      const { error: insertError } = await supabase
        .from('consultant_availability')
        .upsert(inserts, { onConflict: 'consultant_id,date,time_slot', ignoreDuplicates: true });

      if (insertError) {
        return NextResponse.json({ error: '保存に失敗しました: ' + insertError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
