'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';

interface Message {
  id: string;
  from: 'user' | 'consultant';
  text: string;
  time: string;
}

interface Thread {
  id: string;
  consultantName: string;
  consultantInitials: string;
  consultantColor: string;
  consultantId: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  messages: Message[];
}

const THREADS: Thread[] = [
  {
    id: 't1',
    consultantName: '田中 美咲',
    consultantInitials: '田',
    consultantColor: 'bg-blue-400',
    consultantId: '1',
    lastMessage: '当日はZoomリンクをお送りします。ご不明な点があればお気軽に！',
    lastTime: '09:30',
    unread: 1,
    messages: [
      { id: 'm1', from: 'user', text: 'はじめまして。ChatGPTの使い方を一から教えていただきたいです。', time: '4/22 14:00' },
      { id: 'm2', from: 'consultant', text: 'はじめまして！もちろんです。初心者の方でも分かりやすくお伝えしますね。どんな用途で使いたいと思っていますか？', time: '4/22 14:15' },
      { id: 'm3', from: 'user', text: '仕事のメール文章を楽にしたいのと、調べ物を効率化したいです。', time: '4/22 14:20' },
      { id: 'm4', from: 'consultant', text: 'なるほど！それであれば30分のコースでかなりカバーできると思います。ご予約ありがとうございました。当日はZoomリンクをお送りします。ご不明な点があればお気軽に！', time: '4/23 09:30' },
    ],
  },
  {
    id: 't2',
    consultantName: '佐藤 健',
    consultantInitials: '佐',
    consultantColor: 'bg-violet-400',
    consultantId: '4',
    lastMessage: 'プロンプトの改善案を資料にまとめましたので、相談時にお見せします。',
    lastTime: '昨日',
    unread: 0,
    messages: [
      { id: 'm1', from: 'user', text: 'プロンプトエンジニアリングについて詳しく聞きたいです。', time: '4/20 10:00' },
      { id: 'm2', from: 'consultant', text: 'ぜひお話しましょう！特にどんな場面でのプロンプトを改善したいですか？', time: '4/20 10:30' },
      { id: 'm3', from: 'user', text: '主に業務の報告書作成と、アイデア壁打ちに使っています。', time: '4/20 11:00' },
      { id: 'm4', from: 'consultant', text: 'プロンプトの改善案を資料にまとめましたので、相談時にお見せします。', time: '4/22 18:00' },
    ],
  },
];

export default function MessagesPage() {
  const [activeId, setActiveId] = useState(THREADS[0].id);
  const [threads, setThreads] = useState(THREADS);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const active = threads.find((t) => t.id === activeId)!;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, active.messages.length]);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg: Message = {
      id: `m${Date.now()}`,
      from: 'user',
      text: input.trim(),
      time: '今',
    };
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeId
          ? { ...t, messages: [...t.messages, newMsg], lastMessage: input.trim(), lastTime: '今', unread: 0 }
          : t
      )
    );
    setInput('');
  };

  const selectThread = (id: string) => {
    setActiveId(id);
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t))
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <h1 className="text-xl font-bold text-slate-800 mb-4">メッセージ</h1>

        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex" style={{ height: '560px' }}>
          {/* Thread list */}
          <div className="w-72 flex-shrink-0 border-r border-slate-100 flex flex-col">
            <div className="p-3 border-b border-slate-100">
              <input
                type="text"
                placeholder="検索…"
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-300"
              />
            </div>
            <div className="overflow-y-auto flex-1">
              {threads.map((t) => (
                <button
                  key={t.id}
                  onClick={() => selectThread(t.id)}
                  className={`w-full text-left px-4 py-3.5 border-b border-slate-50 hover:bg-slate-50 transition-colors ${
                    activeId === t.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${t.consultantColor} flex items-center justify-center text-white font-bold text-sm flex-shrink-0 relative`}>
                      {t.consultantInitials}
                      {t.unread > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                          {t.unread}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-sm font-semibold text-slate-800 truncate">{t.consultantName}</span>
                        <span className="text-xs text-slate-400 flex-shrink-0 ml-1">{t.lastTime}</span>
                      </div>
                      <p className="text-xs text-slate-400 truncate">{t.lastMessage}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat area */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Chat header */}
            <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl ${active.consultantColor} flex items-center justify-center text-white font-bold text-sm`}>
                {active.consultantInitials}
              </div>
              <div>
                <div className="font-semibold text-slate-800 text-sm">{active.consultantName}</div>
                <Link href={`/consultants/${active.consultantId}`} className="text-xs text-blue-600 hover:underline">
                  プロフィールを見る →
                </Link>
              </div>
              <div className="ml-auto">
                <Link
                  href={`/booking/${active.consultantId}`}
                  className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors"
                >
                  予約する
                </Link>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {active.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.from === 'consultant' && (
                    <div className={`w-7 h-7 rounded-lg ${active.consultantColor} flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 mt-1`}>
                      {active.consultantInitials}
                    </div>
                  )}
                  <div className={`max-w-xs lg:max-w-sm`}>
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        msg.from === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-sm'
                          : 'bg-slate-100 text-slate-700 rounded-tl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <p className={`text-xs text-slate-400 mt-1 ${msg.from === 'user' ? 'text-right' : ''}`}>
                      {msg.time}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-slate-100 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="メッセージを入力…"
                className="flex-1 text-sm border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-300"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-200 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors flex-shrink-0"
              >
                送信
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-3">
          ※ これはデモ版です。実際のメッセージ送受信は行われません。
        </p>
      </main>
    </div>
  );
}
