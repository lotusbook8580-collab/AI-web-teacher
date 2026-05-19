'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

type EarningStatus = 'paid' | 'scheduled' | 'pending';

interface MonthlyData {
  month: string;
  gross: number;
  fee: number;
  net: number;
  count: number;
  status: EarningStatus;
  payoutDate: string | null;
}

interface RecentTransaction {
  date: string;
  user: string;
  menu: string;
  amount: number;
  fee: number;
  net: number;
}

const STATUS_META: Record<EarningStatus, { label: string; color: string }> = {
  paid: { label: '振込済み', color: 'bg-emerald-50 text-emerald-700' },
  scheduled: { label: '振込予定', color: 'bg-blue-50 text-blue-700' },
  pending: { label: '集計中', color: 'bg-amber-50 text-amber-700' },
};

export default function EarningsPage() {
  const [monthly, setMonthly] = useState<MonthlyData[]>([]);
  const [recent, setRecent] = useState<RecentTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/consultant/earnings')
      .then((res) => res.json())
      .then((data) => {
        if (data.monthly) setMonthly(data.monthly);
        if (data.recent) setRecent(data.recent);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const currentMonth = monthly[0];
  const totalNet = monthly.reduce((sum, m) => sum + m.net, 0);
  const totalCount = monthly.reduce((sum, m) => sum + m.count, 0);
  const maxGross = Math.max(...monthly.map((m) => m.gross), 1);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-5xl mx-auto px-4 py-10 flex items-center justify-center">
          <span className="w-6 h-6 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/teach/dashboard" className="hover:text-blue-600 transition-colors">ダッシュボード</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">売上・振込管理</span>
        </nav>

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-2xl font-bold text-slate-800">売上・振込管理</h1>
        </div>

        {monthly.length === 0 && recent.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center">
            <div className="text-4xl mb-4">📊</div>
            <p className="text-slate-500 font-medium">まだ完了済みの相談がありません</p>
            <p className="text-slate-400 text-sm mt-1">相談が完了すると、ここに売上データが表示されます</p>
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-500 to-violet-600 rounded-2xl p-6 text-white">
                <p className="text-blue-100 text-xs font-semibold mb-2">今月の受取予定額</p>
                <p className="text-3xl font-bold mb-1">
                  {currentMonth ? `¥${currentMonth.net.toLocaleString()}` : '¥0'}
                </p>
                <p className="text-blue-100 text-xs">月末締め・翌月末振込</p>
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl p-6">
                <p className="text-slate-500 text-xs font-semibold mb-2">累計受取額</p>
                <p className="text-3xl font-bold text-slate-800 mb-1">¥{totalNet.toLocaleString()}</p>
                <p className="text-slate-400 text-xs">直近{monthly.length}ヶ月</p>
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl p-6">
                <p className="text-slate-500 text-xs font-semibold mb-2">累計相談件数</p>
                <p className="text-3xl font-bold text-slate-800 mb-1">
                  {totalCount}<span className="text-base text-slate-400 font-medium">件</span>
                </p>
                <p className="text-slate-400 text-xs">
                  {totalCount > 0 ? `平均 ¥${Math.round(totalNet / totalCount).toLocaleString()} / 件` : ''}
                </p>
              </div>
            </div>

            {/* Monthly chart */}
            {monthly.length > 0 && (
              <section className="bg-white border border-slate-100 rounded-2xl p-6 mb-6">
                <h2 className="font-bold text-slate-800 mb-4">月別売上推移</h2>
                <div className="space-y-3">
                  {[...monthly].reverse().map((m) => {
                    const meta = STATUS_META[m.status];
                    const pct = (m.gross / maxGross) * 100;
                    return (
                      <div key={m.month} className="group">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-slate-500 font-semibold">{m.month}</span>
                          <span className="font-bold text-slate-700">¥{m.gross.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-8 bg-slate-50 rounded-lg overflow-hidden relative">
                            <div
                              className="h-full bg-gradient-to-r from-blue-400 to-violet-500 rounded-lg transition-all"
                              style={{ width: `${pct}%` }}
                            />
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-white mix-blend-difference">
                              {m.count}件
                            </span>
                          </div>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${meta.color}`}>
                            {meta.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Recent transactions */}
            {recent.length > 0 && (
              <section className="bg-white border border-slate-100 rounded-2xl p-6 mb-6">
                <h2 className="font-bold text-slate-800 mb-4">最近の取引明細</h2>
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full text-sm min-w-[600px]">
                    <thead>
                      <tr className="text-xs text-slate-400 font-semibold border-b border-slate-100">
                        <th className="text-left py-3 px-2 font-semibold">日付</th>
                        <th className="text-left py-3 px-2 font-semibold">相談者</th>
                        <th className="text-left py-3 px-2 font-semibold">メニュー</th>
                        <th className="text-right py-3 px-2 font-semibold">金額</th>
                        <th className="text-right py-3 px-2 font-semibold">手数料(15%)</th>
                        <th className="text-right py-3 px-2 font-semibold">受取額</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent.map((r, i) => (
                        <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-2 text-slate-600 whitespace-nowrap">{r.date}</td>
                          <td className="py-3 px-2 text-slate-700">{r.user}</td>
                          <td className="py-3 px-2 text-slate-500">{r.menu}</td>
                          <td className="py-3 px-2 text-right text-slate-700 font-semibold whitespace-nowrap">¥{r.amount.toLocaleString()}</td>
                          <td className="py-3 px-2 text-right text-slate-400 whitespace-nowrap">-¥{r.fee.toLocaleString()}</td>
                          <td className="py-3 px-2 text-right text-emerald-600 font-bold whitespace-nowrap">¥{r.net.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-slate-100">
                        <td colSpan={3} className="py-3 px-2 text-xs text-slate-500 font-semibold">
                          小計（{recent.length}件）
                        </td>
                        <td className="py-3 px-2 text-right text-slate-700 font-bold">
                          ¥{recent.reduce((s, r) => s + r.amount, 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-2 text-right text-slate-400">
                          -¥{recent.reduce((s, r) => s + r.fee, 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-2 text-right text-emerald-600 font-bold">
                          ¥{recent.reduce((s, r) => s + r.net, 0).toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>
            )}
          </>
        )}

        {/* Bank info */}
        <section className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h2 className="font-bold text-slate-800 mb-2">振込について</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                月末締め、翌月末振込（手数料：振込額から15%差引）。¥3,000未満は翌月へ繰越。<br />
                振込先口座はダッシュボードのプロフィール設定から登録できます。
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
