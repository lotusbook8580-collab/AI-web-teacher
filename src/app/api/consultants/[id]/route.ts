import { NextRequest, NextResponse } from 'next/server';
import { fetchConsultantById } from '@/lib/consultants-db';

/** 単一コンサルタント取得（公開API） */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const consultant = await fetchConsultantById(id);
    if (!consultant) {
      return NextResponse.json({ error: '見つかりませんでした' }, { status: 404 });
    }
    return NextResponse.json({ consultant });
  } catch (e) {
    console.error('Unexpected error:', e);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
