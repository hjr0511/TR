import React, { useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, AlertCircle } from 'lucide-react';
import { BUILDER_PARTS, COMPONENT_DETAILS } from '../data/curriculum';
import { CircuitComponentId } from '../types/transformer';

interface SlotGeometry {
  id: CircuitComponentId;
  x: number;
  y: number;
  w: number;
  h: number;
  slotLabel: string;
}

const SLOTS: SlotGeometry[] = [
  { id: 'R1', x: 132, y: 120, w: 74, h: 56, slotLabel: '一次串聯 1' },
  { id: 'X1', x: 220, y: 120, w: 80, h: 56, slotLabel: '一次串聯 2' },
  { id: 'Ge', x: 274, y: 204, w: 60, h: 94, slotLabel: '鐵心並聯左' },
  { id: 'Bm', x: 346, y: 204, w: 60, h: 94, slotLabel: '鐵心並聯右' },
  { id: 'ideal', x: 424, y: 162, w: 130, h: 158, slotLabel: '中央轉換核心' },
  { id: 'R2', x: 602, y: 120, w: 74, h: 56, slotLabel: '二次串聯 1' },
  { id: 'X2', x: 690, y: 120, w: 80, h: 56, slotLabel: '二次串聯 2' },
  { id: 'load', x: 822, y: 170, w: 76, h: 146, slotLabel: '輸出開關與負載' },
];

