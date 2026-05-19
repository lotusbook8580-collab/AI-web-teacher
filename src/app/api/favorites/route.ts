import { NextRequest, NextResponse } from 'next/server';
import { fetchConsultantById } from '@/lib/consultants-db';

export async function GET(req: NextRequest) {
  const ids = req.nextUrl.searchParams.get('ids');
  if (!ids) return NextResponse.json({ consultants: [] });

  const idList = ids.split(',').filter(Boolean);
  const result = (await Promise.all(idList.map((id) => fetchConsultantById(id)))).filter(Boolean);

  return NextResponse.json({ consultants: result });
}
