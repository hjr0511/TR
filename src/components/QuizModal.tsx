import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, X, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/curriculum';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STORAGE_KEY = 'transformer_quiz_best_score_v1';

export const QuizModal: React.FC<QuizModalProps> = ({ isOpen, onClose }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [bestScore, setBestScore] = useState<number | null>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved !== null ? Number(saved) : null;
    } catch {
      return null;
    }
  });

  const total = QUIZ_QUESTIONS.length;
  const question = QUIZ_QUESTIONS[currentIdx];
  const chosenIndex = answers[question.id];
  const isAnswered = chosenIndex !== undefined;

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const isFinished = answeredCount === total;

  useEffect(() => {
    if (isFinished) {
      setBestScore((prev) => {
        const nextBest = prev === null ? correctCount : Math.max(prev, correctCount);
        try {
          window.localStorage.setItem(STORAGE_KEY, String(nextBest));
        } catch {
          // Ignore storage quota errors
        }
        return nextBest;
      });
    }
  }, [isFinished, correctCount]);

  if (!isOpen) return null;

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered) return;
    setAnswers((prev) => ({ ...prev, [question.id]: optionIdx }));
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIdx(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="quiz-modal-title" className="text-base font-bold text-slate-900">
              變壓器等效電路 · 隨堂練習
            </h2>
            <div className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
              第 {currentIdx + 1} / {total} 題
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              目前答對 {correctCount} 題
              {bestScore !== null && (
                <>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  歷史最高 {bestScore} / {total}
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉隨堂練習"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Question Step Dots */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
          {QUIZ_QUESTIONS.map((q, idx) => {
            const ans = answers[q.id];
            const isCurr = idx === currentIdx;
            const correct = ans !== undefined && ans === q.correctIndex;
            const wrong = ans !== undefined && ans !== q.correctIndex;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`px-3 py-1 text-xs font-mono-tabular font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCurr
                    ? 'bg-slate-900 text-white border-slate-900'
                    : correct
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : wrong
                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Q{idx + 1}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <div className="text-xs font-medium text-blue-700">{question.sourceLabel}</div>
            <h3 className="mt-1.5 text-base font-semibold text-slate-900 leading-relaxed">
              {question.question}
            </h3>
          </div>

          <div className="space-y-2.5">
            {question.options.map((opt, idx) => {
              const isSelected = chosenIndex === idx;
              const isRight = idx === question.correctIndex;
              let btnClass =
                'bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-blue-50/40';
              if (isAnswered) {
                if (isRight) {
                  btnClass = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                } else if (isSelected && !isRight) {
                  btnClass = 'bg-rose-50 border-rose-400 text-rose-950';
                } else {
                  btnClass = 'bg-slate-50 border-slate-200 text-slate-400';
                }
              }

              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left rounded-lg border transition-colors ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${btnClass}`}
                >
                  <div className="flex items-start gap-3 text-sm">
                    <span className="font-mono-tabular font-semibold shrink-0">({opt.label})</span>
                    <span>{opt.text}</span>
                  </div>
                  {isAnswered && isRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  {isAnswered && isSelected && !isRight && (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 animate-fade-slide">
              <div className="text-xs font-semibold text-slate-900">
                {chosenIndex === question.correctIndex ? '答對了 · 觀念解析' : '再複習一下 · 正解解析'}
              </div>
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                {question.explanation}
              </p>
            </div>
          )}

          {isFinished && (
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-blue-950">
                  全部題目完成！總分 {correctCount} / {total} 題
                </div>
                <div className="text-xs text-blue-800 mt-0.5">
                  {correctCount === total
                    ? '滿分通過！你已經完全掌握變壓器等效電路、阻抗折算與相量圖核心觀念。'
                    : '建議回到對應分頁再複習一次答錯的元件與相量關係。'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-900 bg-white border border-blue-300 rounded-lg hover:bg-blue-100 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重新測驗
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-200 bg-slate-50/70">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            上一題
          </button>
          <div className="flex items-center gap-2">
            {currentIdx < total - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(total - 1, i + 1))}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                下一題
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                完成並返回教學
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
