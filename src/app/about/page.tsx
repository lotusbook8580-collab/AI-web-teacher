import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'AI相談マッチングについて',
  description: 'AI相談マッチングのミッション・運営会社・サービスの特徴を紹介します。',
  openGraph: {
    title: 'AI相談マッチングについて',
    description: 'AI活用に困っている人と、実践経験のあるエキスパートをマッチング。',
  },
};

const VALUES = [
  {
    icon: '🎯',
    title: 'レベルで分ける',
    desc: '初心者・中級者でカテゴリを分離。専門用語が飛び交う場で萎縮しないよう、あなたの今に合う相手だけ表示します。',
  },
  {
    icon: '👤',
    title: '人から学ぶ',
    desc: 'AI記事を読むだけでは自分ごとになりません。自分の業務・目的を知る人に直接質問できる体験を大切にしています。',
  },
  {
    icon: '💰',
    title: '気軽な価格から',
    desc: '30分¥1,000〜の低単価メニューを用意。「いきなり高額」ではなく、小さく試せる設計にしています。',
  },
  {
    icon: '🔒',
    title: '安心して話せる',
    desc: '相談内容は守秘義務で保護。レビューシステムと事前審査で相談相手の質を担保しています。',
  },
];

const MILESTONES = [
  { date: '2026.01', label: 'サービス企画開始' },
  { date: '2026.03', label: 'クローズドβ版公開' },
  { date: '2026.04', label: '正式リリース（本ページ）' },
  { date: '2026.夏', label: '法人プラン提供開始予定' },
];

const STATS = [
  { num: '200+', label: '登録中の相談相手' },
  { num: '15', label: '専門カテゴリ' },
  { num: '4.8', label: '平均評価（5点満点）' },
  { num: '¥1,000〜', label: '30分相談の料金' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">サービスについて</span>
        </nav>

        {/* Hero */}
        <div className="bg-gradient-to-br from-blue-50 via-violet-50 to-pink-50 rounded-3xl p-10 mb-10 text-center">
          <p className="text-xs font-bold text-blue-600 mb-3 tracking-widest">ABOUT US</p>
          <h1 className="text-2xl md:text-4xl font-bold text-slate-800 mb-4 leading-snug">
            AI活用のつまずきを、<br />人との対話で解消する。
          </h1>
          <p className="text-slate-600 text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
            検索しても答えが見つからない。記事を読んでも自分の業務に置き換えられない。
            そんなときに頼れる「ちょうどいい相談相手」をマッチングするサービスです。
          </p>
        </div>

        {/* Mission */}
        <section className="mb-12">
          <p className="text-xs font-bold text-blue-600 mb-2 tracking-widest">MISSION</p>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-4">
            AIの恩恵を、もっと多くの人に。
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            AIは誰でも使えるツールになりましたが、「何から始めればいいか」「自分の仕事にどう活かせばいいか」という疑問は依然として残っています。
            書籍や動画では拾いきれない、あなた自身の文脈に沿った具体的なアドバイス。私たちはそれを、同じ悩みを乗り越えてきた先輩から直接受け取れる場所をつくります。
          </p>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white border border-slate-100 rounded-2xl p-5 text-center">
              <p className="text-2xl md:text-3xl font-bold text-blue-600 mb-1">{s.num}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </section>

        {/* Values */}
        <section className="mb-12">
          <p className="text-xs font-bold text-blue-600 mb-2 tracking-widest">VALUES</p>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-6">大切にしている4つのこと</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VALUES.map((v) => (
              <div key={v.title} className="bg-white border border-slate-100 rounded-2xl p-6">
                <div className="text-3xl mb-3">{v.icon}</div>
                <h3 className="font-bold text-slate-800 mb-2">{v.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section className="mb-12">
          <p className="text-xs font-bold text-blue-600 mb-2 tracking-widest">MILESTONES</p>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-6">これまでとこれから</h2>
          <div className="bg-white border border-slate-100 rounded-2xl p-6">
            <ol className="relative border-l-2 border-slate-100 ml-3 space-y-5">
              {MILESTONES.map((m, i) => (
                <li key={m.date} className="pl-6 relative">
                  <span className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${i < 3 ? 'bg-blue-500' : 'bg-slate-200'}`} />
                  <p className="text-xs text-slate-400 font-semibold">{m.date}</p>
                  <p className="text-sm text-slate-700">{m.label}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Company info */}
        <section className="mb-12">
          <p className="text-xs font-bold text-blue-600 mb-2 tracking-widest">COMPANY</p>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-6">運営会社</h2>
          <div className="bg-white border border-slate-100 rounded-2xl p-6">
            <dl className="space-y-3 text-sm">
              {[
                ['会社名', 'AI相談マッチング株式会社（仮）'],
                ['設立', '2026年1月'],
                ['所在地', '東京都渋谷区（詳細はお問い合わせください）'],
                ['事業内容', 'AI活用に関する相談マッチングプラットフォームの運営'],
                ['お問い合わせ', 'support@ai-matching.example.com'],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-4 py-1.5 border-b border-slate-50 last:border-b-0">
                  <dt className="text-slate-500 font-medium w-28 flex-shrink-0">{k}</dt>
                  <dd className="text-slate-700 flex-1">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-slate-800 rounded-3xl p-8 md:p-10 text-center">
          <h2 className="text-xl md:text-2xl font-bold text-white mb-3">まずは相性診断から</h2>
          <p className="text-slate-300 text-sm mb-6 max-w-md mx-auto leading-relaxed">
            3つの質問に答えるだけで、あなたにぴったりの相談相手を5名まで提案します。所要時間30秒、登録不要です。
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/diagnose"
              className="inline-block bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-8 py-3 rounded-xl text-sm transition-colors"
            >
              🤖 AI相性診断を試す
            </Link>
            <Link
              href="/level"
              className="inline-block bg-white hover:bg-slate-50 text-slate-800 font-bold px-8 py-3 rounded-xl text-sm transition-colors"
            >
              相談相手を探す
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
