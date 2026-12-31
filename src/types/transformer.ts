export type WorkspaceTab = 'draw' | 'explore' | 'simplify' | 'phasor';

export type DrawSubMode = 'guided' | 'builder';

export type LoadType = 'inductive' | 'resistive' | 'capacitive';

export type CircuitComponentId =
  | 'R1'
  | 'X1'
  | 'Ge'
  | 'Bm'
  | 'ideal'
  | 'R2'
  | 'X2'
  | 'load';

export type PhasorHighlightTarget =
  | 'V2'
  | 'I2'
  | 'R2'
  | 'X2'
  | 'E2'
  | 'E1_E2'
  | 'phi'
  | 'Im'
  | 'Ie'
  | 'I0'
  | 'I1Prime'
  | 'I1'
  | 'E1'
  | 'R1'
  | 'X1'
  | 'V1';

export type SimplificationMode =
  | 'exact'
  | 'referred_primary_exact'
  | 'referred_primary_approx'
  | 'referred_secondary_approx';

export interface Complex {
  re: number;
  im: number;
}

export interface TransformerParams {
  /** Primary input voltage RMS (V) */
  v1: number;
  /** Turns ratio a = N1 / N2 */
  turnsRatio: number;
  /** Primary winding resistance R1 (Ω) */
  r1: number;
  /** Primary leakage reactance X1 (Ω) */
  x1: number;
  /** Core loss conductance Ge (mS -> converted in math) */
  geMs: number;
  /** Magnetizing susceptance Bm (mS -> converted in math) */
  bmMs: number;
  /** Secondary winding resistance R2 (Ω) */
  r2: number;
  /** Secondary leakage reactance X2 (Ω) */
  x2: number;
  /** Load switch S closed (true = loaded, false = no-load) */
  switchClosed: boolean;
  /** Load impedance magnitude |ZL| (Ω) */
  loadZ: number;
  /** Load type */
  loadType: LoadType;
  /** Load power factor cos(theta2) between 0.5 and 1.0 */
  powerFactor: number;
}

export interface TransformerSolution {
  /** Secondary terminal voltage V2 (complex & magnitude) */
  v2: Complex;
  v2Mag: number;
  /** Secondary current I2 */
  i2: Complex;
  i2Mag: number;
  /** Secondary induced EMF E2 */
  e2: Complex;
  e2Mag: number;
  /** Primary induced EMF E1 */
  e1: Complex;
  e1Mag: number;
  /** Primary load component current I1' */
  i1Prime: Complex;
  i1PrimeMag: number;
  /** Core loss current Ie */
  ie: Complex;
  ieMag: number;
  /** Magnetizing current Im */
  im: Complex;
  imMag: number;
  /** Exciting current I0 = Ie + Im */
  i0: Complex;
  i0Mag: number;
  /** Total primary current I1 = I0 + I1' */
  i1: Complex;
  i1Mag: number;
  /** Primary input voltage V1 */
  v1: Complex;
  v1Mag: number;
  /** Phase angles in degrees */
  theta2Deg: number;
  theta1Deg: number;
  /** Powers (W) */
  pOut: number;
  pCore: number;
  pCopper1: number;
  pCopper2: number;
  pCopperTotal: number;
  pIn: number;
  /** Efficiency (%) */
  efficiency: number;
  /** Voltage regulation (%) */
  voltageRegulation: number;
  /** Referred parameters */
  r2Prime: number;
  x2Prime: number;
  zLPrime: number;
  r01: number;
  x01: number;
  r1DoublePrime: number;
  x1DoublePrime: number;
  r02: number;
  x02: number;
}

export interface DrawingStepInfo {
  step: number;
  title: string;
  subtitle: string;
  zoneLabel: string;
  description: string;
  keyFormula: string;
  drawingTip: string;
  componentsAdded: CircuitComponentId[];
}

export interface ComponentDetail {
  id: CircuitComponentId;
  symbol: string;
  name: string;
  zone: 'primary' | 'core' | 'ideal' | 'secondary';
  zoneName: string;
  physicalMeaning: string;
  formula: string;
  keyNote: string;
}

export interface PhasorStepInfo {
  step: number;
  symbol: string;
  name: string;
  equation: string;
  geometryRule: string;
  relatedComponent: CircuitComponentId;
  highlightTarget: PhasorHighlightTarget;
  color: string;
}

export interface QuizQuestion {
  id: string;
  sourceLabel: string;
  question: string;
  options: { label: string; text: string }[];
  correctIndex: number;
  explanation: string;
  relatedComponent?: CircuitComponentId;
}
