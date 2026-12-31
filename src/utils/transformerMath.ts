import {
  Complex,
  LoadType,
  TransformerParams,
  TransformerSolution,
} from '../types/transformer';

export function cAdd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function cSub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

export function cMul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function cDiv(a: Complex, b: Complex): Complex {
  const denom = b.re * b.re + b.im * b.im || 1e-12;
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  };
}

export function cScale(a: Complex, s: number): Complex {
  return { re: a.re * s, im: a.im * s };
}

export function cMag(a: Complex): number {
  return Math.hypot(a.re, a.im);
}

export function cAngleDeg(a: Complex): number {
  return (Math.atan2(a.im, a.re) * 180) / Math.PI;
}

export function fromPolar(mag: number, deg: number): Complex {
  const rad = (deg * Math.PI) / 180;
  return { re: mag * Math.cos(rad), im: mag * Math.sin(rad) };
}

export const DEFAULT_TRANSFORMER_PARAMS: TransformerParams = {
  v1: 220,
  turnsRatio: 2,
  r1: 1.2,
  x1: 2.4,
  geMs: 1.5,
  bmMs: 4.5,
  r2: 0.3,
  x2: 0.6,
  switchClosed: true,
  loadZ: 10,
  loadType: 'inductive',
  powerFactor: 0.8,
};

/**
 * Computes exact AC steady-state solution of the actual transformer equivalent circuit (圖 13-15),
 * referencing V2 along angle 0° for phasor consistency, then scaling so |V1| matches input v1.
 */
export function solveTransformer(params: TransformerParams): TransformerSolution {
  const a = Math.max(0.2, params.turnsRatio);
  const a2 = a * a;
  const z1: Complex = { re: params.r1, im: params.x1 };
  const z2: Complex = { re: params.r2, im: params.x2 };
  // Shunt core admittance Y0 = Ge - jBm (inductive magnetizing current lags voltage by 90°)
  const ge = params.geMs / 1000;
  const bm = params.bmMs / 1000;
  const y0: Complex = { re: ge, im: -bm };

  // Referred impedances
  const r2Prime = a2 * params.r2;
  const x2Prime = a2 * params.x2;
  const zLPrime = a2 * params.loadZ;
  const r01 = params.r1 + r2Prime;
  const x01 = params.x1 + x2Prime;
  const r1DoublePrime = params.r1 / a2;
  const x1DoublePrime = params.x1 / a2;
  const r02 = r1DoublePrime + params.r2;
  const x02 = x1DoublePrime + params.x2;

  const pf = params.loadType === 'resistive' ? 1 : Math.min(0.99, Math.max(0.4, params.powerFactor));
  const absTheta2Rad = Math.acos(pf);
  // Convention: positive theta2Deg means lagging (inductive), negative means leading (capacitive)
  const signedTheta2Deg =
    params.loadType === 'inductive'
      ? (absTheta2Rad * 180) / Math.PI
      : params.loadType === 'capacitive'
      ? -(absTheta2Rad * 180) / Math.PI
      : 0;

  // Start with unit secondary terminal voltage V2_unit = 1 ∠ 0°
  const v2Unit: Complex = { re: 1, im: 0 };
  const i2Unit: Complex = params.switchClosed
    ? fromPolar(1 / Math.max(0.5, params.loadZ), -signedTheta2Deg)
    : { re: 0, im: 0 };

  // Secondary induced EMF: E2 = V2 + I2*(R2 + jX2)
  const e2Unit = cAdd(v2Unit, cMul(i2Unit, z2));
  // Primary induced EMF counter-EMF (-E1): magnitude a * E2
  // Following textbook 圖 13-15 & 13-16 convention for circuit solution:
  // In circuit equations using primary-referred terminal polarity:
  // E1_applied = a * E2, I1' = I2 / a, I0 = E1_applied * (Ge - jBm), I1 = I1' + I0, V1 = E1_applied + I1 * Z1
  const e1Unit = cScale(e2Unit, a);
  const i1PrimeUnit = cScale(i2Unit, 1 / a);
  const ieUnit = cScale(e1Unit, ge);
  const imUnit = cMul(e1Unit, { re: 0, im: -bm });
  const i0Unit = cMul(e1Unit, y0);
  const i1Unit = cAdd(i1PrimeUnit, i0Unit);
  const v1Unit = cAdd(e1Unit, cMul(i1Unit, z1));

  // Scale all unit quantities so |V1| equals user-specified input v1
  const scale = params.v1 / Math.max(1e-9, cMag(v1Unit));

  const v2 = cScale(v2Unit, scale);
  const i2 = cScale(i2Unit, scale);
  const e2 = cScale(e2Unit, scale);
  const e1 = cScale(e1Unit, scale);
  const i1Prime = cScale(i1PrimeUnit, scale);
  const ie = cScale(ieUnit, scale);
  const im = cScale(imUnit, scale);
  const i0 = cScale(i0Unit, scale);
  const i1 = cScale(i1Unit, scale);
  const v1 = cScale(v1Unit, scale);

  const v2Mag = cMag(v2);
  const i2Mag = cMag(i2);
  const e2Mag = cMag(e2);
  const e1Mag = cMag(e1);
  const i1PrimeMag = cMag(i1Prime);
  const ieMag = cMag(ie);
  const imMag = cMag(im);
  const i0Mag = cMag(i0);
  const i1Mag = cMag(i1);
  const v1Mag = cMag(v1);

  const theta1Deg = cAngleDeg(v1) - cAngleDeg(i1);

  const pOut = params.switchClosed ? v2Mag * i2Mag * pf : 0;
  const pCore = e1Mag * e1Mag * ge;
  const pCopper1 = i1Mag * i1Mag * params.r1;
  const pCopper2 = i2Mag * i2Mag * params.r2;
  const pCopperTotal = pCopper1 + pCopper2;
  const pIn = pOut + pCore + pCopperTotal;
  const efficiency = pIn > 1e-6 ? (pOut / pIn) * 100 : 0;

  // No-load secondary voltage V20 (when switch S is open)
  const v2NoLoadMag = (params.v1 / Math.max(1e-9, cMag(cAdd({ re: 1, im: 0 }, cMul(y0, z1))))) / a;
  const voltageRegulation =
    params.switchClosed && v2Mag > 1e-6 ? ((v2NoLoadMag - v2Mag) / v2Mag) * 100 : 0;

  return {
    v2,
    v2Mag,
    i2,
    i2Mag,
    e2,
    e2Mag,
    e1,
    e1Mag,
    i1Prime,
    i1PrimeMag,
    ie,
    ieMag,
    im,
    imMag,
    i0,
    i0Mag,
    i1,
    i1Mag,
    v1,
    v1Mag,
    theta2Deg: signedTheta2Deg,
    theta1Deg,
    pOut,
    pCore,
    pCopper1,
    pCopper2,
    pCopperTotal,
    pIn,
    efficiency,
    voltageRegulation,
    r2Prime,
    x2Prime,
    zLPrime,
    r01,
    x01,
    r1DoublePrime,
    x1DoublePrime,
    r02,
    x02,
  };
}

