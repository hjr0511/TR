import React from 'react';
import {
  CircuitComponentId,
  PhasorHighlightTarget,
  TransformerParams,
  TransformerSolution,
} from '../types/transformer';

interface EquivalentCircuitSvgProps {
  /** Progressive reveal step 1..6 (6 = full diagram) */
  visibleStep?: number;
  /** Show textbook 4-zone color callouts */
  showZoneLabels?: boolean;
  /** Show live animated current flow dashes & directional markers */
  showCurrentFlow?: boolean;
  /** Show live numeric values next to components */
  showLiveValues?: boolean;
  /** Currently selected / inspected component */
  selectedComponent?: CircuitComponentId | null;
  /** Pinpoint phasor highlight target (voltages, currents, flux, impedances) */
  highlightTarget?: PhasorHighlightTarget | null;
  /** Callback when user clicks a component */
  onSelectComponent?: (id: CircuitComponentId) => void;
  /** Callback when user toggles switch S directly on diagram */
  onToggleSwitch?: () => void;
  /** Optional simulation params & solution for live values and flow intensity */
  params?: TransformerParams;
  solution?: TransformerSolution;
  /** Compact mode for synchronized mini diagram inside Phasor view */
  compact?: boolean;
}

/** Crisp IEEE/Textbook zig-zag horizontal resistor path starting at (x, y), length 64 */
function horizontalResistorPath(x: number, y: number): string {
  return `M ${x} ${y} l 6 0 l 4 -11 l 8 22 l 8 -22 l 8 22 l 8 -22 l 8 22 l 4 -11 l 10 0`;
}

/** Crisp vertical resistor path starting at (x, y), length 54 */
function verticalResistorPath(x: number, y: number): string {
  return `M ${x} ${y} l 0 5 l -9 4 l 18 7 l -18 7 l 18 7 l -18 7 l 18 7 l -9 4 l 0 6`;
}

/** Crisp horizontal 4-loop inductor coil starting at (x, y), length 72 */
function horizontalInductorPath(x: number, y: number): string {
  return [
    `M ${x} ${y}`,
    `c 0 -14 18 -14 18 0`,
    `c 0 7 -6 7 -6 0`,
    `c 0 -14 22 -14 22 0`,
    `c 0 7 -6 7 -6 0`,
    `c 0 -14 22 -14 22 0`,
    `c 0 7 -6 7 -6 0`,
    `c 0 -14 18 -14 18 0`,
  ].join(' ');
}

/** Crisp vertical 4-loop inductor facing right (for primary coil N1) */
function verticalCoilRightPath(x: number, y: number): string {
  return [
    `M ${x} ${y}`,
    `c 15 0 15 20 0 20`,
    `c -7 0 -7 -6 0 -6`,
    `c 15 0 15 22 0 22`,
    `c -7 0 -7 -6 0 -6`,
    `c 15 0 15 22 0 22`,
    `c -7 0 -7 -6 0 -6`,
    `c 15 0 15 20 0 20`,
  ].join(' ');
}

/** Crisp vertical 4-loop inductor facing left (for secondary coil N2) */
function verticalCoilLeftPath(x: number, y: number): string {
  return [
    `M ${x} ${y}`,
    `c -15 0 -15 20 0 20`,
    `c 7 0 7 -6 0 -6`,
    `c -15 0 -15 22 0 22`,
    `c 7 0 7 -6 0 -6`,
    `c -15 0 -15 22 0 22`,
    `c 7 0 7 -6 0 -6`,
    `c -15 0 -15 20 0 20`,
  ].join(' ');
}

/** Crisp vertical magnetizing coil Bm (4 loops, height 54) */
function verticalInductorBmPath(x: number, y: number): string {
  return [
    `M ${x} ${y}`,
    `c 13 0 13 15 0 15`,
    `c -6 0 -6 -4 0 -4`,
    `c 13 0 13 16 0 16`,
    `c -6 0 -6 -4 0 -4`,
    `c 13 0 13 16 0 16`,
    `c -6 0 -6 -4 0 -4`,
    `c 13 0 13 15 0 15`,
  ].join(' ');
}

