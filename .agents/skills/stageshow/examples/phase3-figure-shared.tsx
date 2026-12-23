import { useId } from 'react'

export type FigureStyle = 'sculpted' | 'caliper' | 'segmented' | 'hybrid-soft' | 'hybrid-crisp'
export type SiteId =
  | 'neck'
  | 'shoulders'
  | 'chest'
  | 'waist'
  | 'hips'
  | 'arm'
  | 'forearm'
  | 'thigh'
  | 'calf'

export interface PhysiqueSnapshot {
  neck: number
  shoulders: number
  chest: number
  waist: number
  hips: number
  armL: number
  armR: number
  forearmL: number
  forearmR: number
  thighL: number
  thighR: number
  calfL: number
  calfR: number
}

export const INITIAL_SNAP: PhysiqueSnapshot = {
  neck: 37.2,
  shoulders: 118.4,
  chest: 102.5,
  waist: 86.2,
  hips: 96.4,
  armL: 34.8,
  armR: 35.4,
  forearmL: 28.4,
  forearmR: 28.8,
  thighL: 55.2,
  thighR: 55.6,
  calfL: 37.0,
  calfR: 37.2,
}

export const CURRENT_SNAP: PhysiqueSnapshot = {
  neck: 39.4,
  shoulders: 124.2, // #1 lagging (-8.2 cm -> peak #FF4D26)
  chest: 109.2, // lagging (-5.8 cm -> #FF6B1A)
  waist: 82.0, // excess conditioning (+4.8 cm -> #FF6B1A)
  hips: 97.4, // on target
  armL: 38.2, // Δ = 3.3% > 1.5% -> weaker L limb (45° orange hatch)
  armR: 39.5, // lagging (-1.7 cm -> #FF6B1A)
  forearmL: 31.6,
  forearmR: 31.9, // on target
  thighL: 60.4,
  thighR: 60.8, // on target
  calfL: 39.9,
  calfR: 40.1, // on target
}

export const IDEAL_SNAP: PhysiqueSnapshot = {
  neck: 40.5,
  shoulders: 132.4,
  chest: 115.0,
  waist: 77.2,
  hips: 96.5,
  armL: 41.2,
  armR: 41.2,
  forearmL: 32.8,
  forearmR: 32.8,
  thighL: 61.5,
  thighR: 61.5,
  calfL: 40.8,
  calfR: 40.8,
}

export interface SiteTelemetry {
  id: SiteId
  label: string
  actual: string
  ideal: string
  gap: string
  status: 'peak-lag' | 'lag' | 'excess' | 'target'
  asymDelta?: string
  weakerSide?: 'L' | 'R'
}

export function getTelemetryAtT(t: number): {
  harmony: string
  adonis: string
  symmetry: string
  asymActive: boolean
  sites: Record<SiteId, SiteTelemetry>
} {
  const clamped = Math.max(0, Math.min(1, t))
  const s = interpolateSnap(INITIAL_SNAP, CURRENT_SNAP, IDEAL_SNAP, clamped, 1)

  const armDiff = Math.abs(s.armR - s.armL)
  const armMax = Math.max(s.armR, s.armL)
  const armDeltaPct = (armDiff / armMax) * 100
  const asymActive = armDeltaPct > 1.5

  const harmony = (82.4 + clamped * 17.6).toFixed(1)
  const adonis = (s.shoulders / s.waist).toFixed(2)
  const symmetry = (100 - armDeltaPct * 1.75).toFixed(1)

  const makeGap = (cur: number, idl: number, isCut = false): { gap: string; status: SiteTelemetry['status'] } => {
    const diff = idl - cur
    if (isCut) {
      if (cur - idl > 1.5) return { gap: `-${(cur - idl).toFixed(1)} cm`, status: 'excess' }
      return { gap: 'On target', status: 'target' }
    }
    if (diff > 1.6) {
      return { gap: `+${diff.toFixed(1)} cm`, status: diff > 6.0 ? 'peak-lag' : 'lag' }
    }
    return { gap: 'On target', status: 'target' }
  }

  const shd = makeGap(s.shoulders, IDEAL_SNAP.shoulders)
  const chs = makeGap(s.chest, IDEAL_SNAP.chest)
  const wst = makeGap(s.waist, IDEAL_SNAP.waist, true)
  const armMin = Math.min(s.armL, s.armR)
  const arm = makeGap(armMin, IDEAL_SNAP.armL)
  const nck = makeGap(s.neck, IDEAL_SNAP.neck)
  const hip = makeGap(s.hips, IDEAL_SNAP.hips)
  const frm = makeGap(Math.min(s.forearmL, s.forearmR), IDEAL_SNAP.forearmL)
  const thg = makeGap(Math.min(s.thighL, s.thighR), IDEAL_SNAP.thighL)
  const clf = makeGap(Math.min(s.calfL, s.calfR), IDEAL_SNAP.calfL)

  return {
    harmony,
    adonis,
    symmetry,
    asymActive,
    sites: {
      shoulders: { id: 'shoulders', label: 'SHOULDERS', actual: `${s.shoulders.toFixed(1)} cm`, ideal: `${IDEAL_SNAP.shoulders.toFixed(1)} cm`, ...shd },
      chest: { id: 'chest', label: 'CHEST', actual: `${s.chest.toFixed(1)} cm`, ideal: `${IDEAL_SNAP.chest.toFixed(1)} cm`, ...chs },
      waist: { id: 'waist', label: 'WAIST', actual: `${s.waist.toFixed(1)} cm`, ideal: `${IDEAL_SNAP.waist.toFixed(1)} cm`, ...wst },
      arm: {
        id: 'arm',
        label: 'UPPER ARM',
        actual: `${armMin.toFixed(1)} cm`,
        ideal: `${IDEAL_SNAP.armL.toFixed(1)} cm`,
        ...arm,
        asymDelta: asymActive ? `Δ ${armDeltaPct.toFixed(1)}%` : '≤ 1.5%',
        weakerSide: asymActive ? (s.armL < s.armR ? 'L' : 'R') : undefined,
      },
      neck: { id: 'neck', label: 'NECK', actual: `${s.neck.toFixed(1)} cm`, ideal: `${IDEAL_SNAP.neck.toFixed(1)} cm`, ...nck },
      hips: { id: 'hips', label: 'HIPS', actual: `${s.hips.toFixed(1)} cm`, ideal: `${IDEAL_SNAP.hips.toFixed(1)} cm`, ...hip },
      forearm: { id: 'forearm', label: 'FOREARM', actual: `${Math.min(s.forearmL, s.forearmR).toFixed(1)} cm`, ideal: `${IDEAL_SNAP.forearmL.toFixed(1)} cm`, ...frm },
      thigh: { id: 'thigh', label: 'THIGH', actual: `${Math.min(s.thighL, s.thighR).toFixed(1)} cm`, ideal: `${IDEAL_SNAP.thighL.toFixed(1)} cm`, ...thg },
      calf: { id: 'calf', label: 'CALF', actual: `${Math.min(s.calfL, s.calfR).toFixed(1)} cm`, ideal: `${IDEAL_SNAP.calfL.toFixed(1)} cm`, ...clf },
    },
  }
}

const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

export function interpolateSnap(
  initial: PhysiqueSnapshot,
  current: PhysiqueSnapshot,
  ideal: PhysiqueSnapshot,
  t: number,
  boost: 1 | 2 = 1,
): PhysiqueSnapshot {
  const ct = clamp(t, 0, 1)
  const keys = Object.keys(current) as (keyof PhysiqueSnapshot)[]
  const out = {} as PhysiqueSnapshot
  for (const k of keys) {
    const base =
      ct <= 0.5
        ? lerp(initial[k], current[k], ct / 0.5)
        : lerp(current[k], ideal[k], (ct - 0.5) / 0.5)
    out[k] = boost === 2 ? current[k] + (base - current[k]) * 2 : base
  }
  return out
}

type ZoneTone = 'peak-lag' | 'lag' | 'excess' | 'asym-weak' | 'target'

interface ZoneStyle {
  fill: string
  stroke: string
  strokeWidth: number
  isAlert: boolean
}

function resolveZoneStyle(
  tone: ZoneTone,
  heatmap: boolean,
  hatchId: string,
  isSelected: boolean,
): ZoneStyle {
  if (!heatmap) {
    return {
      fill: '#050505',
      stroke: isSelected ? '#FFFFFF' : 'rgba(202, 202, 199, 0.52)',
      strokeWidth: isSelected ? 1.75 : 1.35,
      isAlert: false,
    }
  }
  const bump = isSelected ? 0.35 : 0
  switch (tone) {
    case 'asym-weak':
      return {
        fill: `url(#${hatchId})`,
        stroke: '#FF6B1A',
        strokeWidth: 1.65 + bump,
        isAlert: true,
      }
    case 'peak-lag':
      return {
        fill: 'rgba(255, 107, 26, 0.3)',
        stroke: '#FF4D26',
        strokeWidth: 1.75 + bump,
        isAlert: true,
      }
    case 'lag':
    case 'excess':
      return {
        fill: 'rgba(255, 107, 26, 0.22)',
        stroke: '#FF6B1A',
        strokeWidth: 1.5 + bump,
        isAlert: true,
      }
    default:
      return {
        fill: '#050505',
        stroke: isSelected ? '#FFFFFF' : 'rgba(255, 255, 255, 0.84)',
        strokeWidth: 1.35 + bump,
        isAlert: false,
      }
  }
}