function renderPlacedSymbol(id: CircuitComponentId): React.ReactNode {
  switch (id) {
    case 'R1':
      return (
        <g>
          <path
            d="M 136 148 l 6 0 l 4 -11 l 8 22 l 8 -22 l 8 22 l 8 -22 l 8 22 l 4 -11 l 10 0"
            fill="none"
            stroke="#b45309"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-stroke-draw"
          />
          <text x="169" y="132" textAnchor="middle" fill="#92400e" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
            R₁
          </text>
        </g>
      );
    case 'X1':
      return (
        <g>
          <path
            d="M 224 148 c 0 -14 18 -14 18 0 c 0 7 -6 7 -6 0 c 0 -14 22 -14 22 0 c 0 7 -6 7 -6 0 c 0 -14 22 -14 22 0 c 0 7 -6 7 -6 0 c 0 -14 18 -14 18 0"
            fill="none"
            stroke="#b45309"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-stroke-draw"
          />
          <text x="260" y="132" textAnchor="middle" fill="#92400e" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
            X₁
          </text>
        </g>
      );
    case 'Ge':
      return (
        <g>
          <path d="M 308 192 L 308 224 M 308 278 L 308 304" fill="none" stroke="#0f766e" strokeWidth="2.1" />
          <path
            d="M 308 224 l 0 5 l -9 4 l 18 7 l -18 7 l 18 7 l -18 7 l 18 7 l -9 4 l 0 6"
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-stroke-draw"
          />
          <text x="290" y="256" textAnchor="end" fill="#0f766e" fontSize="13.5" fontStyle="italic" fontWeight="700" className="font-math">
            Gₑ
          </text>
        </g>
      );
    case 'Bm':
      return (
        <g>
          <path d="M 376 192 L 376 224 M 376 276 L 376 304" fill="none" stroke="#0f766e" strokeWidth="2.1" />
          <path
            d="M 376 224 c 13 0 13 15 0 15 c -6 0 -6 -4 0 -4 c 13 0 13 16 0 16 c -6 0 -6 -4 0 -4 c 13 0 13 16 0 16 c -6 0 -6 -4 0 -4 c 13 0 13 15 0 15"
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-stroke-draw"
          />
          <text x="362" y="256" textAnchor="end" fill="#0f766e" fontSize="13.5" fontStyle="italic" fontWeight="700" className="font-math">
            Bₘ
          </text>
        </g>
      );
    case 'ideal':
      return (
        <g>
          <path d="M 426 148 L 466 148 L 466 206 M 466 278 L 466 332 L 426 332" fill="none" stroke="#1d4ed8" strokeWidth="2.2" />
          <path
            d="M 466 206 c 15 0 15 20 0 20 c -7 0 -7 -6 0 -6 c 15 0 15 22 0 22 c -7 0 -7 -6 0 -6 c 15 0 15 22 0 22 c -7 0 -7 -6 0 -6 c 15 0 15 20 0 20"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="2.4"
            className="animate-stroke-draw"
          />
          <line x1="485" y1="196" x2="485" y2="290" stroke="#1e3a8a" strokeWidth="2.6" />
          <line x1="493" y1="196" x2="493" y2="290" stroke="#1e3a8a" strokeWidth="2.6" />
          <path
            d="M 512 206 c -15 0 -15 20 0 20 c 7 0 7 -6 0 -6 c -15 0 -15 22 0 22 c 7 0 7 -6 0 -6 c -15 0 -15 22 0 22 c 7 0 7 -6 0 -6 c -15 0 -15 20 0 20"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="2.4"
            className="animate-stroke-draw"
          />
          <path d="M 512 206 L 512 148 L 558 148 M 512 278 L 512 332 L 558 332" fill="none" stroke="#1d4ed8" strokeWidth="2.2" />
          <text x="438" y="246" textAnchor="middle" fill="#1e3a8a" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
            E₁
          </text>
          <text x="540" y="246" textAnchor="middle" fill="#1e3a8a" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
            E₂
          </text>
          <text x="456" y="312" textAnchor="middle" fill="#1e3a8a" fontSize="12.5" fontStyle="italic" className="font-math">
            N₁
          </text>
          <text x="522" y="312" textAnchor="middle" fill="#1e3a8a" fontSize="12.5" fontStyle="italic" className="font-math">
            N₂
          </text>
        </g>
      );
    case 'R2':
      return (
        <g>
          <path
            d="M 608 148 l 6 0 l 4 -11 l 8 22 l 8 -22 l 8 22 l 8 -22 l 8 22 l 4 -11 l 10 0"
            fill="none"
            stroke="#b45309"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-stroke-draw"
          />
          <text x="640" y="132" textAnchor="middle" fill="#92400e" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
            R₂
          </text>
        </g>
      );
    case 'X2':
      return (
        <g>
          <path
            d="M 696 148 c 0 -14 18 -14 18 0 c 0 7 -6 7 -6 0 c 0 -14 22 -14 22 0 c 0 7 -6 7 -6 0 c 0 -14 22 -14 22 0 c 0 7 -6 7 -6 0 c 0 -14 18 -14 18 0"
            fill="none"
            stroke="#b45309"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-stroke-draw"
          />
          <text x="732" y="132" textAnchor="middle" fill="#92400e" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
            X₂
          </text>
        </g>
      );
    case 'load':
      return (
        <g>
          <path d="M 806 148 L 860 148 L 860 184 M 860 220 L 860 242 M 860 304 L 860 332 L 806 332" fill="none" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="860" cy="184" r="3.4" fill="#fff" stroke="#0f172a" strokeWidth="2" />
          <circle cx="860" cy="220" r="3.4" fill="#fff" stroke="#0f172a" strokeWidth="2" />
          <line x1="860" y1="220" x2="860" y2="184" stroke="#059669" strokeWidth="2.6" />
          <text x="878" y="206" fill="#047857" fontSize="13.5" fontStyle="italic" fontWeight="700" className="font-math">
            S
          </text>
          <rect x="844" y="242" width="32" height="62" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <text x="860" y="268" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">
            負
          </text>
          <text x="860" y="288" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">
            載
          </text>
          <text x="835" y="278" textAnchor="end" fill="#334155" fontSize="13" fontStyle="italic" className="font-math">
            Z_L
          </text>
        </g>
      );
  }
}

