'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

type Tab = 'account' | 'notifications' | 'privacy' | 'danger';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'account', label: 'アカウント', icon: '👤' },
  { id: 'notifications', label: '通知設定', icon: '🔔' },
  { id: 'privacy', label: 'プライバシー', icon: '🔒' },
  { id: 'danger', label: 'アカウント削除', icon: '⚠️' },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 ${
        checked ? 'bg-blue-600' : 'bg-slate-200'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>('account');
  const [email, setEmail] = useState('guest@example.com');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [notif, setNotif] = useState({
    emailBooking: true,
    emailReview: true,
    emailNews: false,
    pushBooking: true,
    pushMessage: true,
  });
  const [privacy, setPrivacy] = useState({
    showProfile: true,
    allowAnalytics: true,
    allowMarketing: false,
  });
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [saved, setSaved] = useState(false);

  const showSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/mypage" className="hover:text-blue-600 transition-colors">マイページ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">設定</span>
        </nav>

        <h1 className="text-xl font-bold text-slate-800 mb-6">アカウント設定</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <nav className="space-y-1 bg-white rounded-2xl border border-slate-100 p-2">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    tab === t.id
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main content */}
          <section className="lg:col-span-3">
            {saved && (
              <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                <span>✓</span>変更を保存しました
              </div>
            )}

            {/* Account tab */}
            {tab === 'account' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-100 p-6">
                  <h2 className="font-bold text-slate-800 mb-4">メールアドレス</h2>
                  <div className="space-y-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button onClick={showSaved} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
                      メールアドレスを更新
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 p-6">
                  <h2 className="font-bold text-slate-800 mb-4">パスワード変更</h2>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">現在のパスワード</label>
                      <input
                        type="password"
                        value={currentPw}
                        onChange={(e) => setCurrentPw(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">新しいパスワード</label>
                      <input
                        type="password"
                        value={newPw}
                        onChange={(e) => setNewPw(e.target.value)}
                        placeholder="8文字以上"
                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <button
                      onClick={showSaved}
                      disabled={!currentPw || newPw.length < 8}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-200 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
                    >
                      パスワードを変更
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 p-6">
                  <h2 className="font-bold text-slate-800 mb-2">連携アカウント</h2>
                  <p className="text-xs text-slate-500 mb-4">外部サービスでログインできるように連携できます</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between py-2 border-t border-slate-100">
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                        <span className="text-sm text-slate-700">Google</span>
                      </div>
                      <button className="text-xs border border-slate-200 text-slate-600 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                        連携する
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications tab */}
            {tab === 'notifications' && (
              <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-6">
                <div>
                  <h2 className="font-bold text-slate-800 mb-4">メール通知</h2>
                  <div className="space-y-4">
                    {([
                      ['emailBooking', '予約の確定・リマインド'],
                      ['emailReview', 'レビュー依頼'],
                      ['emailNews', 'キャンペーン・お知らせ'],
                    ] as [keyof typeof notif, string][]).map(([key, label]) => (
                      <div key={key} className="flex items-center justify-between">
                        <span className="text-sm text-slate-700">{label}</span>
                        <Toggle
                          checked={notif[key]}
                          onChange={(v) => { setNotif({ ...notif, [key]: v }); showSaved(); }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100">
                  <h2 className="font-bold text-slate-800 mb-4">プッシュ通知</h2>
                  <div className="space-y-4">
                    {([
                      ['pushBooking', '予約リマインド'],
                      ['pushMessage', '新着メッセージ'],
                    ] as [keyof typeof notif, string][]).map(([key, label]) => (
                      <div key={key} className="flex items-center justify-between">
                        <span className="text-sm text-slate-700">{label}</span>
                        <Toggle
                          checked={notif[key]}
                          onChange={(v) => { setNotif({ ...notif, [key]: v }); showSaved(); }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Privacy tab */}
            {tab === 'privacy' && (
              <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
                {([
                  ['showProfile', 'プロフィールを相談相手に公開', '相談相手があなたの名前・相談履歴を見られるようにします'],
                  ['allowAnalytics', '利用状況データの提供', 'サービス改善のための利用データ収集を許可します'],
                  ['allowMarketing', 'マーケティング目的の利用', 'おすすめの相談相手やサービス案内を受け取ります'],
                ] as [keyof typeof privacy, string, string][]).map(([key, label, desc]) => (
                  <div key={key} className="flex items-start justify-between gap-4 py-2">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-700">{label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                    </div>
                    <Toggle
                      checked={privacy[key]}
                      onChange={(v) => { setPrivacy({ ...privacy, [key]: v }); showSaved(); }}
                    />
                  </div>
                ))}

                <div className="pt-4 border-t border-slate-100">
                  <Link href="/privacy" className="text-sm text-blue-600 hover:underline">
                    プライバシーポリシーの詳細 →
                  </Link>
                </div>
              </div>
            )}

            {/* Danger tab */}
            {tab === 'danger' && (
              <div className="bg-white rounded-2xl border border-red-100 p-6">
                <h2 className="font-bold text-red-600 mb-2">アカウントの削除</h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  アカウントを削除すると、すべての予約履歴・レビュー・お気に入りが完全に削除されます。この操作は取り消せません。
                </p>
                <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-4">
                  <p className="text-sm text-red-700 leading-relaxed">
                    削除前に、進行中の予約がないことを確認してください。
                  </p>
                </div>
                <div className="space-y-3">
                  <label className="block">
                    <span className="block text-xs font-semibold text-slate-500 mb-1.5">
                      確認のため「削除します」と入力してください
                    </span>
                    <input
                      type="text"
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder="削除します"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </label>
                  <button
                    disabled={deleteConfirm !== '削除します'}
                    className="bg-red-600 hover:bg-red-700 disabled:bg-red-200 disabled:cursor-not-allowed text-white font-bold px-5 py-3 rounded-xl text-sm transition-colors"
                  >
                    アカウントを完全に削除する
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
