'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

type Step = 'input' | 'sent';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<Step>('input');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setStep('sent');
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-md mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
            🔑
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1">パスワードをリセット</h1>
          <p className="text-slate-500 text-sm">
            {step === 'input'
              ? '登録済みのメールアドレスを入力してください'
              : 'リセット用のメールを送信しました'}
          </p>
        </div>

        {step === 'input' ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4 shadow-sm">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">メールアドレス</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !email}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-200 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  送信中…
                </>
              ) : 'リセットメールを送信'}
            </button>
          </form>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm text-center space-y-4">
            <div className="text-4xl">✉️</div>
            <p className="text-slate-600 text-sm leading-relaxed">
              <span className="font-semibold text-slate-800">{email}</span> 宛に<br />
              パスワードリセット用のリンクを送信しました。<br />
              メールをご確認ください。
            </p>
            <p className="text-slate-400 text-xs">メールが届かない場合は迷惑メールフォルダをご確認ください。</p>
            <button
              onClick={() => { setStep('input'); setEmail(''); }}
              className="text-sm text-blue-600 hover:underline"
            >
              別のメールアドレスで試す
            </button>
          </div>
        )}

        <p className="text-center text-sm text-slate-500 mt-6">
          <Link href="/login" className="text-blue-600 hover:underline font-medium">← ログインに戻る</Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
