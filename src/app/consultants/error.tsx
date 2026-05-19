'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ConsultantsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-4">🔍</div>
        <h1 className="text-xl font-bold text-slate-800 mb-2">相談相手の読み込みに失敗しました</h1>
        <p className="text-slate-500 mb-6 text-sm">通信エラーが発生しました。再度お試しください。</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={reset}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
          >
            再読み込み
          </button>
          <Link
            href="/"
            className="border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
          >
            トップに戻る
          </Link>
        </div>
      </div>
    </div>
  );
}
