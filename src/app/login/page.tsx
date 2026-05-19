'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const isSupabaseConfigured =
  typeof window !== 'undefined' ||
  (!!process.env.NEXT_PUBLIC_SUPABASE_URL &&
   process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://YOUR_PROJECT.supabase.co');

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') ?? '/mypage';

  const [mode, setMode] = useState<'user' | 'consultant'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const supabaseReady =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://YOUR_PROJECT.supabase.co';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!supabaseReady) {
      setError('現在セットアップ中です。しばらくお待ちください。');
      setLoading(false);
      return;
    }

    try {
      const { createClient } = await import('@/lib/supabase');
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

      if (authError) {
        setError('メールアドレスまたはパスワードが違います');
        setLoading(false);
        return;
      }

      router.push(mode === 'consultant' ? '/teach/dashboard' : redirect);
      router.refresh();
    } catch {
      setError('ログインに失敗しました。しばらくしてから再試行してください。');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-md mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-lg font-bold mx-auto mb-4">AI</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1">ログイン</h1>
          <p className="text-slate-500 text-sm">AI相談マッチングへようこそ</p>
        </div>

        {!supabaseReady && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-6 text-sm text-amber-800 flex items-start gap-2">
            <span className="text-lg">⚙️</span>
            <div>
              <div className="font-bold mb-0.5">セットアップ中</div>
              <div>認証システムの設定が完了していません。管理者にお問い合わせください。</div>
            </div>
          </div>
        )}

        <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
          {(['user', 'consultant'] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${mode === m ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              {m === 'user' ? '相談したい方' : '相談相手の方'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4 shadow-sm">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
              <span>⚠️</span>{error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">メールアドレス</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com" autoComplete="email"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-700">パスワード</label>
              <Link href="/forgot-password" className="text-xs text-blue-600 hover:underline">パスワードを忘れた方</Link>
            </div>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" autoComplete="current-password"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" />
          </div>

          <button type="submit" disabled={loading || !supabaseReady}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
            {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />ログイン中…</> : 'ログインする'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          アカウントをお持ちでない方は{' '}
          <Link href="/signup" className="text-blue-600 hover:underline font-medium">新規登録</Link>
        </p>
        {mode === 'consultant' && (
          <p className="text-center text-sm text-slate-500 mt-2">
            相談相手として登録するには{' '}
            <Link href="/teach/register" className="text-blue-600 hover:underline font-medium">こちら</Link>
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
