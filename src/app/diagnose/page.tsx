'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConsultantCard } from '@/components/consultant/ConsultantCard';
import { Consultant } from '@/types';

type Step = 1 | 2 | 3 | 'result';

interface Answers {
  usage: string;
  concerns: string[];
  budget: number;
}

const USAGE_OPTIONS = [
  { id: 'none', label: 'ほとんど使ったことがない', sub: 'ChatGPTのアカウントもない', level: 'beginner', score: 0 },
  { id: 'tried', label: '少し使ったことがある', sub: '数回試したことはある', level: 'beginner', score: 1 },
  { id: 'weekly', label: '週に1〜2回程度使っている', sub: 'ある程度使いこなしている', level: 'intermediate', score: 2 },
  { id: 'daily', label: 'ほぼ毎日使っている', sub: '仕事でも積極的に活用中', level: 'intermediate', score: 3 },
];

const CONCERN_OPTIONS = [
  { id: 'chatgpt-basics', label: 'ChatGPTの始め方がわからない', icon: '💬', level: 'beginner' },
  { id: 'find-your-way', label: '自分に合う使い方を見つけたい', icon: '🔍', level: 'beginner' },
  { id: 'study-ai', label: '勉強・学習に活用したい', icon: '📚', level: 'beginner' },
  { id: 'job-hunting-ai', label: '就活に役立てたい', icon: '💼', level: 'beginner' },
  { id: 'work-easier', label: '日常の仕事を少し楽にしたい', icon: '⚡', level: 'beginner' },
  { id: 'sns-ai', label: 'SNS・発信に活用したい', icon: '📱', level: 'beginner' },
  { id: 'prompt-improvement', label: 'プロンプトの精度を上げたい', icon: '✏️', level: 'intermediate' },
  { id: 'work-efficiency', label: '作業効率をもっと上げたい', icon: '🚀', level: 'intermediate' },
  { id: 'writing-quality', label: '文章・資料の質を高めたい', icon: '📝', level: 'intermediate' },
  { id: 'sns-operations', label: 'SNS運用を効率化したい', icon: '📊', level: 'intermediate' },
  { id: 'ai-tools', label: 'AIツールの使い分けを知りたい', icon: '🔧', level: 'intermediate' },
  { id: 'template-creation', label: '業務をテンプレート化したい', icon: '📋', level: 'intermediate' },
];

const BUDGET_OPTIONS = [
  { id: 'low', label: '〜¥1,500（30分）', value: 1500 },
  { id: 'mid', label: '〜¥3,000（30〜60分）', value: 3000 },
  { id: 'any', label: 'こだわらない', value: 99999 },
];

function scoreConsultant(c: Consultant, answers: Answers): number {
  let score = 0;
  const usageOption = USAGE_OPTIONS.find((o) => o.id === answers.usage);

  // Level match
  if (usageOption) {
    if (c.level === usageOption.level) score += 40;
    else score += 10;
  }

  // Category match
  answers.concerns.forEach((concern) => {
    if (c.specialties.includes(concern)) score += 25;
  });

  // Budget match (min price)
  const minPrice = Math.min(...c.menus.map((m) => m.price));
  if (minPrice <= answers.budget) score += 20;
  else score -= 10;

  // Boost popular
  if (c.isPopular) score += 5;

  return score;
}

