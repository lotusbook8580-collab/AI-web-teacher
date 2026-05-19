(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push(["chunks/[root-of-the-server]__07m-d01._.js",
"[externals]/node:buffer [external] (node:buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:buffer", () => require("node:buffer"));

module.exports = mod;
}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),
"[project]/src/lib/auth.ts [middleware-edge] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ADMIN_COOKIE",
    ()=>ADMIN_COOKIE,
    "SESSION_DURATION",
    ()=>SESSION_DURATION,
    "createSessionToken",
    ()=>createSessionToken,
    "getAdminSession",
    ()=>getAdminSession,
    "validateAdminPassword",
    ()=>validateAdminPassword,
    "validateSessionToken",
    ()=>validateSessionToken
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__ = /*#__PURE__*/ __turbopack_context__.i("[externals]/node:buffer [external] (node:buffer, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$headers$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/api/headers.js [middleware-edge] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$request$2f$cookies$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/server/request/cookies.js [middleware-edge] (ecmascript)");
;
const ADMIN_COOKIE = 'admin_session';
const SESSION_DURATION = 60 * 60 * 24; // 24時間
function createSessionToken() {
    const secret = process.env.ADMIN_SECRET_KEY ?? 'dev-secret-key';
    const timestamp = Date.now().toString();
    // 簡易トークン（本番ではJWTまたは暗号化セッションを推奨）
    return __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(`${secret}:${timestamp}`).toString('base64');
}
function validateSessionToken(token) {
    try {
        const decoded = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$buffer__$5b$external$5d$__$28$node$3a$buffer$2c$__cjs$29$__["Buffer"].from(token, 'base64').toString('utf8');
        const [secret, timestamp] = decoded.split(':');
        if (secret !== (process.env.ADMIN_SECRET_KEY ?? 'dev-secret-key')) return false;
        const age = (Date.now() - parseInt(timestamp)) / 1000;
        return age < SESSION_DURATION;
    } catch  {
        return false;
    }
}
function validateAdminPassword(password) {
    const adminPassword = process.env.ADMIN_PASSWORD ?? 'admin2026secure';
    return password === adminPassword;
}
async function getAdminSession() {
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$request$2f$cookies$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["cookies"])();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    if (!token) return false;
    return validateSessionToken(token);
}
;
}),
"[project]/src/middleware.ts [middleware-edge] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "config",
    ()=>config,
    "middleware",
    ()=>middleware
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/api/server.js [middleware-edge] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/esm/server/web/spec-extension/response.js [middleware-edge] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$auth$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/auth.ts [middleware-edge] (ecmascript)");
;
;
const ADMIN_COOKIE = 'admin_session';
// Supabaseが設定済みかチェック
const isSupabaseConfigured = !!("TURBOPACK compile-time value", "https://lsdeyefbfyzgwwrmsipc.supabase.co") && ("TURBOPACK compile-time value", "https://lsdeyefbfyzgwwrmsipc.supabase.co") !== 'https://YOUR_PROJECT.supabase.co' && !!("TURBOPACK compile-time value", "sb_publishable_oMnYYgft6zYhDt99rtOItw_bCn8FLSa") && ("TURBOPACK compile-time value", "sb_publishable_oMnYYgft6zYhDt99rtOItw_bCn8FLSa") !== 'your_anon_key_here';
async function middleware(request) {
    const { pathname } = request.nextUrl;
    // ===== 管理者ページの保護（独自Cookie認証）=====
    if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
        const token = request.cookies.get(ADMIN_COOKIE)?.value;
        if (!token || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$auth$2e$ts__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["validateSessionToken"])(token)) {
            const loginUrl = new URL('/admin/login', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(loginUrl);
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    // Supabase未設定の場合はスキップ（認証なしで全ページアクセス可能）
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    // ===== Supabase セッション管理（設定済み時のみ）=====
    try {
        const { createServerClient } = await Promise.resolve().then(()=>__turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/index.js [middleware-edge] (ecmascript)"));
        let response = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next({
            request
        });
        const supabase = createServerClient(("TURBOPACK compile-time value", "https://lsdeyefbfyzgwwrmsipc.supabase.co"), ("TURBOPACK compile-time value", "sb_publishable_oMnYYgft6zYhDt99rtOItw_bCn8FLSa"), {
            cookies: {
                getAll () {
                    return request.cookies.getAll();
                },
                setAll (cookiesToSet) {
                    cookiesToSet.forEach(({ name, value })=>request.cookies.set(name, value));
                    response = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next({
                        request
                    });
                    cookiesToSet.forEach(({ name, value, options })=>response.cookies.set(name, value, options));
                }
            }
        });
        // セッションリフレッシュ
        const { data: { user } } = await supabase.auth.getUser();
        // 認証が必要なページの保護
        const protectedPaths = [
            '/mypage',
            '/bookings',
            '/messages',
            '/settings',
            '/teach/dashboard',
            '/teach/profile',
            '/teach/calendar',
            '/teach/menu',
            '/teach/level-setting',
            '/teach/category-setting',
            '/teach/earnings',
            '/teach/reviews'
        ];
        if (protectedPaths.some((p)=>pathname.startsWith(p)) && !user) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(loginUrl);
        }
        return response;
    } catch  {
        // Supabase接続エラーでも500にしない
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
}
const config = {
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
        '/((?!_next/static|_next/image|favicon.ico|icons|manifest|api).*)'
    ]
};
}),
]);

//# sourceMappingURL=%5Broot-of-the-server%5D__07m-d01._.js.map