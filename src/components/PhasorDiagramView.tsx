import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { PHASOR_STEPS } from '../data/curriculum';
import { Complex, LoadType } from '../types/transformer';
import { buildPhasorGeometry, cAngleDeg, cMag } from '../utils/transformerMath';
import { EquivalentCircuitSvg } from './EquivalentCircuitSvg';

interface PhasorDiagramViewProps {
  loadType: LoadType;
  onChangeLoadType: (type: LoadType) => void;
  turnsRatio: number;
  onChangeTurnsRatio: (a: number) => void;
}

const ORIGIN_X = 430;
const ORIGIN_Y = 232;

function toSvg(pt: Complex): { x: number; y: number } {
  return {
    x: ORIGIN_X + pt.re,
    y: ORIGIN_Y - pt.im,
  };
}

/** Builds a small SVG arc between two math angles (degrees, CCW positive) */
function angleArcPath(radius: number, startDeg: number, endDeg: number): string {
  const sRad = (startDeg * Math.PI) / 180;
  const eRad = (endDeg * Math.PI) / 180;
  const x1 = ORIGIN_X + radius * Math.cos(sRad);
  const y1 = ORIGIN_Y - radius * Math.sin(sRad);
  const x2 = ORIGIN_X + radius * Math.cos(eRad);
  const y2 = ORIGIN_Y - radius * Math.sin(eRad);

  let delta = endDeg - startDeg;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  const sweepFlag = delta > 0 ? 0 : 1; // SVG y is down, so CCW math angle is sweep=0
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 0 ${sweepFlag} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** Builds a 180° semicircular arc passing through the lower half-plane between angle deg and deg + 180° */
function semiCircle180Path(radius: number, startDeg: number): string {
  const sRad = (startDeg * Math.PI) / 180;
  const eRad = ((startDeg + 180) * Math.PI) / 180;
  const x1 = ORIGIN_X + radius * Math.cos(sRad);
  const y1 = ORIGIN_Y - radius * Math.sin(sRad);
  const x2 = ORIGIN_X + radius * Math.cos(eRad);
  const y2 = ORIGIN_Y - radius * Math.sin(eRad);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** Builds an equal-length double tick mark perpendicular to a ray from origin to target at fraction t */
function equalLengthTickPath(target: Complex, t = 0.56): string {
  const m = cMag(target) || 1;
  const ux = target.re / m;
  const uy = target.im / m;
  // Perpendicular unit vector
  const px = -uy;
  const py = ux;
  const cx = target.re * t;
  const cy = target.im * t;
  const half = 5.5;
  const gap = 2.6;
  const a1 = toSvg({ re: cx - ux * gap + px * half, im: cy - uy * gap + py * half });
  const a2 = toSvg({ re: cx - ux * gap - px * half, im: cy - uy * gap - py * half });
  const b1 = toSvg({ re: cx + ux * gap + px * half, im: cy + uy * gap + py * half });
  const b2 = toSvg({ re: cx + ux * gap - px * half, im: cy + uy * gap - py * half });
  return `M ${a1.x.toFixed(1)} ${a1.y.toFixed(1)} L ${a2.x.toFixed(1)} ${a2.y.toFixed(1)} M ${b1.x.toFixed(1)} ${b1.y.toFixed(1)} L ${b2.x.toFixed(1)} ${b2.y.toFixed(1)}`;
}

/** Builds a crisp 90-degree square corner marker at corner `p` given unit directions `u1` and `u2` */
function rightAngleSquare(p: Complex, u1: Complex, u2: Complex, size = 10): string {
  const a = toSvg({ re: p.re + u1.re * size, im: p.im + u1.im * size });
  const b = toSvg({
    re: p.re + (u1.re + u2.re) * size,
    im: p.im + (u1.im + u2.im) * size,
  });
  const c = toSvg({ re: p.re + u2.re * size, im: p.im + u2.im * size });
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)} L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
}

function unitVec(from: Complex, to: Complex): Complex {
  const dx = to.re - from.re;
  const dy = to.im - from.im;
  const m = Math.hypot(dx, dy) || 1;
  return { re: dx / m, im: dy / m };
}