export const EquivalentCircuitSvg: React.FC<EquivalentCircuitSvgProps> = ({
  visibleStep = 6,
  showZoneLabels = true,
  showCurrentFlow = true,
  showLiveValues = false,
  selectedComponent = null,
  highlightTarget = null,
  onSelectComponent,
  onToggleSwitch,
  params,
  solution,
  compact = false,
}) => {
  const showIdeal = visibleStep >= 1;
  const showPrimaryWinding = visibleStep >= 2;
  const showCoreBranch = visibleStep >= 3;
  const showSecondaryWinding = visibleStep >= 4;
  const showLoad = visibleStep >= 5;
  const showTextbookBlocks = showZoneLabels && visibleStep >= 6;

  const isClosed = params ? params.switchClosed : true;
  const hasLoadCurrent = showLoad && isClosed;
  const hasCoreCurrent = showCoreBranch && showPrimaryWinding;

  // Animation speed scales slightly with real current magnitude when available
  const primarySpeed = solution ? Math.max(0.45, Math.min(1.6, 4 / Math.max(1, solution.i1Mag))) : 1.05;
  const secondarySpeed = solution ? Math.max(0.45, Math.min(1.6, 6 / Math.max(1, solution.i2Mag))) : 1.05;

  const isSelected = (id: CircuitComponentId) => selectedComponent === id;

  const interactiveProps = (id: CircuitComponentId, ariaLabel: string) =>
    onSelectComponent
      ? {
          role: 'button' as const,
          tabIndex: 0,
          'aria-label': ariaLabel,
          onClick: () => onSelectComponent(id),
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectComponent(id);
            }
          },
          className: 'cursor-pointer focus:outline-none group',
        }
      : {};

  return (
    <svg
      viewBox={compact ? '25 110 875 265' : '0 0 920 420'}
      className="w-full h-auto select-none"
      role="img"
      aria-label="實際變壓器等效電路圖"
    >
      <defs>
        <marker
          id="arrow-emerald"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
        </marker>
        <marker
          id="arrow-teal"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e" />
        </marker>
        <marker
          id="arrow-slate"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#475569" />
        </marker>
        <marker
          id="arrow-blue"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8" />
        </marker>
      </defs>

      {/* ================================
          TEXTBOOK 4-ZONE COLORED BACKDROPS
          ================================ */}
      {showTextbookBlocks && !compact && (
        <g className="animate-fade-slide">
          {/* Primary Winding Highlight Zone */}
          <rect
            x="130"
            y="124"
            width="176"
            height="48"
            rx="8"
            fill="#fef3c7"
            fillOpacity="0.82"
            stroke="#f59e0b"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          {/* Core Branch Highlight Zone */}
          <rect
            x="278"
            y="186"
            width="124"
            height="128"
            rx="8"
            fill="#ccfbf1"
            fillOpacity="0.72"
            stroke="#14b8a6"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          {/* Ideal Transformer Highlight Zone */}
          <rect
            x="414"
            y="140"
            width="148"
            height="202"
            rx="8"
            fill="#dbeafe"
            fillOpacity="0.72"
            stroke="#3b82f6"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          {/* Secondary Winding Highlight Zone */}
          <rect
            x="600"
            y="124"
            width="178"
            height="48"
            rx="8"
            fill="#fef3c7"
            fillOpacity="0.82"
            stroke="#f59e0b"
            strokeWidth="1"
            strokeDasharray="4 3"
          />

          {/* Top Callout Box 1: Primary Winding */}
          <g>
            <rect
              x="126"
              y="18"
              width="184"
              height="74"
              rx="6"
              fill="#fffbeb"
              stroke="#d97706"
              strokeWidth="1.2"
            />
            <rect x="126" y="18" width="184" height="24" rx="5" fill="#d97706" />
            <text x="218" y="34" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="600">
              一次繞組等效電路
            </text>
            <text x="218" y="59" textAnchor="middle" fill="#78350f" fontSize="12">
              一次側繞組電阻 R₁
            </text>
            <text x="218" y="79" textAnchor="middle" fill="#78350f" fontSize="12">
              一次側漏磁電抗 X₁
            </text>
            <line x1="218" y1="92" x2="218" y2="120" stroke="#d97706" strokeWidth="1.4" />
            <polygon points="214,117 222,117 218,124" fill="#d97706" />
          </g>

          {/* Top Callout Box 2: Ideal Transformer */}
          <g>
            <rect
              x="388"
              y="18"
              width="200"
              height="74"
              rx="6"
              fill="#eff6ff"
              stroke="#2563eb"
              strokeWidth="1.2"
            />
            <rect x="388" y="18" width="200" height="24" rx="5" fill="#1d4ed8" />
            <text x="488" y="34" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="600">
              理想變壓器轉換電路
            </text>
            <text
              x="488"
              y="69"
              textAnchor="middle"
              fill="#1e3a8a"
              fontSize="13.5"
              className="font-math"
              fontStyle="italic"
              fontWeight="600"
            >
              a = N₁/N₂ = E₁/E₂ = I₂/I₁&apos;
            </text>
            <line x1="488" y1="92" x2="488" y2="136" stroke="#2563eb" strokeWidth="1.4" />
            <polygon points="484,133 492,133 488,140" fill="#2563eb" />
          </g>

          {/* Top Callout Box 3: Secondary Winding */}
          <g>
            <rect
              x="600"
              y="18"
              width="184"
              height="74"
              rx="6"
              fill="#fffbeb"
              stroke="#d97706"
              strokeWidth="1.2"
            />
            <rect x="600" y="18" width="184" height="24" rx="5" fill="#d97706" />
            <text x="692" y="34" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="600">
              二次繞組等效電路
            </text>
            <text x="692" y="59" textAnchor="middle" fill="#78350f" fontSize="12">
              二次側繞組電阻 R₂
            </text>
            <text x="692" y="79" textAnchor="middle" fill="#78350f" fontSize="12">
              二次側漏磁電抗 X₂
            </text>
            <line x1="692" y1="92" x2="692" y2="120" stroke="#d97706" strokeWidth="1.4" />
            <polygon points="688,117 696,117 692,124" fill="#d97706" />
          </g>

          {/* Left Callout Box 4: Core Equivalent Circuit */}
          <g>
            <rect
              x="116"
              y="214"
              width="136"
              height="74"
              rx="6"
              fill="#f0fdfa"
              stroke="#0f766e"
              strokeWidth="1.2"
            />
            <rect x="116" y="214" width="136" height="24" rx="5" fill="#0f766e" />
            <text x="184" y="230" textAnchor="middle" fill="#ffffff" fontSize="12.5" fontWeight="600">
              鐵心等效電路
            </text>
            <text x="184" y="256" textAnchor="middle" fill="#134e4a" fontSize="12">
              激磁電導 Gₑ
            </text>
            <text x="184" y="276" textAnchor="middle" fill="#134e4a" fontSize="12">
              激磁電納 Bₘ
            </text>
            <line x1="252" y1="251" x2="274" y2="251" stroke="#0f766e" strokeWidth="1.4" />
            <polygon points="271,247 271,255 278,251" fill="#0f766e" />
          </g>
        </g>
      )}

      {/* ================================
          STEP 1: IDEAL TRANSFORMER CORE
          ================================ */}
      {showIdeal && (
        <g
          key="step-ideal"
          {...interactiveProps('ideal', '理想變壓器轉換電路 N1:N2')}
        >
          {isSelected('ideal') && (
            <rect
              x="418"
              y="144"
              width="140"
              height="194"
              rx="8"
              fill="#dbeafe"
              fillOpacity="0.6"
              stroke="#2563eb"
              strokeWidth="2"
            />
          )}

          {/* Primary ideal coil top & bottom leads */}
          <path
            d="M 426 148 L 466 148 L 466 206"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="animate-stroke-draw"
          />
          <path
            d="M 466 278 L 466 332 L 426 332"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="animate-stroke-draw"
          />
          {/* Primary coil loops N1 */}
          <path
            d={verticalCoilRightPath(466, 206)}
            fill="none"
            stroke={isSelected('ideal') ? '#1d4ed8' : '#0f172a'}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-stroke-draw"
          />

          {/* Twin iron core vertical bars */}
          <line
            x1="485"
            y1="196"
            x2="485"
            y2="290"
            stroke="#1e3a8a"
            strokeWidth="2.6"
            strokeLinecap="round"
            className="animate-stroke-draw"
          />
          <line
            x1="493"
            y1="196"
            x2="493"
            y2="290"
            stroke="#1e3a8a"
            strokeWidth="2.6"
            strokeLinecap="round"
            className="animate-stroke-draw"
          />

          {/* Polarity dots */}
          <circle cx="458" cy="206" r="2.8" fill="#1e3a8a" />
          <circle cx="520" cy="206" r="2.8" fill="#1e3a8a" />

          {/* Secondary coil loops N2 */}
          <path
            d={verticalCoilLeftPath(512, 206)}
            fill="none"
            stroke={isSelected('ideal') ? '#1d4ed8' : '#0f172a'}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-stroke-draw"
          />
          {/* Secondary ideal coil leads */}
          <path
            d="M 512 206 L 512 148 L 560 148"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="animate-stroke-draw"
          />
          <path
            d="M 512 278 L 512 332 L 560 332"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="animate-stroke-draw"
          />

          {/* Labels E1, E2, N1, N2 */}
          <text
            x="434"
            y="246"
            textAnchor="middle"
            fill="#1e3a8a"
            fontSize="15"
            fontStyle="italic"
            fontWeight="600"
            className="font-math"
          >
            E₁
          </text>
          <text
            x="544"
            y="246"
            textAnchor="middle"
            fill="#1e3a8a"
            fontSize="15"
            fontStyle="italic"
            fontWeight="600"
            className="font-math"
          >
            E₂
          </text>
          <text
            x="456"
            y="316"
            textAnchor="middle"
            fill="#334155"
            fontSize="13.5"
            fontStyle="italic"
            className="font-math"
          >
            N₁
          </text>
          <text
            x="522"
            y="316"
            textAnchor="middle"
            fill="#334155"
            fontSize="13.5"
            fontStyle="italic"
            className="font-math"
          >
            N₂
          </text>

          {showLiveValues && solution && params && (
            <g className="font-mono-tabular">
              <text x="489" y="182" textAnchor="middle" fill="#1d4ed8" fontSize="11" fontWeight="600">
                a = {params.turnsRatio.toFixed(1)}
              </text>
              <text x="434" y="263" textAnchor="middle" fill="#1d4ed8" fontSize="10.5">
                {solution.e1Mag.toFixed(1)}V
              </text>
              <text x="544" y="263" textAnchor="middle" fill="#1d4ed8" fontSize="10.5">
                {solution.e2Mag.toFixed(1)}V
              </text>
            </g>
          )}
        </g>
      )}

      {/* ================================
          STEP 2: PRIMARY WINDING (R1, X1)
          ================================ */}
      {showPrimaryWinding && (
        <g key="step-primary">
          {/* Input bus rails */}
          <path
            d="M 64 148 L 136 148"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            className="animate-stroke-draw"
          />
          <path
            d="M 200 148 L 224 148"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            className="animate-stroke-draw"
          />
          <path
            d="M 296 148 L 426 148"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            className="animate-stroke-draw"
          />
          {/* Primary return bottom rail */}
          <path
            d="M 64 332 L 426 332"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            className="animate-stroke-draw"
          />

          {/* Input Terminals V1 */}
          <circle cx="64" cy="148" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="64" cy="332" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <line
            x1="64"
            y1="164"
            x2="64"
            y2="316"
            stroke="#64748b"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            markerStart="url(#arrow-slate)"
            markerEnd="url(#arrow-slate)"
          />
          <text
            x="45"
            y="245"
            textAnchor="middle"
            fill="#0f172a"
            fontSize="15.5"
            fontStyle="italic"
            fontWeight="600"
            className="font-math"
          >
            V₁
          </text>
          {showLiveValues && solution && (
            <text
              x="45"
              y="263"
              textAnchor="middle"
              fill="#334155"
              fontSize="11"
              className="font-mono-tabular"
            >
              {solution.v1Mag.toFixed(0)}V
            </text>
          )}

          {/* I1 current arrow */}
          <line
            x1="84"
            y1="148"
            x2="118"
            y2="148"
            stroke="#059669"
            strokeWidth="3.2"
            markerEnd="url(#arrow-emerald)"
          />
          <text
            x="101"
            y="134"
            textAnchor="middle"
            fill="#047857"
            fontSize="14.5"
            fontStyle="italic"
            fontWeight="600"
            className="font-math"
          >
            I₁
          </text>
          {showLiveValues && solution && (
            <text
              x="101"
              y="168"
              textAnchor="middle"
              fill="#047857"
              fontSize="10.5"
              className="font-mono-tabular"
            >
              {solution.i1Mag.toFixed(2)}A
            </text>
          )}

          {/* Component R1 */}
          <g {...interactiveProps('R1', '一次側繞組電阻 R1')}>
            <rect
              x="133"
              y="126"
              width="70"
              height="44"
              rx="6"
              fill={isSelected('R1') ? '#fde68a' : 'transparent'}
              fillOpacity={isSelected('R1') ? 0.65 : 0}
              stroke={isSelected('R1') ? '#b45309' : 'transparent'}
              strokeWidth="1.8"
            />
            <path
              d={horizontalResistorPath(136, 148)}
              fill="none"
              stroke={isSelected('R1') ? '#b45309' : '#0f172a'}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-stroke-draw"
            />
            <text
              x="168"
              y="121"
              textAnchor="middle"
              fill="#92400e"
              fontSize="14.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              R₁
            </text>
            {showLiveValues && params && (
              <text
                x="168"
                y="181"
                textAnchor="middle"
                fill="#92400e"
                fontSize="10.5"
                className="font-mono-tabular"
              >
                {params.r1.toFixed(2)}Ω
              </text>
            )}
          </g>

          {/* Component X1 */}
          <g {...interactiveProps('X1', '一次側漏磁電抗 X1')}>
            <rect
              x="220"
              y="126"
              width="80"
              height="44"
              rx="6"
              fill={isSelected('X1') ? '#fde68a' : 'transparent'}
              fillOpacity={isSelected('X1') ? 0.65 : 0}
              stroke={isSelected('X1') ? '#b45309' : 'transparent'}
              strokeWidth="1.8"
            />
            <path
              d={horizontalInductorPath(224, 148)}
              fill="none"
              stroke={isSelected('X1') ? '#b45309' : '#0f172a'}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-stroke-draw"
            />
            <text
              x="260"
              y="121"
              textAnchor="middle"
              fill="#92400e"
              fontSize="14.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              X₁
            </text>
            {showLiveValues && params && (
              <text
                x="260"
                y="181"
                textAnchor="middle"
                fill="#92400e"
                fontSize="10.5"
                className="font-mono-tabular"
              >
                {params.x1.toFixed(2)}Ω
              </text>
            )}
          </g>

          {/* Live animated current flow overlay on primary rail */}
          {showCurrentFlow && (hasLoadCurrent || hasCoreCurrent) && (
            <path
              d="M 70 148 L 340 148"
              fill="none"
              stroke="#059669"
              strokeWidth="2.6"
              strokeOpacity="0.45"
              className="animate-current-flow"
              style={{ animationDuration: `${primarySpeed}s` }}
            />
          )}
        </g>
      )}

      {/* ================================
          STEP 3: IRON CORE SHUNT (Ge, Bm)
          ================================ */}
      {showCoreBranch && (
        <g key="step-core">
          {/* Junction dots */}
          <circle cx="342" cy="148" r="3.6" fill="#0f172a" />
          <circle cx="342" cy="332" r="3.6" fill="#0f172a" />

          {/* Vertical lead from top rail to split, and rejoin to bottom rail */}
          <path
            d="M 342 148 L 342 192 M 308 192 L 376 192 M 308 304 L 376 304 M 342 304 L 342 332"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.1"
            className="animate-stroke-draw"
          />
          <circle cx="342" cy="192" r="2.8" fill="#0f172a" />
          <circle cx="342" cy="304" r="2.8" fill="#0f172a" />

          {/* I0 downward arrow */}
          <line
            x1="342"
            y1="156"
            x2="342"
            y2="181"
            stroke="#059669"
            strokeWidth="2.8"
            markerEnd="url(#arrow-emerald)"
          />
          <text
            x="359"
            y="174"
            fill="#047857"
            fontSize="13.5"
            fontStyle="italic"
            fontWeight="600"
            className="font-math"
          >
            I₀
          </text>

          {/* I1' load component arrow entering ideal transformer */}
          <line
            x1="366"
            y1="148"
            x2="404"
            y2="148"
            stroke={hasLoadCurrent ? '#059669' : '#94a3b8'}
            strokeWidth="2.8"
            markerEnd="url(#arrow-emerald)"
            opacity={hasLoadCurrent ? 1 : 0.4}
          />
          <text
            x="386"
            y="134"
            textAnchor="middle"
            fill={hasLoadCurrent ? '#047857' : '#64748b'}
            fontSize="14"
            fontStyle="italic"
            fontWeight="600"
            className="font-math"
          >
            I₁&apos;
          </text>
          {showLiveValues && solution && (
            <text
              x="386"
              y="167"
              textAnchor="middle"
              fill={hasLoadCurrent ? '#047857' : '#94a3b8'}
              fontSize="10"
              className="font-mono-tabular"
            >
              {solution.i1PrimeMag.toFixed(2)}A
            </text>
          )}

          {/* Left shunt branch: Ge (Core Loss Conductance) */}
          <g {...interactiveProps('Ge', '激磁電導 Ge（代表鐵損）')}>
            <rect
              x="280"
              y="196"
              width="52"
              height="104"
              rx="6"
              fill={isSelected('Ge') ? '#99f6e4' : 'transparent'}
              fillOpacity={isSelected('Ge') ? 0.6 : 0}
              stroke={isSelected('Ge') ? '#0f766e' : 'transparent'}
              strokeWidth="1.8"
            />
            <path
              d="M 308 192 L 308 225 M 308 279 L 308 304"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <line
              x1="308"
              y1="199"
              x2="308"
              y2="217"
              stroke="#0f766e"
              strokeWidth="2.4"
              markerEnd="url(#arrow-teal)"
            />
            <text
              x="293"
              y="213"
              textAnchor="end"
              fill="#0f766e"
              fontSize="12.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              Iₑ
            </text>
            <path
              d={verticalResistorPath(308, 225)}
              fill="none"
              stroke={isSelected('Ge') ? '#0f766e' : '#0f172a'}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-stroke-draw"
            />
            <text
              x="291"
              y="258"
              textAnchor="end"
              fill="#115e59"
              fontSize="13.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              Gₑ
            </text>
            {showLiveValues && solution && (
              <text
                x="291"
                y="273"
                textAnchor="end"
                fill="#0f766e"
                fontSize="9.5"
                className="font-mono-tabular"
              >
                {solution.ieMag.toFixed(2)}A
              </text>
            )}
          </g>

          {/* Right shunt branch: Bm (Magnetizing Susceptance) */}
          <g {...interactiveProps('Bm', '激磁電納 Bm（建立主磁通）')}>
            <rect
              x="348"
              y="196"
              width="52"
              height="104"
              rx="6"
              fill={isSelected('Bm') ? '#99f6e4' : 'transparent'}
              fillOpacity={isSelected('Bm') ? 0.6 : 0}
              stroke={isSelected('Bm') ? '#0f766e' : 'transparent'}
              strokeWidth="1.8"
            />
            <path
              d="M 376 192 L 376 225 M 376 277 L 376 304"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <line
              x1="376"
              y1="199"
              x2="376"
              y2="217"
              stroke="#0f766e"
              strokeWidth="2.4"
              markerEnd="url(#arrow-teal)"
            />
            <text
              x="363"
              y="213"
              textAnchor="end"
              fill="#0f766e"
              fontSize="12.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              Iₘ
            </text>
            <path
              d={verticalInductorBmPath(376, 225)}
              fill="none"
              stroke={isSelected('Bm') ? '#0f766e' : '#0f172a'}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-stroke-draw"
            />
            <text
              x="362"
              y="258"
              textAnchor="end"
              fill="#115e59"
              fontSize="13.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              Bₘ
            </text>
            {showLiveValues && solution && (
              <text
                x="362"
                y="273"
                textAnchor="end"
                fill="#0f766e"
                fontSize="9.5"
                className="font-mono-tabular"
              >
                {solution.imMag.toFixed(2)}A
              </text>
            )}
          </g>

          {/* Animated shunt current flow */}
          {showCurrentFlow && hasCoreCurrent && (
            <>
              <path
                d="M 342 150 L 342 192 L 308 192 L 308 304 L 342 304 L 342 330"
                fill="none"
                stroke="#0d9488"
                strokeWidth="2"
                strokeOpacity="0.45"
                className="animate-current-flow"
                style={{ animationDuration: '1.6s' }}
              />
              <path
                d="M 342 192 L 376 192 L 376 304 L 342 304"
                fill="none"
                stroke="#0d9488"
                strokeWidth="2"
                strokeOpacity="0.45"
                className="animate-current-flow"
                style={{ animationDuration: '1.35s' }}
              />
            </>
          )}
        </g>
      )}

      {/* ================================
          STEP 4: SECONDARY WINDING (R2, X2)
          ================================ */}
      {showSecondaryWinding && (
        <g key="step-secondary">
          {/* Secondary rails */}
          <path
            d="M 560 148 L 608 148 M 672 148 L 696 148 M 768 148 L 806 148"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            className="animate-stroke-draw"
          />
          <path
            d="M 560 332 L 806 332"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            className="animate-stroke-draw"
          />

          {/* I2 current arrow */}
          <line
            x1="560"
            y1="148"
            x2="594"
            y2="148"
            stroke={hasLoadCurrent ? '#059669' : '#94a3b8'}
            strokeWidth="3.2"
            markerEnd="url(#arrow-emerald)"
            opacity={hasLoadCurrent ? 1 : 0.4}
          />
          <text
            x="577"
            y="134"
            textAnchor="middle"
            fill={hasLoadCurrent ? '#047857' : '#64748b'}
            fontSize="14.5"
            fontStyle="italic"
            fontWeight="600"
            className="font-math"
          >
            I₂
          </text>
          {showLiveValues && solution && (
            <text
              x="577"
              y="168"
              textAnchor="middle"
              fill={hasLoadCurrent ? '#047857' : '#94a3b8'}
              fontSize="10.5"
              className="font-mono-tabular"
            >
              {solution.i2Mag.toFixed(2)}A
            </text>
          )}

          {/* Component R2 */}
          <g {...interactiveProps('R2', '二次側繞組電阻 R2')}>
            <rect
              x="605"
              y="126"
              width="70"
              height="44"
              rx="6"
              fill={isSelected('R2') ? '#fde68a' : 'transparent'}
              fillOpacity={isSelected('R2') ? 0.65 : 0}
              stroke={isSelected('R2') ? '#b45309' : 'transparent'}
              strokeWidth="1.8"
            />
            <path
              d={horizontalResistorPath(608, 148)}
              fill="none"
              stroke={isSelected('R2') ? '#b45309' : '#0f172a'}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-stroke-draw"
            />
            <text
              x="640"
              y="121"
              textAnchor="middle"
              fill="#92400e"
              fontSize="14.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              R₂
            </text>
            {showLiveValues && params && (
              <text
                x="640"
                y="181"
                textAnchor="middle"
                fill="#92400e"
                fontSize="10.5"
                className="font-mono-tabular"
              >
                {params.r2.toFixed(2)}Ω
              </text>
            )}
          </g>

          {/* Component X2 */}
          <g {...interactiveProps('X2', '二次側漏磁電抗 X2')}>
            <rect
              x="692"
              y="126"
              width="80"
              height="44"
              rx="6"
              fill={isSelected('X2') ? '#fde68a' : 'transparent'}
              fillOpacity={isSelected('X2') ? 0.65 : 0}
              stroke={isSelected('X2') ? '#b45309' : 'transparent'}
              strokeWidth="1.8"
            />
            <path
              d={horizontalInductorPath(696, 148)}
              fill="none"
              stroke={isSelected('X2') ? '#b45309' : '#0f172a'}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-stroke-draw"
            />
            <text
              x="732"
              y="121"
              textAnchor="middle"
              fill="#92400e"
              fontSize="14.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              X₂
            </text>
            {showLiveValues && params && (
              <text
                x="732"
                y="181"
                textAnchor="middle"
                fill="#92400e"
                fontSize="10.5"
                className="font-mono-tabular"
              >
                {params.x2.toFixed(2)}Ω
              </text>
            )}
          </g>

          {/* Output Terminals V2 */}
          <circle cx="806" cy="148" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="806" cy="332" r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <line
            x1="806"
            y1="164"
            x2="806"
            y2="316"
            stroke="#64748b"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            markerStart="url(#arrow-slate)"
            markerEnd="url(#arrow-slate)"
          />
          <text
            x="788"
            y="245"
            textAnchor="middle"
            fill="#0f172a"
            fontSize="15.5"
            fontStyle="italic"
            fontWeight="600"
            className="font-math"
          >
            V₂
          </text>
          {showLiveValues && solution && (
            <text
              x="788"
              y="263"
              textAnchor="middle"
              fill="#334155"
              fontSize="11"
              className="font-mono-tabular"
            >
              {solution.v2Mag.toFixed(1)}V
            </text>
          )}
        </g>
      )}

      {/* ================================
          STEP 5: SWITCH S & LOAD Z_L
          ================================ */}
      {showLoad && (
        <g key="step-load">
          {/* Wires to switch & load */}
          <path
            d="M 811 148 L 860 148 L 860 184 M 860 220 L 860 242 M 860 304 L 860 332 L 811 332"
            fill="none"
            stroke="#0f172a"
            strokeWidth="2.2"
            className="animate-stroke-draw"
          />

          {/* Interactive Switch S */}
          <g
            role={onToggleSwitch ? 'button' : undefined}
            tabIndex={onToggleSwitch ? 0 : undefined}
            aria-label={isClosed ? '開關 S（已閉合：有載），點擊切斷' : '開關 S（已切斷：無載），點擊閉合'}
            onClick={onToggleSwitch}
            onKeyDown={(e) => {
              if (onToggleSwitch && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onToggleSwitch();
              }
            }}
            className={onToggleSwitch ? 'cursor-pointer focus:outline-none' : ''}
          >
            <rect
              x="836"
              y="174"
              width="58"
              height="56"
              rx="6"
              fill={onToggleSwitch ? '#f8fafc' : 'transparent'}
              fillOpacity={onToggleSwitch ? 0.85 : 0}
              stroke={onToggleSwitch ? (isClosed ? '#059669' : '#dc2626') : 'transparent'}
              strokeWidth="1.2"
              strokeDasharray={onToggleSwitch ? '3 2' : undefined}
            />
            <circle cx="860" cy="184" r="3.4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <circle cx="860" cy="220" r="3.4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            {/* Switch blade */}
            <line
              x1="860"
              y1="220"
              x2={isClosed ? 860 : 876}
              y2={isClosed ? 184 : 189}
              stroke={isClosed ? '#059669' : '#dc2626'}
              strokeWidth="2.8"
              strokeLinecap="round"
              style={{ transition: 'all 180ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
            <text
              x="882"
              y="206"
              fill={isClosed ? '#047857' : '#b91c1c'}
              fontSize="14"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              S
            </text>
          </g>

          {/* Load Block Z_L */}
          <g {...interactiveProps('load', '負載阻抗 ZL')}>
            <rect
              x="844"
              y="242"
              width="32"
              height="62"
              rx="4"
              fill={isSelected('load') ? '#e0f2fe' : '#ffffff'}
              stroke={isSelected('load') ? '#0284c7' : '#0f172a'}
              strokeWidth="2.2"
            />
            <text x="860" y="268" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">
              負
            </text>
            <text x="860" y="288" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">
              載
            </text>
            <text
              x="832"
              y="278"
              textAnchor="end"
              fill="#334155"
              fontSize="13.5"
              fontStyle="italic"
              fontWeight="600"
              className="font-math"
            >
              Z_L
            </text>
          </g>

          {/* On-diagram No-Load visual annotation when switch S is open */}
          {!isClosed && !compact && (
            <g className="animate-fade-slide">
              <rect
                x="560"
                y="188"
                width="210"
                height="44"
                rx="6"
                fill="#fff1f2"
                stroke="#fda4af"
                strokeWidth="1.2"
              />
              <text
                x="665"
                y="206"
                textAnchor="middle"
                fill="#be123c"
                fontSize="11.5"
                fontWeight="700"
              >
                開關 S 打開（無載開路）
              </text>
              <text
                x="665"
                y="223"
                textAnchor="middle"
                fill="#9f1239"
                fontSize="11"
                className="font-mono-tabular"
              >
                I₂ = 0 · I₁&apos; = 0 · 僅剩 I₁ = I₀
              </text>
            </g>
          )}

          {/* Animated Secondary & Primary Load Component Current */}
          {showCurrentFlow && hasLoadCurrent && (
            <>
              <path
                d="M 342 148 L 466 148 L 466 206 M 466 278 L 466 332 L 70 332"
                fill="none"
                stroke="#059669"
                strokeWidth="2.2"
                strokeOpacity="0.4"
                className="animate-current-flow"
                style={{ animationDuration: `${primarySpeed}s` }}
              />
              <path
                d="M 512 206 L 512 148 L 860 148 L 860 332 L 512 332 L 512 278"
                fill="none"
                stroke="#059669"
                strokeWidth="2.4"
                strokeOpacity="0.45"
                className="animate-current-flow"
                style={{ animationDuration: `${secondarySpeed}s` }}
              />
            </>
          )}
        </g>
      )}

      {/* ================================
          BOTTOM SIDE BRACES (一次側 / 二次側)
          ================================ */}
      {!compact && visibleStep >= 2 && (
        <g fill="#475569" fontSize="13" fontWeight="500">
          <line x1="64" y1="364" x2="466" y2="364" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="64" y1="358" x2="64" y2="370" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="466" y1="358" x2="466" y2="370" stroke="#cbd5e1" strokeWidth="1.2" />
          <text x="265" y="384" textAnchor="middle">
            一次側（輸入端）
          </text>

          {visibleStep >= 4 && (
            <>
              <line x1="512" y1="364" x2="860" y2="364" stroke="#cbd5e1" strokeWidth="1.2" />
              <line x1="512" y1="358" x2="512" y2="370" stroke="#cbd5e1" strokeWidth="1.2" />
              <line x1="860" y1="358" x2="860" y2="370" stroke="#cbd5e1" strokeWidth="1.2" />
              <text x="686" y="384" textAnchor="middle">
                二次側（輸出端）
              </text>
            </>
          )}

          <text x="488" y="408" textAnchor="middle" fill="#64748b" fontSize="12">
            實際變壓器的等效電路圖
          </text>
        </g>
      )}
      {/* ================================
          PINPOINT PHASOR HIGHLIGHT OVERLAY
          (High-contrast spotlight for E1, E2, V1, V2, φ, I1, I0, Ie, Im, I1', I2, R1, X1, R2, X2)
          ================================ */}
      {highlightTarget && (
        <g pointerEvents="none">
          {highlightTarget === 'V1' && (
            <g>
              <rect x="26" y="132" width="54" height="216" rx="10" fill="#fed7aa" fillOpacity="0.48" stroke="#c2410c" strokeWidth="4" />
              <line x1="64" y1="164" x2="64" y2="316" stroke="#c2410c" strokeWidth="3.5" />
              <text x="45" y="245" textAnchor="middle" fill="#9a3412" fontSize="19" fontStyle="italic" fontWeight="700" className="font-math">
                V₁
              </text>
            </g>
          )}

          {highlightTarget === 'V2' && (
            <g>
              <rect x="768" y="132" width="54" height="216" rx="10" fill="#cbd5e1" fillOpacity="0.52" stroke="#0f172a" strokeWidth="4" />
              <line x1="806" y1="164" x2="806" y2="316" stroke="#0f172a" strokeWidth="3.5" />
              <text x="788" y="245" textAnchor="middle" fill="#0f172a" fontSize="19" fontStyle="italic" fontWeight="700" className="font-math">
                V₂
              </text>
            </g>
          )}

          {highlightTarget === 'I1' && (
            <g>
              <rect x="74" y="114" width="56" height="54" rx="10" fill="#dbeafe" fillOpacity="0.82" stroke="#1d4ed8" strokeWidth="4" />
              <line x1="82" y1="148" x2="119" y2="148" stroke="#1d4ed8" strokeWidth="5" markerEnd="url(#arrow-blue)" />
              <text x="101" y="135" textAnchor="middle" fill="#1e3a8a" fontSize="18" fontStyle="italic" fontWeight="700" className="font-math">
                I₁
              </text>
            </g>
          )}

          {highlightTarget === 'I2' && (
            <g>
              <rect x="550" y="114" width="56" height="54" rx="10" fill="#dbeafe" fillOpacity="0.82" stroke="#1d4ed8" strokeWidth="4" />
              <line x1="558" y1="148" x2="595" y2="148" stroke="#1d4ed8" strokeWidth="5" markerEnd="url(#arrow-blue)" />
              <text x="577" y="135" textAnchor="middle" fill="#1e3a8a" fontSize="18" fontStyle="italic" fontWeight="700" className="font-math">
                I₂
              </text>
            </g>
          )}

          {highlightTarget === 'I1Prime' && (
            <g>
              {/* Highlight I1' primary load component AND reference I2 */}
              <rect x="356" y="114" width="60" height="54" rx="10" fill="#dbeafe" fillOpacity="0.85" stroke="#1d4ed8" strokeWidth="4" />
              <line x1="364" y1="148" x2="404" y2="148" stroke="#1d4ed8" strokeWidth="5" markerEnd="url(#arrow-blue)" />
              <text x="386" y="135" textAnchor="middle" fill="#1e3a8a" fontSize="18" fontStyle="italic" fontWeight="700" className="font-math">
                I₁&apos;
              </text>
              <rect x="550" y="116" width="56" height="50" rx="10" fill="#dbeafe" fillOpacity="0.45" stroke="#2563eb" strokeWidth="3" strokeDasharray="6 4" />
            </g>
          )}

          {highlightTarget === 'I0' && (
            <g>
              <rect x="278" y="148" width="124" height="166" rx="10" fill="#a7f3d0" fillOpacity="0.32" stroke="#047857" strokeWidth="3.5" strokeDasharray="6 4" />
              <rect x="322" y="148" width="56" height="40" rx="8" fill="#d1fae5" fillOpacity="0.92" stroke="#047857" strokeWidth="3.8" />
              <line x1="342" y1="154" x2="342" y2="181" stroke="#047857" strokeWidth="4.5" markerEnd="url(#arrow-emerald)" />
              <text x="361" y="175" fill="#065f46" fontSize="17" fontStyle="italic" fontWeight="700" className="font-math">
                I₀
              </text>
            </g>
          )}

          {highlightTarget === 'Ie' && (
            <g>
              <rect x="274" y="192" width="58" height="114" rx="10" fill="#99f6e4" fillOpacity="0.65" stroke="#0f766e" strokeWidth="4" />
              <line x1="308" y1="198" x2="308" y2="219" stroke="#0f766e" strokeWidth="4.2" markerEnd="url(#arrow-teal)" />
              <text x="292" y="216" textAnchor="end" fill="#115e59" fontSize="17" fontStyle="italic" fontWeight="700" className="font-math">
                Iₑ
              </text>
              <text x="292" y="260" textAnchor="end" fill="#115e59" fontSize="16" fontStyle="italic" fontWeight="700" className="font-math">
                Gₑ
              </text>
            </g>
          )}

          {highlightTarget === 'Im' && (
            <g>
              <rect x="344" y="192" width="58" height="114" rx="10" fill="#99f6e4" fillOpacity="0.65" stroke="#0f766e" strokeWidth="4" />
              <line x1="376" y1="198" x2="376" y2="219" stroke="#0f766e" strokeWidth="4.2" markerEnd="url(#arrow-teal)" />
              <text x="362" y="216" textAnchor="end" fill="#115e59" fontSize="17" fontStyle="italic" fontWeight="700" className="font-math">
                Iₘ
              </text>
              <text x="362" y="260" textAnchor="end" fill="#115e59" fontSize="16" fontStyle="italic" fontWeight="700" className="font-math">
                Bₘ
              </text>
            </g>
          )}

          {highlightTarget === 'E1' && (
            <g>
              <rect x="414" y="182" width="66" height="120" rx="10" fill="#fecdd3" fillOpacity="0.62" stroke="#dc2626" strokeWidth="4" />
              <text x="434" y="248" textAnchor="middle" fill="#991b1b" fontSize="19" fontStyle="italic" fontWeight="700" className="font-math">
                E₁
              </text>
            </g>
          )}

          {highlightTarget === 'E2' && (
            <g>
              <rect x="498" y="182" width="66" height="120" rx="10" fill="#fecdd3" fillOpacity="0.62" stroke="#be123c" strokeWidth="4" />
              <text x="544" y="248" textAnchor="middle" fill="#9f1239" fontSize="19" fontStyle="italic" fontWeight="700" className="font-math">
                E₂
              </text>
            </g>
          )}

          {highlightTarget === 'E1_E2' && (
            <g>
              <rect x="414" y="182" width="66" height="120" rx="10" fill="#fecdd3" fillOpacity="0.58" stroke="#be123c" strokeWidth="4" />
              <rect x="498" y="182" width="66" height="120" rx="10" fill="#fecdd3" fillOpacity="0.58" stroke="#be123c" strokeWidth="4" />
              <text x="434" y="248" textAnchor="middle" fill="#9f1239" fontSize="19" fontStyle="italic" fontWeight="700" className="font-math">
                E₁
              </text>
              <text x="544" y="248" textAnchor="middle" fill="#9f1239" fontSize="19" fontStyle="italic" fontWeight="700" className="font-math">
                E₂
              </text>
            </g>
          )}

          {highlightTarget === 'phi' && (
            <g>
              <rect x="470" y="176" width="38" height="130" rx="10" fill="#bae6fd" fillOpacity="0.72" stroke="#0369a1" strokeWidth="4" />
              <line x1="485" y1="192" x2="485" y2="294" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
              <line x1="493" y1="192" x2="493" y2="294" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
              <text x="489" y="168" textAnchor="middle" fill="#0369a1" fontSize="19" fontStyle="italic" fontWeight="700" className="font-math">
                φ
              </text>
            </g>
          )}

          {highlightTarget === 'R1' && (
            <g>
              <rect x="130" y="114" width="76" height="60" rx="10" fill="#fde68a" fillOpacity="0.68" stroke="#b45309" strokeWidth="4" />
              <text x="168" y="128" textAnchor="middle" fill="#92400e" fontSize="18" fontStyle="italic" fontWeight="700" className="font-math">
                R₁
              </text>
            </g>
          )}

          {highlightTarget === 'X1' && (
            <g>
              <rect x="218" y="114" width="84" height="60" rx="10" fill="#fde68a" fillOpacity="0.68" stroke="#d97706" strokeWidth="4" />
              <text x="260" y="128" textAnchor="middle" fill="#92400e" fontSize="18" fontStyle="italic" fontWeight="700" className="font-math">
                X₁
              </text>
            </g>
          )}

          {highlightTarget === 'R2' && (
            <g>
              <rect x="602" y="114" width="76" height="60" rx="10" fill="#fde68a" fillOpacity="0.68" stroke="#b45309" strokeWidth="4" />
              <text x="640" y="128" textAnchor="middle" fill="#92400e" fontSize="18" fontStyle="italic" fontWeight="700" className="font-math">
                R₂
              </text>
            </g>
          )}

          {highlightTarget === 'X2' && (
            <g>
              <rect x="690" y="114" width="84" height="60" rx="10" fill="#fde68a" fillOpacity="0.68" stroke="#d97706" strokeWidth="4" />
              <text x="732" y="128" textAnchor="middle" fill="#92400e" fontSize="18" fontStyle="italic" fontWeight="700" className="font-math">
                X₂
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
