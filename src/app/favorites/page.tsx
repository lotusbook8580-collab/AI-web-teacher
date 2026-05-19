'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConsultantCard } from '@/components/consultant/ConsultantCard';
import { useFavorites } from '@/hooks/useFavorites';
import type { Consultant } from '@/types';

export default function FavoritesPage() {
  const { favorites, mounted } = useFavorites();
  const [allConsultants, setAllConsultants] = useState<Consultant[]>([]);

  useEffect(() => {
    fetch('/api/consultants')
      .then((res) => res.json())
      .then((data) => {
        if (data.consultants) setAllConsultants(data.consultants);
      })
      .catch(console.error);
  }, []);

  const favoriteConsultants = allConsultants.filter((c) => favorites.includes(c.id));

  if (!mounted) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-5xl mx-auto px-4 py-10">
          <div className="h-8 w-40 bg-slate-100 rounded animate-pulse mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">お気に入り</h1>
            <p className="text-slate-500 text-sm mt-1">
              {favoriteConsultants.length > 0
                ? `${favoriteConsultants.length}名の相談相手を保存中`
                : 'まだお気に入りがありません'}
            </p>
          </div>
          <Link href="/consultants" className="text-sm text-blue-600 hover:underline font-medium">
            相談相手を探す →
          </Link>
        </div>

        {favoriteConsultants.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteConsultants.map((c) => (
              <ConsultantCard key={c.id} consultant={c} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center">
            <div className="text-5xl mb-4">🤍</div>
            <p className="font-semibold text-slate-700 mb-2">お気に入りはまだありません</p>
            <p className="text-slate-400 text-sm mb-6">
              相談相手のカードにある ♡ を押すと、ここに保存されます
            </p>
            <Link href="/level" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition-colors inline-block">
              相談相手を探す
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
