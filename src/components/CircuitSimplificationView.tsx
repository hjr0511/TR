import React, { useState } from 'react';
import {
  SimplificationMode,
  TransformerParams,
  TransformerSolution,
} from '../types/transformer';
import { EquivalentCircuitSvg } from './EquivalentCircuitSvg';

interface CircuitSimplificationViewProps {
  params: TransformerParams;
  solution: TransformerSolution;
  onChangeTurnsRatio: (a: number) => void;
}

const MODES: { id: SimplificationMode; label: string; shortDesc: string }[] = [
  {
    id: 'exact',
    label: '1. 原始實際等效電路',
    shortDesc: '含中央理想變壓器（圖 13-15）',
  },
  {
    id: 'referred_primary_exact',
    label: '2. 二次側併入一次側',
    shortDesc: '消除理想變壓器，阻抗乘以 a²',
  },
  {
    id: 'referred_primary_approx',
    label: '3. 簡化一次側電路',
    shortDesc: '合併 R₀₁ = R₁ + a²R₂，X₀₁ = X₁ + a²X₂',
  },
  {
    id: 'referred_secondary_approx',
    label: '4. 簡化二次側電路',
    shortDesc: '合併 R₀₂ = R₁/a² + R₂，X₀₂ = X₁/a² + X₂',
  },
];

function hResistor(x: number, y: number): string {
  return `M ${x} ${y} l 6 0 l 4 -11 l 8 22 l 8 -22 l 8 22 l 8 -22 l 8 22 l 4 -11 l 10 0`;
}

function hInductor(x: number, y: number): string {
  return `M ${x} ${y} c 0 -14 18 -14 18 0 c 0 7 -6 7 -6 0 c 0 -14 22 -14 22 0 c 0 7 -6 7 -6 0 c 0 -14 22 -14 22 0 c 0 7 -6 7 -6 0 c 0 -14 18 -14 18 0`;
}

function vResistor(x: number, y: number): string {
  return `M ${x} ${y} l 0 5 l -9 4 l 18 7 l -18 7 l 18 7 l -18 7 l 18 7 l -9 4 l 0 6`;
}

function vInductor(x: number, y: number): string {
  return `M ${x} ${y} c 13 0 13 15 0 15 c -6 0 -6 -4 0 -4 c 13 0 13 16 0 16 c -6 0 -6 -4 0 -4 c 13 0 13 16 0 16 c -6 0 -6 -4 0 -4 c 13 0 13 15 0 15`;
}

