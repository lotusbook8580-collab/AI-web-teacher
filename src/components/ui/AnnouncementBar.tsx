'use client';

import { useState } from 'react';
import Link from 'next/link';

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="bg-blue-600 text-white text-sm py-2.5 px-4 relative">
      <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 pr-8">
        <span className="text-blue-200 text-xs font-bold uppercase tracking-wide">NEW</span>
        <span>
          AI相性診断が新登場！3問に答えるだけでぴったりの相談相手が見つかります。
        </span>
        <Link
          href="/diagnose"
          className="underline font-semibold hover:text-blue-100 transition-colors flex-shrink-0"
        >
          試してみる →
        </Link>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white transition-colors text-lg leading-none"
        aria-label="閉じる"
      >
        ×
      </button>
    </div>
  );
}
