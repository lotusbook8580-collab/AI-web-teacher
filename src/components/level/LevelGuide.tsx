'use client';

import { useState } from 'react';

const QUESTIONS = [
  {
    q: 'ChatGPTやClaudeを使ったことがありますか？',
    yes: 'intermediate-check',
    no: 'beginner',
  },
  {
    id: 'intermediate-check',
    q: '「プロンプトを工夫して出力の精度を上げたい」と感じたことはありますか？',
    yes: 'intermediate',
    no: 'beginner',
  },
] as const;

export function LevelGuide() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<'beginner' | 'intermediate' | null>(null);

  const reset = () => { setStep(0); setResult(null); };

  const handleAnswer = (answer: 'yes' | 'no') => {
    const q = QUESTIONS[step];
    const next = q[answer];
    if (next === 'beginner') {
      setResult('beginner');
    } else if (next === 'intermediate') {
      setResult('intermediate');
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="mt-8">
      <button
        onClick={() => { setOpen(!open); reset(); }}
        className="w-full flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl px-5 py-4 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">🤔</span>
          <span className="font-semibold text-slate-700 text-sm">初心者か中級者か迷ったら — 3秒で判断できます</span>
        </div>
        <span className={`text-slate-400 text-xl transition-transform ${open ? 'rotate-90' : ''}`}>›</span>
      </button>

      {open && (
        <div className="mt-3 bg-white border border-slate-100 rounded-2xl p-6">
          {result === null ? (
            <>
              <p className="text-sm font-semibold text-slate-600 mb-5 text-center">
                Q{step + 1}. {QUESTIONS[step].q}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleAnswer('yes')}
                  className="flex-1 bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 text-blue-700 font-bold py-3 rounded-xl transition-colors text-sm"
                >
                  はい
                </button>
                <button
                  onClick={() => handleAnswer('no')}
                  className="flex-1 bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 text-slate-600 font-bold py-3 rounded-xl transition-colors text-sm"
                >
                  いいえ / わからない
                </button>
              </div>
            </>
          ) : result === 'beginner' ? (
            <div className="text-center">
              <div className="text-4xl mb-3">🌱</div>
              <div className="font-bold text-slate-800 mb-2">あなたには「初心者向け」がおすすめです</div>
              <p className="text-slate-500 text-sm mb-5 leading-relaxed">
                AIの使い方の基礎から、自分に合った活用法までを<br />一緒に見つけていきましょう。
              </p>
              <div className="flex gap-3 justify-center">
                <a href="/category/beginner" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors">
                  初心者向けを見る →
                </a>
                <button onClick={reset} className="text-slate-400 hover:text-slate-600 text-sm transition-colors">
                  もう一度
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-4xl mb-3">🚀</div>
              <div className="font-bold text-slate-800 mb-2">あなたには「中級者向け」がおすすめです</div>
              <p className="text-slate-500 text-sm mb-5 leading-relaxed">
                今の使い方をさらに改善して、<br />精度・効率を一段階引き上げましょう。
              </p>
              <div className="flex gap-3 justify-center">
                <a href="/category/intermediate" className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors">
                  中級者向けを見る →
                </a>
                <button onClick={reset} className="text-slate-400 hover:text-slate-600 text-sm transition-colors">
                  もう一度
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
