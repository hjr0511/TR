import React from 'react';
import { Power, Zap, ZapOff } from 'lucide-react';
import { TransformerSolution } from '../types/transformer';

interface LoadStateExplainerProps {
  switchClosed: boolean;
  onToggleSwitch: () => void;
  solution: TransformerSolution;
  turnsRatio: number;
}

export const LoadStateExplainer: React.FC<LoadStateExplainerProps> = ({
  switchClosed,
  onToggleSwitch,
  solution,
  turnsRatio,
}) => {
  return (
    <section
      aria-label="無載與有載電流原理解說"
      className={`rounded-xl border transition-colors ${
        switchClosed
          ? 'bg-white border-slate-200'
          : 'bg-teal-50/45 border-teal-200'
      }`}
    >
      {/* Header with live state & direct switch toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200/80">
        <div className="flex items-center gap-2.5 min-w-0">
          {switchClosed ? (
            <Zap className="w-4 h-4 text-emerald-700 shrink-0" />
          ) : (
            <ZapOff className="w-4 h-4 text-teal-700 shrink-0" />
          )}
          <div className="text-sm font-bold text-slate-900 truncate">
            {switchClosed
              ? '目前狀態：開關 S 閉合（有載運轉）· I₁ = I₀ + I₁\''
              : '目前狀態：開關 S 打開（無載運轉）· I₂ = 0，僅剩激磁電流 I₀'}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleSwitch}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            switchClosed
              ? 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
              : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          {switchClosed ? '打開開關 S（觀察無載）' : '閉合開關 S（觀察有載）'}
        </button>
      </div>

      {/* Live Current Breakdown Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 border-b border-slate-200/80 bg-white/80 font-mono-tabular">
        <div className="px-4 py-3">
          <div className="text-[11px] font-sans text-slate-500">一次總電流 I₁</div>
          <div className="mt-0.5 text-base font-bold text-slate-900">
            {solution.i1Mag.toFixed(2)} A
          </div>
          <div className="text-[11px] font-sans text-slate-500 mt-0.5">
            {switchClosed ? 'I₀ + I₁\' 向量和' : '等於無載電流 I₀'}
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="text-[11px] font-sans text-teal-700 font-medium">
            激磁電流 I₀（鐵心支路）
          </div>
          <div className="mt-0.5 text-base font-bold text-teal-800">
            {solution.i0Mag.toFixed(2)} A
          </div>
          <div className="text-[11px] text-teal-700/90 mt-0.5">
            Iₑ {solution.ieMag.toFixed(2)}A · Iₘ {solution.imMag.toFixed(2)}A
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="text-[11px] font-sans text-slate-500">一次負載分量 I₁&apos;</div>
          <div
            className={`mt-0.5 text-base font-bold ${
              switchClosed ? 'text-blue-700' : 'text-slate-400'
            }`}
          >
            {solution.i1PrimeMag.toFixed(2)} A
          </div>
          <div className="text-[11px] font-sans text-slate-500 mt-0.5">
            {switchClosed ? `-I₂ / a（a = ${turnsRatio.toFixed(1)}，差 180°）` : '無載開路為 0'}
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="text-[11px] font-sans text-slate-500">二次負載電流 I₂</div>
          <div
            className={`mt-0.5 text-base font-bold ${
              switchClosed ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {solution.i2Mag.toFixed(2)} A
          </div>
          <div className="text-[11px] font-sans text-slate-500 mt-0.5">
            {switchClosed ? '流經負載 Z_L' : '開關打開無電流'}
          </div>
        </div>
      </div>

      {/* Step-by-step Physical Mechanism Explanation */}
      <div className="p-5">
        {!switchClosed ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-slide">
            <div className="p-3.5 rounded-lg bg-white border border-slate-200/80">
              <div className="text-xs font-semibold text-rose-700">01. 二次側開路，I₂ = 0</div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                開關 S 打開後二次側未形成閉合迴路，負載電流 <span className="font-math italic font-semibold text-slate-800">I₂ = 0</span>，無輸出功率，二次繞組亦無壓降（<span className="font-math italic">V₂ = E₂</span>）。
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-white border border-slate-200/80">
              <div className="text-xs font-semibold text-slate-800">02. 無去磁效應，I₁&apos; = 0</div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                因為沒有二次磁動勢 <span className="font-math italic">N₂I₂</span> 去削弱鐵心磁通，一次側不需要額外補償電流，故負載分量 <span className="font-math italic font-semibold text-slate-800">I₁&apos; = 0</span>。
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-white border border-teal-200">
              <div className="text-xs font-semibold text-teal-800">03. 僅剩激磁電流 I₁ = I₀</div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                一次側只剩下流經鐵心並聯支路的 <span className="font-math italic font-semibold text-teal-900">I₀ = Iₑ + jIₘ</span>：由 <span className="font-math italic">Iₘ</span> 建立主磁通 <span className="font-math italic">φ</span>、<span className="font-math italic">Iₑ</span> 供應鐵損（僅佔額定電流約 2%–5%）。
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-slide">
            <div className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200/80">
              <div className="text-xs font-semibold text-emerald-800">01. 負載接通，I₂ 產生去磁作用</div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                開關 S 閉合後，<span className="font-math italic">E₂</span> 推動二次電流 <span className="font-math italic font-semibold text-slate-800">I₂</span> 流過負載；依冷次定律，<span className="font-math italic">I₂</span> 會在鐵心產生企圖削弱主磁通的去磁磁動勢 <span className="font-math italic">N₂I₂</span>。
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-blue-50/45 border border-blue-200/80">
              <div className="text-xs font-semibold text-blue-800">
                02. 一次側補入 I₁&apos;（與 I₂ 相位差 180°）
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                為完全抵消去磁磁動勢以維持主磁通 <span className="font-math italic">φ</span> 恆定，兩側磁動勢向量和必須為零：<span className="font-mono-tabular font-semibold text-blue-900">N₁I₁&apos; + N₂I₂ = 0</span>，整理得向量式 <span className="font-mono-tabular font-semibold text-blue-900">I₁&apos; = −I₂ / a</span>。
              </p>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                式中的「負號」代表增磁與去磁方向完全相反，因此在相量圖（圖 13-16 步驟 ⑪）上 <span className="font-math italic font-semibold text-slate-800">I₁&apos;</span> 與 <span className="font-math italic font-semibold text-slate-800">I₂</span> 恆差 <span className="font-mono-tabular font-semibold text-blue-900">180°</span>。
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200/80">
              <div className="text-xs font-semibold text-slate-900">03. 一次總電流 I₁ = I₀ + I₁&apos;</div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                原本維持磁場的 <span className="font-math italic">I₀</span> 幾乎不變，一次側總電流成為 <span className="font-math italic font-semibold text-slate-900">I₁ = I₀ + I₁&apos;</span> 的向量和，負載越重則 <span className="font-math italic">I₂</span> 與 <span className="font-math italic">I₁&apos;</span> 同步增大。
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
