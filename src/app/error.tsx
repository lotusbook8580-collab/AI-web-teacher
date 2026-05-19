'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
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
        <div className="text-5xl mb-4">⚠️</div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">エラーが発生しました</h1>
        <p className="text-slate-500 mb-6 text-sm leading-relaxed">
          申し訳ありません。予期しないエラーが発生しました。<br />
          しばらく時間をおいてから再度お試しください。
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={reset}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
          >
            再試行する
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