export interface PhasorGeometry {
  /** SVG coordinates relative to origin (0,0), where +x is right, +y is UP (math coords; flip y in SVG) */
  v2: Complex;
  i2: Complex;
  i2r2Start: Complex;
  i2r2End: Complex;
  i2x2Start: Complex;
  i2x2End: Complex;
  e2: Complex;
  e1OverA: Complex;
  e1: Complex;
  phi: Complex;
  im: Complex;
  ie: Complex;
  i0: Complex;
  i1Prime: Complex;
  i1: Complex;
  negE1: Complex;
  i1r1Start: Complex;
  i1r1End: Complex;
  i1x1Start: Complex;
  i1x1End: Complex;
  v1: Complex;
  theta2Deg: number;
  theta1Deg: number;
}

/**
 * Generates clean, exaggerated textbook-grade geometry for the 16-step phasor diagram (圖 13-16)
 * so every voltage drop triangle and exciting current parallelogram is unmistakable and mathematically exact
 * in perpendicularity (90°), parallelism, and opposite-direction relationships.
 */
export function buildPhasorGeometry(
  loadType: LoadType,
  pfDegInput?: number,
  turnsRatio = 2
): PhasorGeometry {
  const theta2Deg =
    loadType === 'inductive'
      ? pfDegInput ?? 32
      : loadType === 'capacitive'
      ? -(pfDegInput ?? 32)
      : 0;

  const safeA = Math.max(0.5, Math.min(4, turnsRatio));

  // Exact current length ratio: |I2| : |I1'| = a : 1
  const maxCurrentLen = 132;
  const i2Len = safeA >= 1 ? maxCurrentLen : maxCurrentLen * safeA;
  const i1PrimeLen = safeA >= 1 ? maxCurrentLen / safeA : maxCurrentLen;

  // Exact EMF length ratio: |E1| : |E2| = a : 1 (and |-E1| = |E1|)
  const maxEmfLen = 248;
  const targetE1Mag = safeA >= 1 ? maxEmfLen : maxEmfLen * safeA;
  const targetE2Mag = safeA >= 1 ? maxEmfLen / safeA : maxEmfLen;

  const i2Angle = -theta2Deg;

  // Build normalized secondary voltage polygon so |E2| matches targetE2Mag exactly
  const v2Raw: Complex = { re: 1.0, im: 0 };
  const i2r2Raw = fromPolar(0.24, i2Angle);
  const i2x2Raw = fromPolar(0.32, i2Angle + 90);
  const e2Raw = cAdd(cAdd(v2Raw, i2r2Raw), i2x2Raw);
  const secScale = targetE2Mag / Math.max(1e-6, cMag(e2Raw));

  // 1. V2 along +x axis (0°)
  const v2 = cScale(v2Raw, secScale);

  // 2. I2 at -theta2Deg (lags V2 for inductive, leads for capacitive)
  const i2: Complex = fromPolar(i2Len, i2Angle);

  // 3. I2*R2 starting at tip of V2, parallel to I2
  const i2r2Start = v2;
  const i2r2End = cAdd(i2r2Start, cScale(i2r2Raw, secScale));

  // 4. I2*X2 starting at tip of I2*R2, leading I2 by +90°
  const i2x2Start = i2r2End;
  const i2x2End = cAdd(i2x2Start, cScale(i2x2Raw, secScale));

  // 5. E2 from origin to tip of I2*X2
  const e2 = i2x2End;
  const e2Angle = cAngleDeg(e2);

  // 6. E1 / a coincides with E2
  const e1OverA = e2;

  // 7. Main flux Φ leads E2 by +90°
  const phiAngle = e2Angle + 90;
  const phi = fromPolar(138, phiAngle);

  // 13. E1 = a * E2 (in phase with E2) and -E1 (strictly 180° opposite with identical magnitude |E1| = |-E1|)
  const e1 = fromPolar(targetE1Mag, e2Angle);
  const negE1Angle = e2Angle + 180;
  const negE1 = fromPolar(targetE1Mag, negE1Angle);

  // 8. Im is in phase with Φ (e2Angle + 90°)
  const im = fromPolar(54, phiAngle);

  // 9. Ie is in phase with -E1 (e2Angle + 180°), lagging Φ by 90°
  const ie = fromPolar(24, negE1Angle);

  // 10. I0 = Im + Ie
  const i0 = cAdd(im, ie);

  // 11. I1' = -I2 / a: strictly opposite to I2 (180°) and scaled by exact factor 1 / a
  const i1Prime = fromPolar(i1PrimeLen, i2Angle + 180);

  // 12. I1 = I1' + I0
  const i1 = cAdd(i1Prime, i0);
  const i1Angle = cAngleDeg(i1);

  // 14. I1*R1 starting at tip of -E1, parallel to I1 (proportional to E1 scale so polygon stays balanced)
  const priDropScale = targetE1Mag / maxEmfLen;
  const i1r1Vec = fromPolar(46 * priDropScale, i1Angle);
  const i1r1Start = negE1;
  const i1r1End = cAdd(i1r1Start, i1r1Vec);

  // 15. I1*X1 starting at tip of I1*R1, leading I1 by +90° (drawn prominently longer than I1*R1)
  const i1x1Vec = fromPolar(88 * priDropScale, i1Angle + 90);
  const i1x1Start = i1r1End;
  const i1x1End = cAdd(i1x1Start, i1x1Vec);

  // 16. V1 from origin to tip of I1*X1
  const v1 = i1x1End;

  // Angle between V1 and I1
  let diff = cAngleDeg(v1) - i1Angle;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  const theta1Deg = diff;

  return {
    v2,
    i2,
    i2r2Start,
    i2r2End,
    i2x2Start,
    i2x2End,
    e2,
    e1OverA,
    e1,
    phi,
    im,
    ie,
    i0,
    i1Prime,
    i1,
    negE1,
    i1r1Start,
    i1r1End,
    i1x1Start,
    i1x1End,
    v1,
    theta2Deg,
    theta1Deg,
  };
}
