import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Power,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { CircuitBuilderGame } from './components/CircuitBuilderGame';
import { CircuitSimplificationView } from './components/CircuitSimplificationView';
import { EquivalentCircuitSvg } from './components/EquivalentCircuitSvg';
import { LoadStateExplainer } from './components/LoadStateExplainer';
import { PhasorDiagramView } from './components/PhasorDiagramView';
import { QuizModal } from './components/QuizModal';
import { TextbookRefDrawer } from './components/TextbookRefDrawer';
import { COMPONENT_DETAILS, DRAWING_STEPS } from './data/curriculum';
import {
  CircuitComponentId,
  DrawSubMode,
  LoadType,
  TransformerParams,
  WorkspaceTab,
} from './types/transformer';
import { DEFAULT_TRANSFORMER_PARAMS, solveTransformer } from './utils/transformerMath';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('draw');
  const [drawSubMode, setDrawSubMode] = useState<DrawSubMode>('guided');

  // Step-by-step guided drawing state (1..6)
  const [drawStep, setDrawStep] = useState<number>(6);
  const [isAutoDrawing, setIsAutoDrawing] = useState<boolean>(false);
  const [showZoneLabels, setShowZoneLabels] = useState<boolean>(true);
  const [showCurrentFlow, setShowCurrentFlow] = useState<boolean>(true);

  // Interactive circuit simulation state
  const [params, setParams] = useState<TransformerParams>(DEFAULT_TRANSFORMER_PARAMS);
  const [selectedComponent, setSelectedComponent] = useState<CircuitComponentId>('Ge');
  const [showAdvancedParams, setShowAdvancedParams] = useState<boolean>(false);

  // Overlays
  const [quizOpen, setQuizOpen] = useState<boolean>(false);
  const [refOpen, setRefOpen] = useState<boolean>(false);

  const solution = useMemo(() => solveTransformer(params), [params]);

  // Auto-advance guided circuit drawing
  useEffect(() => {
    if (!isAutoDrawing) return;
    const timer = window.setInterval(() => {
      setDrawStep((prev) => {
        if (prev >= 6) {
          setIsAutoDrawing(false);
          return 6;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isAutoDrawing]);

  const currentDrawInfo = DRAWING_STEPS[drawStep - 1];
  const activeComponentInfo = COMPONENT_DETAILS[selectedComponent];

  const handleToggleAutoDraw = () => {
    if (isAutoDrawing) {
      setIsAutoDrawing(false);
    } else {
      if (drawStep >= 6) setDrawStep(1);
      setIsAutoDrawing(true);
    }
  };

  const handleSelectCircuitPart = (id: CircuitComponentId) => {
    setSelectedComponent(id);
  };

  const handleToggleSwitch = () => {
    setParams((prev) => ({ ...prev, switchClosed: !prev.switchClosed }));
  };

  const updateParam = <K extends keyof TransformerParams>(
    key: K,
    value: TransformerParams[K]
  ) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('draw')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            變壓器等效電路教學室
          </button>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="主教學模組"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                { id: 'draw', label: '逐步繪製' },
                { id: 'explore', label: '電路互動探索' },
                { id: 'simplify', label: '等效整合簡化' },
                { id: 'phasor', label: '相量圖 16 步' },
              ] as { id: WorkspaceTab; label: string }[]
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-slate-900 border-blue-600 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              隨堂練習
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-1 overflow-x-auto bg-white">
          {(
            [
              { id: 'draw', label: '逐步繪製' },
              { id: 'explore', label: '電路探索' },
              { id: 'simplify', label: '整合簡化' },
              { id: 'phasor', label: '相量圖' },
            ] as { id: WorkspaceTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Compact Workspace Title & Mode Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {activeTab === 'draw' && '實際變壓器等效電路繪製教學'}
              {activeTab === 'explore' && '等效電路互動探索與即時模擬'}
              {activeTab === 'simplify' && '等效電路的整合折算與簡化'}
              {activeTab === 'phasor' && '實際變壓器 16 步相量圖解析'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {activeTab === 'draw' &&
                '對應課本圖 13-15 · 可分段示範畫出四大功能區塊，或切換為動手組裝模式練習'}
              {activeTab === 'explore' &&
                '調整輸入電壓、匝數比與負載條件，點擊圖上開關 S 或任意元件觀察電流與損耗變化'}
              {activeTab === 'simplify' &&
                '對照原始電路、二次側併入一次側與 L 型近似簡化，即時驗證 a 與 a² 換算關係'}
              {activeTab === 'phasor' &&
                '對應課本圖 13-16 · 依序拆解 V₂ → E₂ → φ → I₀ → I₁ → V₁ 的 16 步向量合成'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activeTab === 'draw' && (
              <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
                <button
                  type="button"
                  onClick={() => setDrawSubMode('guided')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    drawSubMode === 'guided'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  教學逐步畫圖
                </button>
                <button
                  type="button"
                  onClick={() => setDrawSubMode('builder')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    drawSubMode === 'builder'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  動手組裝挑戰
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setRefOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-600" />
              課本原圖對照
            </button>
          </div>
        </div>

        {/* ======================================================
            TAB 1: STEP-BY-STEP DRAWING & HANDS-ON BUILDER
            ====================================================== */}
        {activeTab === 'draw' && drawSubMode === 'guided' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Dominant Drafting Canvas + No-Load/Loaded Explainer (8 cols) */}
            <div className="lg:col-span-8 space-y-5">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {/* Drafting controls header */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
                  <div className="flex items-center gap-2.5 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900 text-sm">
                      圖 13-15 繪製示範
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">步驟 {drawStep} / 6</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={showZoneLabels}
                        onChange={(e) => setShowZoneLabels(e.target.checked)}
                        className="accent-blue-600 rounded"
                      />
                      顯示課本四色區塊
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={showCurrentFlow}
                        onChange={(e) => setShowCurrentFlow(e.target.checked)}
                        className="accent-blue-600 rounded"
                      />
                      電流流動動畫
                    </label>
                  </div>
                </div>

                {/* Interactive SVG Schematic Stage */}
                <div className="drafting-grid p-3 sm:p-6">
                  <EquivalentCircuitSvg
                    visibleStep={drawStep}
                    showZoneLabels={showZoneLabels}
                    showCurrentFlow={showCurrentFlow}
                    showLiveValues={false}
                    selectedComponent={selectedComponent}
                    onSelectComponent={handleSelectCircuitPart}
                    onToggleSwitch={drawStep >= 5 ? handleToggleSwitch : undefined}
                    params={params}
                    solution={solution}
                  />
                </div>

                {/* Playback & Step Scrubber Footer */}
                <div className="px-5 py-4 border-t border-slate-200 bg-slate-50/60 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAutoDrawing(false);
                          setDrawStep((s) => Math.max(1, s - 1));
                        }}
                        disabled={drawStep <= 1}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <SkipBack className="w-3.5 h-3.5" />
                        上一步
                      </button>
                      <button
                        type="button"
                        onClick={handleToggleAutoDraw}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {isAutoDrawing ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        {isAutoDrawing ? '暫停示範' : '自動逐步繪製'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAutoDrawing(false);
                          setDrawStep((s) => Math.min(6, s + 1));
                        }}
                        disabled={drawStep >= 6}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        下一步
                        <SkipForward className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAutoDrawing(false);
                          setDrawStep(1);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        重畫
                      </button>
                    </div>

                    {drawStep >= 5 && (
                      <button
                        type="button"
                        onClick={handleToggleSwitch}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          params.switchClosed
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        開關 S：{params.switchClosed ? '閉合（有載）' : '打開（無載）'}
                      </button>
                    )}
                  </div>

                  {/* 6 Step Selector Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5">
                    {DRAWING_STEPS.map((st) => {
                      const active = st.step === drawStep;
                      const done = st.step < drawStep;
                      return (
                        <button
                          key={st.step}
                          type="button"
                          onClick={() => {
                            setIsAutoDrawing(false);
                            setDrawStep(st.step);
                            if (st.componentsAdded[0]) {
                              setSelectedComponent(st.componentsAdded[0]);
                            }
                          }}
                          className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : done
                              ? 'bg-blue-50/70 text-blue-900 border-blue-200 hover:bg-blue-100/70'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="text-[11px] font-mono-tabular opacity-75">
                            步驟 {st.step}
                          </div>
                          <div className="text-xs font-semibold truncate mt-0.5">{st.title}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {drawStep >= 5 && (
                <LoadStateExplainer
                  switchClosed={params.switchClosed}
                  onToggleSwitch={handleToggleSwitch}
                  solution={solution}
                  turnsRatio={params.turnsRatio}
                />
              )}
            </div>

            {/* Right Concept & Component Explanation Deck (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              {/* Current Step Guide Card */}
              <div className="p-5 bg-white border border-slate-200 rounded-xl">
                <div className="text-xs font-medium text-blue-700">
                  {currentDrawInfo.subtitle}
                </div>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {currentDrawInfo.title}
                </h2>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {currentDrawInfo.description}
                </p>
                <div className="mt-4 px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-lg">
                  <div className="text-[11px] text-slate-500">核心公式</div>
                  <div className="mt-0.5 text-sm font-semibold font-mono-tabular text-slate-900">
                    {currentDrawInfo.keyFormula}
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                  {currentDrawInfo.drawingTip}
                </p>
              </div>

              {/* Clicked Component Deep-Dive Card */}
              <div className="p-5 bg-white border border-slate-200 rounded-xl">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>元件物理意義（點擊圖上元件切換）</span>
                  <span>{activeComponentInfo.zoneName}</span>
                </div>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-xl font-bold font-math italic text-slate-900">
                    {activeComponentInfo.symbol}
                  </span>
                  <span className="text-sm font-semibold text-slate-800">
                    {activeComponentInfo.name}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {activeComponentInfo.physicalMeaning}
                </p>
                <div className="mt-3 px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-lg text-xs font-mono-tabular text-slate-800">
                  {activeComponentInfo.formula}
                </div>
                <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                  重點：{activeComponentInfo.keyNote}
                </p>
              </div>

              {/* CTA to Hands-on Practice */}
              <div className="p-4 bg-slate-900 text-white rounded-xl flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">看懂畫法了嗎？</div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    試著把 8 個元件自己擺上圖紙吧
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawSubMode('builder')}
                  className="px-3.5 py-2 text-xs font-semibold bg-white text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  開始動手畫
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'draw' && drawSubMode === 'builder' && (
          <CircuitBuilderGame onCompletedSwitchToExplore={() => setActiveTab('explore')} />
        )}

        {/* ======================================================
            TAB 2: LIVE INTERACTIVE CIRCUIT SIMULATOR
            ====================================================== */}
        {activeTab === 'explore' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Live Schematic + Live Metrics Strip (8 cols) */}
              <div className="lg:col-span-8 space-y-5">
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
                    <div className="text-sm font-semibold text-slate-900">
                      即時等效電路模擬（直接點擊開關 S 或任意元件）
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleSwitch}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        params.switchClosed
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      {params.switchClosed ? '有載運轉（S 閉合）' : '無載開路（S 切斷）'}
                    </button>
                  </div>

                  <div className="drafting-grid p-3 sm:p-5">
                    <EquivalentCircuitSvg
                      visibleStep={6}
                      showZoneLabels={false}
                      showCurrentFlow={true}
                      showLiveValues={true}
                      selectedComponent={selectedComponent}
                      onSelectComponent={handleSelectCircuitPart}
                      onToggleSwitch={handleToggleSwitch}
                      params={params}
                      solution={solution}
                    />
                  </div>
                </div>

                {/* Interactive No-Load vs Loaded Current Explainer */}
                <LoadStateExplainer
                  switchClosed={params.switchClosed}
                  onToggleSwitch={handleToggleSwitch}
                  solution={solution}
                  turnsRatio={params.turnsRatio}
                />

                {/* 4-column KPI Metrics Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-4 bg-white border border-slate-200 rounded-xl">
                    <div className="text-xs text-slate-500">二次端電壓 V₂</div>
                    <div className="mt-1 text-xl font-bold font-mono-tabular text-slate-900">
                      {solution.v2Mag.toFixed(1)}{' '}
                      <span className="text-xs font-normal text-slate-500">V</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
                      VR = {solution.voltageRegulation.toFixed(2)}%
                    </div>
                  </div>
                  <div className="p-4 bg-white border border-slate-200 rounded-xl">
                    <div className="text-xs text-slate-500">一次 / 二次電流</div>
                    <div className="mt-1 text-xl font-bold font-mono-tabular text-emerald-700">
                      {solution.i1Mag.toFixed(2)} / {solution.i2Mag.toFixed(2)}{' '}
                      <span className="text-xs font-normal text-slate-500">A</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
                      激磁 I₀ = {solution.i0Mag.toFixed(2)} A
                    </div>
                  </div>
                  <div className="p-4 bg-white border border-slate-200 rounded-xl">
                    <div className="text-xs text-slate-500">鐵損 Pᵢ / 銅損 P_c</div>
                    <div className="mt-1 text-xl font-bold font-mono-tabular text-amber-700">
                      {solution.pCore.toFixed(0)} / {solution.pCopperTotal.toFixed(0)}{' '}
                      <span className="text-xs font-normal text-slate-500">W</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
                      固定損 / 可變損
                    </div>
                  </div>
                  <div className="p-4 bg-white border border-slate-200 rounded-xl">
                    <div className="text-xs text-slate-500">運轉效率 η</div>
                    <div className="mt-1 text-xl font-bold font-mono-tabular text-blue-700">
                      {params.switchClosed ? `${solution.efficiency.toFixed(1)}%` : '0.0%'}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
                      輸出 P_o = {solution.pOut.toFixed(0)} W
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Interactive Sliders & Inspector (4 cols) */}
              <div className="lg:col-span-4 space-y-4">
                <div className="p-5 bg-white border border-slate-200 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">電源與負載參數控制</h2>
                    <button
                      type="button"
                      onClick={() => setParams(DEFAULT_TRANSFORMER_PARAMS)}
                      className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      重設預設值
                    </button>
                  </div>

                  {/* V1 Slider */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label htmlFor="v1-slider" className="font-medium text-slate-700">
                        一次輸入電壓 V₁
                      </label>
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        {params.v1} V
                      </span>
                    </div>
                    <input
                      id="v1-slider"
                      type="range"
                      min="110"
                      max="440"
                      step="10"
                      value={params.v1}
                      onChange={(e) => updateParam('v1', Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  {/* Turns Ratio a Slider */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label htmlFor="a-slider" className="font-medium text-slate-700">
                        匝數比 a = N₁ / N₂
                      </label>
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        {params.turnsRatio.toFixed(1)}（
                        {params.turnsRatio > 1
                          ? '降壓'
                          : params.turnsRatio < 1
                          ? '升壓'
                          : '等比'}
                        ）
                      </span>
                    </div>
                    <input
                      id="a-slider"
                      type="range"
                      min="0.5"
                      max="4"
                      step="0.5"
                      value={params.turnsRatio}
                      onChange={(e) => updateParam('turnsRatio', Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  {/* Load Impedance ZL */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label htmlFor="zl-slider" className="font-medium text-slate-700">
                        負載阻抗 |Z_L|（越小越重載）
                      </label>
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        {params.loadZ.toFixed(1)} Ω
                      </span>
                    </div>
                    <input
                      id="zl-slider"
                      type="range"
                      min="4"
                      max="40"
                      step="1"
                      value={params.loadZ}
                      onChange={(e) => updateParam('loadZ', Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  {/* Load Type & PF */}
                  <div>
                    <div className="text-xs font-medium text-slate-700 mb-1.5">負載性質</div>
                    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                      {(
                        [
                          { id: 'inductive', label: '電感性' },
                          { id: 'resistive', label: '純電阻' },
                          { id: 'capacitive', label: '電容性' },
                        ] as { id: LoadType; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateParam('loadType', opt.id)}
                          className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            params.loadType === opt.id
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {params.loadType !== 'resistive' && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <label htmlFor="pf-slider" className="font-medium text-slate-700">
                          負載功率因數 cosθ₂
                        </label>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {params.powerFactor.toFixed(2)}（
                          {params.loadType === 'inductive' ? '滯後' : '超前'}）
                        </span>
                      </div>
                      <input
                        id="pf-slider"
                        type="range"
                        min="0.5"
                        max="0.98"
                        step="0.02"
                        value={params.powerFactor}
                        onChange={(e) => updateParam('powerFactor', Number(e.target.value))}
                        className="w-full accent-blue-600 cursor-pointer"
                      />
                    </div>
                  )}

                  {/* Collapsible Internal Winding & Core Parameters */}
                  <div className="pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedParams((v) => !v)}
                      className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer py-1"
                    >
                      <span>繞組與鐵心等效參數（R₁, X₁, Gₑ, Bₘ, R₂, X₂）</span>
                      {showAdvancedParams ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {showAdvancedParams && (
                      <div className="mt-3 space-y-3 pt-2">
                        {(
                          [
                            { key: 'r1', label: '一次電阻 R₁', min: 0.2, max: 4, step: 0.2, unit: 'Ω' },
                            { key: 'x1', label: '一次漏抗 X₁', min: 0.4, max: 6, step: 0.2, unit: 'Ω' },
                            { key: 'geMs', label: '激磁電導 Gₑ', min: 0.5, max: 5, step: 0.5, unit: 'mS' },
                            { key: 'bmMs', label: '激磁電納 Bₘ', min: 1, max: 12, step: 0.5, unit: 'mS' },
                            { key: 'r2', label: '二次電阻 R₂', min: 0.1, max: 2, step: 0.1, unit: 'Ω' },
                            { key: 'x2', label: '二次漏抗 X₂', min: 0.2, max: 3, step: 0.1, unit: 'Ω' },
                          ] as const
                        ).map((ctrl) => (
                          <div key={ctrl.key}>
                            <div className="flex justify-between text-xs mb-0.5">
                              <span className="text-slate-600">{ctrl.label}</span>
                              <span className="font-mono-tabular font-medium text-slate-900">
                                {params[ctrl.key].toFixed(1)} {ctrl.unit}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={ctrl.min}
                              max={ctrl.max}
                              step={ctrl.step}
                              value={params[ctrl.key]}
                              onChange={(e) => updateParam(ctrl.key, Number(e.target.value))}
                              className="w-full accent-slate-700 cursor-pointer"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Selected Component Explanation */}
                <div className="p-5 bg-white border border-slate-200 rounded-xl">
                  <div className="text-xs text-slate-500">
                    目前檢視元件 · {activeComponentInfo.zoneName}
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-lg font-bold font-math italic text-slate-900">
                      {activeComponentInfo.symbol}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {activeComponentInfo.name}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {activeComponentInfo.physicalMeaning}
                  </p>
                  <div className="mt-2.5 text-xs font-mono-tabular text-blue-800 bg-blue-50/70 border border-blue-100 rounded-md px-2.5 py-1.5">
                    {activeComponentInfo.formula}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================
            TAB 3: CIRCUIT REFERRAL & SIMPLIFICATION
            ====================================================== */}
        {activeTab === 'simplify' && (
          <CircuitSimplificationView
            params={params}
            solution={solution}
            onChangeTurnsRatio={(a) => updateParam('turnsRatio', a)}
          />
        )}

        {/* ======================================================
            TAB 4: 16-STEP PHASOR DIAGRAM (圖 13-16)
            ====================================================== */}
        {activeTab === 'phasor' && (
          <PhasorDiagramView
            loadType={params.loadType}
            onChangeLoadType={(t) => updateParam('loadType', t)}
          />
        )}
      </main>

      {/* Modals */}
      <QuizModal isOpen={quizOpen} onClose={() => setQuizOpen(false)} />
      <TextbookRefDrawer
        isOpen={refOpen}
        onClose={() => setRefOpen(false)}
        initialPage={activeTab === 'phasor' ? 'phasor' : 'circuit'}
      />
    </div>
  );
}
