// =============================================
// 銀行振込 定数・型定義
// =============================================

/** 振込先銀行口座情報 */
export const BANK_ACCOUNT = {
  bankName: '三菱UFJ銀行',
  branchName: '渋谷支店',
  accountType: '普通',
  accountNumber: '1234567',
  accountHolderName: 'AIマッチング（カ',
} as const;

/** 振込期限（営業日）*/
export const TRANSFER_DEADLINE_DAYS = 7;

/** プラットフォーム手数料率 */
export const PLATFORM_FEE_RATE = 0.15;

// ---- 支払いステータス ----
export type PaymentStatus =
  | 'unpaid'
  | 'bank_transfer_pending'
  | 'paid'
  | 'overdue'
  | 'cancelled'
  | 'refunded';

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; color: string; icon: string }
> = {
  unpaid: {
    label: '未振込',
    color: 'bg-amber-100 text-amber-700',
    icon: '⏳',
  },
  bank_transfer_pending: {
    label: '振込確認中',
    color: 'bg-blue-100 text-blue-700',
    icon: '🏦',
  },
  paid: {
    label: '入金確認済み',
    color: 'bg-emerald-100 text-emerald-700',
    icon: '✅',
  },
  overdue: {
    label: '期限超過',
    color: 'bg-red-100 text-red-700',
    icon: '🚨',
  },
  cancelled: {
    label: 'キャンセル',
    color: 'bg-slate-100 text-slate-500',
    icon: '✕',
  },
  refunded: {
    label: '返金済み',
    color: 'bg-violet-100 text-violet-700',
    icon: '↩',
  },
};

// ---- 予約ステータス ----
export type BookingStatus =
  | 'requested'
  | 'awaiting_payment'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; color: string; icon: string }
> = {
  requested: {
    label: '申請中',
    color: 'bg-amber-100 text-amber-700',
    icon: '📨',
  },
  awaiting_payment: {
    label: '振込待ち',
    color: 'bg-blue-100 text-blue-700',
    icon: '💳',
  },
  confirmed: {
    label: '予約確定',
    color: 'bg-emerald-100 text-emerald-700',
    icon: '✅',
  },
  completed: {
    label: '相談完了',
    color: 'bg-slate-100 text-slate-500',
    icon: '🎓',
  },
  cancelled: {
    label: 'キャンセル',
    color: 'bg-red-50 text-red-500',
    icon: '✕',
  },
};

/** 振込期限日を計算する（予約日 + 7日）*/
export function calcTransferDeadline(fromDate?: Date): Date {
  const d = fromDate ? new Date(fromDate) : new Date();
  d.setDate(d.getDate() + TRANSFER_DEADLINE_DAYS);
  return d;
}

/** 残り日数を返す（過ぎていれば負の値）*/
export function daysUntilDeadline(deadline: Date): number {
  const now = new Date();
  return Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

/** 日付を日本語形式でフォーマット */
export function formatDateJP(date: Date): string {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const w = weekdays[date.getDay()];
  return `${y}年${m}月${d}日（${w}）`;
}