export interface ParametricFigureProps {
  variant: FigureStyle
  t: number
  angleDeg: number
  heatmap: boolean
  boost?: 1 | 2
  selectedSite?: SiteId
  className?: string
  showFloorRing?: boolean
}

/**
 * Parametric anatomical SVG figure anchored to the canonical natural human
 * proportions in `src/components/AnatomicalGuideSvg.tsx` (viewBox 200x360,
 * crown y=14 to soles y=346, 8-head canonical ratio).
 *
 * Renders in one of three D-03 craft styles:
 * - 'sculpted': Unified organic dark monochrome mannequin with feathered muscle glow
 * - 'caliper': Swiss anthropometric CAD wireframe with circumferential tape arcs & nodes
 * - 'segmented': Modular anatomical plates separated by crisp dark seam channels
 */
export function ParametricAnatomicalFigure({
  variant,
  t,
  angleDeg,
  heatmap,
  boost = 1,
  selectedSite,
  className = '',
  showFloorRing = true,
}: ParametricFigureProps) {
  const uid = useId().replace(/:/g, '')
  const hatchOrangeId = `hatch-orange-${uid}`
  const bodyClipId = `body-clip-${uid}`
  const sculptedBaseGradId = `sculpt-base-${uid}`
  const sculptGlowGradId = `sculpt-glow-${uid}`
  const sculptPeakGradId = `sculpt-peak-${uid}`
  const hybridWashGradId = `hybrid-wash-${uid}`
  const hybridPeakWashGradId = `hybrid-peak-wash-${uid}`

  const snap = interpolateSnap(INITIAL_SNAP, CURRENT_SNAP, IDEAL_SNAP, t, boost)
  const telemetry = getTelemetryAtT(t)

  const normAngle = ((angleDeg % 360) + 360) % 360
  const rad = (normAngle * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const frontal = Math.abs(cos)
  const lateral = Math.abs(sin)
  const isBack = cos < 0
  const faceDir = sin >= 0 ? 1 : -1

  // Canonical AnatomicalGuideSvg.tsx reference (cx=100, crown y=14..soles y=346)
  // Parametric deltas relative to CURRENT_SNAP baseline so proportions always stay human!
  const cx = 100
  const dNeck = clamp((snap.neck - CURRENT_SNAP.neck) * 0.45, -2.5, 3.0)
  const dShd = clamp((snap.shoulders - CURRENT_SNAP.shoulders) * 0.38, -4.5, 5.5)
  const dChest = clamp((snap.chest - CURRENT_SNAP.chest) * 0.36, -4.0, 4.5)
  const dWaist = clamp((snap.waist - CURRENT_SNAP.waist) * 0.42, -3.5, 4.0)
  const dHips = clamp((snap.hips - CURRENT_SNAP.hips) * 0.35, -2.5, 2.5)

  const dArmL = clamp((snap.armL - CURRENT_SNAP.armL) * 0.42, -2.5, 3.2)
  const dArmR = clamp((snap.armR - CURRENT_SNAP.armR) * 0.42, -2.5, 3.2)
  const dForeL = clamp((snap.forearmL - CURRENT_SNAP.forearmL) * 0.38, -2.0, 2.2)
  const dForeR = clamp((snap.forearmR - CURRENT_SNAP.forearmR) * 0.38, -2.0, 2.2)
  const dThighL = clamp((snap.thighL - CURRENT_SNAP.thighL) * 0.35, -3.2, 3.0)
  const dThighR = clamp((snap.thighR - CURRENT_SNAP.thighR) * 0.35, -3.2, 3.0)
  const dCalfL = clamp((snap.calfL - CURRENT_SNAP.calfL) * 0.35, -2.2, 2.2)
  const dCalfR = clamp((snap.calfR - CURRENT_SNAP.calfR) * 0.35, -2.2, 2.2)

  // Baseline frontal half-widths directly from AnatomicalGuideSvg.tsx:
  // neck=8.5, shoulder=43.5, chest=30.5, waist=26.5, hips=32
  const neckHW = 8.5 + dNeck
  const shdHW = 43.5 + dShd
  const chestHW = 30.5 + dChest
  const waistHW = 26.5 + dWaist
  const hipHW = 32.0 + dHips

  // Blend frontal half-widths with realistic sagittal half-depths during 3/4 & 90° turns
  const torsoLeftX = (frontHW: number, backDepth: number, frontDepth: number) =>
    cx - lerp(faceDir > 0 ? backDepth : frontDepth, frontHW, frontal)
  const torsoRightX = (frontHW: number, backDepth: number, frontDepth: number) =>
    cx + lerp(faceDir > 0 ? frontDepth : backDepth, frontHW, frontal)

  const nL = torsoLeftX(neckHW, 8.0, 8.0)
  const nR = torsoRightX(neckHW, 8.0, 8.0)
  const sL = torsoLeftX(shdHW, 16.5, 16.0)
  const sR = torsoRightX(shdHW, 16.5, 16.0)
  const cL = torsoLeftX(chestHW, 14.5 + dChest * 0.3, 16.5 + dChest * 0.45)
  const cR = torsoRightX(chestHW, 14.5 + dChest * 0.3, 16.5 + dChest * 0.45)
  const wL = torsoLeftX(waistHW, 11.5 + dWaist * 0.35, 13.5 + dWaist * 0.5)
  const wR = torsoRightX(waistHW, 11.5 + dWaist * 0.35, 13.5 + dWaist * 0.5)
  const hL = torsoLeftX(hipHW, 18.0 + dHips * 0.4, 13.5 + dHips * 0.3)
  const hR = torsoRightX(hipHW, 18.0 + dHips * 0.4, 13.5 + dHips * 0.3)

  // Map Left & Right limb contours from AnatomicalGuideSvg.tsx (side 'R' is x<100 in Front, 'L' is x>100 in Front)
  // Using cos sign flips athlete L/R smoothly across 180° Back view!
  const mapLimbX = (offsetFromCenter: number, side: 'L' | 'R', zShift = 0) => {
    const sideSign = side === 'L' ? 1 : -1
    return cx + sideSign * offsetFromCenter * cos + zShift * sin
  }

  // Build exact AnatomicalGuideSvg side-specific limb geometry
  const buildSideLimb = (side: 'L' | 'R') => {
    const dArm = side === 'L' ? dArmL : dArmR
    const dFore = side === 'L' ? dForeL : dForeR
    const dThigh = side === 'L' ? dThighL : dThighR
    const dCalf = side === 'L' ? dCalfL : dCalfR

    // Offsets from cx=100 taken verbatim from AnatomicalGuideSvg.tsx
    const shdOut = (43.5 + dShd) * lerp(0.32, 1, frontal)
    const armMidOut = (46.5 + dShd * 0.7 + dArm * 0.85) * lerp(0.28, 1, frontal)
    const armMidIn = (33.0 + dChest * 0.5 - dArm * 0.35) * lerp(0.1, 1, frontal)
    const elbOut = (50.5 + dShd * 0.55 + dArm * 0.5) * lerp(0.24, 1, frontal)
    const elbIn = (38.0 + dChest * 0.35 - dArm * 0.2) * lerp(0.08, 1, frontal)

    const foreMidOut = (57.5 + dShd * 0.45 + dFore * 0.85) * lerp(0.2, 1, frontal)
    const foreMidIn = (44.5 + dChest * 0.25 - dFore * 0.3) * lerp(0.06, 1, frontal)
    const wristOut = (63.0 + dShd * 0.35) * lerp(0.18, 1, frontal)
    const wristIn = (54.5 + dShd * 0.25) * lerp(0.06, 1, frontal)

    const thighOut = (30.5 + dThigh * 0.85) * lerp(0.42, 1, frontal)
    const thighIn = Math.max(2.5, (6.0 - dThigh * 0.4) * frontal)
    const kneeOut = (26.0 + dThigh * 0.35) * lerp(0.36, 1, frontal)
    const kneeIn = Math.max(4.0, 10.0 * frontal)
    const calfOut = (29.0 + dCalf * 0.85) * lerp(0.38, 1, frontal)
    const calfIn = Math.max(3.5, (8.5 - dCalf * 0.35) * frontal)
    const ankleOut = 23.0 * lerp(0.34, 1, frontal)
    const ankleIn = 13.5 * lerp(0.08, 1, frontal)

    // Lateral z-depth shift for side-profile arm/leg overlap
    const zArm = (side === 'L' ? 1 : -1) * 2
    const zLeg = (side === 'L' ? 1 : -1) * 2.5

    const pts = {
      side,
      zOrder: (side === 'L' ? 1 : -1) * sin,
      // Upper arm (y=87..136)
      shdX: mapLimbX(shdOut, side, zArm),
      armOutX: mapLimbX(armMidOut, side, zArm - faceDir * (5 + dArm * 0.5) * lateral),
      armInX: mapLimbX(armMidIn, side, zArm + faceDir * (5 + dArm * 0.5) * lateral),
      armpitX: mapLimbX(30.5 + dChest, side, zArm),
      elbOutX: mapLimbX(elbOut, side, zArm - faceDir * 4.5 * lateral),
      elbInX: mapLimbX(elbIn, side, zArm + faceDir * 4.5 * lateral),
      // Forearm & hand (y=136..206)
      foreOutX: mapLimbX(foreMidOut, side, zArm - faceDir * (4 + dFore * 0.4) * lateral),
      foreInX: mapLimbX(foreMidIn, side, zArm + faceDir * (4 + dFore * 0.4) * lateral),
      wriOutX: mapLimbX(wristOut, side, zArm - faceDir * 3 * lateral + faceDir * 3 * lateral),
      wriInX: mapLimbX(wristIn, side, zArm + faceDir * 3 * lateral + faceDir * 3 * lateral),
      handTipX: mapLimbX(64 * lerp(0.16, 1, frontal), side, zArm + faceDir * 3 * lateral),
      // Thigh (y=175..258)
      hipOutX: mapLimbX(hipHW, side, zLeg),
      thighOutX: mapLimbX(thighOut, side, zLeg + faceDir * (7 + dThigh * 0.5) * lateral),
      thighInX: mapLimbX(thighIn, side, zLeg - faceDir * (7 + dThigh * 0.5) * lateral),
      kneeOutX: mapLimbX(kneeOut, side, zLeg + faceDir * 5 * lateral),
      kneeInX: mapLimbX(kneeIn, side, zLeg - faceDir * 4.5 * lateral),
      // Calf & Foot (y=258..346)
      calfOutX: mapLimbX(calfOut, side, zLeg - faceDir * (6.5 + dCalf * 0.4) * lateral),
      calfInX: mapLimbX(calfIn, side, zLeg + faceDir * (4.5 + dCalf * 0.3) * lateral),
      ankOutX: mapLimbX(ankleOut, side, zLeg - faceDir * 3.5 * lateral),
      ankInX: mapLimbX(ankleIn, side, zLeg + faceDir * 3 * lateral),
      footOutX: mapLimbX(28 * lerp(0.32, 1, frontal), side, zLeg - faceDir * 4 * lateral),
      footInX: mapLimbX(13.5 * lerp(0.15, 1, frontal), side, zLeg + faceDir * 10 * lateral),
    }

    return pts
  }

  const limbR = buildSideLimb('R')
  const limbL = buildSideLimb('L')
  const limbsSorted = [limbR, limbL].sort((a, b) => a.zOrder - b.zOrder)

  const toneForSite = (site: SiteId, limbSide?: 'L' | 'R'): ZoneTone => {
    const info = telemetry.sites[site]
    if (site === 'arm' && limbSide && info.weakerSide === limbSide) {
      return 'asym-weak'
    }
    return info.status
  }

  const zoneStyles = {
    neck: resolveZoneStyle(toneForSite('neck'), heatmap, hatchOrangeId, selectedSite === 'neck'),
    shoulders: resolveZoneStyle(toneForSite('shoulders'), heatmap, hatchOrangeId, selectedSite === 'shoulders'),
    chest: resolveZoneStyle(toneForSite('chest'), heatmap, hatchOrangeId, selectedSite === 'chest'),
    waist: resolveZoneStyle(toneForSite('waist'), heatmap, hatchOrangeId, selectedSite === 'waist'),
    hips: resolveZoneStyle(toneForSite('hips'), heatmap, hatchOrangeId, selectedSite === 'hips'),
    armL: resolveZoneStyle(toneForSite('arm', 'L'), heatmap, hatchOrangeId, selectedSite === 'arm'),
    armR: resolveZoneStyle(toneForSite('arm', 'R'), heatmap, hatchOrangeId, selectedSite === 'arm'),
    forearmL: resolveZoneStyle(toneForSite('forearm', 'L'), heatmap, hatchOrangeId, selectedSite === 'forearm'),
    forearmR: resolveZoneStyle(toneForSite('forearm', 'R'), heatmap, hatchOrangeId, selectedSite === 'forearm'),
    thighL: resolveZoneStyle(toneForSite('thigh', 'L'), heatmap, hatchOrangeId, selectedSite === 'thigh'),
    thighR: resolveZoneStyle(toneForSite('thigh', 'R'), heatmap, hatchOrangeId, selectedSite === 'thigh'),
    calfL: resolveZoneStyle(toneForSite('calf', 'L'), heatmap, hatchOrangeId, selectedSite === 'calf'),
    calfR: resolveZoneStyle(toneForSite('calf', 'R'), heatmap, hatchOrangeId, selectedSite === 'calf'),
  }

  // Canonical Head from AnatomicalGuideSvg.tsx (y=14..55, x=86.5..113.5)
  const headPath = `
    M ${cx} 14
    C ${cx + lerp(10, 13.5, frontal)} 14, ${cx + lerp(12 * faceDir + 1.5, 13.5, frontal)} 19.5, ${cx + lerp(11.5 * faceDir + 2, 13.5, frontal)} 28
    C ${cx + lerp(11.5 * faceDir + 2, 13.5, frontal)} 29.5, ${cx + lerp(11.5 * faceDir + 2, 13.5, frontal)} 30.5, ${cx + lerp(11.5 * faceDir + 2, 13.5, frontal)} 31
    C ${cx + lerp(12 * faceDir + 2, 15, frontal)} 31, ${cx + lerp(12 * faceDir + 2, 15.5, frontal)} 33, ${cx + lerp(11 * faceDir + 1.5, 14.5, frontal)} 35.5
    C ${cx + lerp(10.5 * faceDir + 1, 14, frontal)} 37, ${cx + lerp(10 * faceDir, 13, frontal)} 38, ${cx + lerp(9.5 * faceDir, 12.5, frontal)} 38
    C ${cx + lerp(8.5 * faceDir, 12, frontal)} 42, ${cx + lerp(7, 10.5, frontal)} 46, ${cx + lerp(5.5, 8.5, frontal)} 49
    C ${cx + lerp(4, 6, frontal)} 52.5, ${cx + lerp(2, 3, frontal)} 55, ${cx} 55
    C ${cx - lerp(2, 3, frontal)} 55, ${cx - lerp(4, 6, frontal)} 52.5, ${cx - lerp(5.5, 8.5, frontal)} 49
    C ${cx - lerp(8, 12, frontal)} 46, ${cx - lerp(9, 12.5, frontal)} 42, ${cx - lerp(9.5, 12.5, frontal)} 38
    C ${cx - lerp(10, 13, frontal)} 38, ${cx - lerp(10.5, 14, frontal)} 37, ${cx - lerp(11, 14.5, frontal)} 35.5
    C ${cx - lerp(11.5, 15.5, frontal)} 33, ${cx - lerp(11.5, 15, frontal)} 31, ${cx - lerp(11, 13.5, frontal)} 31
    C ${cx - lerp(11, 13.5, frontal)} 30.5, ${cx - lerp(11, 13.5, frontal)} 29.5, ${cx - lerp(11, 13.5, frontal)} 28
    C ${cx - lerp(10.5, 13.5, frontal)} 19.5, ${cx - lerp(9, 13.5, frontal)} 14, ${cx} 14
    Z
  `

  // Unified full-body silhouette path matching AnatomicalGuideSvg.tsx lines 401-471!
  // Only rendered in frontal/near-frontal OR seamlessly blended when frontal > 0.35;
  // for crisp modular limbs + side turns, we draw unified torso + individual limb overlays!
  const sideA = cos >= 0 ? limbR : limbL // viewer's left side
  const sideB = cos >= 0 ? limbL : limbR // viewer's right side

  const unifiedBodyOutlinePath = `
    M ${nL} 50
    C ${nL} 54, ${nL} 57, ${nL} 60
    C ${nL} 64, ${lerp(nL - 4, cx - 26, frontal)} 67, ${lerp(sL + 3, cx - (26 + dShd * 0.5), frontal)} 69
    C ${lerp(sL, cx - (36 + dShd * 0.8), frontal)} 70.5, ${sL + 1} 75, ${sL} 87
    C ${sL - 0.7} 97, ${sideA.armOutX + 1.5} 107, ${sideA.armOutX} 118
    C ${sideA.armOutX - 1.5} 126, ${sideA.elbOutX + 1} 131, ${sideA.elbOutX} 136
    C ${sideA.elbOutX - 3} 141, ${sideA.foreOutX + 1} 146, ${sideA.foreOutX} 152
    C ${sideA.foreOutX - 1} 160, ${sideA.wriOutX + 2} 169, ${sideA.wriOutX} 178
    C ${sideA.wriOutX - 2.5} 182, ${sideA.wriOutX - 5.5} 187, ${sideA.handTipX} 191
    C ${sideA.handTipX - 0.7} 193.5, ${sideA.handTipX + 1} 195, ${sideA.handTipX + 3} 193
    C ${sideA.handTipX + 4} 192, ${sideA.handTipX + 5} 190, ${sideA.handTipX + 6} 189
    C ${sideA.handTipX + 5.5} 194, ${sideA.handTipX + 5} 199, ${sideA.handTipX + 5.5} 203.5
    C ${sideA.handTipX + 6} 206, ${sideA.handTipX + 8.5} 206.5, ${sideA.handTipX + 10.5} 205
    C ${sideA.handTipX + 12.5} 203.5, ${sideA.handTipX + 14} 199, ${sideA.wriInX} 193
    C ${sideA.wriInX + 1} 188, ${sideA.wriInX + 1} 183, ${sideA.wriInX} 178
    C ${sideA.foreInX - 3.5} 169, ${sideA.foreInX - 1.5} 160, ${sideA.foreInX} 152
    C ${sideA.elbInX - 2} 144, ${sideA.elbInX - 1} 140, ${sideA.elbInX} 136
    C ${sideA.armInX - 2} 130, ${sideA.armInX - 1} 124, ${sideA.armInX} 118
    C ${cL - 1} 112, ${cL - 0.5} 107, ${cL} 103
    C ${cL + 0.5} 116, ${wL - 1.5} 128, ${wL} 139
    C ${wL - 0.5} 151, ${hL + 0.5} 162, ${hL} 175
    C ${hL - 0.5} 184, ${hL} 190, ${sideA.hipOutX} 196
    C ${sideA.hipOutX} 205, ${sideA.thighOutX - 0.5} 212, ${sideA.thighOutX} 220
    C ${sideA.thighOutX + 1} 234, ${sideA.kneeOutX - 1.5} 246, ${sideA.kneeOutX} 258
    C ${sideA.kneeOutX - 0.5} 268, ${sideA.calfOutX} 278, ${sideA.calfOutX} 288
    C ${sideA.calfOutX} 301, ${sideA.ankOutX - 2} 314, ${sideA.ankOutX} 327
    C ${sideA.ankOutX} 334, ${sideA.footOutX + 2} 340, ${sideA.footOutX} 343.5
    C ${sideA.footOutX - 1} 345, ${sideA.footOutX} 346, ${sideA.footOutX + 3} 346
    L ${sideA.ankInX} 346
    C ${sideA.ankInX + 2} 346, ${sideA.ankInX + 3} 344.5, ${sideA.ankInX + 2.5} 342
    C ${sideA.ankInX + 1.5} 338, ${sideA.ankInX} 333, ${sideA.ankInX} 327
    C ${sideA.calfInX - 2} 314, ${sideA.calfInX} 301, ${sideA.calfInX} 288
    C ${sideA.calfInX} 277, ${sideA.kneeInX + 0.5} 267, ${sideA.kneeInX} 258
    C ${sideA.kneeInX + 0.5} 245, ${sideA.thighInX - 1.5} 232, ${sideA.thighInX} 220
    C ${sideA.thighInX + 1.5} 208, ${cx - 2.5 * frontal} 196, ${cx} 191
    C ${cx + 2.5 * frontal} 196, ${sideB.thighInX - 1.5} 208, ${sideB.thighInX} 220
    C ${sideB.thighInX + 1.5} 232, ${sideB.kneeInX - 0.5} 245, ${sideB.kneeInX} 258
    C ${sideB.kneeInX - 0.5} 267, ${sideB.calfInX} 277, ${sideB.calfInX} 288
    C ${sideB.calfInX} 301, ${sideB.calfInX + 2} 314, ${sideB.ankInX} 327
    C ${sideB.ankInX} 333, ${sideB.ankInX - 1.5} 338, ${sideB.ankInX - 2.5} 342
    C ${sideB.ankInX - 3} 344.5, ${sideB.ankInX - 2} 346, ${sideB.ankInX} 346
    L ${sideB.footOutX - 3} 346
    C ${sideB.footOutX} 346, ${sideB.footOutX + 1} 345, ${sideB.footOutX} 343.5
    C ${sideB.footOutX - 2} 340, ${sideB.ankOutX} 334, ${sideB.ankOutX} 327
    C ${sideB.ankOutX + 2} 314, ${sideB.calfOutX} 301, ${sideB.calfOutX} 288
    C ${sideB.calfOutX} 278, ${sideB.kneeOutX + 0.5} 268, ${sideB.kneeOutX} 258
    C ${sideB.kneeOutX + 1.5} 246, ${sideB.thighOutX - 1} 234, ${sideB.thighOutX} 220
    C ${sideB.thighOutX + 0.5} 212, ${sideB.hipOutX} 205, ${sideB.hipOutX} 196
    C ${hR} 190, ${hR + 0.5} 184, ${hR} 175
    C ${hR - 0.5} 162, ${wR + 0.5} 151, ${wR} 139
    C ${wR + 1.5} 128, ${cR - 0.5} 116, ${cR} 103
    C ${cR + 0.5} 107, ${cR + 1} 112, ${sideB.armInX} 118
    C ${sideB.armInX + 1} 124, ${sideB.armInX + 2} 130, ${sideB.elbInX} 136
    C ${sideB.elbInX + 1} 140, ${sideB.elbInX + 2} 144, ${sideB.foreInX} 152
    C ${sideB.foreInX + 1.5} 160, ${sideB.foreInX + 3.5} 169, ${sideB.wriInX} 178
    C ${sideB.wriInX - 1} 183, ${sideB.wriInX - 1} 188, ${sideB.wriInX} 193
    C ${sideB.handTipX - 14} 199, ${sideB.handTipX - 12.5} 203.5, ${sideB.handTipX - 10.5} 205
    C ${sideB.handTipX - 8.5} 206.5, ${sideB.handTipX - 6} 206, ${sideB.handTipX - 5.5} 203.5
    C ${sideB.handTipX - 5} 199, ${sideB.handTipX - 5.5} 194, ${sideB.handTipX - 6} 189
    C ${sideB.handTipX - 5} 190, ${sideB.handTipX - 4} 192, ${sideB.handTipX - 3} 193
    C ${sideB.handTipX - 1} 195, ${sideB.handTipX + 0.7} 193.5, ${sideB.handTipX} 191
    C ${sideB.wriOutX + 5.5} 187, ${sideB.wriOutX + 2.5} 182, ${sideB.wriOutX} 178
    C ${sideB.wriOutX - 2} 169, ${sideB.foreOutX + 1} 160, ${sideB.foreOutX} 152
    C ${sideB.foreOutX - 1} 146, ${sideB.elbOutX + 3} 141, ${sideB.elbOutX} 136
    C ${sideB.elbOutX - 1} 131, ${sideB.armOutX + 1.5} 126, ${sideB.armOutX} 118
    C ${sideB.armOutX - 1.5} 107, ${sR + 0.7} 97, ${sR} 87
    C ${sR - 1} 75, ${lerp(sR, cx + (36 + dShd * 0.8), frontal)} 70.5, ${lerp(sR - 3, cx + (26 + dShd * 0.5), frontal)} 69
    C ${lerp(nR + 4, cx + 26, frontal)} 67, ${nR} 64, ${nR} 60
    C ${nR} 57, ${nR} 54, ${nR} 50
    Z
  `

  // Separate regional plate paths (Option C Segmented + Clipped Heatmap regions for Option A)
  const neckPlatePath = `
    M ${nL} 50
    C ${nL} 56, ${nL} 60, ${nL - 2} 65
    Q ${cx} 68 ${nR + 2} 65
    C ${nR} 60, ${nR} 56, ${nR} 50
    Z
  `
  const shoulderPlatePath = `
    M ${lerp(nL, cx - 10, 0.2)} 66
    C ${lerp(sL + 4, cx - 26, frontal)} 68, ${sL + 1} 74, ${sL} 87
    C ${sL - 0.5} 94, ${cL - 8} 96, ${cL} 96
    Q ${cx} 92 ${cR} 96
    C ${cR + 8} 96, ${sR + 0.5} 94, ${sR} 87
    C ${sR - 1} 74, ${lerp(sR - 4, cx + 26, frontal)} 68, ${lerp(nR, cx + 10, 0.2)} 66
    Q ${cx} 69 ${lerp(nL, cx - 10, 0.2)} 66
    Z
  `
  const chestPlatePath = `
    M ${cL} 98
    C ${cL - 0.5} 108, ${cL + 1.5} 118, ${lerp(cL, wL, 0.55)} 126
    Q ${cx} 129 ${lerp(cR, wR, 0.55)} 126
    C ${cR - 1.5} 118, ${cR + 0.5} 108, ${cR} 98
    Q ${cx} 94 ${cL} 98
    Z
  `
  const waistPlatePath = `
    M ${lerp(cL, wL, 0.55)} 128
    C ${wL - 1} 138, ${wL} 148, ${lerp(wL, hL, 0.4)} 161
    Q ${cx} 163 ${lerp(wR, hR, 0.4)} 161
    C ${wR} 148, ${wR + 1} 138, ${lerp(cR, wR, 0.55)} 128
    Q ${cx} 131 ${lerp(cL, wL, 0.55)} 128
    Z
  `
  const hipsPlatePath = `
    M ${lerp(wL, hL, 0.45)} 163
    C ${hL - 0.5} 171, ${hL} 178, ${hL + 1} 183
    L ${cx} 191
    L ${hR - 1} 183
    C ${hR} 178, ${hR + 0.5} 171, ${lerp(wR, hR, 0.45)} 163
    Q ${cx} 165 ${lerp(wL, hL, 0.45)} 163
    Z
  `

  const buildArmPlatePath = (l: ReturnType<typeof buildSideLimb>, isVisualRight: boolean) => {
    const dir = isVisualRight ? 1 : -1
    const shdCapX = cx + dir * (shdHW - 2) * frontal + (l.shdX - cx) * (1 - frontal)
    return `
      M ${shdCapX} 88
      C ${l.armOutX - dir * 1} 102, ${l.armOutX} 116, ${l.elbOutX} 134
      Q ${(l.elbOutX + l.elbInX) / 2} 136 ${l.elbInX} 134
      C ${l.armInX} 120, ${l.armInX - dir * 1} 106, ${l.armpitX} 96
      Q ${(shdCapX + l.armpitX) / 2} 92 ${shdCapX} 88
      Z
    `
  }

  const buildForearmPlatePath = (l: ReturnType<typeof buildSideLimb>, isVisualRight: boolean) => {
    const dir = isVisualRight ? 1 : -1
    return `
      M ${l.elbOutX} 137
      C ${l.foreOutX - dir * 1} 148, ${l.wriOutX} 166, ${l.wriOutX} 178
      C ${l.wriOutX - dir * 3} 184, ${l.handTipX} 190, ${l.handTipX + dir * 2} 194
      C ${l.handTipX + dir * 5} 204, ${l.handTipX + dir * 9} 206, ${l.wriInX} 193
      C ${l.wriInX + dir * 1} 186, ${l.wriInX} 178, ${l.foreInX} 152
      C ${l.elbInX} 142, ${l.elbInX} 139, ${l.elbInX} 137
      Q ${(l.elbOutX + l.elbInX) / 2} 139 ${l.elbOutX} 137
      Z
    `
  }

  const buildThighPlatePath = (l: ReturnType<typeof buildSideLimb>, isVisualRight: boolean) => {
    const innerTopX = cx + (isVisualRight ? 2 : -2) * frontal
    const outerTopX = isVisualRight ? hR : hL
    return `
      M ${outerTopX} 184
      C ${l.thighOutX} 206, ${l.thighOutX} 226, ${l.kneeOutX} 256
      Q ${(l.kneeOutX + l.kneeInX) / 2} 259 ${l.kneeInX} 256
      C ${l.thighInX} 230, ${l.thighInX} 206, ${innerTopX} 192
      L ${outerTopX} 184
      Z
    `
  }

  const buildCalfPlatePath = (l: ReturnType<typeof buildSideLimb>, isVisualRight: boolean) => {
    const dir = isVisualRight ? 1 : -1
    return `
      M ${l.kneeOutX} 260
      C ${l.calfOutX} 276, ${l.calfOutX} 296, ${l.ankOutX} 327
      C ${l.ankOutX} 334, ${l.footOutX} 341, ${l.footOutX + dir * 2} 346
      L ${l.ankInX} 346
      C ${l.ankInX + dir * 2} 343, ${l.ankInX} 333, ${l.ankInX} 327
      C ${l.calfInX} 302, ${l.calfInX} 278, ${l.kneeInX} 260
      Q ${(l.kneeOutX + l.kneeInX) / 2} 262 ${l.kneeOutX} 260
      Z
    `
  }

  // Sculpted internal organic anatomy cues (matching AnatomicalGuideSvg.tsx + subtle pec/ab/back relief)
  const sculptedAnatomyLines = isBack ? (
    <path
      d={`
        M ${cx} 68 L ${cx} 164
        M ${cx - 10 * frontal} 68 Q ${cx} 88 ${cx + 10 * frontal} 68
        M ${cx - 5 * frontal} 86 C ${cL + 8} 102, ${cL + 10} 118, ${wL + 6} 138
        M ${cx + 5 * frontal} 86 C ${cR - 8} 102, ${cR - 10} 118, ${wR - 6} 138
        M ${hL + 8} 174 Q ${cx - 9 * frontal} 188 ${cx} 182
        M ${hR - 8} 174 Q ${cx + 9 * frontal} 188 ${cx} 182
        M ${cx - 22 * frontal} 257 Q ${cx - 18 * frontal} 260 ${cx - 14 * frontal} 257
        M ${cx + 14 * frontal} 257 Q ${cx + 18 * frontal} 260 ${cx + 22 * frontal} 257
      `}
      stroke="rgba(202, 202, 199, 0.28)"
      strokeWidth="1"
      strokeLinecap="round"
    />
  ) : (
    <path
      d={`
        M ${cx - 7 * frontal} 70 Q ${lerp(cx, sL, 0.45)} 71 ${lerp(cx, sL, 0.72)} 74
        M ${cx + 7 * frontal} 70 Q ${lerp(cx, sR, 0.45)} 71 ${lerp(cx, sR, 0.72)} 74
        M ${cx - 4 * frontal} 71 Q ${cx} 73 ${cx + 4 * frontal} 71
        M ${cx + faceDir * 3 * lateral} 78 L ${cx + faceDir * 3 * lateral} 158
        M ${cL + 5} 101 C ${cL + 8} 114, ${cx - 4} 116, ${cx} 109
        M ${cR - 5} 101 C ${cR - 8} 114, ${cx + 4} 116, ${cx} 109
        M ${wL + 8} 133 Q ${cx} 135 ${wR - 8} 133
        M ${wL + 9} 145 Q ${cx} 147 ${wR - 9} 145
        M ${cx - 22 * frontal} 257 Q ${cx - 18 * frontal} 260 ${cx - 14 * frontal} 257
        M ${cx + 14 * frontal} 257 Q ${cx + 18 * frontal} 260 ${cx + 22 * frontal} 257
      `}
      stroke="rgba(202, 202, 199, 0.28)"
      strokeWidth="1"
      strokeLinecap="round"
    />
  )

  const tickRad = ((normAngle - 90) * Math.PI) / 180
  const tickX = cx + 66 * Math.cos(tickRad)
  const tickY = 352 + 9.5 * Math.sin(tickRad)

  // Determine left/right arm style for clipped Sculpted & Caliper overlays
  const leftSideVisualArm = cos >= 0 ? zoneStyles.armR : zoneStyles.armL
  const rightSideVisualArm = cos >= 0 ? zoneStyles.armL : zoneStyles.armR
  const leftSideVisualIsAsym = heatmap && ((cos >= 0 && telemetry.sites.arm.weakerSide === 'R') || (cos < 0 && telemetry.sites.arm.weakerSide === 'L'))
  const rightSideVisualIsAsym = heatmap && ((cos >= 0 && telemetry.sites.arm.weakerSide === 'L') || (cos < 0 && telemetry.sites.arm.weakerSide === 'R'))

  return (
    <svg
      viewBox="0 0 200 370"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={hatchOrangeId}
          width="7"
          height="7"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <rect width="7" height="7" fill="#0D0D0C" />
          <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255, 107, 26, 0.52)" strokeWidth="2.8" />
        </pattern>

        <linearGradient id={sculptedBaseGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121211" />
          <stop offset="55%" stopColor="#090908" />
          <stop offset="100%" stopColor="#050505" />
        </linearGradient>

        <radialGradient id={sculptGlowGradId} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="rgba(255, 107, 26, 0.42)" />
          <stop offset="68%" stopColor="rgba(255, 107, 26, 0.16)" />
          <stop offset="100%" stopColor="rgba(255, 107, 26, 0)" />
        </radialGradient>

        <radialGradient id={sculptPeakGradId} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="rgba(255, 77, 38, 0.5)" />
          <stop offset="70%" stopColor="rgba(255, 107, 26, 0.2)" />
          <stop offset="100%" stopColor="rgba(255, 107, 26, 0)" />
        </radialGradient>

        <linearGradient id={hybridWashGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255, 107, 26, 0.3)" />
          <stop offset="50%" stopColor="rgba(255, 107, 26, 0.14)" />
          <stop offset="100%" stopColor="rgba(255, 107, 26, 0.3)" />
        </linearGradient>

        <linearGradient id={hybridPeakWashGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255, 77, 38, 0.36)" />
          <stop offset="50%" stopColor="rgba(255, 107, 26, 0.18)" />
          <stop offset="100%" stopColor="rgba(255, 77, 38, 0.36)" />
        </linearGradient>

        <clipPath id={bodyClipId}>
          <path d={unifiedBodyOutlinePath} />
        </clipPath>
      </defs>

      {/* Floor calibration ellipse with 0°-360° degree ticks */}
      {showFloorRing && (
        <g>
          <ellipse
            cx={cx}
            cy="352"
            rx="66"
            ry="9.5"
            stroke="rgba(202, 202, 199, 0.24)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <line x1={cx - 70} y1="352" x2={cx - 62} y2="352" stroke="rgba(202, 202, 199, 0.32)" strokeWidth="1" />
          <line x1={cx + 62} y1="352" x2={cx + 70} y2="352" stroke="rgba(202, 202, 199, 0.32)" strokeWidth="1" />
          <circle cx={tickX} cy={tickY} r="2.5" fill="#FFFFFF" />
        </g>
      )}

      {/* =================================================================
          OPTION A: SCULPTED DARK MONOCHROME MANNEQUIN
          Exact AnatomicalGuideSvg proportions + unified organic silhouette + feathered glows
         ================================================================= */}
      {variant === 'sculpted' && (
        <g>
          <line
            x1={cx}
            y1="8"
            x2={cx}
            y2="348"
            stroke="rgba(202, 202, 199, 0.14)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          <path
            d={unifiedBodyOutlinePath}
            fill={`url(#${sculptedBaseGradId})`}
            stroke="rgba(202, 202, 199, 0.55)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />

          {/* Clipped soft muscle zone washes inside unified silhouette */}
          <g clipPath={`url(#${bodyClipId})`}>
            {heatmap && zoneStyles.shoulders.isAlert && (
              <ellipse cx={cx} cy="83" rx={shdHW * 0.95} ry="18" fill={`url(#${sculptPeakGradId})`} />
            )}
            {heatmap && zoneStyles.chest.isAlert && (
              <ellipse cx={cx} cy="108" rx={chestHW * 0.95} ry="18" fill={`url(#${sculptGlowGradId})`} />
            )}
            {heatmap && zoneStyles.waist.isAlert && (
              <ellipse cx={cx} cy="142" rx={waistHW * 0.95} ry="18" fill={`url(#${sculptGlowGradId})`} />
            )}
            {/* Upper Arm fills clipped cleanly inside the unified silhouette */}
            {heatmap && leftSideVisualArm.isAlert && (
              <rect
                x={sideA.armOutX - 4}
                y="88"
                width={Math.abs(sideA.armInX - sideA.armOutX) + 8}
                height="48"
                rx="8"
                fill={leftSideVisualIsAsym ? `url(#${hatchOrangeId})` : `url(#${sculptGlowGradId})`}
              />
            )}
            {heatmap && rightSideVisualArm.isAlert && (
              <rect
                x={sideB.armInX - 4}
                y="88"
                width={Math.abs(sideB.armOutX - sideB.armInX) + 8}
                height="48"
                rx="8"
                fill={rightSideVisualIsAsym ? `url(#${hatchOrangeId})` : `url(#${sculptGlowGradId})`}
              />
            )}
            {sculptedAnatomyLines}
          </g>

          {/* Sculpted outer contour highlights on lagging Shoulders & Upper Arms */}
          {heatmap && zoneStyles.shoulders.isAlert && (
            <>
              <path
                d={`M ${sL} 87 C ${sL + 1} 75, ${lerp(sL, cx - 26, frontal)} 70.5, ${lerp(nL + 4, cx - 26, frontal)} 69`}
                stroke={zoneStyles.shoulders.stroke}
                strokeWidth="1.65"
                strokeLinecap="round"
              />
              <path
                d={`M ${sR} 87 C ${sR - 1} 75, ${lerp(sR, cx + 26, frontal)} 70.5, ${lerp(nR - 4, cx + 26, frontal)} 69`}
                stroke={zoneStyles.shoulders.stroke}
                strokeWidth="1.65"
                strokeLinecap="round"
              />
            </>
          )}
          {heatmap && leftSideVisualArm.isAlert && (
            <path
              d={`M ${sL} 87 C ${sideA.armOutX + 1.5} 102, ${sideA.armOutX} 118, ${sideA.elbOutX} 136`}
              stroke={leftSideVisualArm.stroke}
              strokeWidth="1.65"
              strokeLinecap="round"
            />
          )}
          {heatmap && rightSideVisualArm.isAlert && (
            <path
              d={`M ${sR} 87 C ${sideB.armOutX - 1.5} 102, ${sideB.armOutX} 118, ${sideB.elbOutX} 136`}
              stroke={rightSideVisualArm.stroke}
              strokeWidth="1.65"
              strokeLinecap="round"
            />
          )}

          {/* Natural head & ear silhouette */}
          <path
            d={headPath}
            fill={`url(#${sculptedBaseGradId})`}
            stroke="rgba(202, 202, 199, 0.55)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* =================================================================
          OPTION B: SWISS CALIPER WIREFRAME
          Exact AnatomicalGuideSvg proportions + CAD plumb/plane ticks + circumferential caliper rings
         ================================================================= */}
      {variant === 'caliper' && (
        <g>
          {/* Vertical Swiss caliper plumb axis */}
          <line
            x1={cx}
            y1="8"
            x2={cx}
            y2="348"
            stroke="rgba(202, 202, 199, 0.22)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* Horizontal landmark reference planes */}
          {[
            { y: 60, tag: 'NCK' },
            { y: 87, tag: 'SHD' },
            { y: 103, tag: 'CHS' },
            { y: 139, tag: 'WST' },
            { y: 175, tag: 'HIP' },
          ].map((ref) => (
            <g key={ref.tag}>
              <line
                x1="14"
                y1={ref.y}
                x2="186"
                y2={ref.y}
                stroke="rgba(202, 202, 199, 0.1)"
                strokeWidth="1"
                strokeDasharray="2 4"
              />
              <text
                x="14"
                y={ref.y - 3}
                fill="rgba(202, 202, 199, 0.36)"
                fontSize="7"
                fontFamily="JetBrains Mono, monospace"
              >
                {ref.tag}
              </text>
            </g>
          ))}

          {/* Canonical wireframe silhouette */}
          <path
            d={unifiedBodyOutlinePath}
            fill="#050505"
            stroke="rgba(202, 202, 199, 0.5)"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />

          {/* Subtle asymmetric arm hatch clipped inside wireframe */}
          <g clipPath={`url(#${bodyClipId})`}>
            {leftSideVisualIsAsym && (
              <rect
                x={sideA.armOutX - 4}
                y="90"
                width={Math.abs(sideA.armInX - sideA.armOutX) + 8}
                height="46"
                rx="6"
                fill={`url(#${hatchOrangeId})`}
              />
            )}
            {rightSideVisualIsAsym && (
              <rect
                x={sideB.armInX - 4}
                y="90"
                width={Math.abs(sideB.armOutX - sideB.armInX) + 8}
                height="46"
                rx="6"
                fill={`url(#${hatchOrangeId})`}
              />
            )}
          </g>

          {/* Natural head & ear wireframe */}
          <path
            d={headPath}
            fill="#050505"
            stroke="rgba(202, 202, 199, 0.5)"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />

          {/* Circumferential caliper tape arcs matching AnatomicalGuideSvg.tsx */}
          {[
            { y: 60, xL: nL, xR: nR, style: zoneStyles.neck, curve: 3.5, node: false },
            { y: 87, xL: sL, xR: sR, style: zoneStyles.shoulders, curve: 6.5, node: true },
            { y: 103, xL: cL, xR: cR, style: zoneStyles.chest, curve: 5.5, node: true },
            { y: 139, xL: wL, xR: wR, style: zoneStyles.waist, curve: 4.5, node: true },
            { y: 175, xL: hL, xR: hR, style: zoneStyles.hips, curve: 5.5, node: false },
          ].map((ring) => (
            <g key={ring.y}>
              <path
                d={`M ${ring.xL} ${ring.y} Q ${cx} ${ring.y - ring.curve} ${ring.xR} ${ring.y}`}
                stroke={ring.style.stroke}
                strokeOpacity="0.34"
                strokeWidth="1.3"
                strokeDasharray="3 2.5"
                strokeLinecap="round"
              />
              <path
                d={`M ${ring.xL} ${ring.y} Q ${cx} ${ring.y + ring.curve} ${ring.xR} ${ring.y}`}
                stroke={ring.style.stroke}
                strokeWidth={ring.node ? '2.25' : '1.65'}
                strokeLinecap="round"
              />
              <line x1={ring.xL - 3} y1={ring.y} x2={ring.xL + 1} y2={ring.y} stroke={ring.style.stroke} strokeWidth="1.4" />
              <line x1={ring.xR - 1} y1={ring.y} x2={ring.xR + 3} y2={ring.y} stroke={ring.style.stroke} strokeWidth="1.4" />
              {ring.node && (
                <circle
                  cx={cx}
                  cy={ring.y + ring.curve * 0.5}
                  r="3.2"
                  fill="#000000"
                  stroke={ring.style.stroke}
                  strokeWidth="1.8"
                />
              )}
            </g>
          ))}

          {/* Bilateral limb circumferential caliper rings */}
          {[
            { l: sideA, aS: leftSideVisualArm, fS: cos >= 0 ? zoneStyles.forearmR : zoneStyles.forearmL, tS: cos >= 0 ? zoneStyles.thighR : zoneStyles.thighL, cS: cos >= 0 ? zoneStyles.calfR : zoneStyles.calfL, sign: -1 },
            { l: sideB, aS: rightSideVisualArm, fS: cos >= 0 ? zoneStyles.forearmL : zoneStyles.forearmR, tS: cos >= 0 ? zoneStyles.thighL : zoneStyles.thighR, cS: cos >= 0 ? zoneStyles.calfL : zoneStyles.calfR, sign: 1 },
          ].map(({ l, aS, fS, tS, cS, sign }) => {
            const armA = sign < 0 ? l.armOutX : l.armInX
            const armB = sign < 0 ? l.armInX : l.armOutX
            const armMid = (armA + armB) / 2
            const foreA = sign < 0 ? l.foreOutX : l.foreInX
            const foreB = sign < 0 ? l.foreInX : l.foreOutX
            const thgA = sign < 0 ? l.thighOutX : l.thighInX
            const thgB = sign < 0 ? l.thighInX : l.thighOutX
            const clfA = sign < 0 ? l.calfOutX : l.calfInX
            const clfB = sign < 0 ? l.calfInX : l.calfOutX
            return (
              <g key={`cal-limbs-${l.side}`}>
                <path d={`M ${armA} 118 Q ${armMid} 114 ${armB} 118`} stroke={aS.stroke} strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="2.5 2" />
                <path d={`M ${armA} 118 Q ${armMid} 122 ${armB} 118`} stroke={aS.stroke} strokeWidth="2.2" strokeLinecap="round" />
                <circle cx={armMid} cy="120" r="2.7" fill="#000000" stroke={aS.stroke} strokeWidth="1.7" />

                <path d={`M ${foreA} 152 Q ${(foreA + foreB) / 2} 155.5 ${foreB} 152`} stroke={fS.stroke} strokeWidth="1.65" strokeLinecap="round" />
                <path d={`M ${thgA} 220 Q ${(thgA + thgB) / 2} 224.5 ${thgB} 220`} stroke={tS.stroke} strokeWidth="1.8" strokeLinecap="round" />
                <path d={`M ${clfA} 288 Q ${(clfA + clfB) / 2} 292.5 ${clfB} 288`} stroke={cS.stroke} strokeWidth="1.8" strokeLinecap="round" />
              </g>
            )
          })}
        </g>
      )}

      {/* =================================================================
          OPTION C: SEGMENTED ANATOMICAL SILHOUETTE
          Exact AnatomicalGuideSvg proportions subdivided into modular muscle-region plates
         ================================================================= */}
      {variant === 'segmented' && (
        <g>
          <line
            x1={cx}
            y1="8"
            x2={cx}
            y2="348"
            stroke="rgba(202, 202, 199, 0.14)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* Far-side limbs behind torso during 3/4 turns */}
          {limbsSorted.slice(0, lateral > 0.2 ? 1 : 0).map((l) => {
            const isVisualRight = l === sideB
            const aS = l.side === 'L' ? zoneStyles.armL : zoneStyles.armR
            const fS = l.side === 'L' ? zoneStyles.forearmL : zoneStyles.forearmR
            const tS = l.side === 'L' ? zoneStyles.thighL : zoneStyles.thighR
            const cS = l.side === 'L' ? zoneStyles.calfL : zoneStyles.calfR
            return (
              <g key={`far-seg-${l.side}`} opacity={0.85}>
                <path d={buildThighPlatePath(l, isVisualRight)} fill={tS.fill} stroke={tS.stroke} strokeWidth={tS.strokeWidth} strokeLinejoin="round" />
                <path d={buildCalfPlatePath(l, isVisualRight)} fill={cS.fill} stroke={cS.stroke} strokeWidth={cS.strokeWidth} strokeLinejoin="round" />
                <path d={buildArmPlatePath(l, isVisualRight)} fill={aS.fill} stroke={aS.stroke} strokeWidth={aS.strokeWidth} strokeLinejoin="round" />
                <path d={buildForearmPlatePath(l, isVisualRight)} fill={fS.fill} stroke={fS.stroke} strokeWidth={fS.strokeWidth} strokeLinejoin="round" />
              </g>
            )
          })}

          {/* Central Anatomical Plates matching AnatomicalGuideSvg envelope */}
          <path d={headPath} fill="#050505" stroke="rgba(202, 202, 199, 0.55)" strokeWidth="1.35" strokeLinejoin="round" />
          <path d={neckPlatePath} fill={zoneStyles.neck.fill} stroke={zoneStyles.neck.stroke} strokeWidth={zoneStyles.neck.strokeWidth} strokeLinejoin="round" />
          <path d={shoulderPlatePath} fill={zoneStyles.shoulders.fill} stroke={zoneStyles.shoulders.stroke} strokeWidth={zoneStyles.shoulders.strokeWidth} strokeLinejoin="round" />
          <path d={chestPlatePath} fill={zoneStyles.chest.fill} stroke={zoneStyles.chest.stroke} strokeWidth={zoneStyles.chest.strokeWidth} strokeLinejoin="round" />
          <path d={waistPlatePath} fill={zoneStyles.waist.fill} stroke={zoneStyles.waist.stroke} strokeWidth={zoneStyles.waist.strokeWidth} strokeLinejoin="round" />
          <path d={hipsPlatePath} fill={zoneStyles.hips.fill} stroke={zoneStyles.hips.stroke} strokeWidth={zoneStyles.hips.strokeWidth} strokeLinejoin="round" />

          {/* Clean vertical anatomical symmetry line on Chest & Core */}
          <line
            x1={cx + faceDir * 2.5 * lateral}
            y1="97"
            x2={cx + faceDir * 2.5 * lateral}
            y2="160"
            stroke="rgba(202, 202, 199, 0.24)"
            strokeWidth="1"
          />

          {/* Remaining / Near Limb Plates */}
          {limbsSorted.slice(lateral > 0.2 ? 1 : 0).map((l) => {
            const isVisualRight = l === sideB
            const aS = l.side === 'L' ? zoneStyles.armL : zoneStyles.armR
            const fS = l.side === 'L' ? zoneStyles.forearmL : zoneStyles.forearmR
            const tS = l.side === 'L' ? zoneStyles.thighL : zoneStyles.thighR
            const cS = l.side === 'L' ? zoneStyles.calfL : zoneStyles.calfR
            return (
              <g key={`near-seg-${l.side}`}>
                <path d={buildThighPlatePath(l, isVisualRight)} fill={tS.fill} stroke={tS.stroke} strokeWidth={tS.strokeWidth} strokeLinejoin="round" />
                <path d={buildCalfPlatePath(l, isVisualRight)} fill={cS.fill} stroke={cS.stroke} strokeWidth={cS.strokeWidth} strokeLinejoin="round" />
                <path d={buildArmPlatePath(l, isVisualRight)} fill={aS.fill} stroke={aS.stroke} strokeWidth={aS.strokeWidth} strokeLinejoin="round" />
                <path d={buildForearmPlatePath(l, isVisualRight)} fill={fS.fill} stroke={fS.stroke} strokeWidth={fS.strokeWidth} strokeLinejoin="round" />
              </g>
            )
          })}
        </g>
      )}

      {/* =================================================================
          INTERMEDIATE HYBRIDS BETWEEN OPTION A (SCULPTED) AND OPTION C (SEGMENTED)
          - 'hybrid-soft': Continuous human silhouette + curved anatomical muscle seams + edge-weighted tonal wash
          - 'hybrid-crisp': Continuous human silhouette + crisp internal region boundaries + flat zone fills
         ================================================================= */}
      {(variant === 'hybrid-soft' || variant === 'hybrid-crisp') && (
        <g>
          <line
            x1={cx}
            y1="8"
            x2={cx}
            y2="348"
            stroke="rgba(202, 202, 199, 0.14)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* Continuous canonical human silhouette */}
          <path
            d={unifiedBodyOutlinePath}
            fill={`url(#${sculptedBaseGradId})`}
            stroke="rgba(202, 202, 199, 0.58)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />

          {/* Internal zone fills & anatomical seams clipped cleanly inside the unified human silhouette */}
          <g clipPath={`url(#${bodyClipId})`}>
            {variant === 'hybrid-soft' ? (
              <>
                {/* Soft edge-weighted anatomical region washes */}
                {heatmap && zoneStyles.shoulders.isAlert && (
                  <path d={shoulderPlatePath} fill={`url(#${hybridPeakWashGradId})`} />
                )}
                {heatmap && zoneStyles.chest.isAlert && (
                  <path d={chestPlatePath} fill={`url(#${hybridWashGradId})`} />
                )}
                {heatmap && zoneStyles.waist.isAlert && (
                  <path d={waistPlatePath} fill={`url(#${hybridWashGradId})`} />
                )}
                {heatmap && zoneStyles.hips.isAlert && (
                  <path d={hipsPlatePath} fill={`url(#${hybridWashGradId})`} />
                )}
                {heatmap && leftSideVisualArm.isAlert && (
                  <path
                    d={buildArmPlatePath(sideA, false)}
                    fill={leftSideVisualIsAsym ? `url(#${hatchOrangeId})` : `url(#${hybridWashGradId})`}
                  />
                )}
                {heatmap && rightSideVisualArm.isAlert && (
                  <path
                    d={buildArmPlatePath(sideB, true)}
                    fill={rightSideVisualIsAsym ? `url(#${hatchOrangeId})` : `url(#${hybridWashGradId})`}
                  />
                )}

                {/* Organic anatomical muscle insertion seams (deltoid cap, pec sweep, oblique taper, elbow & knee creases) */}
                {sculptedAnatomyLines}
                <path
                  d={`
                    M ${lerp(nL, cx - 10, 0.25)} 66 Q ${cx} 70 ${lerp(nR, cx + 10, 0.25)} 66
                    M ${lerp(sL, cx - 22, 0.35)} 86 Q ${cL + 6} 94 ${sideA.armpitX} 97
                    M ${lerp(sR, cx + 22, 0.35)} 86 Q ${cR - 6} 94 ${sideB.armpitX} 97
                    M ${cL} 124 Q ${cx} 131 ${cR} 124
                    M ${wL} 160 Q ${cx} 166 ${wR} 160
                    M ${sideA.elbOutX} 136 Q ${(sideA.elbOutX + sideA.elbInX) / 2} 139 ${sideA.elbInX} 136
                    M ${sideB.elbOutX} 136 Q ${(sideB.elbOutX + sideB.elbInX) / 2} 139 ${sideB.elbInX} 136
                  `}
                  stroke="rgba(202, 202, 199, 0.26)"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
                {/* Highlighted muscle seam lines strictly around lagging zones */}
                {heatmap && zoneStyles.shoulders.isAlert && (
                  <path
                    d={`M ${sideA.armpitX} 97 Q ${cx} 91 ${sideB.armpitX} 97`}
                    stroke="rgba(255, 107, 26, 0.58)"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                  />
                )}
                {heatmap && zoneStyles.chest.isAlert && (
                  <path
                    d={`M ${lerp(cL, wL, 0.55)} 126 Q ${cx} 130 ${lerp(cR, wR, 0.55)} 126`}
                    stroke="rgba(255, 107, 26, 0.52)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                )}
                {heatmap && zoneStyles.waist.isAlert && (
                  <path
                    d={`M ${lerp(wL, hL, 0.4)} 161 Q ${cx} 165 ${lerp(wR, hR, 0.4)} 161`}
                    stroke="rgba(255, 107, 26, 0.52)"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                )}
              </>
            ) : (
              <>
                {/* 'hybrid-crisp': Unified outer silhouette with crisp internal C-style region borders */}
                <path d={neckPlatePath} fill={heatmap && zoneStyles.neck.isAlert ? zoneStyles.neck.fill : 'transparent'} stroke={heatmap && zoneStyles.neck.isAlert ? '#FF6B1A' : 'rgba(202, 202, 199, 0.28)'} strokeWidth="1.1" />
                <path d={shoulderPlatePath} fill={heatmap && zoneStyles.shoulders.isAlert ? zoneStyles.shoulders.fill : 'transparent'} stroke={heatmap && zoneStyles.shoulders.isAlert ? '#FF4D26' : 'rgba(202, 202, 199, 0.28)'} strokeWidth={heatmap && zoneStyles.shoulders.isAlert ? '1.3' : '1.05'} />
                <path d={chestPlatePath} fill={heatmap && zoneStyles.chest.isAlert ? zoneStyles.chest.fill : 'transparent'} stroke={heatmap && zoneStyles.chest.isAlert ? '#FF6B1A' : 'rgba(202, 202, 199, 0.28)'} strokeWidth={heatmap && zoneStyles.chest.isAlert ? '1.25' : '1.05'} />
                <path d={waistPlatePath} fill={heatmap && zoneStyles.waist.isAlert ? zoneStyles.waist.fill : 'transparent'} stroke={heatmap && zoneStyles.waist.isAlert ? '#FF6B1A' : 'rgba(202, 202, 199, 0.28)'} strokeWidth={heatmap && zoneStyles.waist.isAlert ? '1.25' : '1.05'} />
                <path d={hipsPlatePath} fill={heatmap && zoneStyles.hips.isAlert ? zoneStyles.hips.fill : 'transparent'} stroke={heatmap && zoneStyles.hips.isAlert ? '#FF6B1A' : 'rgba(202, 202, 199, 0.26)'} strokeWidth="1.05" />
                <line x1={cx + faceDir * 2.5 * lateral} y1="97" x2={cx + faceDir * 2.5 * lateral} y2="160" stroke="rgba(202, 202, 199, 0.22)" strokeWidth="1" />

                {/* Limb internal regions clipped cleanly inside unified silhouette */}
                <path d={buildArmPlatePath(sideA, false)} fill={heatmap && leftSideVisualArm.isAlert ? leftSideVisualArm.fill : 'transparent'} stroke={heatmap && leftSideVisualArm.isAlert ? leftSideVisualArm.stroke : 'rgba(202, 202, 199, 0.28)'} strokeWidth="1.2" />
                <path d={buildArmPlatePath(sideB, true)} fill={heatmap && rightSideVisualArm.isAlert ? rightSideVisualArm.fill : 'transparent'} stroke={heatmap && rightSideVisualArm.isAlert ? rightSideVisualArm.stroke : 'rgba(202, 202, 199, 0.28)'} strokeWidth="1.2" />
                <path d={`M ${sideA.elbOutX} 136 L ${sideA.elbInX} 136 M ${sideB.elbOutX} 136 L ${sideB.elbInX} 136`} stroke="rgba(202, 202, 199, 0.26)" strokeWidth="1" />
                <path d={`M ${sideA.kneeOutX} 258 L ${sideA.kneeInX} 258 M ${sideB.kneeOutX} 258 L ${sideB.kneeInX} 258`} stroke="rgba(202, 202, 199, 0.28)" strokeWidth="1" />
              </>
            )}
          </g>

          {/* Outer contour accent rim strictly along lagging torso & arm edges */}
          {heatmap && zoneStyles.shoulders.isAlert && (
            <>
              <path
                d={`M ${sL} 87 C ${sL + 1} 75, ${lerp(sL, cx - 26, frontal)} 70.5, ${lerp(nL + 4, cx - 26, frontal)} 69`}
                stroke={zoneStyles.shoulders.stroke}
                strokeWidth="1.65"
                strokeLinecap="round"
              />
              <path
                d={`M ${sR} 87 C ${sR - 1} 75, ${lerp(sR, cx + 26, frontal)} 70.5, ${lerp(nR - 4, cx + 26, frontal)} 69`}
                stroke={zoneStyles.shoulders.stroke}
                strokeWidth="1.65"
                strokeLinecap="round"
              />
            </>
          )}
          {heatmap && zoneStyles.chest.isAlert && (
            <>
              <path d={`M ${cL} 103 C ${cL + 0.5} 114, ${lerp(cL, wL, 0.5)} 122, ${lerp(cL, wL, 0.6)} 127`} stroke="#FF6B1A" strokeWidth="1.55" strokeLinecap="round" />
              <path d={`M ${cR} 103 C ${cR - 0.5} 114, ${lerp(cR, wR, 0.5)} 122, ${lerp(cR, wR, 0.6)} 127`} stroke="#FF6B1A" strokeWidth="1.55" strokeLinecap="round" />
            </>
          )}
          {heatmap && zoneStyles.waist.isAlert && (
            <>
              <path d={`M ${lerp(cL, wL, 0.6)} 127 C ${wL - 1} 138, ${wL} 148, ${lerp(wL, hL, 0.4)} 161`} stroke="#FF6B1A" strokeWidth="1.55" strokeLinecap="round" />
              <path d={`M ${lerp(cR, wR, 0.6)} 127 C ${wR + 1} 138, ${wR} 148, ${lerp(wR, hR, 0.4)} 161`} stroke="#FF6B1A" strokeWidth="1.55" strokeLinecap="round" />
            </>
          )}
          {heatmap && leftSideVisualArm.isAlert && (
            <path
              d={`M ${sL} 87 C ${sideA.armOutX + 1.5} 102, ${sideA.armOutX} 118, ${sideA.elbOutX} 136`}
              stroke={leftSideVisualArm.stroke}
              strokeWidth="1.65"
              strokeLinecap="round"
            />
          )}
          {heatmap && rightSideVisualArm.isAlert && (
            <path
              d={`M ${sR} 87 C ${sideB.armOutX - 1.5} 102, ${sideB.armOutX} 118, ${sideB.elbOutX} 136`}
              stroke={rightSideVisualArm.stroke}
              strokeWidth="1.65"
              strokeLinecap="round"
            />
          )}

          {/* Natural head & ear silhouette */}
          <path
            d={headPath}
            fill={`url(#${sculptedBaseGradId})`}
            stroke="rgba(202, 202, 199, 0.58)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  )
}