export const CircuitSimplificationView: React.FC<CircuitSimplificationViewProps> = ({
  params,
  solution,
  onChangeTurnsRatio,
}) => {
  const [mode, setMode] = useState<SimplificationMode>('referred_primary_exact');
  const a = params.turnsRatio;
  const a2 = a * a;

  return (
    <div className="space-y-6">
      {/* Mode selector bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-2 flex flex-wrap gap-1.5">
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-transparent text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="text-sm font-semibold whitespace-nowrap">{m.label}</div>
              <div className={`text-xs mt-0.5 truncate ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {m.shortDesc}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main 2-column stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Schematic Stage (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
            <div className="text-sm font-semibold text-slate-900">
              {MODES.find((m) => m.id === mode)?.label}
            </div>
            <div className="text-xs text-slate-600 font-mono-tabular">
              匝數比 a = {a.toFixed(1)} · 阻抗倍率 a² = {a2.toFixed(2)}
            </div>
          </div>

          <div className="drafting-grid p-4 sm:p-6">
            {mode === 'exact' && (
              <EquivalentCircuitSvg
                visibleStep={6}
                showZoneLabels={false}
                showCurrentFlow={true}
                showLiveValues={true}
                params={params}
                solution={solution}
              />
            )}

            {mode === 'referred_primary_exact' && (
              <svg viewBox="0 30 900 320" className="w-full h-auto select-none">
                {/* Zone highlights */}
                <rect x="462" y="106" width="234" height="72" rx="8" fill="#dbeafe" fillOpacity="0.6" stroke="#3b82f6" strokeDasharray="4 3" />
                <text x="579" y="96" textAnchor="middle" fill="#1d4ed8" fontSize="12.5" fontWeight="600">
                  已併入一次側（理想變壓器已消除）
                </text>

                {/* Wires */}
                <path
                  d="M 68 142 L 146 142 M 210 142 L 244 142 M 316 142 L 478 142 M 542 142 L 578 142 M 650 142 L 802 142 L 802 184 M 802 248 L 802 296 L 68 296"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2.3"
                />
                {/* Shunt core branch */}
                <path d="M 382 142 L 382 178 M 348 178 L 416 178 M 348 272 L 416 272 M 382 272 L 382 296" fill="none" stroke="#0f172a" strokeWidth="2.1" />
                <path d="M 348 178 L 348 198 M 348 252 L 348 272 M 416 178 L 416 198 M 416 250 L 416 272" fill="none" stroke="#0f172a" strokeWidth="2" />
                <circle cx="382" cy="142" r="3.6" fill="#0f172a" />
                <circle cx="382" cy="296" r="3.6" fill="#0f172a" />

                {/* V1 terminals */}
                <circle cx="68" cy="142" r="4.5" fill="#fff" stroke="#0f172a" strokeWidth="2.2" />
                <circle cx="68" cy="296" r="4.5" fill="#fff" stroke="#0f172a" strokeWidth="2.2" />
                <text x="46" y="220" textAnchor="middle" fill="#0f172a" fontSize="15" fontStyle="italic" fontWeight="700" className="font-math">
                  V₁
                </text>
                <text x="46" y="238" textAnchor="middle" fill="#475569" fontSize="11" className="font-mono-tabular">
                  {solution.v1Mag.toFixed(0)}V
                </text>

                {/* R1, X1 */}
                <path d={hResistor(146, 142)} fill="none" stroke="#b45309" strokeWidth="2.3" />
                <text x="178" y="122" textAnchor="middle" fill="#92400e" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
                  R₁
                </text>
                <text x="178" y="170" textAnchor="middle" fill="#92400e" fontSize="11" className="font-mono-tabular">
                  {params.r1.toFixed(2)}Ω
                </text>

                <path d={hInductor(244, 142)} fill="none" stroke="#b45309" strokeWidth="2.3" />
                <text x="280" y="122" textAnchor="middle" fill="#92400e" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
                  X₁
                </text>
                <text x="280" y="170" textAnchor="middle" fill="#92400e" fontSize="11" className="font-mono-tabular">
                  {params.x1.toFixed(2)}Ω
                </text>

                {/* Ge, Bm */}
                <path d={vResistor(348, 198)} fill="none" stroke="#0f766e" strokeWidth="2.1" />
                <text x="332" y="230" textAnchor="end" fill="#0f766e" fontSize="13.5" fontStyle="italic" fontWeight="700" className="font-math">
                  Gₑ
                </text>
                <path d={vInductor(416, 198)} fill="none" stroke="#0f766e" strokeWidth="2.1" />
                <text x="402" y="230" textAnchor="end" fill="#0f766e" fontSize="13.5" fontStyle="italic" fontWeight="700" className="font-math">
                  Bₘ
                </text>

                {/* Referred R2' = a^2 R2, X2' = a^2 X2 */}
                <path d={hResistor(478, 142)} fill="none" stroke="#1d4ed8" strokeWidth="2.4" />
                <text x="510" y="122" textAnchor="middle" fill="#1e3a8a" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
                  R₂&apos; = a²R₂
                </text>
                <text x="510" y="170" textAnchor="middle" fill="#1d4ed8" fontSize="11.5" fontWeight="600" className="font-mono-tabular">
                  {solution.r2Prime.toFixed(2)}Ω
                </text>

                <path d={hInductor(578, 142)} fill="none" stroke="#1d4ed8" strokeWidth="2.4" />
                <text x="614" y="122" textAnchor="middle" fill="#1e3a8a" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
                  X₂&apos; = a²X₂
                </text>
                <text x="614" y="170" textAnchor="middle" fill="#1d4ed8" fontSize="11.5" fontWeight="600" className="font-mono-tabular">
                  {solution.x2Prime.toFixed(2)}Ω
                </text>

                {/* Referred Load ZL' = a^2 ZL & V2' = a V2 */}
                <rect x="782" y="184" width="40" height="64" rx="5" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.2" />
                <text x="802" y="213" textAnchor="middle" fill="#1e3a8a" fontSize="12.5" fontWeight="700">
                  Z_L&apos;
                </text>
                <text x="802" y="232" textAnchor="middle" fill="#1d4ed8" fontSize="10.5" className="font-mono-tabular">
                  {solution.zLPrime.toFixed(1)}Ω
                </text>
                <text x="744" y="215" textAnchor="middle" fill="#1e3a8a" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
                  V₂&apos; = aV₂
                </text>
                <text x="744" y="234" textAnchor="middle" fill="#1d4ed8" fontSize="11.5" className="font-mono-tabular">
                  {(solution.v2Mag * a).toFixed(1)}V
                </text>
                <text x="450" y="330" textAnchor="middle" fill="#64748b" fontSize="12.5">
                  二次側等效併入一次側（精確 T 型等效電路）
                </text>
              </svg>
            )}

            {mode === 'referred_primary_approx' && (
              <svg viewBox="0 30 900 320" className="w-full h-auto select-none">
                {/* Merged series impedance highlight */}
                <rect x="330" y="102" width="320" height="78" rx="8" fill="#fef3c7" fillOpacity="0.72" stroke="#d97706" strokeDasharray="4 3" />
                <text x="490" y="92" textAnchor="middle" fill="#92400e" fontSize="12.5" fontWeight="600">
                  激磁支路左移至最前端 → 串聯阻抗直接合併！
                </text>

                {/* Wires */}
                <path
                  d="M 76 142 L 366 142 M 430 142 L 502 142 M 574 142 L 774 142 L 774 184 M 774 248 L 774 296 L 76 296"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2.3"
                />
                {/* Shunt core branch moved to input */}
                <path d="M 192 142 L 192 178 M 158 178 L 226 178 M 158 272 L 226 272 M 192 272 L 192 296" fill="none" stroke="#0f172a" strokeWidth="2.1" />
                <path d="M 158 178 L 158 198 M 158 252 L 158 272 M 226 178 L 226 198 M 226 250 L 226 272" fill="none" stroke="#0f172a" strokeWidth="2" />
                <circle cx="192" cy="142" r="3.6" fill="#0f172a" />
                <circle cx="192" cy="296" r="3.6" fill="#0f172a" />

                <circle cx="76" cy="142" r="4.5" fill="#fff" stroke="#0f172a" strokeWidth="2.2" />
                <circle cx="76" cy="296" r="4.5" fill="#fff" stroke="#0f172a" strokeWidth="2.2" />
                <text x="52" y="220" textAnchor="middle" fill="#0f172a" fontSize="15" fontStyle="italic" fontWeight="700" className="font-math">
                  V₁
                </text>
                <text x="52" y="238" textAnchor="middle" fill="#475569" fontSize="11" className="font-mono-tabular">
                  {solution.v1Mag.toFixed(0)}V
                </text>

                {/* Ge, Bm at input */}
                <path d={vResistor(158, 198)} fill="none" stroke="#0f766e" strokeWidth="2.1" />
                <text x="142" y="230" textAnchor="end" fill="#0f766e" fontSize="13.5" fontStyle="italic" fontWeight="700" className="font-math">
                  Gₑ
                </text>
                <path d={vInductor(226, 198)} fill="none" stroke="#0f766e" strokeWidth="2.1" />
                <text x="212" y="230" textAnchor="end" fill="#0f766e" fontSize="13.5" fontStyle="italic" fontWeight="700" className="font-math">
                  Bₘ
                </text>

                {/* Combined R01 & X01 */}
                <path d={hResistor(366, 142)} fill="none" stroke="#b45309" strokeWidth="2.5" />
                <text x="398" y="121" textAnchor="middle" fill="#92400e" fontSize="14.5" fontStyle="italic" fontWeight="700" className="font-math">
                  R₀₁ = R₁ + a²R₂
                </text>
                <text x="398" y="171" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="600" className="font-mono-tabular">
                  {solution.r01.toFixed(2)} Ω
                </text>

                <path d={hInductor(502, 142)} fill="none" stroke="#b45309" strokeWidth="2.5" />
                <text x="538" y="121" textAnchor="middle" fill="#92400e" fontSize="14.5" fontStyle="italic" fontWeight="700" className="font-math">
                  X₀₁ = X₁ + a²X₂
                </text>
                <text x="538" y="171" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="600" className="font-mono-tabular">
                  {solution.x01.toFixed(2)} Ω
                </text>

                {/* Load */}
                <rect x="754" y="184" width="40" height="64" rx="5" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.2" />
                <text x="774" y="213" textAnchor="middle" fill="#1e3a8a" fontSize="12.5" fontWeight="700">
                  Z_L&apos;
                </text>
                <text x="774" y="232" textAnchor="middle" fill="#1d4ed8" fontSize="10.5" className="font-mono-tabular">
                  {solution.zLPrime.toFixed(1)}Ω
                </text>
                <text x="712" y="215" textAnchor="middle" fill="#1e3a8a" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
                  aV₂
                </text>
                <text x="712" y="234" textAnchor="middle" fill="#1d4ed8" fontSize="11.5" className="font-mono-tabular">
                  {(solution.v2Mag * a).toFixed(1)}V
                </text>
                <text x="450" y="330" textAnchor="middle" fill="#64748b" fontSize="12.5">
                  簡化一次側近似等效電路（L 型，常用於短路試驗與效率計算）
                </text>
              </svg>
            )}

            {mode === 'referred_secondary_approx' && (
              <svg viewBox="0 30 900 320" className="w-full h-auto select-none">
                <rect x="330" y="102" width="320" height="78" rx="8" fill="#ccfbf1" fillOpacity="0.65" stroke="#0f766e" strokeDasharray="4 3" />
                <text x="490" y="92" textAnchor="middle" fill="#0f766e" fontSize="12.5" fontWeight="600">
                  一次側折算至二次側 → 電壓除以 a、阻抗除以 a²
                </text>

                <path
                  d="M 76 142 L 366 142 M 430 142 L 502 142 M 574 142 L 774 142 L 774 184 M 774 248 L 774 296 L 76 296"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2.3"
                />
                {/* Shunt core branch referred to secondary (a^2 Ge, a^2 Bm) */}
                <path d="M 192 142 L 192 178 M 158 178 L 226 178 M 158 272 L 226 272 M 192 272 L 192 296" fill="none" stroke="#0f172a" strokeWidth="2.1" />
                <path d="M 158 178 L 158 198 M 158 252 L 158 272 M 226 178 L 226 198 M 226 250 L 226 272" fill="none" stroke="#0f172a" strokeWidth="2" />
                <circle cx="192" cy="142" r="3.6" fill="#0f172a" />
                <circle cx="192" cy="296" r="3.6" fill="#0f172a" />

                <circle cx="76" cy="142" r="4.5" fill="#fff" stroke="#0f172a" strokeWidth="2.2" />
                <circle cx="76" cy="296" r="4.5" fill="#fff" stroke="#0f172a" strokeWidth="2.2" />
                <text x="50" y="218" textAnchor="middle" fill="#0f172a" fontSize="14.5" fontStyle="italic" fontWeight="700" className="font-math">
                  V₁ / a
                </text>
                <text x="50" y="238" textAnchor="middle" fill="#475569" fontSize="11" className="font-mono-tabular">
                  {(solution.v1Mag / a).toFixed(1)}V
                </text>

                <path d={vResistor(158, 198)} fill="none" stroke="#0f766e" strokeWidth="2.1" />
                <text x="142" y="230" textAnchor="end" fill="#0f766e" fontSize="12.5" fontStyle="italic" fontWeight="700" className="font-math">
                  a²Gₑ
                </text>
                <path d={vInductor(226, 198)} fill="none" stroke="#0f766e" strokeWidth="2.1" />
                <text x="212" y="230" textAnchor="end" fill="#0f766e" fontSize="12.5" fontStyle="italic" fontWeight="700" className="font-math">
                  a²Bₘ
                </text>

                {/* Combined R02 & X02 */}
                <path d={hResistor(366, 142)} fill="none" stroke="#0f766e" strokeWidth="2.5" />
                <text x="398" y="121" textAnchor="middle" fill="#115e59" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
                  R₀₂ = R₁/a² + R₂
                </text>
                <text x="398" y="171" textAnchor="middle" fill="#0f766e" fontSize="12" fontWeight="600" className="font-mono-tabular">
                  {solution.r02.toFixed(3)} Ω
                </text>

                <path d={hInductor(502, 142)} fill="none" stroke="#0f766e" strokeWidth="2.5" />
                <text x="538" y="121" textAnchor="middle" fill="#115e59" fontSize="14" fontStyle="italic" fontWeight="700" className="font-math">
                  X₀₂ = X₁/a² + X₂
                </text>
                <text x="538" y="171" textAnchor="middle" fill="#0f766e" fontSize="12" fontWeight="600" className="font-mono-tabular">
                  {solution.x02.toFixed(3)} Ω
                </text>

                <rect x="754" y="184" width="40" height="64" rx="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
                <text x="774" y="213" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700">
                  Z_L
                </text>
                <text x="774" y="232" textAnchor="middle" fill="#475569" fontSize="10.5" className="font-mono-tabular">
                  {params.loadZ.toFixed(1)}Ω
                </text>
                <text x="716" y="215" textAnchor="middle" fill="#0f172a" fontSize="14.5" fontStyle="italic" fontWeight="700" className="font-math">
                  V₂
                </text>
                <text x="716" y="234" textAnchor="middle" fill="#475569" fontSize="11.5" className="font-mono-tabular">
                  {solution.v2Mag.toFixed(1)}V
                </text>
                <text x="450" y="330" textAnchor="middle" fill="#64748b" fontSize="12.5">
                  簡化二次側近似等效電路（常用於直接計算負載端電壓調整率）
                </text>
              </svg>
            )}
          </div>
        </div>

        {/* Right Referral Rules & Live Calculator (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Interactive Turns Ratio Slider */}
          <div className="p-5 bg-white border border-slate-200 rounded-xl">
            <div className="flex items-center justify-between">
              <label htmlFor="simplify-a-slider" className="text-sm font-semibold text-slate-900">
                動態調整匝數比 <span className="font-math italic">a = N₁ / N₂</span>
              </label>
              <span className="text-sm font-semibold text-blue-700 font-mono-tabular">
                a = {a.toFixed(1)}
              </span>
            </div>
            <input
              id="simplify-a-slider"
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              value={a}
              onChange={(e) => onChangeTurnsRatio(parseFloat(e.target.value))}
              className="mt-3 w-full accent-blue-600 cursor-pointer"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500 font-mono-tabular">
              <span>0.5 (升壓)</span>
              <span>1.0 (等比)</span>
              <span>2.0</span>
              <span>5.0 (降壓)</span>
            </div>
          </div>

          {/* Conversion Rules Table */}
          <div className="p-5 bg-white border border-slate-200 rounded-xl">
            <h3 className="text-sm font-semibold text-slate-900">換算規則總表（能量守恆原則）</h3>
            <p className="text-xs text-slate-500 mt-1">
              依據 <span className="font-math italic">a = N₁/N₂ = E₁/E₂ = I₂/I₁&apos; = √(Z₁/Z₂)</span>
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 text-left font-medium">物理量</th>
                    <th className="py-2 text-right font-medium">二次 → 一次</th>
                    <th className="py-2 text-right font-medium">一次 → 二次</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono-tabular">
                  <tr>
                    <td className="py-2 text-slate-700 font-sans">電壓 V, E</td>
                    <td className="py-2 text-right text-blue-700 font-semibold">× a ({a.toFixed(1)})</td>
                    <td className="py-2 text-right text-teal-700 font-semibold">÷ a</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-slate-700 font-sans">電流 I</td>
                    <td className="py-2 text-right text-blue-700 font-semibold">÷ a</td>
                    <td className="py-2 text-right text-teal-700 font-semibold">× a ({a.toFixed(1)})</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-slate-700 font-sans">阻抗 R, X, Z</td>
                    <td className="py-2 text-right text-blue-700 font-semibold">× a² ({a2.toFixed(2)})</td>
                    <td className="py-2 text-right text-teal-700 font-semibold">÷ a²</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-slate-700 font-sans">導納 Gₑ, Bₘ</td>
                    <td className="py-2 text-right text-blue-700 font-semibold">÷ a²</td>
                    <td className="py-2 text-right text-teal-700 font-semibold">× a² ({a2.toFixed(2)})</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Computed Summary */}
          <div className="p-5 bg-white border border-slate-200 rounded-xl">
            <h4 className="text-sm font-semibold text-slate-900">目前合併阻抗數值</h4>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-mono-tabular">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                <div className="text-xs text-slate-500 font-sans">一次側總電阻 R₀₁</div>
                <div className="mt-1 font-semibold text-slate-900">{solution.r01.toFixed(2)} Ω</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                <div className="text-xs text-slate-500 font-sans">一次側總漏抗 X₀₁</div>
                <div className="mt-1 font-semibold text-slate-900">{solution.x01.toFixed(2)} Ω</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                <div className="text-xs text-slate-500 font-sans">二次側總電阻 R₀₂</div>
                <div className="mt-1 font-semibold text-slate-900">{solution.r02.toFixed(3)} Ω</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
                <div className="text-xs text-slate-500 font-sans">二次側總漏抗 X₀₂</div>
                <div className="mt-1 font-semibold text-slate-900">{solution.x02.toFixed(3)} Ω</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