interface VectorArrowProps {
  from: Complex;
  to: Complex;
  color: string;
  strokeWidth?: number;
  highlight?: boolean;
  dashed?: boolean;
  stepNum?: number;
  label?: string;
  labelOffset?: { dx: number; dy: number };
  showBadge?: boolean;
}

const VectorArrow: React.FC<VectorArrowProps> = ({
  from,
  to,
  color,
  strokeWidth = 2.2,
  highlight = false,
  dashed = false,
  stepNum,
  label,
  labelOffset = { dx: 12, dy: -8 },
  showBadge = true,
}) => {
  const p1 = toSvg(from);
  const p2 = toSvg(to);
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;

  // Arrow head polygon
  const headLen = highlight ? 10 : 8.5;
  const headHalfW = highlight ? 4.2 : 3.5;
  const tipX = p2.x;
  const tipY = p2.y;
  const baseX = tipX - ux * headLen;
  const baseY = tipY - uy * headLen;
  const leftX = baseX - uy * headHalfW;
  const leftY = baseY + ux * headHalfW;
  const rightX = baseX + uy * headHalfW;
  const rightY = baseY - ux * headHalfW;

  const labelX = p2.x + labelOffset.dx;
  const labelY = p2.y + labelOffset.dy;

  return (
    <g>
      <line
        x1={p1.x}
        y1={p1.y}
        x2={baseX}
        y2={baseY}
        stroke={color}
        strokeWidth={highlight ? strokeWidth + 1.4 : strokeWidth}
        strokeDasharray={dashed ? '5 4' : undefined}
        strokeLinecap="round"
      />
      <polygon
        points={`${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}`}
        fill={color}
      />
      {label && (
        <g transform={`translate(${labelX}, ${labelY})`}>
          {showBadge && stepNum !== undefined && (
            <>
              <circle
                cx="-13"
                cy="-4"
                r="8.5"
                fill={highlight ? '#dc2626' : '#ef4444'}
                fillOpacity={highlight ? 1 : 0.88}
              />
              <text
                x="-13"
                y="-0.5"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="9.5"
                fontWeight="700"
                className="font-mono-tabular"
              >
                {stepNum}
              </text>
            </>
          )}
          <text
            x="0"
            y="0"
            fill={highlight ? '#0f172a' : color}
            fontSize={highlight ? '14' : '12.5'}
            fontStyle="italic"
            fontWeight="700"
            className="font-math"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

export const PhasorDiagramView: React.FC<PhasorDiagramViewProps> = ({
  loadType,
  onChangeLoadType,
  turnsRatio,
  onChangeTurnsRatio,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(16);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showConstruction, setShowConstruction] = useState<boolean>(true);
  const [showStepNumbers, setShowStepNumbers] = useState<boolean>(true);
  const [pfAngleDeg, setPfAngleDeg] = useState<number>(32);

  const geo = useMemo(
    () => buildPhasorGeometry(loadType, pfAngleDeg, turnsRatio),
    [loadType, pfAngleDeg, turnsRatio]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= 16) {
          setIsPlaying(false);
          return 16;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeStepInfo = PHASOR_STEPS[currentStep - 1];
  const origin: Complex = { re: 0, im: 0 };

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentStep >= 16) setCurrentStep(1);
      setIsPlaying(true);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Phasor Canvas + Playback Controls (8 cols) */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(
              [
                { id: 'inductive', label: '電感性負載' },
                { id: 'resistive', label: '電阻性負載' },
                { id: 'capacitive', label: '電容性負載' },
              ] as { id: LoadType; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLoadType(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  loadType === opt.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showStepNumbers}
                onChange={(e) => setShowStepNumbers(e.target.checked)}
                className="accent-blue-600 rounded"
              />
              編號 ①–⑯
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showConstruction}
                onChange={(e) => setShowConstruction(e.target.checked)}
                className="accent-blue-600 rounded"
              />
              輔助虛線與直角
            </label>
          </div>
        </div>

        {/* SVG Phasor Stage */}
        <div className="drafting-grid p-3 sm:p-5">
          <svg
            viewBox="0 0 860 440"
            className="w-full h-auto select-none"
            role="img"
            aria-label="實際變壓器 16 步相量圖"
          >
            {/* Reference crosshair axes */}
            <line x1="20" y1={ORIGIN_Y} x2="840" y2={ORIGIN_Y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" />
            <line x1={ORIGIN_X} y1="20" x2={ORIGIN_X} y2="420" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx={ORIGIN_X} cy={ORIGIN_Y} r="3.5" fill="#0f172a" />

            {/* Angle arc θ2 between V2 and I2 */}
            {currentStep >= 2 && Math.abs(geo.theta2Deg) > 2 && showConstruction && (
              <g>
                <path
                  d={angleArcPath(Math.max(24, Math.min(62, cMag(geo.v2) * 0.56)), 0, -geo.theta2Deg)}
                  fill="none"
                  stroke="#475569"
                  strokeWidth="1.3"
                />
                <text
                  x={ORIGIN_X + Math.max(36, Math.min(74, cMag(geo.v2) * 0.68))}
                  y={ORIGIN_Y + (geo.theta2Deg > 0 ? 20 : -12)}
                  fill="#334155"
                  fontSize="12"
                  fontStyle="italic"
                  className="font-math"
                >
                  θ₂
                </text>
              </g>
            )}

            {/* Angle arc θ1 between V1 and I1 */}
            {currentStep >= 16 && showConstruction && (
              <g>
                <path
                  d={angleArcPath(Math.max(34, Math.min(76, cMag(geo.v1) * 0.28)), cAngleDeg(geo.v1), cAngleDeg(geo.i1))}
                  fill="none"
                  stroke="#475569"
                  strokeWidth="1.3"
                />
                <text
                  x={ORIGIN_X - Math.max(50, Math.min(96, cMag(geo.v1) * 0.34))}
                  y={ORIGIN_Y - 10}
                  fill="#334155"
                  fontSize="12"
                  fontStyle="italic"
                  className="font-math"
                >
                  θ₁
                </text>
              </g>
            )}

            {/* Right angle markers */}
            {showConstruction && currentStep >= 4 && (
              <path
                d={rightAngleSquare(
                  geo.i2r2End,
                  unitVec(geo.i2r2End, geo.i2r2Start),
                  unitVec(geo.i2x2Start, geo.i2x2End),
                  9
                )}
                fill="none"
                stroke="#64748b"
                strokeWidth="1.2"
              />
            )}
            {showConstruction && currentStep >= 7 && (
              <path
                d={rightAngleSquare(
                  origin,
                  unitVec(origin, geo.e2),
                  unitVec(origin, geo.phi),
                  10
                )}
                fill="none"
                stroke="#64748b"
                strokeWidth="1.2"
              />
            )}
            {showConstruction && currentStep >= 15 && (
              <path
                d={rightAngleSquare(
                  geo.i1r1End,
                  unitVec(geo.i1r1End, geo.i1r1Start),
                  unitVec(geo.i1x1Start, geo.i1x1End),
                  9
                )}
                fill="none"
                stroke="#64748b"
                strokeWidth="1.2"
              />
            )}

            {/* Parallelogram dashed construction lines for I0 = Im + Ie */}
            {showConstruction && currentStep >= 10 && (
              <g stroke="#0f766e" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.7">
                <line
                  x1={toSvg(geo.im).x}
                  y1={toSvg(geo.im).y}
                  x2={toSvg(geo.i0).x}
                  y2={toSvg(geo.i0).y}
                />
                <line
                  x1={toSvg(geo.ie).x}
                  y1={toSvg(geo.ie).y}
                  x2={toSvg(geo.i0).x}
                  y2={toSvg(geo.i0).y}
                />
              </g>
            )}

            {/* Parallelogram dashed lines for I1 = I1' + I0 */}
            {showConstruction && currentStep >= 12 && (
              <g stroke="#1d4ed8" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.65">
                <line
                  x1={toSvg(geo.i1Prime).x}
                  y1={toSvg(geo.i1Prime).y}
                  x2={toSvg(geo.i1).x}
                  y2={toSvg(geo.i1).y}
                />
                <line
                  x1={toSvg(geo.i0).x}
                  y1={toSvg(geo.i0).y}
                  x2={toSvg(geo.i1).x}
                  y2={toSvg(geo.i1).y}
                />
              </g>
            )}

            {/* STEP 1: V2 */}
            {currentStep >= 1 && (
              <VectorArrow
                from={origin}
                to={geo.v2}
                color="#0f172a"
                strokeWidth={2.5}
                highlight={currentStep === 1}
                stepNum={1}
                label="V₂"
                labelOffset={{ dx: -18, dy: 24 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 2: I2 */}
            {currentStep >= 2 && (
              <VectorArrow
                from={origin}
                to={geo.i2}
                color="#1e3a8a"
                strokeWidth={2.4}
                highlight={currentStep === 2 || currentStep === 11}
                stepNum={2}
                label="I₂"
                labelOffset={{ dx: 18, dy: 14 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 3: I2*R2 */}
            {currentStep >= 3 && (
              <VectorArrow
                from={geo.i2r2Start}
                to={geo.i2r2End}
                color="#b45309"
                strokeWidth={2.2}
                highlight={currentStep === 3}
                stepNum={3}
                label="I₂R₂"
                labelOffset={{ dx: 16, dy: 18 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 4: I2*X2 */}
            {currentStep >= 4 && (
              <VectorArrow
                from={geo.i2x2Start}
                to={geo.i2x2End}
                color="#d97706"
                strokeWidth={2.2}
                highlight={currentStep === 4}
                stepNum={4}
                label="I₂X₂"
                labelOffset={{ dx: 24, dy: 10 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 5 & 6: E2 and E1/a */}
            {currentStep >= 5 && (
              <g>
                <VectorArrow
                  from={origin}
                  to={geo.e2}
                  color="#be123c"
                  strokeWidth={2.4}
                  highlight={currentStep === 5 || currentStep === 6}
                  stepNum={currentStep === 6 ? 6 : 5}
                  label={currentStep >= 6 ? 'E₂ = E₁/a' : 'E₂'}
                  labelOffset={{ dx: -52, dy: -16 }}
                  showBadge={showStepNumbers}
                />

                {(currentStep === 5 || currentStep === 6) && (
                  <g className="animate-fade-slide">
                    <rect
                      x="22"
                      y="22"
                      width="246"
                      height="44"
                      rx="6"
                      fill="#fff1f2"
                      stroke="#fda4af"
                      strokeWidth="1.2"
                    />
                    <text x="34" y="40" fill="#9f1239" fontSize="11.5" fontWeight="700">
                      {currentStep === 5 ? 'E₂ = V₂ + I₂R₂ + jI₂X₂' : 'E₁ / a = E₂（與 E₂ 同相重合）'}
                    </text>
                    <text x="34" y="57" fill="#be123c" fontSize="11" className="font-math" fontStyle="italic">
                      匝數比關係：E₁ = a · E₂（|E₁| : |E₂| = a : 1）
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* STEP 7: Φ */}
            {currentStep >= 7 && (
              <VectorArrow
                from={origin}
                to={geo.phi}
                color="#0369a1"
                strokeWidth={2.4}
                highlight={currentStep === 7}
                stepNum={7}
                label="φ"
                labelOffset={{ dx: 18, dy: -4 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 8: Im */}
            {currentStep >= 8 && (
              <VectorArrow
                from={origin}
                to={geo.im}
                color="#0f766e"
                strokeWidth={2.6}
                highlight={currentStep === 8}
                stepNum={8}
                label="Iₘ"
                labelOffset={{ dx: 24, dy: 4 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 9: Ie */}
            {currentStep >= 9 && (
              <VectorArrow
                from={origin}
                to={geo.ie}
                color="#0d9488"
                strokeWidth={2.6}
                highlight={currentStep === 9}
                stepNum={9}
                label="Iₑ"
                labelOffset={{ dx: 12, dy: 26 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 10: I0 */}
            {currentStep >= 10 && (
              <VectorArrow
                from={origin}
                to={geo.i0}
                color="#047857"
                strokeWidth={2.4}
                highlight={currentStep === 10}
                stepNum={10}
                label="I₀"
                labelOffset={{ dx: -26, dy: -12 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 11: I1' = -I2 / a (180° opposite, scaled by 1/a) */}
            {currentStep >= 11 && (
              <g>
                {(showConstruction || currentStep === 11) && (
                  <g opacity={currentStep === 11 ? 1 : 0.6}>
                    <path
                      d={semiCircle180Path(60, cAngleDeg(geo.i2))}
                      fill="none"
                      stroke="#1d4ed8"
                      strokeWidth={currentStep === 11 ? 1.8 : 1.2}
                      strokeDasharray="4 3"
                    />
                    <text
                      x={ORIGIN_X + 74 * Math.cos(((cAngleDeg(geo.i2) - 90) * Math.PI) / 180)}
                      y={ORIGIN_Y - 74 * Math.sin(((cAngleDeg(geo.i2) - 90) * Math.PI) / 180) + 4}
                      textAnchor="middle"
                      fill="#1d4ed8"
                      fontSize={currentStep === 11 ? '11.5' : '10'}
                      fontWeight="700"
                      className="font-mono-tabular"
                    >
                      180°
                    </text>
                  </g>
                )}

                <VectorArrow
                  from={origin}
                  to={geo.i1Prime}
                  color="#1d4ed8"
                  strokeWidth={2.4}
                  highlight={currentStep === 11}
                  stepNum={11}
                  label={currentStep === 11 ? "I₁' = −I₂/a" : "I₁'"}
                  labelOffset={{ dx: currentStep === 11 ? -76 : -28, dy: 6 }}
                  showBadge={showStepNumbers}
                />

                {currentStep === 11 && (
                  <g className="animate-fade-slide">
                    <rect
                      x="22"
                      y="22"
                      width="246"
                      height="44"
                      rx="6"
                      fill="#eff6ff"
                      stroke="#93c5fd"
                      strokeWidth="1.2"
                    />
                    <text x="34" y="40" fill="#1e3a8a" fontSize="11.5" fontWeight="700">
                      I₁&apos; = −I₂ / a
                    </text>
                    <text x="34" y="57" fill="#1d4ed8" fontSize="11" className="font-math" fontStyle="italic">
                      大小比 |I₂| : |I₁&apos;| = a : 1 · 相位差 180°
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* STEP 12: I1 */}
            {currentStep >= 12 && (
              <VectorArrow
                from={origin}
                to={geo.i1}
                color="#1e40af"
                strokeWidth={2.6}
                highlight={currentStep === 12}
                stepNum={12}
                label="I₁"
                labelOffset={{ dx: -20, dy: -14 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 13: Equal-magnitude opposite E1 & -E1 with 180° indicator */}
            {currentStep >= 13 && (
              <g>
                {/* 180° semicircular phase-opposition arc & equal-length ticks */}
                {(showConstruction || currentStep === 13) && (
                  <g opacity={currentStep === 13 ? 1 : 0.65}>
                    <path
                      d={semiCircle180Path(42, cAngleDeg(geo.e1))}
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth={currentStep === 13 ? 1.7 : 1.2}
                      strokeDasharray="4 3"
                    />
                    <text
                      x={ORIGIN_X + 54 * Math.cos(((cAngleDeg(geo.e1) - 90) * Math.PI) / 180)}
                      y={ORIGIN_Y - 54 * Math.sin(((cAngleDeg(geo.e1) - 90) * Math.PI) / 180) + 4}
                      textAnchor="middle"
                      fill="#dc2626"
                      fontSize={currentStep === 13 ? '12' : '10.5'}
                      fontWeight="700"
                      className="font-mono-tabular"
                    >
                      180°
                    </text>
                    {/* Equal-length tick marks on both E1 and -E1 */}
                    <path
                      d={equalLengthTickPath(geo.e1, 0.56)}
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      d={equalLengthTickPath(geo.negE1, 0.56)}
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </g>
                )}

                {/* Reference +E1 = a · E2 (a times E2, equal magnitude & 180° opposite to -E1) */}
                <VectorArrow
                  from={origin}
                  to={geo.e1}
                  color="#e11d48"
                  strokeWidth={2.2}
                  dashed={true}
                  highlight={currentStep === 13}
                  label={currentStep === 13 ? 'E₁ = aE₂' : 'E₁'}
                  labelOffset={{ dx: 12, dy: -6 }}
                  showBadge={false}
                />

                {/* -E1 primary counter-EMF component */}
                <VectorArrow
                  from={origin}
                  to={geo.negE1}
                  color="#dc2626"
                  strokeWidth={2.4}
                  highlight={currentStep === 13}
                  stepNum={13}
                  label="-E₁"
                  labelOffset={{ dx: 18, dy: 20 }}
                  showBadge={showStepNumbers}
                />

                {currentStep === 13 && (
                  <g className="animate-fade-slide">
                    <rect
                      x="22"
                      y="22"
                      width="268"
                      height="44"
                      rx="6"
                      fill="#fff1f2"
                      stroke="#fda4af"
                      strokeWidth="1.2"
                    />
                    <text x="34" y="40" fill="#9f1239" fontSize="11.5" fontWeight="700">
                      |−E₁| = |E₁| = a · |E₂|
                    </text>
                    <text x="34" y="57" fill="#be123c" fontSize="11" className="font-math" fontStyle="italic">
                      E₁ 比 E₂ 大 a 倍 · −E₁ 與 E₁ 等長差 180°
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* STEP 14: I1*R1 */}
            {currentStep >= 14 && (
              <VectorArrow
                from={geo.i1r1Start}
                to={geo.i1r1End}
                color="#b45309"
                strokeWidth={2.2}
                highlight={currentStep === 14}
                stepNum={14}
                label="I₁R₁"
                labelOffset={{ dx: 18, dy: -12 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 15: I1*X1 */}
            {currentStep >= 15 && (
              <VectorArrow
                from={geo.i1x1Start}
                to={geo.i1x1End}
                color="#d97706"
                strokeWidth={2.2}
                highlight={currentStep === 15}
                stepNum={15}
                label="I₁X₁"
                labelOffset={{ dx: -44, dy: -8 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* STEP 16: V1 */}
            {currentStep >= 16 && (
              <VectorArrow
                from={origin}
                to={geo.v1}
                color="#9a3412"
                strokeWidth={2.7}
                highlight={currentStep === 16}
                stepNum={16}
                label="V₁"
                labelOffset={{ dx: -8, dy: geo.v1.im < -135 ? -14 : 24 }}
                showBadge={showStepNumbers}
              />
            )}

            {/* Diagram Caption */}
            <text x="430" y="424" textAnchor="middle" fill="#64748b" fontSize="12">
              實際變壓器的相量圖（
              {loadType === 'inductive'
                ? '電感性負載'
                : loadType === 'resistive'
                ? '純電阻負載'
                : '電容性負載'}
              ）
            </text>
          </svg>
        </div>

        {/* Step Scrubber Bar */}
        <div className="px-5 py-4 border-t border-slate-200 bg-slate-50/60 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStep((s) => Math.max(1, s - 1));
                }}
                disabled={currentStep <= 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
              >
                <SkipBack className="w-3.5 h-3.5" />
                上一步
              </button>
              <button
                type="button"
                onClick={handlePlayToggle}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? '暫停播放' : '逐步播放 1→16'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStep((s) => Math.min(16, s + 1));
                }}
                disabled={currentStep >= 16}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
              >
                下一步
                <SkipForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStep(1);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                從頭
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <label htmlFor="phasor-a-slider" className="text-slate-600 whitespace-nowrap">
                  匝數比 a：
                </label>
                <input
                  id="phasor-a-slider"
                  type="range"
                  min="0.5"
                  max="4"
                  step="0.5"
                  value={turnsRatio}
                  onChange={(e) => onChangeTurnsRatio(Number(e.target.value))}
                  className="w-20 accent-blue-600 cursor-pointer"
                />
                <span className="font-mono-tabular font-semibold text-blue-700 w-7 text-right">
                  {turnsRatio.toFixed(1)}
                </span>
              </div>

              {loadType !== 'resistive' && (
                <div className="flex items-center gap-2">
                  <label htmlFor="phasor-angle-slider" className="text-slate-600 whitespace-nowrap">
                    負載相角 θ₂：
                  </label>
                  <input
                    id="phasor-angle-slider"
                    type="range"
                    min="12"
                    max="50"
                    step="2"
                    value={pfAngleDeg}
                    onChange={(e) => setPfAngleDeg(Number(e.target.value))}
                    className="w-20 accent-blue-600 cursor-pointer"
                  />
                  <span className="font-mono-tabular font-semibold text-slate-900 w-8 text-right">
                    {pfAngleDeg}°
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 1..16 clickable step grid */}
          <div className="grid grid-cols-8 sm:grid-cols-16 gap-1">
            {PHASOR_STEPS.map((st) => {
              const isActive = st.step === currentStep;
              const isShown = st.step <= currentStep;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentStep(st.step);
                  }}
                  title={`步驟 ${st.step}: ${st.symbol} ${st.name}`}
                  className={`py-1.5 text-xs font-mono-tabular font-semibold rounded-md border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900'
                      : isShown
                      ? 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
                      : 'bg-white text-slate-400 border-slate-200 hover:text-slate-700'
                  }`}
                >
                  {st.step}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Current Step Details + Synchronized Mini Circuit (4 cols) */}
      <div className="lg:col-span-4 space-y-4">
        <div className="p-5 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>目前步驟</span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {activeStepInfo.step} / 16
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span
              className="text-2xl font-bold font-math italic"
              style={{ color: activeStepInfo.color }}
            >
              {activeStepInfo.symbol}
            </span>
            <span className="text-base font-semibold text-slate-900">{activeStepInfo.name}</span>
          </div>
          <div className="mt-3 px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-lg text-sm font-mono-tabular text-slate-800">
            {activeStepInfo.equation}
          </div>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            {activeStepInfo.geometryRule}
          </p>
        </div>

        {/* Synchronized Mini Equivalent Circuit showing exact highlighted quantity */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h4 className="text-xs font-semibold text-slate-900">對應等效電路位置</h4>
            <span
              className="text-xs font-semibold truncate"
              style={{ color: activeStepInfo.color }}
            >
              高亮：{activeStepInfo.symbol}（{activeStepInfo.name}）
            </span>
          </div>
          <div className="bg-slate-50 rounded-lg border border-slate-200/80 p-2">
            <EquivalentCircuitSvg
              visibleStep={6}
              showZoneLabels={false}
              showCurrentFlow={false}
              highlightTarget={activeStepInfo.highlightTarget}
              compact={true}
            />
          </div>
        </div>

        {/* Quick reference of all 4 phases */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <h4 className="text-xs font-semibold text-slate-900 mb-2.5">16 步四大作圖階段</h4>
          <div className="space-y-2 text-xs text-slate-600">
            <button
              type="button"
              onClick={() => setCurrentStep(5)}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 border border-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span className="font-medium text-slate-800">①–⑤ 二次側電壓多邊形</span>
              <span className="font-mono-tabular text-slate-500">V₂ → E₂</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(10)}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 border border-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span className="font-medium text-slate-800">⑥–⑩ 主磁通與鐵心激磁</span>
              <span className="font-mono-tabular text-slate-500">φ → I₀</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(12)}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 border border-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span className="font-medium text-slate-800">⑪–⑫ 一次側電流合成</span>
              <span className="font-mono-tabular text-slate-500">I₁&apos; + I₀ = I₁</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(16)}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 border border-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span className="font-medium text-slate-800">⑬–⑯ 一次側電壓多邊形</span>
              <span className="font-mono-tabular text-slate-500">-E₁ → V₁</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
