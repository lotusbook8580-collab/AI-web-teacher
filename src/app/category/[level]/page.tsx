import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { getCategoriesByLevel } from '@/data/categories';
import { fetchConsultants } from '@/lib/consultants-db';

interface Props {
  params: Promise<{ level: string }>;
}

// 各カテゴリに「よくある悩みの例」を追加
const PAIN_POINTS: Record<string, string[]> = {
  'chatgpt-basics': [
    'アカウントを作ったけど、何を入力すればいいかわからない',
    '使ってみたけど「思ったのと違う」になることが多い',
    'そもそもChatGPTで何ができるか知りたい',
  ],
  'find-your-way': [
    '自分の仕事にAIが使えるか、イメージがわかない',
    'いろんなAIがあって何を使えばいいか迷っている',
    '試してみたけど、自分には合わないかもと感じた',
  ],
  'study-ai': [
    'レポート・論文でAIを使いたいけど、うまく活用できていない',
    '英語の勉強・資格試験にAIを役立てる方法が知りたい',
    'AIを使った効率的な勉強法を教えてほしい',
  ],
  'job-hunting-ai': [
    '自己PRや志望動機がありきたりになってしまう',
    'ChatGPTで書いた文章が自分らしくない',
    '面接練習をAIでやりたいが、やり方がわからない',
  ],
  'work-easier': [
    'メールや報告書を毎回ゼロから書いていて時間がかかる',
    '会議の議事録まとめに毎回30分以上かけている',
    '資料作成の時間を減らしたい',
  ],
  'sns-ai': [
    'SNS投稿のネタ・文章を考えるのに時間がかかる',
    '毎週投稿するのが大変で続かない',
    'フォロワーが増える投稿文の書き方を知りたい',
  ],
  'prompt-improvement': [
    '同じことを何度聞いても回答の品質がバラバラ',
    '長いプロンプトを書いているのに期待通りの答えが来ない',
    '「プロンプトを改善したい」けど何を変えればいいかわからない',
  ],
  'work-efficiency': [
    'AIを使っているのに作業時間が思ったほど減らない',
    '毎回同じような作業をAIで自動化したい',
    'AIワークフローを設計したことがなくて困っている',
  ],
  'writing-quality': [
    'AIで書いた文章が「らしくない・薄い」と感じる',
    'ブログ・提案書・メルマガの品質を上げたい',
    '量を増やしながら質も保つ方法が知りたい',
  ],
  'sns-operations': [
    '毎月SNSのネタ切れが起きて投稿が途切れる',
    'コンテンツカレンダーの作成に時間がかかりすぎている',
    '投稿のエンゲージメントを上げたい',
  ],
  'ai-tools': [
    'ChatGPTとClaudeどっちが良いか迷っていて両方課金している',
    'AIツールを複数契約しているのに使いこなせていない',
    '目的に合ったAIツールの選び方がわからない',
  ],
  'template-creation': [
    '毎回同じような文章をゼロから書いていて非効率',
    '自分しかAIを使いこなせず、チームに広められない',
    '業務をテンプレ化してスピードを上げたい',
  ],
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { level } = await params;
  const label = level === 'beginner' ? '初心者向け' : '中級者向け';
  return {
    title: `${label}カテゴリ — 悩みから相談相手を探す`,
    description: `${label}のAI活用相談カテゴリ一覧。あなたの悩みに近いカテゴリを選ぶと、最適な相談相手が見つかります。`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { level } = await params;
  if (level !== 'beginner' && level !== 'intermediate') notFound();

  const categories = getCategoriesByLevel(level);
  const isIntermediate = level === 'intermediate';

  // コンサルタント数を取得してカテゴリ別にカウント
  const allConsultants = await fetchConsultants({ level });
  const countByCategory: Record<string, number> = {};
  for (const c of allConsultants) {
    for (const catId of c.specialties) {
      countByCategory[catId] = (countByCategory[catId] ?? 0) + 1;
    }
  }

  const accent = isIntermediate
    ? { bg: 'bg-violet-100', text: 'text-violet-700', border: 'hover:border-violet-200', iconBg: 'bg-violet-50', hover: 'group-hover:text-violet-600', btn: 'text-violet-600 hover:text-violet-700' }
    : { bg: 'bg-blue-100', text: 'text-blue-700', border: 'hover:border-blue-200', iconBg: 'bg-blue-50', hover: 'group-hover:text-blue-600', btn: 'text-blue-600 hover:text-blue-700' };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <nav className="text-sm text-slate-400 mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/level" className="hover:text-blue-600 transition-colors">レベル選択</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">{isIntermediate ? '中級者向け' : '初心者向け'}</span>
        </nav>

        <div className="text-center mb-10">
          <div className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full mb-4 ${accent.bg} ${accent.text}`}>
            {isIntermediate ? '🚀 中級者向け' : '🌱 初心者向け'}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">
            今どんな状況ですか？
          </h1>
          <p className="text-slate-500 text-sm">
            一番近い状況を選ぶと、対応できる相談相手が見つかります
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {categories.map((category) => {
            const consultantCount = countByCategory[category.id] ?? 0;
            const painPoints = PAIN_POINTS[category.id] ?? [];

            return (
              <Link
                key={category.id}
                href={`/consultants?level=${level}&category=${category.id}`}
                className="group block"
              >
                <div className={`bg-white border-2 border-slate-100 rounded-2xl p-5 hover:shadow-md transition-all duration-200 group-hover:-translate-y-0.5 h-full flex flex-col ${accent.border}`}>
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${accent.iconBg}`}>
                      {category.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-bold text-slate-800 text-sm leading-tight transition-colors ${accent.hover}`}>
                        {category.name}
                      </h3>
                      {consultantCount > 0 && (
                        <span className="text-xs text-slate-400">{consultantCount}名が対応可能</span>
                      )}
                    </div>
                    <span className="text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0">›</span>
                  </div>

                  {/* Pain points */}
                  {painPoints.length > 0 && (
                    <div className="space-y-1.5 flex-1">
                      {painPoints.map((p) => (
                        <div key={p} className="flex items-start gap-1.5">
                          <span className="text-slate-300 text-xs mt-0.5 flex-shrink-0">•</span>
                          <p className="text-slate-500 text-xs leading-snug">{p}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className={`mt-3 text-xs font-semibold ${accent.text} opacity-0 group-hover:opacity-100 transition-opacity`}>
                    この悩みを相談する →
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="text-center">
          <Link
            href={`/consultants?level=${level}`}
            className={`font-semibold text-sm transition-colors ${accent.btn}`}
          >
            カテゴリを選ばずに{isIntermediate ? '中級者向け' : '初心者向け'}の全員を見る →
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
