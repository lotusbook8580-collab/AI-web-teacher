'use client';

import Link from 'next/link';
import { useState } from 'react';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">AI</span>
            </div>
            <span className="font-bold text-slate-800 text-lg hidden sm:block">AI相談マッチング</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link href="/level" className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm font-medium">
              相談相手を探す
            </Link>
            <Link href="/diagnose" className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm font-medium">
              🤖 AI相性診断
            </Link>
            <Link href="/column" className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm font-medium">
              コラム
            </Link>
            <Link href="/teach" className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm font-medium">
              教える側として登録
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <Link href="/search" className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors" title="検索">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </Link>
            <Link href="/notifications" className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors relative" title="お知らせ">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
            </Link>
            <Link href="/messages" className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors" title="メッセージ">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </Link>
            <Link href="/favorites" className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors" title="お気に入り">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </Link>
            <div className="w-px h-5 bg-slate-200 mx-1" />
            <Link href="/login" className="text-sm text-slate-600 hover:text-blue-600 font-medium transition-colors">
              ログイン
            </Link>
            <Link href="/signup" className="text-sm border border-slate-200 hover:border-blue-400 text-slate-600 hover:text-blue-600 font-medium px-4 py-1.5 rounded-lg transition-colors">
              新規登録
            </Link>
            <Link href="/level" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors">
              無料で相談する
            </Link>
          </div>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-slate-100"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="メニュー"
          >
            <div className="w-5 h-0.5 bg-slate-600 mb-1"></div>
            <div className="w-5 h-0.5 bg-slate-600 mb-1"></div>
            <div className="w-5 h-0.5 bg-slate-600"></div>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-2">
          <Link href="/level" className="block px-4 py-3 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
            相談相手を探す
          </Link>
          <Link href="/diagnose" className="block px-4 py-3 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
            🤖 AI相性診断
          </Link>
          <Link href="/column" className="block px-4 py-3 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
            📝 コラム
          </Link>
          <Link href="/teach" className="block px-4 py-3 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
            教える側として登録
          </Link>
          <Link href="/favorites" className="block px-4 py-3 text-slate-600 hover:bg-rose-50 hover:text-rose-500 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
            ♥ お気に入り
          </Link>
          <Link href="/mypage" className="block px-4 py-3 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
            👤 マイページ
          </Link>
          <Link href="/notifications" className="block px-4 py-3 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
            🔔 お知らせ
          </Link>
          <Link href="/messages" className="block px-4 py-3 text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
            💬 メッセージ
          </Link>
          <div className="flex gap-2 pt-1">
            <Link href="/login" className="flex-1 text-center border border-slate-200 text-slate-600 font-semibold py-2.5 rounded-lg text-sm hover:bg-slate-50 transition-colors" onClick={() => setMenuOpen(false)}>
              ログイン
            </Link>
            <Link href="/signup" className="flex-1 text-center border border-blue-200 text-blue-600 font-semibold py-2.5 rounded-lg text-sm hover:bg-blue-50 transition-colors" onClick={() => setMenuOpen(false)}>
              新規登録
            </Link>
          </div>
          <Link href="/level" className="block w-full text-center bg-blue-600 text-white font-semibold py-3 rounded-lg mt-2" onClick={() => setMenuOpen(false)}>
            無料で相談する
          </Link>
        </div>
      )}
    </header>
  );
}