export default function DiagnosePage() {
  const [step, setStep] = useState<Step>(1);
  const [answers, setAnswers] = useState<Answers>({ usage: '', concerns: [], budget: 99999 });
  const [results, setResults] = useState<Consultant[]>([]);
  const [allConsultants, setAllConsultants] = useState<Consultant[]>([]);

  useEffect(() => {
    fetch('/api/consultants')
      .then((res) => res.json())
      .then((data) => {
        if (data.consultants) setAllConsultants(data.consultants);
      })
      .catch(console.error);
  }, []);

  const toggleConcern = (id: string) => {
    setAnswers((prev) => ({
      ...prev,
      concerns: prev.concerns.includes(id)
        ? prev.concerns.filter((c) => c !== id)
        : prev.concerns.length < 3
        ? [...prev.concerns, id]
        : prev.concerns,
    }));
  };

  const handleFinish = () => {
    const scored = allConsultants
      .map((c) => ({ consultant: c, score: scoreConsultant(c, answers) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((s) => s.consultant);
    setResults(scored);
    setStep('result');
  };

  const reset = () => {
    setStep(1);
    setAnswers({ usage: '', concerns: [], budget: 99999 });
    setResults([]);
  };

  const totalSteps = 3;
  const currentStepNum = step === 'result' ? totalSteps : (step as number);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-12">
        {step !== 'result' && (
          <>
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                🤖 AI相性診断
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">
                あなたにぴったりの相談相手を見つけよう
              </h1>
              <p className="text-slate-500 text-sm">3つの質問に答えるだけで、最適な相談相手がわかります</p>
            </div>

            {/* Progress bar */}
            <div className="mb-8">
              <div className="flex justify-between text-xs text-slate-400 mb-2">
                <span>質問 {currentStepNum} / {totalSteps}</span>
                <span>{Math.round((currentStepNum / totalSteps) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(currentStepNum / totalSteps) * 100}%` }}
                />
              </div>
            </div>
          </>
        )}

        {/* Step 1: Usage level */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-2">
              Q1. 今のAI活用状況を教えてください
            </h2>
            <p className="text-slate-500 text-sm mb-5">一番近いものを選んでください</p>
            <div className="space-y-3">
              {USAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setAnswers((p) => ({ ...p, usage: opt.id }))}
                  className={`w-full text-left border-2 rounded-xl p-4 transition-all ${
                    answers.usage === opt.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-800 text-sm">{opt.label}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{opt.sub}</div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                      answers.usage === opt.id ? 'border-blue-500 bg-blue-500' : 'border-slate-200'
                    }`}>
                      {answers.usage === opt.id && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep(2)}
              disabled={!answers.usage}
              className="w-full mt-5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors"
            >
              次の質問へ →
            </button>
          </div>
        )}

        {/* Step 2: Concerns */}
        {step === 2 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-2">
              Q2. 特に困っていること・解決したいことは？
            </h2>
            <p className="text-slate-500 text-sm mb-5">
              当てはまるものをすべて選んでください（最大3つ）
              <span className="ml-2 text-blue-600 font-medium">{answers.concerns.length}/3</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              {CONCERN_OPTIONS.map((opt) => {
                const selected = answers.concerns.includes(opt.id);
                const disabled = !selected && answers.concerns.length >= 3;
                return (
                  <button
                    key={opt.id}
                    onClick={() => toggleConcern(opt.id)}
                    disabled={disabled}
                    className={`text-left border-2 rounded-xl p-3 transition-all ${
                      selected
                        ? opt.level === 'beginner'
                          ? 'border-blue-400 bg-blue-50'
                          : 'border-violet-400 bg-violet-50'
                        : disabled
                        ? 'border-slate-100 opacity-40 cursor-not-allowed'
                        : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{opt.icon}</span>
                      <span className="text-sm font-medium text-slate-700">{opt.label}</span>
                      {selected && (
                        <span className={`ml-auto text-xs font-bold ${opt.level === 'beginner' ? 'text-blue-500' : 'text-violet-500'}`}>
                          ✓
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border-2 border-slate-200 text-slate-600 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-colors"
              >
                ← 戻る
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={answers.concerns.length === 0}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors"
              >
                次へ →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Budget */}
        {step === 3 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-2">
              Q3. 1回あたりの予算はどのくらいですか？
            </h2>
            <p className="text-slate-500 text-sm mb-5">30分コースの料金が目安です</p>
            <div className="space-y-3 mb-5">
              {BUDGET_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setAnswers((p) => ({ ...p, budget: opt.value }))}
                  className={`w-full text-left border-2 rounded-xl p-4 transition-all ${
                    answers.budget === opt.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">{opt.label}</span>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      answers.budget === opt.value ? 'border-blue-500 bg-blue-500' : 'border-slate-200'
                    }`}>
                      {answers.budget === opt.value && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 border-2 border-slate-200 text-slate-600 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-colors"
              >
                ← 戻る
              </button>
              <button
                onClick={handleFinish}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-colors"
              >
                結果を見る ✨
              </button>
            </div>
          </div>
        )}

        {/* Results */}
        {step === 'result' && (
          <div>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                🎯
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">
                あなたにおすすめの相談相手
              </h2>
              <p className="text-slate-500 text-sm">
                回答内容をもとに、相性の高い順に3名をご紹介します
              </p>
            </div>

            <div className="space-y-4 mb-8">
              {results.map((c, i) => (
                <div key={c.id} className="relative">
                  {i === 0 && (
                    <div className="absolute -top-3 left-4 z-10">
                      <span className="bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">
                        🏆 最もおすすめ
                      </span>
                    </div>
                  )}
                  <ConsultantCard consultant={c} />
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/consultants"
                className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-colors"
              >
                全員の相談相手を見る
              </Link>
              <button
                onClick={reset}
                className="flex-1 border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-semibold py-3 rounded-xl transition-colors"
              >
                もう一度診断する
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
