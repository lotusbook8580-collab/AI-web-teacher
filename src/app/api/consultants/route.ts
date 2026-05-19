import { NextRequest, NextResponse } from 'next/server';
import { fetchConsultants } from '@/lib/consultants-db';

/** 承認済みコンサルタント一覧（公開API） */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const level = searchParams.get('level') ?? undefined;
    const category = searchParams.get('category') ?? undefined;

    const consultants = await fetchConsultants({ level, category });
    return NextResponse.json({ consultants });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