export const CircuitBuilderGame: React.FC<{ onCompletedSwitchToExplore?: () => void }> = ({
  onCompletedSwitchToExplore,
}) => {
  const [placed, setPlaced] = useState<Set<CircuitComponentId>>(new Set());
  const [selectedPart, setSelectedPart] = useState<CircuitComponentId | null>('ideal');
  const [draggingPart, setDraggingPart] = useState<CircuitComponentId | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<CircuitComponentId | null>(null);
  const [showSlotHints, setShowSlotHints] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'info' | 'success' | 'error';
    title: string;
    message: string;
  }>({
    type: 'info',
    title: '開始動手畫出等效電路',
    message: '先在下方元件盤點選（或拖曳）一個元件，再點擊圖紙上對應的虛線空位即可畫上。建議從中央的「理想變壓器核心」開始！',
  });

  // Deterministic shuffled display order so it's a real learning challenge
  const orderedParts = useMemo(
    () => [
      BUILDER_PARTS[4], // ideal
      BUILDER_PARTS[2], // Ge
      BUILDER_PARTS[0], // R1
      BUILDER_PARTS[6], // X2
      BUILDER_PARTS[3], // Bm
      BUILDER_PARTS[1], // X1
      BUILDER_PARTS[5], // R2
      BUILDER_PARTS[7], // load
    ],
    []
  );

  const isComplete = placed.size === SLOTS.length;

  const attemptPlace = (partId: CircuitComponentId, targetSlotId: CircuitComponentId) => {
    if (placed.has(targetSlotId)) return;

    const partDef = BUILDER_PARTS.find((p) => p.id === partId);
    if (!partDef) return;

    if (partId === targetSlotId) {
      const nextPlaced = new Set(placed);
      nextPlaced.add(partId);
      setPlaced(nextPlaced);

      const detail = COMPONENT_DETAILS[partId];
      // Auto-select next unplaced part for smooth click-click workflow
      const nextRemaining = orderedParts.find((p) => !nextPlaced.has(p.id));
      setSelectedPart(nextRemaining ? nextRemaining.id : null);

      if (nextPlaced.size === SLOTS.length) {
        setFeedback({
          type: 'success',
          title: '太棒了！你已完整畫出實際變壓器等效電路（圖 13-15）',
          message:
            '所有 8 個核心元件都在正確位置上，現在電路已經通電導通！你可以重設再練一次，或直接進入「電路互動探索」調整參數。',
        });
      } else {
        setFeedback({
          type: 'success',
          title: `正確填入 ${detail.symbol}（${detail.name}）`,
          message: `${detail.physicalMeaning} 關鍵公式：${detail.formula}`,
        });
      }
    } else {
      setFeedback({
        type: 'error',
        title: `位置不對喔！再想想 ${partDef.symbol} 的角色`,
        message: partDef.wrongSlotFeedback,
      });
    }
  };

  const handleReset = () => {
    setPlaced(new Set());
    setSelectedPart('ideal');
    setShowSlotHints(false);
    setFeedback({
      type: 'info',
      title: '已清空畫布',
      message: '請依序將 8 個等效電路元件放入正確的串聯或並聯位置。',
    });
  };

  const activePartDef = selectedPart ? BUILDER_PARTS.find((p) => p.id === selectedPart) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Blueprint Drafting Stage (8 cols) */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-semibold text-slate-900">動手組裝畫布</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-600 font-mono-tabular">
              進度 {placed.size} / {SLOTS.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSlotHints((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showSlotHints
                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {showSlotHints ? '隱藏位置提示' : '顯示位置提示'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              清空重畫
            </button>
          </div>
        </div>

        {/* SVG Blueprint Canvas */}
        <div className="drafting-grid p-4 sm:p-6">
          <svg
            viewBox="15 95 900 285"
            className="w-full h-auto select-none"
            role="application"
            aria-label="互動式變壓器等效電路組裝畫布"
          >
            {/* Base Wire Skeleton */}
            <g stroke="#94a3b8" strokeWidth="2" strokeDasharray={isComplete ? undefined : '5 4'} fill="none">
              <path d="M 64 148 L 136 148 M 200 148 L 224 148 M 296 148 L 426 148" />
              <path d="M 64 332 L 426 332" />
              <path d="M 342 148 L 342 192 M 308 192 L 376 192 M 308 304 L 376 304 M 342 304 L 342 332" />
              <path d="M 558 148 L 608 148 M 672 148 L 696 148 M 768 148 L 806 148" />
              <path d="M 558 332 L 806 332" />
            </g>

            {/* Fixed terminal markers V1 & V2 */}
            <circle cx="64" cy="148" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="64" cy="332" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <text x="44" y="245" textAnchor="middle" fill="#0f172a" fontSize="15" fontStyle="italic" fontWeight="600" className="font-math">
              V₁
            </text>
            <circle cx="806" cy="148" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="806" cy="332" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <text x="790" y="245" textAnchor="middle" fill="#0f172a" fontSize="15" fontStyle="italic" fontWeight="600" className="font-math">
              V₂
            </text>
            <circle cx="342" cy="148" r="3.4" fill="#475569" />
            <circle cx="342" cy="332" r="3.4" fill="#475569" />

            {/* Side captions */}
            <text x="265" y="362" textAnchor="middle" fill="#64748b" fontSize="12.5" fontWeight="500">
              一次側區域
            </text>
            <text x="686" y="362" textAnchor="middle" fill="#64748b" fontSize="12.5" fontWeight="500">
              二次側區域
            </text>

            {/* Interactive Drop/Click Slots */}
            {SLOTS.map((slot) => {
              const isPlaced = placed.has(slot.id);
              const isHover = hoveredSlot === slot.id;
              const canDrop = Boolean(selectedPart || draggingPart) && !isPlaced;

              if (isPlaced) {
                return <g key={slot.id}>{renderPlacedSymbol(slot.id)}</g>;
              }

              return (
                <g
                  key={slot.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`空位：${slot.slotLabel}`}
                  onClick={() => {
                    if (selectedPart) {
                      attemptPlace(selectedPart, slot.id);
                    }
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && selectedPart) {
                      e.preventDefault();
                      attemptPlace(selectedPart, slot.id);
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setHoveredSlot(slot.id);
                  }}
                  onDragLeave={() => setHoveredSlot(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setHoveredSlot(null);
                    const partId = (e.dataTransfer.getData('text/plain') || draggingPart) as CircuitComponentId;
                    if (partId) {
                      attemptPlace(partId, slot.id);
                    }
                    setDraggingPart(null);
                  }}
                  onMouseEnter={() => setHoveredSlot(slot.id)}
                  onMouseLeave={() => setHoveredSlot(null)}
                  className={canDrop ? 'cursor-pointer focus:outline-none' : 'focus:outline-none'}
                >
                  <rect
                    x={slot.x}
                    y={slot.y}
                    width={slot.w}
                    height={slot.h}
                    rx="8"
                    fill={isHover && canDrop ? '#eff6ff' : '#f8fafc'}
                    fillOpacity="0.92"
                    stroke={isHover && canDrop ? '#2563eb' : '#94a3b8'}
                    strokeWidth={isHover && canDrop ? '2.2' : '1.6'}
                    strokeDasharray="6 4"
                  />
                  <text
                    x={slot.x + slot.w / 2}
                    y={slot.y + slot.h / 2 - (showSlotHints ? 4 : 0)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isHover && canDrop ? '#1d4ed8' : '#64748b'}
                    fontSize="12"
                    fontWeight="600"
                  >
                    {showSlotHints ? slot.slotLabel : '?'}
                  </text>
                  {showSlotHints && (
                    <text
                      x={slot.x + slot.w / 2}
                      y={slot.y + slot.h / 2 + 13}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="10.5"
                    >
                      點擊填入
                    </text>
                  )}
                </g>
              );
            })}

            {/* Live energized animation once all 8 parts are placed */}
            {isComplete && (
              <g>
                <path
                  d="M 68 148 L 466 148 L 466 332 L 68 332"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.4"
                  strokeOpacity="0.45"
                  className="animate-current-flow"
                />
                <path
                  d="M 512 148 L 860 148 L 860 332 L 512 332"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.4"
                  strokeOpacity="0.45"
                  className="animate-current-flow"
                />
              </g>
            )}
          </svg>
        </div>

        {/* Component Tray below canvas */}
        <div className="px-5 py-4 border-t border-slate-200 bg-slate-50/50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              元件工具盤（點擊選取或直接拖曳至上方圖紙）
            </h3>
            <span className="text-xs text-slate-500">
              尚餘 {SLOTS.length - placed.size} 個元件
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {orderedParts.map((part) => {
              const isPlaced = placed.has(part.id);
              const isSelected = selectedPart === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  disabled={isPlaced}
                  draggable={!isPlaced}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', part.id);
                    setDraggingPart(part.id);
                    setSelectedPart(part.id);
                  }}
                  onDragEnd={() => {
                    setDraggingPart(null);
                    setHoveredSlot(null);
                  }}
                  onClick={() => setSelectedPart(part.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-all ${
                    isPlaced
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800 opacity-65 cursor-default'
                      : isSelected
                      ? 'bg-blue-600 border-blue-700 text-white shadow-sm cursor-grab active:cursor-grabbing'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-blue-50/40 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-bold font-math italic leading-tight ${
                        isSelected ? 'text-white' : isPlaced ? 'text-emerald-800' : 'text-slate-900'
                      }`}
                    >
                      {part.symbol}
                    </div>
                    <div
                      className={`text-xs truncate mt-0.5 ${
                        isSelected ? 'text-blue-100' : isPlaced ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {part.label}
                    </div>
                  </div>
                  {isPlaced && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Pedagogical Feedback & Hint Deck (4 cols) */}
      <div className="lg:col-span-4 space-y-4">
        <div
          className={`p-5 rounded-xl border ${
            feedback.type === 'success'
              ? 'bg-emerald-50/70 border-emerald-200'
              : feedback.type === 'error'
              ? 'bg-rose-50/70 border-rose-200'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === 'success' && (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            )}
            {feedback.type === 'error' && (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 leading-snug">{feedback.title}</h3>
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{feedback.message}</p>
            </div>
          </div>
          {isComplete && onCompletedSwitchToExplore && (
            <button
              type="button"
              onClick={onCompletedSwitchToExplore}
              className="mt-4 w-full px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              前往「電路互動探索」調整參數
            </button>
          )}
        </div>

        {activePartDef && !isComplete && (
          <div className="p-5 bg-white border border-slate-200 rounded-xl">
            <div className="text-xs font-medium text-slate-500">目前選取元件</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl font-bold font-math italic text-blue-700">
                {activePartDef.symbol}
              </span>
              <span className="text-sm font-semibold text-slate-900">{activePartDef.label}</span>
            </div>
            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{activePartDef.hint}</p>
          </div>
        )}

        <div className="p-5 bg-white border border-slate-200 rounded-xl">
          <h4 className="text-sm font-semibold text-slate-900">記憶口訣：三層畫法</h4>
          <ol className="mt-3 space-y-2.5 text-sm text-slate-600 leading-relaxed">
            <li>
              <span className="font-semibold text-slate-900">1. 中央定心：</span>
              先擺「理想變壓器（N₁ : N₂）」區隔一次側與二次側。
            </li>
            <li>
              <span className="font-semibold text-slate-900">2. 左右對稱串聯：</span>
              一次側串聯 R₁、X₁；二次側對稱串聯 R₂、X₂ 並接開關負載。
            </li>
            <li>
              <span className="font-semibold text-slate-900">3. 鐵心支路並聯：</span>
              Gₑ（鐵損）與 Bₘ（磁化）並聯在理想變壓器前端。
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};
