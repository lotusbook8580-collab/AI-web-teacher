import { NextRequest, NextResponse } from 'next/server';
import { validateSessionToken } from '@/lib/auth';

const ADMIN_COOKIE = 'admin_session';

// Supabaseが設定済みかチェック
const isSupabaseConfigured =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://YOUR_PROJECT.supabase.co' &&
  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'your_anon_key_here';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ===== 管理者ページの保護（独自Cookie認証）=====
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    if (!token || !validateSessionToken(token)) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Supabase未設定の場合はスキップ（認証なしで全ページアクセス可能）
  if (!isSupabaseConfigured) {
    return NextResponse.next();
  }

  // ===== Supabase セッション管理（設定済み時のみ）=====
  try {
    const { createServerClient } = await import('@supabase/ssr');
    let response = NextResponse.next({ request });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return request.cookies.getAll(); },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    // セッションリフレッシュ
    const { data: { user } } = await supabase.auth.getUser();

    // 認証が必要なページの保護
    const protectedPaths = [
      '/mypage', '/bookings', '/messages', '/settings',
      '/teach/dashboard', '/teach/profile', '/teach/calendar',
      '/teach/menu', '/teach/level-setting', '/teach/category-setting',
      '/teach/earnings', '/teach/reviews',
    ];

    if (protectedPaths.some((p) => pathname.startsWith(p)) && !user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    return response;
  } catch {
    // Supabase接続エラーでも500にしない
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/mypage/:path*',
    '/bookings/:path*',
    '/messages/:path*',
    '/settings/:path*',
    '/teach/dashboard/:path*',
    '/teach/profile/:path*',
    '/teach/calendar/:path*',
    '/teach/menu/:path*',
    '/((?!_next/static|_next/image|favicon.ico|icons|manifest|api).*)',
  ],
};
