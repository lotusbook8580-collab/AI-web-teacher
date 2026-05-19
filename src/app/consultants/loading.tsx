import { Header } from '@/components/layout/Header';

export default function ConsultantsLoading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="h-6 w-48 bg-slate-100 rounded-lg animate-pulse mb-8" />
        <div className="h-12 bg-slate-100 rounded-2xl animate-pulse mb-5" />
        <div className="flex gap-2 mb-6">
          {[80, 100, 110].map((w) => (
            <div key={w} className={`h-8 w-${w === 80 ? '20' : w === 100 ? '24' : '28'} bg-slate-100 rounded-full animate-pulse`} />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3">
              <div className="flex gap-3">
                <div className="w-14 h-14 bg-slate-100 rounded-2xl animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
                  <div className="h-3 bg-slate-100 rounded animate-pulse w-1/2" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-slate-100 rounded animate-pulse" />
                <div className="h-3 bg-slate-100 rounded animate-pulse w-5/6" />
              </div>
              <div className="flex gap-2">
                <div className="h-6 w-24 bg-slate-100 rounded-full animate-pulse" />
                <div className="h-6 w-20 bg-slate-100 rounded-full animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
