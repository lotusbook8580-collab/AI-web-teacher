'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const TOPICS = [
  '予約・キャンセルについて',
  '相談相手への登録について',
  '料金・振込について',
  '技術的な問題',
  'アカウントについて',
  'その他',
];

const EMPLOYEE_RANGES = ['1〜10名', '11〜50名', '51〜200名', '201〜500名', '501名以上'];
const PAYMENT_PREFS = ['銀行振込（都度）', '銀行振込（月次まとめ払い）', '請求書払い', '未定'];

type Mode = 'general' | 'corporate';
type Status = 'idle' | 'sending' | 'done';

export default function ContactPage() {
  const [mode, setMode] = useState<Mode>('general');
  const [status, setStatus] = useState<Status>('idle');

  // General form
  const [topic, setTopic] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  // Corporate form
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [employeeRange, setEmployeeRange] = useState('');
  const [paymentPref, setPaymentPref] = useState('');
  const [corpMessage, setCorpMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setTimeout(() => setStatus('done'), 1200);
  };

  if (status === 'done') {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-md mx-auto px-4 py-20 text-center">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-xl font-bold text-slate-800 mb-2">
            {mode === 'corporate' ? '法人お問い合わせを受け付けました' : 'お問い合わせを受け付けました'}
          </h1>
          <p className="text-slate-500 text-sm leading-relaxed mb-8">
            ご連絡ありがとうございます。<br />
            {mode === 'corporate'
              ? '担当者より3営業日以内にご連絡いたします。'
              : '通常2〜3営業日以内にご登録のメールアドレス宛にご返信します。'}
          </p>
          <Link href="/" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors inline-block">
            トップに戻る
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">お問い合わせ</span>
        </nav>

        <h1 className="text-2xl font-bold text-slate-800 mb-2">お問い合わせ</h1>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
          ご不明な点やご要望がございましたら、以下のフォームよりお問い合わせください。
        </p>

        {/* Mode toggle */}
        <div className="flex bg-slate-100 rounded-xl p-1 mb-8">
          <button
            onClick={() => setMode('general')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              mode === 'general' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            💬 一般お問い合わせ
          </button>
          <button
            onClick={() => setMode('corporate')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              mode === 'corporate' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            🏢 法人・団体向け
          </button>
        </div>

        {/* ===== General form ===== */}
        {mode === 'general' && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                お問い合わせ種別 <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">選択してください</option>
                {TOPICS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                お名前 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="山田 太郎"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                メールアドレス <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                お問い合わせ内容 <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={6}
                placeholder="詳しい内容をご記入ください..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <p className="text-xs text-slate-400 mt-1">{message.length} / 1000文字</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-500 leading-relaxed">
              送信することで
              <Link href="/privacy" className="text-blue-600 hover:underline mx-0.5">プライバシーポリシー</Link>
              および
              <Link href="/terms" className="text-blue-600 hover:underline mx-0.5">利用規約</Link>
              に同意したことになります。
            </div>

            <button
              type="submit"
              disabled={status === 'sending'}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
            >
              {status === 'sending' ? '送信中...' : '送信する'}
            </button>
          </form>
        )}

        {/* ===== Corporate form ===== */}
        {mode === 'corporate' && (
          <>
            {/* Benefits banner */}
            <div className="bg-gradient-to-r from-blue-600 to-violet-600 rounded-2xl p-5 mb-6 text-white">
              <h2 className="font-bold text-lg mb-2">🏢 法人プランのご案内</h2>
              <p className="text-sm text-blue-100 leading-relaxed mb-3">
                社員のAIリテラシー向上・業務効率化を目的とした法人向けプランをご用意しています。
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  '月次請求書払い対応',
                  '複数名の一括予約',
                  '専任サポート担当',
                  'カスタム研修プログラム',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-1.5 text-xs text-blue-100">
                    <span className="text-emerald-300">✓</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    会社・団体名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="株式会社○○"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    担当者名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="山田 太郎"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    メールアドレス <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="contact@company.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    電話番号
                  </label>
                  <input
                    type="tel"
                    placeholder="03-0000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    従業員規模
                  </label>
                  <select
                    value={employeeRange}
                    onChange={(e) => setEmployeeRange(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">選択してください</option>
                    {EMPLOYEE_RANGES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    希望するお支払い方法
                  </label>
                  <select
                    value={paymentPref}
                    onChange={(e) => setPaymentPref(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">選択してください</option>
                    {PAYMENT_PREFS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  ご要望・ご質問 <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={5}
                  placeholder="利用目的、希望人数、スケジュールなどをご記入ください..."
                  value={corpMessage}
                  onChange={(e) => setCorpMessage(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-blue-700 leading-relaxed">
                <strong>📌 法人プランの特徴</strong>
                <ul className="mt-2 space-y-1 list-none">
                  <li>• 月次請求書払い・銀行振込まとめ払いに対応</li>
                  <li>• 5名以上の場合、割引価格でご提供</li>
                  <li>• 専任サポートが導入から運用までサポート</li>
                  <li>• 利用状況レポートを月次でご提供</li>
                </ul>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-500 leading-relaxed">
                送信することで
                <Link href="/privacy" className="text-blue-600 hover:underline mx-0.5">プライバシーポリシー</Link>
                に同意したことになります。
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
              >
                {status === 'sending' ? '送信中...' : '法人プランを問い合わせる →'}
              </button>
            </form>
          </>
        )}

        <div className="mt-10 pt-8 border-t border-slate-100">
          <h2 className="font-semibold text-slate-700 text-sm mb-3">よくあるご質問</h2>
          <div className="space-y-2">
            {[
              { q: '振込の方法・期限について', href: '/help#料金・お支払い（銀行振込）' },
              { q: 'キャンセルの方法は？', href: '/help#予約・キャンセル' },
              { q: 'プライバシーポリシーについて', href: '/privacy' },
            ].map((item) => (
              <Link key={item.q} href={item.href} className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                <span>›</span>{item.q}
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
