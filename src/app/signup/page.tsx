'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { createClient } from '@/lib/supabase';

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '8文字以上', ok: password.length >= 8 },
    { label: '英字を含む', ok: /[a-zA-Z]/.test(password) },
    { label: '数字を含む', ok: /\d/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const colors = ['bg-slate-200', 'bg-red-400', 'bg-amber-400', 'bg-emerald-500'];
  const labels = ['', '弱い', '普通', '強い'];
  if (!password) return null;
  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1 items-center">
        {[1, 2, 3].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= score ? colors[score] : 'bg-slate-100'}`} />
        ))}
        <span className="text-xs text-slate-400 ml-1 w-8">{labels[score]}</span>
      </div>
      <div className="flex gap-3">
        {checks.map((c) => (
          <span key={c.label} className={`text-xs flex items-center gap-1 ${c.ok ? 'text-emerald-600' : 'text-slate-400'}`}>
            {c.ok ? '✓' : '○'} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isValid = name.trim() && email && password.length >= 8 && agreed;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, role: 'user' },
        emailRedirectTo: `${location.origin}/mypage`,
      },
    });

    setLoading(false);

    if (authError) {
      if (authError.message.includes('already registered')) {
        setError('このメールアドレスはすでに登録されています');
      } else {
        setError(authError.message);
      }
      return;
    }

    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="text-6xl mb-4">📧</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-3">確認メールを送りました</h1>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">
            <span className="font-semibold text-slate-700">{email}</span> に確認メールを送りました。<br />
            メール内のリンクをクリックして登録を完了してください。
          </p>
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-sm text-blue-800 mb-6">
            メールが届かない場合は迷惑メールフォルダをご確認ください
          </div>
          <Link href="/login" className="text-blue-600 hover:underline text-sm">ログインページへ →</Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-md mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-lg font-bold mx-auto mb-4">AI</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1">新規登録</h1>
          <p className="text-slate-500 text-sm">相談の予約・お気に入り保存ができます</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4 shadow-sm">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
              <span>⚠️</span>{error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">お名前 <span className="text-red-500">*</span></label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
              placeholder="山田 太郎" autoComplete="name"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">メールアドレス <span className="text-red-500">*</span></label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com" autoComplete="email"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">パスワード <span className="text-red-500">*</span></label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="8文字以上" autoComplete="new-password"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow" />
            <PasswordStrength password={password} />
          </div>

          <div className="flex items-start gap-3 pt-1">
            <input type="checkbox" id="agree" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 w-4 h-4 accent-blue-600" />
            <label htmlFor="agree" className="text-sm text-slate-500 leading-relaxed">
              <Link href="/terms" className="text-blue-600 hover:underline">利用規約</Link>・
              <Link href="/privacy" className="text-blue-600 hover:underline">プライバシーポリシー</Link>
              に同意します
            </label>
          </div>

          <button type="submit" disabled={!isValid || loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-200 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
            {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />登録中…</> : 'アカウントを作成する'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          すでにアカウントをお持ちですか？{' '}
          <Link href="/login" className="text-blue-600 hover:underline font-medium">ログイン</Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
