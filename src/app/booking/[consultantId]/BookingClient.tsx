'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LevelBadge } from '@/components/ui/Badge';
import type { Consultant } from '@/types';
import { BANK_ACCOUNT, TRANSFER_DEADLINE_DAYS } from '@/lib/payment-constants';

function getAvailableDates(): { date: string; label: string }[] {
  const results = [];
  const today = new Date();
  for (let i = 1; i <= 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
    const w = weekdays[d.getDay()];
    results.push({
      date: `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      label: `${m}/${day}（${w}）`,
    });
  }
  return results;
}

const AVAILABLE_TIMES = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '19:00', '20:00'];
const STEP_LABELS = ['メニュー選択', '日程選択', '事前ヒアリング', '確認'];

interface Props {
  consultant: Consultant;
}

export function BookingClient({ consultant }: Props) {
  const router = useRouter();
  const AVAILABLE_DATES = getAvailableDates();

  const [step, setStep] = useState(1);
  const [selectedMenu, setSelectedMenu] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [concern, setConcern] = useState('');
  const [goal, setGoal] = useState('');
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const activeBorderClass = consultant.level === 'beginner'
    ? 'border-blue-500 bg-blue-50'
    : 'border-violet-500 bg-violet-50';

  const selectedMenuObj = consultant.menus.find((m) => m.duration === selectedMenu);
  const selectedDateLabel = AVAILABLE_DATES.find((d) => d.date === selectedDate)?.label ?? '';

  const handleConfirm = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consultantId: consultant.id,
          menuDuration: selectedMenu,
          menuPrice: selectedMenuObj?.price,
          scheduledDate: selectedDate,
          scheduledTime: selectedTime,
          concern,
          goal,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          router.push(`/login?redirect=/booking/${consultant.id}`);
          return;
        }
        setError(data.error ?? '予約の送信に失敗しました。もう一度お試しください。');
        setLoading(false);
        return;
      }

      const params = new URLSearchParams({
        consultantName: consultant.name,
        amount: String(selectedMenuObj?.price ?? 0),
        date: selectedDate,
        time: selectedTime,
      });
      router.push(`/booking/complete?${params.toString()}`);
    } catch {
      setError('通信エラーが発生しました。インターネット接続を確認してください。');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href={`/consultants/${consultant.id}`} className="hover:text-blue-600 transition-colors">{consultant.name}</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">予約</span>
        </nav>

        {/* Progress */}
        <div className="flex items-center gap-1 mb-8">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className="flex items-center gap-1 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                step > i + 1 ? 'bg-emerald-500 text-white'
                : step === i + 1 ? (consultant.level === 'beginner' ? 'bg-blue-600 text-white' : 'bg-violet-600 text-white')
                : 'bg-slate-100 text-slate-400'
              }`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${step === i + 1 ? 'text-slate-800' : 'text-slate-400'}`}>
                {label}
              </span>
              {i < STEP_LABELS.length - 1 && (
                <div className={`h-0.5 flex-1 ${step > i + 1 ? 'bg-emerald-400' : 'bg-slate-100'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Consultant summary */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-3 mb-6">
          <div className={`w-12 h-12 rounded-xl ${consultant.avatarColor} flex items-center justify-center text-white font-bold text-lg flex-shrink-0`}>
            {consultant.initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">{consultant.name}</span>
              <LevelBadge level={consultant.level} size="sm" />
            </div>
            <div className="text-xs text-amber-500">★ {consultant.rating.toFixed(1)} ({consultant.reviewCount}件のレビュー)</div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 text-sm text-red-700 flex items-center gap-2">
            <span>⚠️</span>{error}
          </div>
        )}

        {/* Step 1: Menu */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 text-lg mb-2">相談メニューを選んでください</h2>
            <p className="text-slate-500 text-sm mb-5">どちらのコースにするか選んでください</p>
            <div className="space-y-3 mb-6">
              {consultant.menus.map((menu) => (
                <button
                  key={menu.duration}
                  onClick={() => setSelectedMenu(menu.duration)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    selectedMenu === menu.duration ? activeBorderClass : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-800">{menu.duration}分コース</span>
                    <span className={`text-lg font-bold ${consultant.level === 'beginner' ? 'text-blue-600' : 'text-violet-600'}`}>
                      ¥{menu.price.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-500 text-sm">{menu.description}</p>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep(2)}
              disabled={selectedMenu === null}
              className={`w-full ${selectedMenu !== null ? (consultant.level === 'beginner' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-violet-600 hover:bg-violet-700') : 'bg-slate-200 cursor-not-allowed'} text-white font-bold py-3.5 rounded-xl transition-colors`}
            >
              次へ：日程を選ぶ →
            </button>
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === 2 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 text-lg mb-5">日程を選んでください</h2>
            <div className="mb-5">
              <p className="text-sm font-semibold text-slate-600 mb-3">日付（今日から14日間）</p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {AVAILABLE_DATES.slice(0, 10).map((d) => (
                  <button
                    key={d.date}
                    onClick={() => { setSelectedDate(d.date); setSelectedTime(''); }}
                    className={`py-2 px-1 rounded-lg text-xs font-semibold border-2 transition-all ${
                      selectedDate === d.date ? activeBorderClass : 'border-slate-100 text-slate-600 hover:border-slate-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
            {selectedDate && (
              <div className="mb-6">
                <p className="text-sm font-semibold text-slate-600 mb-3">時間帯</p>
                <div className="grid grid-cols-4 gap-2">
                  {AVAILABLE_TIMES.map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`py-2 rounded-lg text-sm font-semibold border-2 transition-all ${
                        selectedTime === t ? activeBorderClass : 'border-slate-100 text-slate-600 hover:border-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50">← 戻る</button>
              <button
                onClick={() => setStep(3)}
                disabled={!selectedDate || !selectedTime}
                className={`flex-1 font-bold py-3.5 rounded-xl text-white transition-colors ${selectedDate && selectedTime ? (consultant.level === 'beginner' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-violet-600 hover:bg-violet-700') : 'bg-slate-200 cursor-not-allowed'}`}
              >次へ →</button>
            </div>
          </div>
        )}

        {/* Step 3: Pre-consultation */}
        {step === 3 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 text-lg mb-2">事前ヒアリング</h2>
            <p className="text-slate-500 text-sm mb-5">相談をより効果的にするために教えてください</p>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">現在のAI活用レベル</label>
                <select value={level} onChange={(e) => setLevel(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:border-blue-400">
                  <option value="">選択してください</option>
                  <option value="none">ほとんど使ったことがない</option>
                  <option value="beginner">少し試したことがある</option>
                  <option value="intermediate">ある程度使っているが改善したい</option>
                  <option value="advanced">日常的に活用している</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  今一番困っていること・相談したいこと <span className="text-red-400">*</span>
                </label>
                <textarea value={concern} onChange={(e) => setConcern(e.target.value)} rows={3}
                  placeholder="例：ChatGPTを使い始めたのですが、どう活用すればいいかわからず困っています。"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 resize-none placeholder:text-slate-300" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">この相談で達成したいゴール</label>
                <textarea value={goal} onChange={(e) => setGoal(e.target.value)} rows={2}
                  placeholder="例：相談後すぐに実務でAIを活用できるようになりたい"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 resize-none placeholder:text-slate-300" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50">← 戻る</button>
              <button onClick={() => setStep(4)} disabled={!concern}
                className={`flex-1 font-bold py-3.5 rounded-xl text-white transition-colors ${concern ? (consultant.level === 'beginner' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-violet-600 hover:bg-violet-700') : 'bg-slate-200 cursor-not-allowed'}`}
              >確認画面へ →</button>
            </div>
          </div>
        )}

        {/* Step 4: Confirm */}
        {step === 4 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 text-lg mb-5">予約内容を確認してください</h2>
            <div className="space-y-0 mb-6 border border-slate-100 rounded-xl overflow-hidden">
              {[
                { label: '相談相手', value: consultant.name },
                { label: 'コース', value: `${selectedMenu}分（¥${selectedMenuObj?.price.toLocaleString()}）` },
                { label: '日程', value: `${selectedDateLabel} ${selectedTime}〜` },
                { label: 'お悩み', value: concern },
                ...(goal ? [{ label: 'ゴール', value: goal }] : []),
              ].map((row, i) => (
                <div key={row.label} className={`flex gap-3 px-4 py-3 ${i % 2 === 0 ? 'bg-slate-50' : 'bg-white'}`}>
                  <span className="text-xs font-bold text-slate-400 w-20 flex-shrink-0 pt-0.5">{row.label}</span>
                  <span className="text-sm text-slate-700">{row.value}</span>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">🏦</span>
                <span className="font-bold text-slate-800 text-sm">お支払い方法：銀行振込</span>
              </div>
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex gap-2">
                  <span className="text-slate-400 w-16 flex-shrink-0">銀行名</span>
                  <span className="font-semibold">{BANK_ACCOUNT.bankName} {BANK_ACCOUNT.branchName}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-slate-400 w-16 flex-shrink-0">口座番号</span>
                  <span className="font-semibold font-mono">{BANK_ACCOUNT.accountType} {BANK_ACCOUNT.accountNumber}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-slate-400 w-16 flex-shrink-0">口座名義</span>
                  <span className="font-semibold">{BANK_ACCOUNT.accountHolderName}</span>
                </div>
              </div>
              <p className="text-xs text-blue-700 mt-3 font-medium">
                ※ 申請後 {TRANSFER_DEADLINE_DAYS} 日以内にご入金ください。入金確認後に予約が確定します。
              </p>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50">← 戻る</button>
              <button onClick={handleConfirm} disabled={loading}
                className={`flex-1 font-bold py-3.5 rounded-xl text-white transition-colors ${
                  loading ? 'bg-slate-300 cursor-not-allowed'
                  : consultant.level === 'beginner' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-violet-600 hover:bg-violet-700'
                }`}
              >
                {loading
                  ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />送信中...</span>
                  : '予約申請する →'}
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
