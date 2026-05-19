'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import {
  BANK_ACCOUNT,
  TRANSFER_DEADLINE_DAYS,
  calcTransferDeadline,
  formatDateJP,
} from '@/lib/payment-constants';

function BookingCompleteContent() {
  const searchParams = useSearchParams();
  const consultantName = searchParams.get('consultantName') ?? '相談相手';
  const amount = Number(searchParams.get('amount') ?? 0);
  const date = searchParams.get('date') ?? '';
  const time = searchParams.get('time') ?? '';

  const deadline = calcTransferDeadline();
  const deadlineStr = formatDateJP(deadline);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
            📨
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">予約申請を受け付けました</h1>
          <p className="text-slate-500 text-sm leading-relaxed">
            ありがとうございます。<br />
            <span className="font-semibold text-slate-700">{TRANSFER_DEADLINE_DAYS}日以内</span>に下記口座へお振込みください。<br />
            入金確認後、予約が正式に確定されます。
          </p>
        </div>

        {/* Booking summary */}
        {amount > 0 && (
          <div className="bg-slate-50 rounded-2xl p-4 flex items-center gap-3 mb-6">
            <div className="text-2xl">📅</div>
            <div className="flex-1 text-sm text-slate-700">
              <span className="font-semibold">{consultantName}</span>
              {date && time && (
                <span className="text-slate-400 ml-2">{date} {time}〜</span>
              )}
            </div>
            <div className="font-bold text-slate-800 text-lg">¥{amount.toLocaleString()}</div>
          </div>
        )}

        {/* Bank transfer details */}
        <div className="bg-white border-2 border-blue-200 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">🏦</span>
            <h2 className="font-bold text-slate-800">振込先口座</h2>
          </div>
          <div className="space-y-2.5 mb-5">
            {[
              { label: '銀行名', value: BANK_ACCOUNT.bankName },
              { label: '支店名', value: BANK_ACCOUNT.branchName },
              { label: '口座種別', value: BANK_ACCOUNT.accountType },
              { label: '口座番号', value: BANK_ACCOUNT.accountNumber },
              { label: '口座名義', value: BANK_ACCOUNT.accountHolderName },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3 text-sm">
                <span className="text-slate-400 w-20 flex-shrink-0">{row.label}</span>
                <span className="font-semibold text-slate-800 font-mono tracking-wide">{row.value}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-blue-100 pt-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-slate-500">振込金額</span>
              <span className="font-bold text-blue-700 text-xl">
                {amount > 0 ? `¥${amount.toLocaleString()}` : '予約金額と同額'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">振込期限</span>
              <span className="font-bold text-red-600">{deadlineStr}</span>
            </div>
          </div>
        </div>

        {/* Deadline warning */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex gap-3">
          <span className="text-lg flex-shrink-0">⚠️</span>
          <div className="text-sm text-amber-800">
            <div className="font-bold mb-1">振込期限にご注意ください</div>
            <p className="leading-relaxed">
              期限（<strong>{deadlineStr}</strong>）までにご入金が確認できない場合、
              自動的に予約申請がキャンセルされます。
              お振込み後は「振込完了通知」ボタンから管理者にお知らせください。
            </p>
          </div>
        </div>

        {/* Steps */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
          <h2 className="font-semibold text-slate-700 mb-4 text-sm">📋 これからの流れ</h2>
          <ol className="space-y-4">
            {[
              {
                step: '1',
                title: '銀行振込を行う',
                sub: `期限（${deadlineStr}）までに上記口座へ振込金額をお振り込みください`,
                color: 'bg-blue-500',
                done: false,
              },
              {
                step: '2',
                title: '振込完了通知を送る',
                sub: '振込後、下の「振込完了を通知する」ボタンを押してください（任意）',
                color: 'bg-blue-500',
                done: false,
              },
              {
                step: '3',
                title: '管理者が入金確認',
                sub: '通常1〜2営業日以内に確認します',
                color: 'bg-slate-300',
                done: false,
              },
              {
                step: '4',
                title: '予約確定メールが届く',
                sub: '入金確認後、予約確定のメールをお送りします',
                color: 'bg-slate-300',
                done: false,
              },
              {
                step: '5',
                title: '相談当日、Zoomで参加',
                sub: '5分前を目安にご入室ください',
                color: 'bg-slate-300',
                done: false,
              },
            ].map((item) => (
              <li key={item.step} className="flex items-start gap-3">
                <div className={`w-6 h-6 ${item.color} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5`}>
                  {item.step}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-700">{item.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{item.sub}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/mypage"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3.5 rounded-xl transition-colors text-sm text-center"
          >
            マイページで予約を確認 →
          </Link>
          <Link
            href="/consultants"
            className="flex-1 border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-semibold px-6 py-3.5 rounded-xl transition-colors text-sm text-center"
          >
            他の相談相手を見る
          </Link>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6 leading-relaxed">
          ご不明な点は
          <Link href="/contact" className="text-blue-600 hover:underline mx-1">お問い合わせ</Link>
          または
          <Link href="/help" className="text-blue-600 hover:underline ml-1">ヘルプセンター</Link>
          をご覧ください
        </p>
      </main>
      <Footer />
    </div>
  );
}

export default function BookingCompletePage() {
  return (
    <Suspense>
      <BookingCompleteContent />
    </Suspense>
  );
}
