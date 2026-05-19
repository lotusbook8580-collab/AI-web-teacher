import { Header } from '@/components/layout/Header';

export default function CategoryLoading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="h-4 w-64 bg-slate-100 rounded animate-pulse mb-8" />
        <div className="h-8 w-80 bg-slate-100 rounded-lg animate-pulse mb-3 mx-auto" />
        <div className="h-4 w-48 bg-slate-100 rounded animate-pulse mb-10 mx-auto" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3">
              <div className="w-10 h-10 bg-slate-100 rounded-xl animate-pulse" />
              <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
              <div className="h-3 bg-slate-100 rounded animate-pulse" />
              <div className="h-3 bg-slate-100 rounded animate-pulse w-5/6" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
