import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">AI</span>
              </div>
              <span className="font-bold text-slate-800 text-lg">AI相談マッチング</span>
            </Link>
            <p className="text-slate-500 text-sm leading-relaxed">
              AI活用に困っている人が、ぴったりの相談相手を見つけて予約できるサービスです。
              初心者から中級者まで、あなたのレベルと悩みに合った専門家をマッチングします。
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">相談したい方</h3>
            <ul className="space-y-2">
              <li><Link href="/level" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">相談相手を探す</Link></li>
              <li><Link href="/category/beginner" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">初心者向けカテゴリ</Link></li>
              <li><Link href="/category/intermediate" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">中級者向けカテゴリ</Link></li>
              <li><Link href="/consultants" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">すべての相談相手</Link></li>
              <li><Link href="/ranking" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">人気ランキング</Link></li>
              <li><Link href="/column" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">AIコラム</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">教えたい方</h3>
            <ul className="space-y-2">
              <li><Link href="/teach" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">教える側として登録</Link></li>
              <li><Link href="/teach/dashboard" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">ダッシュボード</Link></li>
              <li><Link href="/diagnose" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">🤖 AI相性診断</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 text-xs">© 2026 AI相談マッチング. All rights reserved.</p>
          <div className="flex gap-4 flex-wrap justify-center sm:justify-end">
            <Link href="/about" className="text-slate-400 hover:text-slate-600 text-xs transition-colors">サービスについて</Link>
            <Link href="/help" className="text-slate-400 hover:text-slate-600 text-xs transition-colors">ヘルプ</Link>
            <Link href="/terms" className="text-slate-400 hover:text-slate-600 text-xs transition-colors">利用規約</Link>
            <Link href="/privacy" className="text-slate-400 hover:text-slate-600 text-xs transition-colors">プライバシーポリシー</Link>
            <Link href="/contact" className="text-slate-400 hover:text-slate-600 text-xs transition-colors">お問い合わせ</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
