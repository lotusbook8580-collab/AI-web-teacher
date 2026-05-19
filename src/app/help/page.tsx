import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'ヘルプセンター',
  description: 'AI相談マッチングの使い方・よくある質問・トラブルシューティングをまとめています。',
};

const CATEGORIES = [
  {
    icon: '📅',
    title: '予約・キャンセル',
    color: 'bg-blue-50 border-blue-100',
    iconBg: 'bg-blue-100',
    faqs: [
      {
        q: '予約はどうやってするの？',
        a: '相談相手のプロフィールページから「日程を選んで予約する」をクリック。メニュー選択→日程選択→事前ヒアリング→確認の4ステップで完了します。',
      },
      {
        q: 'キャンセルはできますか？',
        a: '相談開始の24時間前までは無料でキャンセルできます。マイページの相談履歴から「キャンセル」をタップしてください。',
      },
      {
        q: '日程を変更したい場合は？',
        a: '現在の予約をキャンセルしてから、改めて予約し直してください。相談相手に直接メッセージで相談することも可能です。',
      },
    ],
  },
  {
    icon: '💳',
    title: '料金・お支払い（銀行振込）',
    color: 'bg-emerald-50 border-emerald-100',
    iconBg: 'bg-emerald-100',
    faqs: [
      {
        q: '支払い方法は何ですか？',
        a: '現在は銀行振込のみ対応しています。予約申請後に振込先口座と期限が表示されますので、7日以内にご入金ください。',
      },
      {
        q: 'いつまでに振り込めばいいですか？',
        a: '予約申請日から7日以内です。期限はマイページの予約詳細画面でご確認いただけます。期限を過ぎると自動的に申請がキャンセルされます。',
      },
      {
        q: '振り込んだ後、何か連絡が必要ですか？',
        a: '予約詳細画面の「振込完了を通知する」ボタンを押してください。管理者が1〜2営業日以内に入金を確認し、予約確定メールをお送りします。',
      },
      {
        q: '入金確認はどのくらいかかりますか？',
        a: '通常1〜2営業日以内に確認します。土日祝は翌営業日以降の対応になります。確認後、登録メールアドレスに予約確定の通知が届きます。',
      },
      {
        q: 'キャンセルした場合、返金はされますか？',
        a: '振込後にキャンセルされた場合、返金手続きをご案内します。相談開始の24時間前まではキャンセル可能です。お問い合わせページよりご連絡ください。返金には振込手数料がかかる場合があります。',
      },
      {
        q: '領収書はもらえますか？',
        a: '入金確認後、登録のメールアドレスに領収書をお送りします。マイページの「予約詳細」からもご確認いただけます。',
      },
    ],
  },
  {
    icon: '🎥',
    title: '相談当日の流れ',
    color: 'bg-violet-50 border-violet-100',
    iconBg: 'bg-violet-100',
    faqs: [
      {
        q: '相談はどうやって行いますか？',
        a: 'Zoomを使ったビデオ通話です。予約確定後に相談相手からZoomのリンクが送られてきます。PCでもスマホでも参加できます。',
      },
      {
        q: '相談前に準備することはありますか？',
        a: 'Zoomのアプリをインストールしておくとスムーズです。事前ヒアリングで入力した内容を相談相手が確認しますので、追加で伝えたいことはメッセージで送っておくと良いでしょう。',
      },
      {
        q: '相談が延長した場合は？',
        a: '予約した時間内での相談となります。延長を希望する場合は、別途メニューを予約し直す形となります。',
      },
    ],
  },
  {
    icon: '👤',
    title: 'アカウント',
    color: 'bg-amber-50 border-amber-100',
    iconBg: 'bg-amber-100',
    faqs: [
      {
        q: 'パスワードを忘れました',
        a: 'ログインページの「パスワードを忘れた方」から再設定できます。登録したメールアドレスにリセット用リンクを送信します。',
      },
      {
        q: 'メールアドレスを変更したい',
        a: 'マイページの「プロフィール編集」からメールアドレスを変更できます。変更後に確認メールが届きます。',
      },
      {
        q: '退会したい場合は？',
        a: 'お問い合わせページからご連絡ください。退会後はすべての予約・履歴が削除されます。進行中の予約がある場合は、先にキャンセルをお願いします。',
      },
    ],
  },
  {
    icon: '🏫',
    title: '相談相手として登録',
    color: 'bg-pink-50 border-pink-100',
    iconBg: 'bg-pink-100',
    faqs: [
      {
        q: '相談相手として登録するには？',
        a: '「教える側として登録」ページからお申し込みください。審査（通常3〜5営業日）を経て、承認されたらプロフィールが公開されます。',
      },
      {
        q: '収益の受け取り方は？',
        a: '相談完了後、手数料（15%）を差し引いた金額が翌月末に指定の銀行口座に振り込まれます。',
      },
      {
        q: '相談できるカテゴリに制限はありますか？',
        a: '登録時に審査があります。実際にAIを活用した経験・実績があることが条件です。資格の有無は問いません。',
      },
    ],
  },
  {
    icon: '🔧',
    title: 'トラブル・技術的な問題',
    color: 'bg-slate-50 border-slate-200',
    iconBg: 'bg-slate-100',
    faqs: [
      {
        q: 'Zoomがうまく繋がらない',
        a: 'まずZoomアプリを最新バージョンにアップデートしてください。それでも繋がらない場合は、相談相手にメッセージで連絡し、別の手段（Google Meet等）を調整してもらいましょう。',
      },
      {
        q: '予約完了メールが届かない',
        a: '迷惑メールフォルダをご確認ください。それでも見当たらない場合は、マイページの相談履歴から予約状況を確認できます。',
      },
      {
        q: 'その他の不具合',
        a: 'お問い合わせページよりご連絡ください。通常2〜3営業日以内にご返信します。',
      },
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">ヘルプセンター</span>
        </nav>

        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">ヘルプセンター</h1>
          <p className="text-slate-500 text-sm mb-6">お困りのことを検索、またはカテゴリから探してください</p>
          <div className="max-w-md mx-auto relative">
            <input
              type="text"
              placeholder="例：予約のキャンセル方法"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
            />
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          </div>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-10">
          {CATEGORIES.map((cat) => (
            <a
              key={cat.title}
              href={`#${cat.title}`}
              className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-xl border border-slate-100 hover:shadow-sm transition-shadow text-center"
            >
              <span className="text-2xl">{cat.icon}</span>
              <span className="text-xs font-medium text-slate-600 leading-tight">{cat.title}</span>
            </a>
          ))}
        </div>

        {/* FAQ by category */}
        <div className="space-y-8">
          {CATEGORIES.map((cat) => (
            <section key={cat.title} id={cat.title}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-9 h-9 rounded-xl ${cat.iconBg} flex items-center justify-center text-lg`}>
                  {cat.icon}
                </div>
                <h2 className="font-bold text-slate-800 text-lg">{cat.title}</h2>
              </div>
              <div className={`rounded-2xl border ${cat.color} overflow-hidden`}>
                {cat.faqs.map((faq, i) => (
                  <details
                    key={i}
                    className={`group ${i > 0 ? 'border-t border-current/10' : ''}`}
                    style={{ borderColor: 'rgba(0,0,0,0.06)' }}
                  >
                    <summary className="px-5 py-4 font-semibold text-slate-700 text-sm cursor-pointer list-none flex items-center justify-between hover:text-blue-600 transition-colors">
                      {faq.q}
                      <span className="text-slate-300 group-open:rotate-90 transition-transform text-lg ml-3 flex-shrink-0">›</span>
                    </summary>
                    <div className="px-5 pb-4 text-slate-500 text-sm leading-relaxed bg-white/60">
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 bg-slate-800 rounded-2xl p-8 text-center">
          <p className="text-white font-bold text-lg mb-2">解決しない問題がありますか？</p>
          <p className="text-slate-400 text-sm mb-6">お問い合わせフォームよりご連絡ください。通常2〜3営業日以内にご返信します。</p>
          <Link
            href="/contact"
            className="inline-block bg-white hover:bg-slate-50 text-slate-800 font-bold px-8 py-3 rounded-xl text-sm transition-colors"
          >
            お問い合わせする →
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
