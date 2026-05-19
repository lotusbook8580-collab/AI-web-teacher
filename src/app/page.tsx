import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConsultantCard } from '@/components/consultant/ConsultantCard';
import { AnnouncementBar } from '@/components/ui/AnnouncementBar';
import { fetchConsultants } from '@/lib/consultants-db';

export const metadata: Metadata = {
  title: 'AI相談マッチング | あなたのAI悩みを解決する相談相手を探そう',
  description:
    'AI活用に困っている方が、自分の悩みに合う相談相手を見つけて予約できるサービスです。初心者から中級者まで対応。48名以上の専門家が登録中。',
  openGraph: {
    title: 'AI相談マッチング | あなたのAI悩みを解決する相談相手を探そう',
    description:
      'AI活用に困っている方が、自分の悩みに合う相談相手を見つけて予約できるサービスです。48名以上の専門家が登録中。',
    url: 'https://ai-matching.example.com',
  },
};

const COMMON_TROUBLES = [
  { icon: '😕', text: 'ChatGPTを使ってみたけど\n何に使えばいいかわからない', href: '/category/beginner?highlight=chatgpt-basics' },
  { icon: '🤔', text: 'AIって自分の仕事に\n本当に使えるの？', href: '/category/beginner?highlight=work-easier' },
  { icon: '📝', text: 'プロンプトを書いても\n期待通りの答えが来ない', href: '/category/intermediate?highlight=prompt-improvement' },
  { icon: '⏰', text: 'AIを使っているのに\n作業時間が思ったより減らない', href: '/category/intermediate?highlight=work-efficiency' },
  { icon: '💼', text: '就活・レポートで\nAIをうまく活用したい', href: '/category/beginner?highlight=job-hunting-ai' },
  { icon: '🔧', text: 'どのAIツールを\n選べばいいか迷っている', href: '/category/intermediate?highlight=ai-tools' },
];

const OUTCOMES = [
  {
    before: 'ChatGPTを使ってみたけど、何を入力すればいいか毎回迷ってしまう',
    after: '相談当日から使える「自分専用の使い方」が見つかり、翌日の仕事で即実践できる',
    icon: '✨',
    color: 'from-blue-500 to-blue-600',
  },
  {
    before: 'プロンプトを長く書いても、毎回出力の品質がバラバラで安定しない',
    after: '再現性の高いプロンプトが書けるようになり、作業時間が30〜50%短縮できる',
    icon: '🎯',
    color: 'from-violet-500 to-violet-600',
  },
  {
    before: 'SNSやブログの文章作成に毎週何時間もかかっていて、他のことに手が回らない',
    after: '自分のトーンを保ちながらAIで量産できる仕組みができ、週6時間以上を取り戻せる',
    icon: '🚀',
    color: 'from-emerald-500 to-emerald-600',
  },
  {
    before: '複数のAIツールを契約しているのに、どれをどう使えばいいかわからず迷走中',
    after: '目的別のツール使い分け戦略が明確になり、月のコストを最適化できる',
    icon: '🧭',
    color: 'from-amber-500 to-orange-500',
  },
];

const PRICE_TABLE = [
  {
    level: '初心者向け',
    emoji: '🌱',
    color: 'border-blue-200 bg-blue-50/50',
    headerColor: 'bg-blue-600',
    items: [
      { duration: '30分', price: '¥1,000〜¥1,500', note: '最初の一歩・基本操作確認' },
      { duration: '60分', price: '¥1,500〜¥2,500', note: '活用プラン設計・実践練習' },
    ],
  },
  {
    level: '中級者向け',
    emoji: '🚀',
    color: 'border-violet-200 bg-violet-50/50',
    headerColor: 'bg-violet-600',
    items: [
      { duration: '30分', price: '¥1,500〜¥2,500', note: 'プロンプト改善・ツール相談' },
      { duration: '60分', price: '¥2,000〜¥4,000', note: 'ワークフロー設計・テンプレ化' },
    ],
  },
];

