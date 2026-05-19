import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: '教える側として登録する',
  description: 'AI活用の知識・経験を持つ方を募集中。スキマ時間に相談対応して副収入を得ながら、誰かの役に立てます。',
};

export default function TeachTopPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-800 to-slate-900 py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
            <span>💡</span>
            <span>AI相談の先生を募集中</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-6">
            あなたのAI知識で、<br />
            <span className="text-amber-400">誰かの悩みを解決</span>しませんか？
          </h1>
          <p className="text-slate-300 text-lg mb-8 leading-relaxed">
            スキマ時間に相談対応して副収入を得ながら、<br className="hidden sm:block" />
            AI活用に困っている人の力になれます。
          </p>
          <Link href="/teach/register" className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-8 py-4 rounded-xl text-lg transition-colors shadow-lg inline-block">
            無料で登録する →
          </Link>
          <p className="text-slate-400 text-sm mt-3">登録無料 · 審査なし · すぐに始められる</p>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-slate-800 mb-3">教える側のメリット</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: '💰',
                title: '自分で料金を設定できる',
                desc: '30分¥1,000〜¥2,500など、自分のスキルと市場に合わせて自由に設定。稼いだ報酬はすぐに引き出せます。',
              },
              {
                icon: '⏰',
                title: '空き時間に対応できる',
                desc: 'カレンダーで自分の都合の良い時間だけ公開。副業・複業・週末の空き時間を活用できます。',
              },
              {
                icon: '📈',
                title: '教えることで自分も成長できる',
                desc: '人に教えることで知識が整理され、自分自身のAI活用スキルもさらに向上します。',
              },
              {
                icon: '🌏',
                title: 'オンラインで完結',
                desc: 'Zoomなどのビデオ通話で完全オンライン。どこにいても相談対応ができます。',
              },
              {
                icon: '⭐',
                title: 'レビューで実績が積める',
                desc: '相談ごとにレビューが付いて、実績と信頼が可視化されます。転職・独立の武器にもなります。',
              },
              {
                icon: '🤝',
                title: '困っている人を直接助けられる',
                desc: '「AIを使いこなせるようになった！」という感謝の声が直接届く、やりがいのある仕事です。',
              },
            ].map((item) => (
              <div key={item.title} className="bg-slate-50 rounded-2xl p-5">
                <div className="text-3xl mb-3">{item.icon}</div>
                <h3 className="font-bold text-slate-800 mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to start */}
      <section className="py-16 px-4 bg-slate-50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-slate-800 mb-3">登録の流れ</h2>
            <p className="text-slate-500">最短15分で相談受付を開始できます</p>
          </div>
          <div className="space-y-4">
            {[
              { step: '01', title: '基本情報・プロフィールを入力', desc: '名前・自己紹介・バックグラウンドを入力します' },
              { step: '02', title: '対応レベル・カテゴリを設定', desc: '得意な対象レベルと相談カテゴリを選択します' },
              { step: '03', title: '相談メニューを作成', desc: '30分・60分の料金とメニュー説明を設定します' },
              { step: '04', title: 'カレンダーを設定して公開', desc: '対応可能な時間をカレンダーで設定すれば公開完了！' },
            ].map((item, i) => (
              <div key={item.step} className="flex gap-4 bg-white rounded-2xl p-5">
                <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-1">{item.title}</h3>
                  <p className="text-slate-500 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/teach/register" className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-8 py-4 rounded-xl text-lg transition-colors inline-block">
              今すぐ登録する →
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center">よくある質問</h2>
          <div className="space-y-4">
            {[
              { q: 'どんな知識・経験が必要ですか？', a: 'AIの専門家でなくても大丈夫です。ChatGPTなどを日常的に活用できていれば、初心者〜中級者向けの相談に対応できます。' },
              { q: '料金はどのように設定しますか？', a: '30分・60分それぞれの料金を自分で設定できます。相場は30分¥1,000〜¥2,500程度です。' },
              { q: '審査や面接はありますか？', a: 'MVPフェーズでは審査なしで登録できます。プロフィールを充実させることで信頼度が上がります。' },
              { q: '報酬はいつ受け取れますか？', a: '相談完了後、翌月末に指定口座へ振り込まれます（決済手数料15%を差し引いた金額）。' },
            ].map((faq) => (
              <div key={faq.q} className="border border-slate-100 rounded-xl p-5">
                <h3 className="font-semibold text-slate-800 mb-2 text-sm">Q. {faq.q}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">A. {faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
