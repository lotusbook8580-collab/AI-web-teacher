import { NextRequest, NextResponse } from 'next/server';
import { validateAdminPassword, createSessionToken, ADMIN_COOKIE, SESSION_DURATION } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password } = body;

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ error: 'パスワードを入力してください' }, { status: 400 });
    }

    if (!validateAdminPassword(password)) {
      // ブルートフォース対策: 失敗時も少し待つ
      await new Promise((r) => setTimeout(r, 500));
      return NextResponse.json({ error: 'パスワードが違います' }, { status: 401 });
    }

    const token = createSessionToken();
    const response = NextResponse.json({ success: true });

    response.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,          // JSからアクセス不可
      secure: process.env.NODE_ENV === 'production', // 本番のみHTTPS必須
      sameSite: 'strict',      // CSRF対策
      maxAge: SESSION_DURATION,
      path: '/admin',
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
