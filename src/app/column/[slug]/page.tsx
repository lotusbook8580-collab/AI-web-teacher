import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { columns, getColumnBySlug } from '@/data/columns';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const col = getColumnBySlug(slug);
  if (!col) return { title: '記事が見つかりません' };
  return {
    title: col.title,
    description: col.description,
    openGraph: { title: col.title, description: col.description },
  };
}

export function generateStaticParams() {
  return columns.map((c) => ({ slug: c.slug }));
}

function renderBody(body: string) {
  const lines = body.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="text-xl font-bold text-slate-800 mt-8 mb-3">{line.slice(3)}</h2>);
    } else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="text-base font-bold text-slate-700 mt-5 mb-2">{line.slice(4)}</h3>);
    } else if (line.startsWith('**') && line.endsWith('**')) {
      elements.push(<p key={i} className="font-semibold text-slate-700 mb-2">{line.slice(2, -2)}</p>);
    } else if (line.startsWith('- ') || line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ')) {
      const items: string[] = [];
      while (i < lines.length && (lines[i].startsWith('- ') || /^\d+\.\s/.test(lines[i]))) {
        items.push(lines[i].replace(/^[-\d]+[.)]\s/, ''));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="list-disc list-inside space-y-1 text-slate-600 text-sm mb-4 ml-2">
          {items.map((item, j) => <li key={j}>{item}</li>)}
        </ul>
      );
      continue;
    } else if (line.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <pre key={`code-${i}`} className="bg-slate-900 text-emerald-400 rounded-xl p-4 text-xs overflow-x-auto mb-4 leading-relaxed">
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
    } else if (line.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!lines[i].includes('---')) {
          rows.push(lines[i].split('|').filter(Boolean).map((c) => c.trim()));
        }
        i++;
      }
      elements.push(
        <div key={`table-${i}`} className="overflow-x-auto mb-4">
          <table className="w-full text-sm border-collapse">
            {rows.map((row, ri) => (
              <tr key={ri} className={ri === 0 ? 'bg-slate-100 font-semibold' : 'border-t border-slate-100'}>
                {row.map((cell, ci) => (
                  <td key={ci} className="px-4 py-2 text-slate-700">{cell}</td>
                ))}
              </tr>
            ))}
          </table>
        </div>
      );
      continue;
    } else if (line.trim() === '') {
      elements.push(<div key={i} className="h-2" />);
    } else {
      const processed = line
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`(.+?)`/g, '<code class="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono text-slate-700">$1</code>');
      elements.push(
        <p key={i} className="text-slate-600 text-sm leading-relaxed mb-2"
          dangerouslySetInnerHTML={{ __html: processed }} />
      );
    }
    i++;
  }

  return elements;
}

export default async function ColumnDetailPage({ params }: Props) {
  const { slug } = await params;
  const col = getColumnBySlug(slug);
  if (!col) notFound();

  const related = columns.filter((c) => c.slug !== slug && c.category === col.category).slice(0, 2);
  const otherRelated = related.length < 2
    ? [...related, ...columns.filter((c) => c.slug !== slug && !related.includes(c)).slice(0, 2 - related.length)]
    : related;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/column" className="hover:text-blue-600 transition-colors">AIコラム</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600 truncate">{col.category}</span>
        </nav>

        {/* Article header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">{col.category}</span>
            <span className="text-xs text-slate-400">{col.publishedAt}</span>
            <span className="text-xs text-slate-400">· 約{col.readingTime}分</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 leading-tight mb-4">{col.title}</h1>
          <p className="text-slate-500 text-sm leading-relaxed border-l-4 border-blue-200 pl-4">{col.description}</p>
        </div>

        {/* Body */}
        <article className="prose-sm">
          {renderBody(col.body)}
        </article>

        {/* CTA */}
        <div className="mt-10 bg-gradient-to-br from-blue-50 to-violet-50 rounded-2xl p-6 border border-blue-100">
          <p className="font-bold text-slate-800 mb-1">この記事の内容について相談したい方へ</p>
          <p className="text-slate-500 text-sm mb-4">AI活用の専門家に30分から気軽に相談できます。疑問をその場で解消しましょう。</p>
          <Link
            href="/level"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
          >
            相談相手を探す →
          </Link>
        </div>

        {/* Related */}
        {otherRelated.length > 0 && (
          <div className="mt-10">
            <h2 className="font-bold text-slate-800 mb-4">関連記事</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {otherRelated.map((r) => (
                <Link key={r.slug} href={`/column/${r.slug}`} className="group block bg-white rounded-xl border border-slate-100 p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl flex-shrink-0">{r.thumbnail}</span>
                    <div>
                      <p className="text-xs text-slate-400 mb-1">{r.category}</p>
                      <p className="text-sm font-semibold text-slate-700 group-hover:text-blue-600 transition-colors leading-snug">{r.title}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-100">
          <Link href="/column" className="text-blue-600 hover:underline text-sm font-medium">← コラム一覧に戻る</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
