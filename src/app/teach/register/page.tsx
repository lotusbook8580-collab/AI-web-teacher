'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const isConfigured = SUPABASE_URL && !SUPABASE_URL.includes('placeholder') && !SUPABASE_URL.includes('YOUR_PROJECT');

export default function TeachRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isValid = name.trim() && email && password.length >= 8 && agreed && isConfigured;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setLoading(true);
    setError('');

    try {
      const { createClient } = await import('@/lib/supabase');
      const supabase = createClient();

      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name, role: 'consultant' },
          emailRedirectTo: `${location.origin}/teach/profile`,
        },
      });

      if (authError) {
        if (authError.message.includes('already registered') || authError.message.includes('already been registered')) {
          setError('このメールアドレスはすでに登録されています。ログインしてください。');
        } else if (authError.message.includes('Password')) {
          setError('パスワードは8文字以上で設定してください。');
        } else {
          setError('登録に失敗しました。しばらくしてから再試行してください。');
        }
        setLoading(false);
        return;
      }

      setSuccess(true);
    } catch {
      setError('通信エラーが発生しました。インターネット接続を確認してください。');
      setLoading(false);
    }
  };

  // 登録完了画面
  if (success) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-lg mx-auto px-4 py-12 text-center">
          <div className="text-6xl mb-4">📧</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-3">確認メールを送りました</h1>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">
            <span className="font-semibold text-slate-700">{email}</span> に確認メールを送りました。<br />
            メール内のリンクをクリックするとプロフィール設定に進めます。
          </p>
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-sm text-emerald-800 text-left mb-6">
            <div className="font-bold mb-2">📌 次のステップ</div>
            <ol className="space-y-1 list-none">
              <li>1. 確認メールのリンクをクリック</li>
              <li>2. プロフィールを入力（名前・経歴・専門）</li>
              <li>3. 相談メニュー・料金を設定</li>
              <li>4. 管理者の承認後に公開されます</li>
            </ol>
          </div>
          <p className="text-xs text-slate-400 mb-4">メールが届かない場合はスパムフォルダをご確認ください</p>
          <Link href="/login" className="text-blue-600 hover:underline text-sm">ログインページへ →</Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <div className="text-3xl mb-3">💡</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">相談相手として登録</h1>
          <p className="text-slate-500 text-sm">アカウントを作成して相談受付を始めましょう</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-1 mb-8">
          {['会員登録', 'プロフィール', 'レベル・カテゴリ', 'メニュー', 'カレンダー'].map((label, i) => (
            <div key={label} className="flex items-center gap-1 flex-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i === 0 ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400'}`}>
                {i + 1}
              </div>
              {i < 4 && <div className="h-0.5 flex-1 bg-slate-100" />}
            </div>
          ))}
        </div>

        {/* Supabase未設定の場合の案内 */}
        {!isConfigured && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 mb-6">
            <div className="flex items-start gap-3">
              <span className="text-2xl">⚙️</span>
              <div>
                <div className="font-bold text-amber-800 mb-1">データベース設定が必要です</div>
                <p className="text-sm text-amber-700 leading-relaxed mb-3">
                  登録機能を有効にするには、管理者がSupabaseの設定を完了する必要があります。
                </p>
                <div className="bg-white rounded-xl p-3 text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-700 mb-2">管理者への連絡先</div>
                  <div>メール: <a href="mailto:lotusbook8580@gmail.com" className="text-blue-600">lotusbook8580@gmail.com</a></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4 shadow-sm">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
              <span>⚠️</span>{error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              お名前 <span className="text-red-500">*</span>
            </label>
            <input
              type="text" value={name} onChange={(e) => setName(e.target.value)}
              placeholder="田中 美咲" required autoComplete="name"
              disabled={!isConfigured}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors disabled:bg-slate-50 disabled:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              メールアドレス <span className="text-red-500">*</span>
            </label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com" required autoComplete="email"
              disabled={!isConfigured}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors disabled:bg-slate-50 disabled:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              パスワード <span className="text-red-500">*</span>
              <span className="text-slate-400 font-normal ml-1">（8文字以上）</span>
            </label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" required minLength={8} autoComplete="new-password"
              disabled={!isConfigured}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors disabled:bg-slate-50"
            />
          </div>

          <div className="flex items-start gap-3 pt-1">
            <input
              type="checkbox" id="agree"
              checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
              disabled={!isConfigured}
              className="mt-0.5 w-4 h-4 accent-slate-800"
            />
            <label htmlFor="agree" className="text-sm text-slate-500">
              <Link href="/terms" className="text-blue-600 hover:underline">利用規約</Link>・
              <Link href="/privacy" className="text-blue-600 hover:underline">プライバシーポリシー</Link>に同意します
            </label>
          </div>

          <button
            type="submit" disabled={!isValid || loading}
            className="w-full bg-slate-800 hover:bg-slate-900 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors mt-2 flex items-center justify-center gap-2 text-sm"
          >
            {loading
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />登録中…</>
              : !isConfigured ? 'セットアップが必要です'
              : 'アカウントを作成して次へ →'
            }
          </button>
        </form>

        <p className="text-center mt-4 text-sm text-slate-500">
          すでにアカウントをお持ちですか？{' '}
          <Link href="/login" className="text-blue-600 hover:underline font-medium">ログイン</Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
