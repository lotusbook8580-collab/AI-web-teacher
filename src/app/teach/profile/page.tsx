'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { createClient } from '@/lib/supabase';

const BIO_MAX = 300;
const BACKGROUND_MAX = 200;

const BIO_EXAMPLE =
  'フリーランスのマーケターとして3年間AIを活用してきました。特にChatGPTを使ったSNS投稿の効率化が得意で、クライアントの投稿作業を週8時間→2時間に削減した実績があります。「難しい」をひとつずつ解消しながら、相談後すぐ実践できる内容をお伝えします。';

const BACKGROUND_EXAMPLE =
  '大手IT企業でプロジェクトマネージャーを5年担当。2023年から社内AI活用推進リーダーとして延べ100名以上に指導。現在はフリーランスとして複数企業のAI導入も支援中。';

function CharCounter({ current, max }: { current: number; max: number }) {
  const ratio = current / max;
  const color = ratio >= 1 ? 'text-red-500' : ratio >= 0.85 ? 'text-amber-500' : 'text-slate-400';
  return (
    <span className={`text-xs ${color} tabular-nums`}>
      {current} / {max}
    </span>
  );
}

function TipBox({ text, example }: { text: string; example?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
      >
        <span className="text-sm">{open ? '▾' : '▸'}</span>
        {open ? 'ヒントを閉じる' : '💡 書き方のヒントを見る'}
      </button>
      {open && (
        <div className="mt-2 bg-blue-50 rounded-xl p-3 text-xs text-blue-800 leading-relaxed space-y-1.5">
          <p>{text}</p>
          {example && (
            <div className="bg-white rounded-lg p-2.5 border border-blue-100">
              <div className="text-blue-500 font-semibold mb-1">良い例：</div>
              <p className="text-slate-600">{example}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const STEPS = ['会員登録', 'プロフィール', 'レベル・カテゴリ', 'メニュー', 'カレンダー'];

export default function TeachProfilePage() {
  const router = useRouter();
  const [bio, setBio] = useState('');
  const [background, setBackground] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const canSubmit = bio.trim().length >= 30 && background.trim().length >= 20;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login?redirect=/teach/profile');
        return;
      }

      // 名前・イニシャルをメタデータから取得
      const name: string = user.user_metadata?.name ?? user.email?.split('@')[0] ?? '名無し';
      const nameParts = name.trim().split(/\s+/);
      const initials = nameParts.length >= 2
        ? nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)
        : name.charAt(0);

      // consultants テーブルにupsert
      const { error } = await supabase.from('consultants').upsert({
        user_id: user.id,
        name,
        initials,
        avatar_color: 'bg-blue-500',
        level: 'beginner', // level-settingで上書き
        bio: bio.trim(),
        background: background.trim(),
        is_approved: false,
        is_new: true,
      }, { onConflict: 'user_id' });

      if (error) {
        setSaveError('保存に失敗しました: ' + error.message);
        setSaving(false);
        return;
      }

      router.push('/teach/level-setting');
    } catch {
      setSaveError('通信エラーが発生しました。再度お試しください。');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">プロフィールを作成</h1>
          <p className="text-slate-500 text-sm">充実したプロフィールは予約率に直結します</p>
        </div>

        {/* Progress */}
        <div className="flex items-center mb-10">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                  i === 0 ? 'bg-emerald-500 text-white' : i === 1 ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400'
                }`}>
                  {i === 0 ? '✓' : i + 1}
                </div>
                <span className={`text-xs mt-1 hidden sm:block ${i <= 1 ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-0.5 flex-1 mx-1 ${i === 0 ? 'bg-emerald-300' : 'bg-slate-100'}`} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="text-sm font-semibold text-slate-700 mb-3">プロフィール写真</div>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 text-2xl flex-shrink-0">
                👤
              </div>
              <div>
                <button type="button" className="text-sm text-blue-600 font-semibold hover:underline block">
                  写真をアップロード
                </button>
                <p className="text-xs text-slate-400 mt-0.5">JPG・PNG・GIF（最大5MB）</p>
                <p className="text-xs text-slate-400">顔写真があると予約率が1.8倍になります</p>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-semibold text-slate-700">
                自己紹介 <span className="text-red-400">*</span>
              </label>
              <CharCounter current={bio.length} max={BIO_MAX} />
            </div>
            <p className="text-xs text-slate-400 mb-3">相談者のトップに表示されます</p>

            <TipBox
              text="「誰に」「何を」「どんな結果を」届けられるかを具体的に書くと、予約につながりやすくなります。数字や実績があると信頼度が上がります。"
              example={BIO_EXAMPLE}
            />

            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, BIO_MAX))}
              rows={5}
              placeholder={`例：${BIO_EXAMPLE.slice(0, 50)}…`}
              required
              className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors resize-none placeholder:text-slate-300 ${
                bio.length > BIO_MAX * 0.85
                  ? 'border-amber-300 focus:border-amber-400'
                  : 'border-slate-200 focus:border-blue-400'
              }`}
            />
            {bio.length < 30 && bio.length > 0 && (
              <p className="text-xs text-red-400 mt-1">あと{30 - bio.length}文字以上入力してください</p>
            )}
          </div>

          {/* Background */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-semibold text-slate-700">
                職歴・バックグラウンド <span className="text-red-400">*</span>
              </label>
              <CharCounter current={background.length} max={BACKGROUND_MAX} />
            </div>
            <p className="text-xs text-slate-400 mb-3">「なぜあなたに相談すべきか」の根拠になります</p>

            <TipBox
              text="職歴・指導実績・数字（年数・人数・達成率）を含めると信頼感が上がります。AIとの関わり方を具体的に書くと効果的です。"
              example={BACKGROUND_EXAMPLE}
            />

            <textarea
              value={background}
              onChange={(e) => setBackground(e.target.value.slice(0, BACKGROUND_MAX))}
              rows={3}
              placeholder={`例：${BACKGROUND_EXAMPLE.slice(0, 45)}…`}
              required
              className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors resize-none placeholder:text-slate-300 ${
                background.length > BACKGROUND_MAX * 0.85
                  ? 'border-amber-300 focus:border-amber-400'
                  : 'border-slate-200 focus:border-blue-400'
              }`}
            />
          </div>

          {/* SNS / URLs */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="text-sm font-semibold text-slate-700 mb-3">
              SNS・ポートフォリオ <span className="text-slate-400 font-normal text-xs">（任意）</span>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">X（Twitter）URL</label>
                <input
                  type="url"
                  value={twitterUrl}
                  onChange={(e) => setTwitterUrl(e.target.value)}
                  placeholder="https://x.com/username"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 transition-colors placeholder:text-slate-300"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">ポートフォリオ・ブログURL</label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 transition-colors placeholder:text-slate-300"
                />
              </div>
            </div>
          </div>

          {/* Completion check */}
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="text-xs font-semibold text-slate-600 mb-2">入力チェック</div>
            <ul className="space-y-1.5">
              {[
                { label: '自己紹介（30文字以上）', done: bio.length >= 30 },
                { label: '職歴・バックグラウンド（20文字以上）', done: background.length >= 20 },
              ].map((item) => (
                <li key={item.label} className="flex items-center gap-2 text-xs">
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs ${item.done ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                    {item.done ? '✓' : ''}
                  </span>
                  <span className={item.done ? 'text-slate-600' : 'text-slate-400'}>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {saveError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-center gap-2">
              <span>⚠️</span>{saveError}
            </div>
          )}
          <button
            type="submit"
            disabled={!canSubmit || saving}
            className="w-full bg-slate-800 hover:bg-slate-900 disabled:bg-slate-200 disabled:cursor-not-allowed disabled:text-slate-400 text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />保存中...</>
              : '次へ：対応レベルを設定 →'}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