export default async function TopPage() {
  const allConsultants = await fetchConsultants();
  const popularConsultants = allConsultants.filter((c) => c.isPopular).slice(0, 3);

  return (
    <div className="min-h-screen">
      <AnnouncementBar />
      <Header />

      {/* ── Hero ────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-violet-50 pt-14 pb-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
            <span>✨</span>
            <span>AI相談専門のマッチングサービス</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 leading-tight mb-5">
            「AIを使いたいけど<br className="sm:hidden" />どうすればいいか、<br />
            <span className="text-blue-600">わからない」</span>を<br className="sm:hidden" />解決しよう
          </h1>

          <p className="text-slate-500 text-base md:text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
            初心者から中級者まで、あなたの悩みとレベルに合った専門家が<br className="hidden sm:block" />
            30分〜相談に乗ります。相談後は「明日からできる具体策」が必ず手に入ります。
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-5">
            <Link
              href="/level"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-xl text-base transition-colors shadow-md hover:shadow-lg"
            >
              相談相手を探す →
            </Link>
            <Link
              href="/diagnose"
              className="border-2 border-blue-200 hover:border-blue-400 text-blue-600 hover:text-blue-700 font-semibold px-8 py-4 rounded-xl text-base transition-colors bg-white"
            >
              🤖 AI相性診断で探す
            </Link>
          </div>
          <p className="text-slate-400 text-sm">登録・相談予約は無料 · 決済は予約確定後</p>
        </div>
      </section>

      {/* ── Stats ───────────────────────────────────── */}
      <section className="py-8 bg-white border-y border-slate-100">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { val: '1,200+', label: '累計相談件数' },
              { val: '48名', label: '登録相談相手' },
              { val: '4.8★', label: '平均満足度' },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl sm:text-3xl font-bold text-blue-600">{s.val}</div>
                <div className="text-slate-500 text-xs sm:text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── よくある悩みから探す ─────────────────────── */}
      <section className="py-14 px-4 bg-slate-50/60">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">
              どんな悩みがありますか？
            </h2>
            <p className="text-slate-500 text-sm">
              近いものをタップすると、対応できる相談相手が見つかります
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {COMMON_TROUBLES.map((t) => (
              <Link
                key={t.text}
                href={t.href}
                className="bg-white border border-slate-100 hover:border-blue-300 hover:shadow-md rounded-2xl p-4 text-center transition-all duration-200 group"
              >
                <div className="text-3xl mb-2">{t.icon}</div>
                <p className="text-slate-700 text-xs sm:text-sm font-medium leading-snug group-hover:text-blue-600 transition-colors whitespace-pre-line">
                  {t.text}
                </p>
              </Link>
            ))}
          </div>

          <div className="text-center mt-6">
            <Link
              href="/level"
              className="text-blue-600 hover:text-blue-700 text-sm font-semibold transition-colors"
            >
              悩みが見つからない方はレベルから探す →
            </Link>
          </div>
        </div>
      </section>

      {/* ── 相談後に得られること ─────────────────────── */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">
              相談後に得られること
            </h2>
            <p className="text-slate-500 text-sm">
              実際に相談した方々の「before → after」
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {OUTCOMES.map((o) => (
              <div
                key={o.before}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-5 flex flex-col gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-400 mb-1.5">相談前のよくある状況</div>
                  <p className="text-slate-600 text-sm leading-relaxed bg-white rounded-xl px-3 py-2 border border-slate-100">
                    「{o.before}」
                  </p>
                </div>

                <div className="flex items-center gap-2 text-slate-300 text-lg px-2">
                  <div className="flex-1 h-px bg-slate-200" />
                  <span>↓ 相談後</span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                <div className={`bg-gradient-to-r ${o.color} rounded-xl p-4 flex items-start gap-3`}>
                  <span className="text-2xl flex-shrink-0">{o.icon}</span>
                  <p className="text-white text-sm font-semibold leading-relaxed">{o.after}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 相談の流れ ───────────────────────────────── */}
      <section className="py-14 px-4 bg-slate-50/60">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">相談までの流れ</h2>
            <p className="text-slate-500 text-sm">3ステップで簡単に相談相手が見つかります</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01', icon: '🎯', color: 'bg-blue-50', numColor: 'text-blue-600',
                title: 'レベル・悩みを選ぶ',
                desc: '初心者・中級者から選ぶか、「よくある悩み」から直接探せます',
              },
              {
                step: '02', icon: '👤', color: 'bg-violet-50', numColor: 'text-violet-600',
                title: '相談相手を比較して選ぶ',
                desc: '料金・得意分野・レビューを見て、気に入った相談相手を選びます',
              },
              {
                step: '03', icon: '📅', color: 'bg-emerald-50', numColor: 'text-emerald-600',
                title: '日程を選んで予約',
                desc: '空き時間から好きな日程を選んで予約するだけ。当日はZoomで相談',
              },
            ].map((s) => (
              <div key={s.step} className={`${s.color} rounded-2xl p-6`}>
                <div className={`text-sm font-bold ${s.numColor} mb-3`}>STEP {s.step}</div>
                <div className="text-3xl mb-3">{s.icon}</div>
                <h3 className="font-bold text-slate-800 mb-2">{s.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── レベル別CTA ──────────────────────────────── */}
      <section className="py-8 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/category/beginner"
              className="block bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 hover:shadow-lg transition-all duration-200 group hover:-translate-y-0.5"
            >
              <div className="text-2xl mb-2">🌱</div>
              <div className="text-xs font-semibold bg-white/20 inline-block px-2.5 py-1 rounded-full mb-2">
                初心者向け
              </div>
              <h3 className="font-bold text-xl mb-1">AIをはじめたい方</h3>
              <p className="text-blue-100 text-sm mb-4">
                何から始めるかわからない・自分に合う使い方を知りたい方へ
              </p>
              <div className="text-sm font-semibold group-hover:translate-x-1 transition-transform">
                カテゴリを見る →
              </div>
            </Link>
            <Link
              href="/category/intermediate"
              className="block bg-gradient-to-br from-violet-500 to-violet-600 text-white rounded-2xl p-6 hover:shadow-lg transition-all duration-200 group hover:-translate-y-0.5"
            >
              <div className="text-2xl mb-2">🚀</div>
              <div className="text-xs font-semibold bg-white/20 inline-block px-2.5 py-1 rounded-full mb-2">
                中級者向け
              </div>
              <h3 className="font-bold text-xl mb-1">AI活用をレベルアップしたい方</h3>
              <p className="text-violet-100 text-sm mb-4">
                今の使い方をもっと良くしたい・効率を上げたい方へ
              </p>
              <div className="text-sm font-semibold group-hover:translate-x-1 transition-transform">
                カテゴリを見る →
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 料金の目安 ───────────────────────────────── */}
      <section className="py-14 px-4 bg-slate-50/60">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">料金の目安</h2>
            <p className="text-slate-500 text-sm">
              相談相手によって料金は異なります。各プロフィールで正確な金額を確認できます。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PRICE_TABLE.map((p) => (
              <div key={p.level} className={`rounded-2xl border-2 ${p.color} overflow-hidden`}>
                <div className={`${p.headerColor} text-white px-5 py-3 flex items-center gap-2`}>
                  <span className="text-lg">{p.emoji}</span>
                  <span className="font-bold">{p.level}</span>
                </div>
                <div className="p-4 space-y-3">
                  {p.items.map((item) => (
                    <div
                      key={item.duration}
                      className="bg-white rounded-xl px-4 py-3 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-700">{item.duration}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{item.note}</div>
                      </div>
                      <div className="text-base font-bold text-slate-800 text-right">
                        {item.price}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-slate-400 mt-4">
            ※ 表示は税込みの参考価格です。各相談相手の設定価格により異なります。
          </p>
        </div>
      </section>

      {/* ── 人気の相談相手 ───────────────────────────── */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">人気の相談相手</h2>
              <p className="text-slate-500 text-sm mt-1">高評価・実績豊富な相談相手をピックアップ</p>
            </div>
            <Link
              href="/consultants"
              className="text-blue-600 hover:text-blue-700 text-sm font-semibold transition-colors"
            >
              すべて見る →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularConsultants.map((c) => (
              <ConsultantCard key={c.id} consultant={c} />
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/level"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-xl transition-colors inline-block"
            >
              相談相手をすべて見る
            </Link>
          </div>
        </div>
      </section>

      {/* ── 利用者の声 ───────────────────────────────── */}
      <section className="py-16 px-4 bg-slate-50/60">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">利用者の声</h2>
            <p className="text-slate-500 text-sm">実際に相談した方々のリアルな感想</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                quote: '相談後すぐに実践したら、毎日30分かかっていたメール作成が5分になりました。「もっと早く相談すれば良かった」と後悔するくらいです。',
                name: '山田 太郎さん',
                role: '会社員・30代',
                rating: 5,
                initials: '山',
                color: 'bg-blue-400',
              },
              {
                quote: 'プロンプトの書き方を変えたら、AIの回答が別物になりました。週8時間以上の業務削減に成功。コスパが高すぎる相談でした。',
                name: '鈴木 花子さん',
                role: 'フリーランス・20代',
                rating: 5,
                initials: '鈴',
                color: 'bg-violet-400',
              },
              {
                quote: '「自分にはAIは無理」と思っていたのが完全になくなりました。今では毎日ChatGPTを使っていて、生活が楽になっています。',
                name: '中村 健一さん',
                role: '副業志望・40代',
                rating: 5,
                initials: '中',
                color: 'bg-emerald-400',
              },
            ].map((t) => (
              <div key={t.name} className="bg-white rounded-2xl border border-slate-100 p-6">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <span key={i} className="text-amber-400 text-sm">★</span>
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-5">&quot;{t.quote}&quot;</p>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full ${t.color} flex items-center justify-center text-white text-sm font-bold`}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-700">{t.name}</div>
                    <div className="text-xs text-slate-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────── */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">よくある質問</h2>
          </div>
          <div className="space-y-3">
            {[
              {
                q: '相談は本当に無料で始められますか？',
                a: '予約・アカウント登録は無料です。相談費用は当日の相談完了後に発生します。プロフィールページで料金を確認してからご予約いただけます。',
              },
              {
                q: '初心者でも大丈夫ですか？',
                a: '「AIって何？」というレベルの方向けの相談相手も多数登録しています。レベル選択で「初心者向け」を選ぶと、初心者対応の相談相手だけが表示されます。',
              },
              {
                q: '相談はどのように行いますか？',
                a: 'ZoomやGoogle Meetなどのビデオ通話で行います。予約確定後にリンクをお送りします。画面共有にも対応しているため、実際の操作を一緒に確認しながら進められます。',
              },
              {
                q: '初心者か中級者かわからない場合は？',
                a: 'レベル選択ページに「どちらか迷ったら」という判断ガイドがあります。また、AI相性診断ページでもあなたに合ったレベルを確認できます。迷った場合は初心者向けから探すことをおすすめします。',
              },
              {
                q: 'キャンセルはできますか？',
                a: '相談開始の24時間前までキャンセル可能です。それ以降はキャンセル料が発生する場合があります。詳細は各相談相手のページでご確認ください。',
              },
            ].map((faq, i) => (
              <details key={i} className="bg-slate-50 rounded-xl border border-slate-100 group">
                <summary className="px-5 py-4 font-semibold text-slate-700 text-sm cursor-pointer list-none flex items-center justify-between hover:text-blue-600 transition-colors">
                  {faq.q}
                  <span className="text-slate-300 group-open:rotate-90 transition-transform text-xl leading-none">›</span>
                </summary>
                <div className="px-5 pb-4 text-slate-500 text-sm leading-relaxed">{faq.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── 教える側CTA ──────────────────────────────── */}
      <section className="py-16 px-4 bg-gradient-to-br from-slate-800 to-slate-900">
        <div className="max-w-3xl mx-auto text-center">
          <div className="text-3xl mb-4">💡</div>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            あなたのAI知識を活かしませんか？
          </h2>
          <p className="text-slate-300 text-base mb-8 leading-relaxed">
            AI活用の知識・経験を持っている方を募集中。<br />
            スキマ時間に相談対応して、副収入を得ながら誰かの役に立てます。
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
            {[
              { icon: '⏰', text: '空き時間に対応' },
              { icon: '💰', text: '自分で料金を設定' },
              { icon: '📈', text: 'スキルアップにも' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2 text-white">
                <span>{item.icon}</span>
                <span className="text-sm font-medium">{item.text}</span>
              </div>
            ))}
          </div>
          <Link
            href="/teach"
            className="bg-white hover:bg-slate-50 text-slate-800 font-bold px-8 py-4 rounded-xl text-base transition-colors inline-block"
          >
            教える側として登録する →
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
