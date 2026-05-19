import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';

const COLORS = [
  'bg-pink-400', 'bg-violet-400', 'bg-emerald-400',
  'bg-amber-400', 'bg-blue-400', 'bg-rose-400', 'bg-teal-400',
  'bg-orange-400', 'bg-cyan-400', 'bg-lime-400',
];

/** コンサルタントのレビュー一覧を取得 */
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
      return NextResponse.json({ reviews: [] });
    }

    const { data: reviews, error } = await supabase
      .from('reviews')
      .select('id, author_name, rating, comment, consultant_reply, created_at')
      .eq('consultant_id', consultant.id)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: '取得に失敗しました' }, { status: 500 });
    }

    const mapped = (reviews ?? []).map((r, i) => ({
      id: r.id,
      userName: r.author_name,
      userInitial: r.author_name.charAt(0),
      userColor: COLORS[i % COLORS.length],
      rating: r.rating,
      date: r.created_at.slice(0, 10),
      menu: '相談',
      comment: r.comment,
      reply: r.consultant_reply ?? undefined,
    }));

    return NextResponse.json({ reviews: mapped });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}

/** レビューへの返信を保存 */
export async function PATCH(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: '認証が必要です' }, { status: 401 });
    }

    const { reviewId, reply } = await req.json() as { reviewId: string; reply: string };
    if (!reviewId || typeof reply !== 'string') {
      return NextResponse.json({ error: '不正なリクエストです' }, { status: 400 });
    }

    // コンサルタント本人確認
    const { data: consultant } = await supabase
      .from('consultants')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!consultant) {
      return NextResponse.json({ error: 'コンサルタント登録が必要です' }, { status: 403 });
    }

    // 自分のレビューに対してのみ更新可能
    const { error } = await supabase
      .from('reviews')
      .update({
        consultant_reply: reply.trim() || null,
        replied_at: reply.trim() ? new Date().toISOString() : null,
      })
      .eq('id', reviewId)
      .eq('consultant_id', consultant.id);

    if (error) {
      return NextResponse.json({ error: '保存に失敗しました: ' + error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
