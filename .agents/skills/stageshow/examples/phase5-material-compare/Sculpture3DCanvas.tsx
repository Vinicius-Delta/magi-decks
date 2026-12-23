import { useEffect, useRef } from 'react'

export type MaterialFinish =
  | 'graphite'
  | 'chalk'
  | 'titanium'
  | 'basalt'
  | 'ash'
  | 'holo'
  | 'lidar'
  | 'thermalGlass'
  | 'pointCloud'
  | 'volLattice'
  | 'xrayHalo'
  | 'latticeMono'
  | 'latticeBlue'

export type BeamMode = 'subtle' | 'ringOnly' | 'fullBeam'
export type SelectMode = 'none' | 'caliperRing' | 'focusDim' | 'subtleBoost'

interface Sculpture3DCanvasProps {
  finish: MaterialFinish
  angleDeg: number
  heatmap: boolean
  beamMode?: BeamMode
  selectMode?: SelectMode
  className?: string
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_angle;
uniform int u_finish; // 0 = graphite, 1 = chalk, 2 = titanium
uniform float u_heatmap; // 0.0 = neutral, 1.0 = heatmap ON
uniform int u_beamMode; // 0 = subtle, 1 = ringOnly, 2 = fullBeam
uniform int u_selectMode; // 0 = none, 1 = caliperRing, 2 = focusDim, 3 = subtleBoost

// Smooth minimum (polynomial)
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float smax(float a, float b, float k) {
  return -smin(-a, -b, k);
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdTaperCapsule(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}

float sdEllipsoid(vec3 p, vec3 c, vec3 r) {
  vec3 q = p - c;
  float k0 = length(q / r);
  float k1 = length(q / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 0.0001);
}

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Returns vec2(distance, regionId)
// Regions:
// 0 = neutral / head / hands / feet
// 1 = neck (on target)
// 2 = shoulders (lagging #FF6B1A)
// 3 = chest (lagging #FF6B1A)
// 4 = waist (excess #FF6B1A)
// 5 = hips (on target)
// 6 = arm_L (asymmetric 45deg hatch)
// 7 = arm_R (lagging #FF6B1A)
// 8 = forearm (on target)
// 9 = thigh (on target)
// 10 = calf (on target)
// 11 = athletic briefs (matte dark neutral)
float mapBody(vec3 p) {
  // Symmetry helper for X
  vec3 q = vec3(abs(p.x), p.y, p.z);

  // Head (sculpted neutral classical silhouette: cranium + jaw plane)
  float cranium = sdEllipsoid(p, vec3(0.0, 0.805, -0.005), vec3(0.088, 0.112, 0.102));
  float jaw = sdEllipsoid(p, vec3(0.0, 0.745, 0.018), vec3(0.068, 0.072, 0.082));
  float head = smin(cranium, jaw, 0.045);

  // Neck + upper traps
  float neck = sdTaperCapsule(p, vec3(0.0, 0.575, -0.008), vec3(0.0, 0.705, -0.004), 0.064, 0.056);
  float traps = sdEllipsoid(q, vec3(0.095, 0.568, -0.018), vec3(0.115, 0.058, 0.072));
  float d = smin(head, neck, 0.025);
  d = smin(d, traps, 0.045);

  // Ribcage & upper torso core
  float upperTorso = sdEllipsoid(p, vec3(0.0, 0.435, -0.005), vec3(0.175, 0.165, 0.115));
  // Sculpted pectorals (bilateral shelf)
  float pec = sdEllipsoid(q, vec3(0.088, 0.448, 0.062), vec3(0.104, 0.078, 0.074));
  // Broad lats (V-taper wing)
  float lat = sdTaperCapsule(q, vec3(0.148, 0.435, -0.035), vec3(0.105, 0.255, -0.025), 0.078, 0.042);
  // Upper back / rear traps / erectors
  float backMass = sdEllipsoid(q, vec3(0.075, 0.445, -0.068), vec3(0.095, 0.115, 0.058));

  float torso = smin(upperTorso, pec, 0.036);
  torso = smin(torso, lat, 0.048);
  torso = smin(torso, backMass, 0.040);

  // Tapered waist & abs core
  float waistCore = sdTaperCapsule(p, vec3(0.0, 0.11, 0.0), vec3(0.0, 0.34, 0.0), 0.128, 0.132);
  // Subtle oblique & ab definition
  float absCol = sdEllipsoid(q, vec3(0.042, 0.245, 0.082), vec3(0.048, 0.112, 0.035));
  float oblique = sdEllipsoid(q, vec3(0.105, 0.205, 0.028), vec3(0.042, 0.085, 0.058));
  float waist = smin(waistCore, absCol, 0.025);
  waist = smin(waist, oblique, 0.03);
  torso = smin(torso, waist, 0.055);

  // Pelvis / Hips / Athletic Glutes
  float pelvis = sdEllipsoid(p, vec3(0.0, 0.055, -0.005), vec3(0.165, 0.105, 0.112));
  float glute = sdEllipsoid(q, vec3(0.078, 0.028, -0.062), vec3(0.088, 0.092, 0.078));
  pelvis = smin(pelvis, glute, 0.04);
  torso = smin(torso, pelvis, 0.045);

  d = smin(d, torso, 0.042);

  // Capped Deltoids (Shoulders)
  float delt = sdEllipsoid(q, vec3(0.228, 0.505, -0.006), vec3(0.082, 0.084, 0.078));
  d = smin(d, delt, 0.032);

  // Natural Athletic A-Pose Arms (~22 deg clearance)
  // Slight intentional L/R asymmetry: Left arm (p.x < 0) slightly smaller than Right arm (p.x > 0)
  float armScale = p.x < 0.0 ? 0.94 : 1.03;
  vec3 shPos = vec3(0.238, 0.475, -0.006);
  vec3 elPos = vec3(0.322, 0.235, -0.018);
  vec3 wrPos = vec3(0.398, 0.015, 0.024);
  vec3 haPos = vec3(0.422, -0.068, 0.038);

  float upperArm = sdTaperCapsule(q, shPos, elPos, 0.062 * armScale, 0.050 * armScale);
  // Bicep peak + tricep horseshoe bump
  float bicep = sdEllipsoid(q, vec3(0.278, 0.358, 0.015), vec3(0.045, 0.078, 0.048) * armScale);
  float tricep = sdEllipsoid(q, vec3(0.285, 0.365, -0.038), vec3(0.044, 0.082, 0.046) * armScale);
  float arm = smin(upperArm, bicep, 0.028);
  arm = smin(arm, tricep, 0.028);

  float forearm = sdTaperCapsule(q, elPos, wrPos, 0.049, 0.031);
  float brachio = sdEllipsoid(q, vec3(0.352, 0.165, 0.008), vec3(0.044, 0.068, 0.042));
  forearm = smin(forearm, brachio, 0.024);

  float hand = sdEllipsoid(q, haPos, vec3(0.026, 0.062, 0.036));
  arm = smin(arm, forearm, 0.022);
  arm = smin(arm, hand, 0.016);
  d = smin(d, arm, 0.028);

  // Athletic Stance Legs (slight A-stance)
  vec3 hipJoint = vec3(0.105, -0.02, 0.0);
  vec3 kneePos = vec3(0.128, -0.44, 0.012);
  vec3 anklePos = vec3(0.145, -0.84, -0.012);

  float thighBase = sdTaperCapsule(q, hipJoint, kneePos, 0.096, 0.062);
  // Quad sweep + vastus medialis + hamstring
  float quadSweep = sdEllipsoid(q, vec3(0.145, -0.22, 0.028), vec3(0.078, 0.165, 0.078));
  float ham = sdEllipsoid(q, vec3(0.112, -0.21, -0.045), vec3(0.068, 0.155, 0.064));
  float thigh = smin(thighBase, quadSweep, 0.036);
  thigh = smin(thigh, ham, 0.034);

  // Knee cap
  float knee = sdEllipsoid(q, kneePos + vec3(0.0, 0.0, 0.012), vec3(0.056, 0.058, 0.056));
  thigh = smin(thigh, knee, 0.024);

  // Calf (gastrocnemius diamond + lower taper)
  float calfBase = sdTaperCapsule(q, kneePos, anklePos, 0.058, 0.036);
  float gastroc = sdEllipsoid(q, vec3(0.142, -0.585, -0.028), vec3(0.058, 0.105, 0.062));
  float calf = smin(calfBase, gastroc, 0.028);

  // Foot
  float foot = sdCapsule(q, anklePos + vec3(0.0, -0.035, -0.018), anklePos + vec3(0.012, -0.045, 0.095), 0.036);
  // Flatten sole
  foot = smax(foot, -(p.y + 0.918), 0.012);

  float leg = smin(thigh, calf, 0.022);
  leg = smin(leg, foot, 0.018);

  d = smin(d, leg, 0.035);

  // Subtle midline anatomical groove (sternum / linea alba / spine)
  float frontGroove = sdCapsule(p, vec3(0.0, 0.18, 0.115), vec3(0.0, 0.49, 0.125), 0.018);
  d = smax(d, -frontGroove * 0.32, 0.024);
  float backGroove = sdCapsule(p, vec3(0.0, 0.12, -0.118), vec3(0.0, 0.54, -0.118), 0.022);
  d = smax(d, -backGroove * 0.36, 0.028);

  return d;
}

vec3 calcNormal(vec3 p) {
  const float h = 0.0018;
  const vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * mapBody(p + k.xyy * h) +
    k.yyx * mapBody(p + k.yyx * h) +
    k.yxy * mapBody(p + k.yxy * h) +
    k.xxx * mapBody(p + k.xxx * h)
  );
}

float calcAO(vec3 pos, vec3 nor) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.018 + 0.055 * float(i) / 4.0;
    float d = mapBody(pos + h * nor);
    occ += (h - d) * sca;
    sca *= 0.72;
  }
  return clamp(1.0 - 2.4 * occ, 0.18, 1.0);
}

// Compute smooth anatomical region weights & athletic briefs mask
struct ZoneInfo {
  float lagWeight;   // 0..1 solid #FF6B1A (Shoulders, Chest, Waist, Right Arm)
  float asymWeight;  // 0..1 asymmetric (Left Arm)
  float targetWeight;// 0..1 on-target subtle highlight (Neck, Forearms, Thighs, Calves)
  float briefsMask;  // 0..1 minimal matte athletic briefs
  float selectedMask;// 0..1 active selected zone (Chest demo)
};

ZoneInfo evalZones(vec3 p) {
  ZoneInfo z;
  z.lagWeight = 0.0;
  z.asymWeight = 0.0;
  z.targetWeight = 0.0;
  z.briefsMask = 0.0;

  float ax = abs(p.x);

  // Minimal matte athletic briefs (pelvis / upper hip band)
  float bTop = 1.0 - smoothstep(0.095, 0.112, p.y);
  float bBot = smoothstep(-0.088, -0.055, p.y - abs(p.x) * 0.22);
  float bX = 1.0 - smoothstep(0.185, 0.205, ax);
  z.briefsMask = clamp(bTop * bBot * bX, 0.0, 1.0);

  // Shoulders (deltoid caps) -> Lagging (#FF6B1A)
  float deltM = smoothstep(0.165, 0.215, ax) * smoothstep(0.415, 0.465, p.y) * (1.0 - smoothstep(0.565, 0.605, p.y));

  // Chest (pectoral front upper torso) -> Lagging (#FF6B1A)
  float chestM = (1.0 - smoothstep(0.155, 0.205, ax)) * smoothstep(0.355, 0.405, p.y) * (1.0 - smoothstep(0.515, 0.555, p.y)) * smoothstep(-0.02, 0.045, p.z);

  // Waist (midsection) -> Excess conditioning (#FF6B1A)
  float waistM = (1.0 - smoothstep(0.148, 0.195, ax)) * smoothstep(0.135, 0.175, p.y) * (1.0 - smoothstep(0.305, 0.345, p.y));

  // Upper Arms (between shoulder & elbow)
  float armBand = smoothstep(0.205, 0.245, ax) * smoothstep(0.225, 0.265, p.y) * (1.0 - smoothstep(0.425, 0.465, p.y));
  // Left Arm (p.x < 0) -> Asymmetric Δ > 1.5%
  float armL = armBand * (1.0 - smoothstep(-0.02, 0.02, p.x));
  // Right Arm (p.x > 0) -> Lagging
  float armR = armBand * smoothstep(-0.02, 0.02, p.x);

  // On-target regions (Neck, Forearms, Thighs, Calves)
  float neckM = (1.0 - smoothstep(0.085, 0.125, ax)) * smoothstep(0.56, 0.60, p.y) * (1.0 - smoothstep(0.68, 0.72, p.y));
  float forearmM = smoothstep(0.29, 0.33, ax) * smoothstep(-0.01, 0.04, p.y) * (1.0 - smoothstep(0.21, 0.24, p.y));
  float thighM = smoothstep(-0.42, -0.37, p.y) * (1.0 - smoothstep(-0.08, -0.04, p.y));
  float calfM = smoothstep(-0.80, -0.74, p.y) * (1.0 - smoothstep(-0.49, -0.45, p.y));

  z.lagWeight = clamp(max(max(deltM, chestM), max(waistM, armR)) * (1.0 - z.briefsMask), 0.0, 1.0);
  z.asymWeight = clamp(armL, 0.0, 1.0);
  z.targetWeight = clamp(max(max(neckM, forearmM), max(thighM, calfM)) * (1.0 - z.briefsMask), 0.0, 1.0);
  // Selected zone demo = Chest (full 360 chest circumference band)
  float chestBand = (1.0 - smoothstep(0.155, 0.205, ax)) * smoothstep(0.355, 0.400, p.y) * (1.0 - smoothstep(0.510, 0.555, p.y));
  z.selectedMask = clamp(chestBand, 0.0, 1.0);
  return z;
}

// PBR GGX helpers
float D_GGX(float NoH, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float denom = NoH * NoH * (a2 - 1.0) + 1.0;
  return a2 / max(3.14159265 * denom * denom, 0.0001);
}

float G_SchlickGGX(float NoV, float roughness) {
  float r = roughness + 1.0;
  float k = (r * r) / 8.0;
  return NoV / (NoV * (1.0 - k) + k);
}

vec3 F_Schlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 shadeLight(vec3 N, vec3 V, vec3 L, vec3 lightCol, vec3 albedo, float rough, float metal) {
  vec3 H = normalize(V + L);
  float NoL = max(dot(N, L), 0.0);
  float NoV = max(dot(N, V), 0.001);
  float NoH = max(dot(N, H), 0.0);
  float HoV = max(dot(H, V), 0.0);

  vec3 F0 = mix(vec3(0.04), albedo, metal);
  float D = D_GGX(NoH, rough);
  float G = G_SchlickGGX(NoV, rough) * G_SchlickGGX(NoL, rough);
  vec3 F = F_Schlick(HoV, F0);

  vec3 spec = (D * G * F) / max(4.0 * NoV * NoL, 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metal);
  vec3 diff = kD * albedo / 3.14159265;
  return (diff + spec) * lightCol * NoL;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;

  // Pitch-black Swiss Dark studio canvas (#000000) with subtle floor studio falloff
  vec3 bg = vec3(0.0);

  // Camera setup — full head-to-toe framing + floor turntable ring
  vec3 ro = vec3(0.0, -0.02, 4.45);
  vec3 rd = normalize(vec3(uv, -2.05));

  // Rotate camera around figure Y axis
  float ang = radians(u_angle);
  ro.xz = rot2(ang) * ro.xz;
  rd.xz = rot2(ang) * rd.xz;

  // Ground plane y = -0.92 (subtle calibrated turntable ring & soft contact shadow)
  float tFloor = (-0.92 - ro.y) / rd.y;
  vec3 col = bg;
  if (tFloor > 0.0 && rd.y < -0.001) {
    vec3 fp = ro + rd * tFloor;
    float r = length(fp.xz);
    // Subtle studio floor shadow under feet
    float shadow = exp(-r * r * 6.5) * 0.05;
    // Calibrated Swiss turntable ring
    float ring1 = smoothstep(0.009, 0.0, abs(r - 0.36)) * (u_beamMode == 2 ? 0.55 : 0.34);
    float ring2 = smoothstep(0.005, 0.0, abs(r - 0.24)) * (u_beamMode == 2 ? 0.26 : 0.14);
    float emitterDisc = (u_beamMode == 2) ? exp(-r * r * 14.0) * 0.42 : (u_beamMode == 0 ? exp(-r * r * 18.0) * 0.10 : 0.0);
    // Cardinal tick marks on turntable ring
    float angF = atan(fp.z, fp.x);
    float tick = smoothstep(0.04, 0.0, abs(sin(angF * 2.0))) * step(0.33, r) * step(r, 0.40) * 0.38;
    vec3 ringTint = u_finish == 12
      ? vec3(0.34, 0.74, 1.0)
      : vec3(0.84, 0.84, 0.82);
    col = (ring1 + ring2 + tick + emitterDisc) * ringTint + vec3(shadow * 0.3);
  }

  // Raymarch human figure + track closest approach for ethereal halo / volumetric beam (u_finish >= 8)
  float t = 0.0;
  float hit = -1.0;
  float minD = 999.0;
  vec3 closestP = vec3(0.0);
  for (int i = 0; i < 84; i++) {
    vec3 p = ro + rd * t;
    float d = mapBody(p);
    if (d < minD) {
      minD = d;
      closestP = p;
    }
    if (d < 0.0012) {
      hit = t;
      break;
    }
    t += d * 0.92;
    if (t > 5.2) break;
  }

  // Atmospheric outer bloom / volumetric projection cone for Reference 1-3 styles (u_finish >= 8)
  if (u_finish >= 8) {
    vec3 iceTint = u_finish == 11
      ? vec3(0.86, 0.86, 0.85) // Pure Monochrome Swiss Silver-White
      : u_finish == 12
        ? vec3(0.18, 0.66, 1.0) // Deep Hologram Cyan-Blue
        : vec3(0.68, 0.84, 1.0); // Cool Ice-Silver
    vec3 signalOrange = vec3(1.0, 0.22, 0.02);
    ZoneInfo cz = evalZones(closestP);
    float heatAura = max(cz.lagWeight, cz.asymWeight) * u_heatmap;
    vec3 auraCol = mix(iceTint, signalOrange, heatAura * 0.85);

    if (u_finish == 8) {
      // Ref 1: Subtle dark cobalt-black depth field + tiny point-bloom halo
      float halo = exp(-minD * 22.0) * 0.22;
      col += auraCol * halo;
    } else if (u_finish == 9 || u_finish == 11 || u_finish == 12) {
      // Ref 2 (all 3 tints): Upward volumetric hologram projection beam from floor ring + soft outer glow
      float beamY = clamp((uv.y + 0.48) / 0.96, 0.0, 1.0);
      float beamW = mix(0.11, 0.36, beamY);
      float beam = exp(-pow(abs(uv.x) / beamW, 2.1)) * (1.0 - beamY * 0.65) * smoothstep(-0.48, -0.28, uv.y);
      float rays = 0.58 + 0.42 * sin(uv.x * 52.0 + beamY * 5.0);
      vec3 beamCol = u_finish == 11
        ? vec3(0.82, 0.82, 0.80)
        : u_finish == 12
          ? vec3(0.14, 0.60, 1.0)
          : mix(vec3(0.42, 0.72, 1.0), vec3(0.85, 0.92, 1.0), 0.35);
      float beamAmp = u_beamMode == 1 ? 0.0 : (u_beamMode == 2 ? 0.56 : 0.22);
      col += beamCol * beam * rays * beamAmp;
      col += auraCol * exp(-minD * 16.0) * (u_beamMode == 1 ? 0.22 : 0.38);
    } else if (u_finish == 10) {
      // Ref 3: Dramatic ethereal X-ray outer silhouette halo bloom (soft blue-white corona)
      float tightHalo = exp(-minD * 28.0) * 0.55;
      float wideHalo = exp(-minD * 7.5) * 0.26;
      col += auraCol * (tightHalo + wideHalo);
    }

    // Floating 3D caliper ring wings extending outside body silhouette (u_selectMode == 1)
    if (u_selectMode == 1 && hit < 0.0) {
      float tPlane = (0.445 - ro.y) / rd.y;
      if (tPlane > 0.0) {
        vec3 rp = ro + rd * tPlane;
        vec2 er = vec2(0.245, 0.175);
        float ell = length(rp.xz / er);
        float ringDist = abs(ell - 1.0);
        float ringLine = smoothstep(0.055, 0.008, ringDist);
        float ringGlow = exp(-ringDist * 18.0) * 0.55;
        float rAng = atan(rp.z, rp.x);
        float ticks = smoothstep(0.10, 0.0, abs(sin(rAng * 12.0))) * smoothstep(0.11, 0.02, ringDist) * 0.75;
        col += vec3(1.0, 1.0, 1.0) * (ringLine * 1.35 + ringGlow + ticks);
      }
    }
  }

  if (hit > 0.0) {
    vec3 p = ro + rd * hit;
    vec3 N = calcNormal(p);
    vec3 V = -rd;
    float ao = calcAO(p, N);
    ZoneInfo z = evalZones(p);

    // Reference 1-3 Innovative Hologram Shaders (u_finish 8, 9, 10)
    if (u_finish >= 8) {
      vec3 signalOrange = vec3(1.0, 0.18, 0.015); // vivid linear #FF6B1A
      vec3 iceWhite = vec3(0.84, 0.92, 1.0);
      vec3 iceCyan = vec3(0.44, 0.74, 1.0);
      vec3 pureWhite = vec3(1.0, 0.99, 0.98);

      float NoV = clamp(dot(N, V), 0.0, 1.0);
      float fresnel1 = pow(1.0 - NoV, 1.8);
      float fresnel2 = pow(1.0 - NoV, 3.4);
      float fresnelSharp = pow(1.0 - NoV, 5.2);

      vec3 L_key = normalize(vec3(0.45, 0.75, 0.65));
      L_key.xz = rot2(ang) * L_key.xz;
      float NoL = max(dot(N, L_key), 0.0);

      // 45deg asymmetric stripe pattern
      float stripeCoord = (p.y + p.x * 0.85 + p.z * 0.45) * 95.0;
      float stripe = smoothstep(0.08, 0.30, sin(stripeCoord));

      // Cylindrical/anatomical UV coordinates for crisp topological point-cloud & lattice
      float cylTheta = atan(p.x, p.z);
      float uCoord = cylTheta * 14.0 + p.x * 48.0;
      float vCoord = p.y * 56.0;

      if (u_finish == 8) {
        // REF 1: Dense Luminance Point-Cloud Matrix (crisp glowing dots following 3D anatomical contours)
        vec2 gridCell = fract(vec2(uCoord, vCoord)) - 0.5;
        float dotDist = length(gridCell);
        // Dot size blooms slightly brighter at grazing rims and muscle highlights
        float dotR = mix(0.16, 0.31, clamp(fresnel1 * 0.85 + NoL * 0.4, 0.0, 1.0));
        float dotMask = 1.0 - smoothstep(dotR * 0.55, dotR, dotDist);
        float dotGlow = exp(-dotDist * dotDist * 14.0) * 0.35;

        // Second offset contour pass for organic topographical flow across torso/limbs
        float waveU = fract(p.x * 42.0 + sin(p.y * 18.0) * 0.35) - 0.5;
        float waveV = fract(p.y * 52.0 + abs(p.x) * 6.0) - 0.5;
        float dot2 = 1.0 - smoothstep(0.12, 0.25, length(vec2(waveU, waveV)));
        float pts = clamp(max(dotMask, dot2 * 0.85), 0.0, 1.0);

        float lum = (0.32 + 0.75 * NoL + 1.35 * fresnel1) * ao;
        vec3 baseTone = mix(iceCyan * 0.65, pureWhite, clamp(fresnel1 * 0.75 + NoL * 0.55, 0.0, 1.0));
        vec3 bodyCol = vec3(0.008, 0.012, 0.024) + baseTone * (pts * lum * 1.45 + dotGlow * fresnel1);

        // Keep head & contours readable
        bodyCol += iceWhite * fresnelSharp * 0.55;

        if (u_heatmap > 0.01) {
          float heatMask = z.lagWeight * u_heatmap;
          float asymMask = z.asymWeight * u_heatmap;

          vec3 heatDots = vec3(0.03, 0.006, 0.002) + signalOrange * (pts * (0.85 + 1.35 * fresnel1 + 0.6 * NoL) * 1.85 + dotGlow * 0.9);
          bodyCol = mix(bodyCol, heatDots, heatMask * 0.96);

          vec3 asymDots = mix(
            vec3(0.01, 0.004, 0.002) + signalOrange * pts * 0.25,
            signalOrange * (pts * 2.4 + dotGlow * 1.1),
            stripe
          );
          bodyCol = mix(bodyCol, asymDots, asymMask * 0.96);
        }
        col = bodyCol + col * 0.45;
      } else if (u_finish == 9 || u_finish == 11 || u_finish == 12) {
        // REF 2: Volumetric Fine Wireframe Lattice + Vertex Nodes (translucent holographic projection)
        vec2 gUV = fract(vec2(p.x * 38.0 + cylTheta * 6.0, p.y * 44.0));
        float gx = 1.0 - smoothstep(0.03, 0.11, min(gUV.x, 1.0 - gUV.x));
        float gy = 1.0 - smoothstep(0.03, 0.11, min(gUV.y, 1.0 - gUV.y));
        float wire = clamp(max(gx, gy), 0.0, 1.0);
        float node = 1.0 - smoothstep(0.08, 0.18, length(gUV - 0.5));

        vec3 tintCore = u_finish == 11
          ? vec3(0.62, 0.62, 0.60) // Monochrome silver
          : u_finish == 12
            ? vec3(0.08, 0.52, 1.0) // Deep hologram blue
            : iceCyan * 0.55; // Cool ice-silver
        vec3 tintRim = u_finish == 11
          ? vec3(0.96, 0.96, 0.95)
          : u_finish == 12
            ? vec3(0.55, 0.88, 1.0)
            : iceWhite;

        // Translucent X-ray holographic density (brightest at silhouette edges)
        vec3 holoBase = mix(tintCore, tintRim, fresnel1);
        float density = 0.18 + 0.48 * NoL * ao + 1.45 * fresnel1;
        vec3 bodyCol = holoBase * (density * 0.42 + wire * (0.48 + 0.95 * fresnel1) + node * 0.55) + tintRim * fresnelSharp * 1.15;

        if (u_heatmap > 0.01) {
          float heatMask = z.lagWeight * u_heatmap;
          float asymMask = z.asymWeight * u_heatmap;

          vec3 heatLat = signalOrange * (0.34 + 0.45 * NoL + wire * 1.45 + node * 0.75 + fresnel1 * 1.6);
          bodyCol = mix(bodyCol, heatLat, heatMask * 0.94);

          if (u_selectMode > 0) {
            // Locked pulsing solid #FF6B1A on asymmetric left arm (no 45deg stripes)
            vec3 asymPulse = signalOrange * (0.58 + 0.52 * NoL + wire * 1.85 + fresnel1 * 2.1);
            bodyCol = mix(bodyCol, asymPulse, asymMask * 0.96);
          } else {
            vec3 asymLat = mix(
              vec3(0.02, 0.01, 0.008) + signalOrange * wire * 0.35,
              signalOrange * (0.55 + wire * 1.7 + fresnel1 * 1.4),
              stripe
            );
            bodyCol = mix(bodyCol, asymLat, asymMask * 0.95);
          }
        }

        // Selected-zone highlight treatment on the lattice
        if (u_selectMode == 1) {
          // Option 1: Subtle zone boost (floating 3D caliper ring composited below)
          bodyCol *= mix(1.0, 1.24, z.selectedMask);
        } else if (u_selectMode == 2) {
          // Option 2: Focus dim unselected zones + bright Fresnel rim on selected zone
          bodyCol *= mix(0.48, 1.42, z.selectedMask);
          vec3 selRimCol = u_heatmap > 0.5 ? vec3(1.0, 0.55, 0.25) : vec3(1.0, 1.0, 1.0);
          bodyCol += selRimCol * z.selectedMask * (fresnel1 * 0.95 + fresnelSharp * 1.35);
        } else if (u_selectMode == 3) {
          // Option 3: Subtle luminance boost only (zero dimming of other zones)
          bodyCol *= mix(1.0, 1.38, z.selectedMask);
          bodyCol += vec3(0.95, 0.95, 0.95) * z.selectedMask * fresnel1 * 0.42;
        }
        col = bodyCol + col * 0.35;
      } else {
        // REF 3: Ethereal X-Ray Muscle-Fiber Halo (void dark head + luminous translucent muscle striations)
        // Procedural anatomical muscle-fiber striation pattern aligned along muscle groups
        float ax = abs(p.x);
        // Chest fans horizontally, delts radiate downward, abs/quads run vertically
        float pecZone = smoothstep(0.35, 0.41, p.y) * (1.0 - smoothstep(0.51, 0.55, p.y)) * (1.0 - smoothstep(0.16, 0.21, ax));
        float fiberHoriz = 0.5 + 0.5 * sin(p.y * 190.0 + sin(ax * 28.0) * 2.2);
        float fiberVert = 0.5 + 0.5 * sin(ax * 175.0 + sin(p.y * 22.0) * 1.8);
        float fibers = mix(fiberVert, fiberHoriz, pecZone);
        fibers = smoothstep(0.25, 0.92, fibers);

        // Dark featureless obsidian void head (exact signature of Ref 3!)
        float headVoid = smoothstep(0.67, 0.73, p.y);
        float briefsVoid = z.briefsMask;

        // Soft X-ray internal muscle volume + intense grazing edge rim
        float muscleVol = pow(NoV, 0.75) * (0.35 + 0.65 * NoL) * ao;
        float fiberGlow = (0.35 + 0.65 * fibers) * muscleVol;

        vec3 xrayCol = mix(iceCyan * 0.65, iceWhite, clamp(fresnel1 * 0.8 + fiberGlow * 0.7, 0.0, 1.0));
        vec3 bodyCol = xrayCol * (fiberGlow * 0.95 + fresnel1 * 1.15) + pureWhite * fresnelSharp * 1.65;

        // Dramatic dark void head & briefs with razor-crisp glowing outer edge halo
        vec3 voidStyle = vec3(0.015, 0.025, 0.048) * (0.6 + 0.4 * NoL) + iceWhite * (fresnel2 * 1.25 + fresnelSharp * 2.1);
        bodyCol = mix(bodyCol, voidStyle, headVoid);
        bodyCol = mix(bodyCol, vec3(0.02, 0.025, 0.035) + iceCyan * fresnel2 * 0.5, briefsVoid * 0.75);

        if (u_heatmap > 0.01) {
          float heatMask = z.lagWeight * u_heatmap * (1.0 - headVoid);
          float asymMask = z.asymWeight * u_heatmap;

          // Glowing internal #FF6B1A bioluminescent muscle fibers!
          vec3 heatFibers = signalOrange * ((0.45 + 0.85 * fibers) * (0.55 + 0.65 * muscleVol) + fresnel1 * 1.55) + vec3(1.0, 0.62, 0.28) * fresnelSharp * 1.4;
          bodyCol = mix(bodyCol, heatFibers, heatMask * 0.95);

          vec3 asymFibers = mix(
            vec3(0.02, 0.015, 0.018) + signalOrange * fresnel2 * 0.45,
            signalOrange * (0.65 + fibers * 0.95 + fresnel1 * 1.5),
            stripe
          );
          bodyCol = mix(bodyCol, asymFibers, asymMask * 0.95);
        }
        col = bodyCol + col * 0.25;
      }

      // Floating 3D circumferential caliper tape-measure ring around selected Chest landmark (u_selectMode == 1)
      if (u_selectMode == 1) {
        // 3D cylindrical ribbon band at chest landmark y = 0.445 (visible from any camera pitch)
        float bandY = abs(p.y - 0.445);
        float onBand = smoothstep(0.016, 0.004, bandY) * (1.0 - smoothstep(0.185, 0.215, abs(p.x)));
        float rAng = atan(p.z, p.x);
        float ticks = smoothstep(0.12, 0.0, abs(sin(rAng * 12.0))) * smoothstep(0.026, 0.008, bandY) * (1.0 - smoothstep(0.185, 0.215, abs(p.x)));
        float outerRail = smoothstep(0.006, 0.001, abs(bandY - 0.014)) * (1.0 - smoothstep(0.185, 0.215, abs(p.x)));
        vec3 tapeCol = vec3(1.0, 1.0, 1.0);
        col = mix(col, tapeCol * 1.45, clamp(onBand * 0.78 + outerRail * 0.95 + ticks * 0.65, 0.0, 1.0));

        // Subtle floating outer halo ring extending slightly past the chest silhouette
        float tPlane = (0.445 - ro.y) / rd.y;
        if (tPlane > 0.0 && tPlane < hit + 0.55) {
          vec3 rp = ro + rd * tPlane;
          float ell = length(rp.xz / vec2(0.245, 0.175));
          float rDist = abs(ell - 1.0);
          float frontVis = tPlane < hit ? 1.0 : 0.35;
          col += tapeCol * (smoothstep(0.055, 0.008, rDist) * 1.2 + exp(-rDist * 18.0) * 0.45) * frontVis;
        }
      }

      // ACES Filmic tone mapping + gamma
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
      outColor = vec4(col, 1.0);
      return;
    }

    // Special innovative hologram / LiDAR / thermal-glass shaders (u_finish 5, 6, 7)
    if (u_finish >= 5) {
      vec3 signalOrange = vec3(1.0, 0.165, 0.012); // vivid linear #FF6B1A
      vec3 crispWhite = vec3(0.95, 0.96, 1.0);
      vec3 silverCool = vec3(0.76, 0.78, 0.82);

      float NoV = clamp(dot(N, V), 0.0, 1.0);
      float fresnelSoft = pow(1.0 - NoV, 2.2);
      float fresnelSharp = pow(1.0 - NoV, 4.2);

      // Camera-relative key/rim for subtle 3D muscle plane sculpting
      vec3 L_key = normalize(vec3(0.55, 0.72, 0.65));
      L_key.xz = rot2(ang) * L_key.xz;
      float NoL = max(dot(N, L_key), 0.0);
      vec3 H = normalize(V + L_key);
      float specTight = pow(max(dot(N, H), 0.0), 42.0);

      // 45deg asymmetric stripe pattern
      float stripeCoord = (p.y + p.x * 0.85 + p.z * 0.45) * 95.0;
      float stripe = smoothstep(0.08, 0.30, sin(stripeCoord));

      if (u_finish == 5) {
        // H1: Swiss Biometric Hologram — translucent obsidian-glass + luminous Fresnel rim + micro-scanlines
        float scan = 0.5 + 0.5 * sin(p.y * 230.0);
        float scanLine = smoothstep(0.62, 0.95, scan);
        float majorGrid = smoothstep(0.94, 0.995, 0.5 + 0.5 * sin(p.y * 38.0));

        vec3 baseGlow = vec3(0.025, 0.028, 0.035) + silverCool * (0.16 * NoL * ao + 0.14 * scanLine * (0.35 + 0.65 * fresnelSoft));
        vec3 rim = crispWhite * (fresnelSoft * 0.92 + fresnelSharp * 1.15) + silverCool * majorGrid * 0.28;
        col = baseGlow + rim + crispWhite * specTight * 0.35;

        // Subtle dark briefs grounding
        col = mix(col, vec3(0.03, 0.032, 0.036) + silverCool * fresnelSharp * 0.25, z.briefsMask * 0.78);

        if (u_heatmap > 0.01) {
          float heatMask = z.lagWeight * u_heatmap;
          float asymMask = z.asymWeight * u_heatmap;
          vec3 heatHolo = signalOrange * (0.36 + 0.55 * NoL + fresnelSoft * 1.65 + scanLine * 0.45);
          col = mix(col, heatHolo, heatMask * 0.92);

          vec3 asymHolo = mix(vec3(0.02, 0.02, 0.024) + signalOrange * fresnelSharp * 0.45, signalOrange * (0.65 + fresnelSoft * 1.5), stripe);
          col = mix(col, asymHolo, asymMask * 0.95);
        }
      } else if (u_finish == 6) {
        // H2: 3D LiDAR Topographic Contours — matte obsidian body wrapped in precision horizontal elevation rings
        float ringPhase = fract(p.y * 26.0);
        float ringDist = min(ringPhase, 1.0 - ringPhase);
        float fineRing = 1.0 - smoothstep(0.04, 0.13, ringDist);

        float majorPhase = fract(p.y * 6.5);
        float majorDist = min(majorPhase, 1.0 - majorPhase);
        float majorRing = 1.0 - smoothstep(0.02, 0.08, majorDist);

        // Subtle vertical meridian tick lines
        float meridian = 1.0 - smoothstep(0.015, 0.06, abs(fract(atan(p.x, p.z) * 2.5464) - 0.5));

        vec3 obsidian = vec3(0.028, 0.030, 0.034) * (0.45 + 0.75 * NoL) * ao;
        vec3 lineCol = mix(silverCool * 0.65, crispWhite * 1.25, max(majorRing, fresnelSoft));
        float contour = clamp(fineRing * 0.72 + majorRing * 0.55 + meridian * 0.12 * fresnelSoft, 0.0, 1.0);
        col = obsidian + lineCol * contour * (0.45 + 0.65 * (0.3 + 0.7 * NoL)) + crispWhite * fresnelSharp * 0.55;

        // Quiet briefs band
        col = mix(col, vec3(0.018, 0.018, 0.020) + silverCool * fineRing * 0.18, z.briefsMask * 0.85);

        if (u_heatmap > 0.01) {
          float heatMask = z.lagWeight * u_heatmap;
          float asymMask = z.asymWeight * u_heatmap;

          vec3 heatFill = signalOrange * (0.14 + 0.22 * NoL) + signalOrange * contour * 1.85 + signalOrange * fresnelSoft * 0.95;
          col = mix(col, heatFill, heatMask * 0.95);

          vec3 asymFill = mix(obsidian + signalOrange * fineRing * 0.25, signalOrange * (0.55 + contour * 1.45), stripe);
          col = mix(col, asymFill, asymMask * 0.95);
        }
      } else {
        // H3: Smoked Obsidian Thermal Glass — thick frosted dark crystal with internal subsurface muscle luminance
        float coreDensity = pow(NoV, 1.35); // thicker toward center
        float rimGlass = pow(1.0 - NoV, 2.8);
        float edgeSpec = pow(1.0 - NoV, 5.2);

        // Internal frosted muscle core + crisp glass refraction rim
        vec3 innerFrost = vec3(0.15, 0.155, 0.165) * (0.35 + 0.65 * NoL) * ao * (0.55 + 0.45 * coreDensity);
        vec3 glassRim = crispWhite * (rimGlass * 0.78 + edgeSpec * 1.35) + crispWhite * specTight * 0.95;
        // Subtle second rim from opposite side for realistic glass thickness
        vec3 L_rim2 = normalize(vec3(-0.75, 0.35, -0.55));
        L_rim2.xz = rot2(ang) * L_rim2.xz;
        float rimBack = pow(max(dot(N, L_rim2), 0.0), 3.0) * rimGlass;
        col = innerFrost + glassRim + silverCool * rimBack * 0.85;

        // Smoked dark matte briefs
        col = mix(col, vec3(0.025, 0.025, 0.028) + silverCool * edgeSpec * 0.35, z.briefsMask * 0.85);

        if (u_heatmap > 0.01) {
          float heatMask = z.lagWeight * u_heatmap;
          float asymMask = z.asymWeight * u_heatmap;

          // Subsurface thermal glow radiating from INSIDE the smoked glass muscle belly
          vec3 sssCore = signalOrange * (0.78 * coreDensity + 0.35 * NoL + 0.28) + vec3(1.0, 0.55, 0.22) * rimGlass * 0.85 + crispWhite * specTight * 0.65;
          col = mix(col, sssCore, heatMask * 0.92);

          vec3 asymGlass = mix(innerFrost * 0.35 + crispWhite * edgeSpec * 0.4, signalOrange * (0.72 * coreDensity + 0.45 + rimGlass * 0.9), stripe);
          col = mix(col, asymGlass, asymMask * 0.94);
        }
      }

      // ACES Filmic tone mapping + gamma
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
      outColor = vec4(col, 1.0);
      return;
    }

    // Base PBR material per finish option
    vec3 albedo;
    float rough;
    float metal;
    float rimStrength;

    if (u_finish == 0) {
      // Option A: Matte Dark Graphite / Obsidian Clay
      albedo = vec3(0.115, 0.118, 0.125);
      rough = 0.68;
      metal = 0.06;
      rimStrength = 0.58;
    } else if (u_finish == 1) {
      // Option B: Light Chalk / Stone-Silver Sculpture
      albedo = vec3(0.76, 0.76, 0.74);
      rough = 0.82;
      metal = 0.02;
      rimStrength = 0.26;
    } else if (u_finish == 2) {
      // Option C: Satin Charcoal Metallic
      albedo = vec3(0.28, 0.30, 0.33);
      rough = 0.34;
      metal = 0.72;
      rimStrength = 0.52;
    } else if (u_finish == 3) {
      // Mix AB-1: Basalt Slate (~35% A -> B, moody dark architectural stone)
      albedo = vec3(0.24, 0.242, 0.248);
      rough = 0.74;
      metal = 0.04;
      rimStrength = 0.46;
    } else {
      // Mix AB-2: Cool Ash Clay (~65% A -> B, mid-light museum clay)
      albedo = vec3(0.45, 0.452, 0.448);
      rough = 0.78;
      metal = 0.03;
      rimStrength = 0.34;
    }

    // Minimal matte athletic briefs override (quiet dark obsidian)
    if (z.briefsMask > 0.01) {
      vec3 briefCol = (u_finish == 1 || u_finish == 4) ? vec3(0.10, 0.10, 0.105) : vec3(0.045, 0.045, 0.048);
      albedo = mix(albedo, briefCol, z.briefsMask);
      rough = mix(rough, 0.88, z.briefsMask);
      metal = mix(metal, 0.02, z.briefsMask);
    }

    // Heatmap shader overlay (linearized sRGB -> ACES -> gamma keeps true #FF6B1A Signal Orange)
    vec3 emissive = vec3(0.0);
    if (u_heatmap > 0.01) {
      vec3 signalOrange = vec3(1.0, 0.148, 0.007); // linear #FF6B1A
      // Slight elevation on On Target zones
      vec3 targetTint = u_finish == 1
        ? vec3(0.86, 0.86, 0.84)
        : u_finish == 4
          ? vec3(0.58, 0.585, 0.58)
          : u_finish == 3
            ? vec3(0.36, 0.365, 0.37)
            : vec3(0.24, 0.245, 0.25);
      albedo = mix(albedo, targetTint, z.targetWeight * 0.40 * u_heatmap);

      // Lagging / Excess solid #FF6B1A blend
      albedo = mix(albedo, signalOrange * 0.92, z.lagWeight * 0.90 * u_heatmap);
      rough = mix(rough, 0.56, z.lagWeight * 0.55 * u_heatmap);
      metal = mix(metal, 0.06, z.lagWeight * 0.85 * u_heatmap);
      emissive += signalOrange * z.lagWeight * 0.22 * u_heatmap;

      // Asymmetric Δ > 1.5%: 45-degree diagonal signal-orange hatch directly in 3D space
      float stripeCoord = (p.y + p.x * 0.85 + p.z * 0.45) * 95.0;
      float stripe = smoothstep(0.10, 0.32, sin(stripeCoord));
      vec3 asymCol = mix(vec3(0.02, 0.02, 0.02), signalOrange, stripe);
      albedo = mix(albedo, asymCol, z.asymWeight * 0.95 * u_heatmap);
      metal = mix(metal, 0.04, z.asymWeight * 0.90 * u_heatmap);
      emissive += signalOrange * stripe * z.asymWeight * 0.24 * u_heatmap;
    }

    // Studio 3-point lighting (camera-relative so front/3-4/back stay sculpted)
    vec3 L_key = normalize(vec3(0.55, 0.72, 0.65));
    vec3 L_fill = normalize(vec3(-0.72, 0.25, 0.45));
    vec3 L_rimL = normalize(vec3(-0.78, 0.42, -0.58));
    vec3 L_rimR = normalize(vec3(0.75, 0.36, -0.62));

    // Rotate lights with camera slightly so sculpting always stays crisp
    L_key.xz = rot2(ang) * L_key.xz;
    L_fill.xz = rot2(ang) * L_fill.xz;
    L_rimL.xz = rot2(ang) * L_rimL.xz;
    L_rimR.xz = rot2(ang) * L_rimR.xz;

    vec3 lit = vec3(0.0);
    lit += shadeLight(N, V, L_key, vec3(2.55, 2.52, 2.48), albedo, rough, metal);
    lit += shadeLight(N, V, L_fill, vec3(0.68, 0.72, 0.78), albedo, rough, metal);
    lit += shadeLight(N, V, L_rimL, vec3(1.55, 1.58, 1.65), albedo, rough, metal);
    lit += shadeLight(N, V, L_rimR, vec3(1.15, 1.12, 1.10), albedo, rough, metal);

    // Subtle studio ambient + hemisphere bounce
    vec3 hemi = mix(vec3(0.04, 0.04, 0.045), vec3(0.14, 0.145, 0.155), N.y * 0.5 + 0.5);
    lit += albedo * hemi * (1.0 - metal * 0.6);

    // Crisp Fresnel studio rim highlight so dark finishes stay razor-sharp on #000000
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
    vec3 rimCol = vec3(0.88, 0.90, 0.93);
    if (u_heatmap > 0.01) {
      rimCol = mix(rimCol, vec3(1.0, 0.52, 0.22), max(z.lagWeight, z.asymWeight) * u_heatmap);
    }
    lit += rimCol * fresnel * rimStrength * (0.45 + 0.55 * ao);

    col = lit * ao + emissive;

    // ACES Filmic tone mapping + gamma
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  }

  outColor = vec4(col, 1.0);
}
`

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('Shader compile error:', gl.getShaderInfoLog(s))
    gl.deleteShader(s)
    return null
  }
  return s
}

export function Sculpture3DCanvas({
  finish,
  angleDeg,
  heatmap,
  beamMode = 'subtle',
  selectMode = 'none',
  className,
}: Sculpture3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const glStateRef = useRef<{
    gl: WebGL2RenderingContext
    prog: WebGLProgram
    uRes: WebGLUniformLocation | null
    uAngle: WebGLUniformLocation | null
    uFinish: WebGLUniformLocation | null
    uHeatmap: WebGLUniformLocation | null
    uBeamMode: WebGLUniformLocation | null
    uSelectMode: WebGLUniformLocation | null
  } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })
    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog))
      return
    }

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    )
    const aPos = gl.getAttribLocation(prog, 'a_pos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    glStateRef.current = {
      gl,
      prog,
      uRes: gl.getUniformLocation(prog, 'u_res'),
      uAngle: gl.getUniformLocation(prog, 'u_angle'),
      uFinish: gl.getUniformLocation(prog, 'u_finish'),
      uHeatmap: gl.getUniformLocation(prog, 'u_heatmap'),
      uBeamMode: gl.getUniformLocation(prog, 'u_beamMode'),
      uSelectMode: gl.getUniformLocation(prog, 'u_selectMode'),
    }

    return () => {
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      glStateRef.current = null
    }
  }, [])

  useEffect(() => {
    const st = glStateRef.current
    const canvas = canvasRef.current
    if (!st || !canvas) return
    const { gl, prog, uRes, uAngle, uFinish, uHeatmap, uBeamMode, uSelectMode } = st

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(240, Math.round((canvas.clientWidth || 260) * dpr))
    const h = Math.max(320, Math.round((canvas.clientHeight || 340) * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }

    gl.viewport(0, 0, w, h)
    gl.useProgram(prog)
    gl.uniform2f(uRes, w, h)
    gl.uniform1f(uAngle, angleDeg)
    const finishId =
      finish === 'graphite'
        ? 0
        : finish === 'chalk'
          ? 1
          : finish === 'titanium'
            ? 2
            : finish === 'basalt'
              ? 3
              : finish === 'ash'
                ? 4
                : finish === 'holo'
                  ? 5
                  : finish === 'lidar'
                    ? 6
                    : finish === 'thermalGlass'
                      ? 7
                      : finish === 'pointCloud'
                        ? 8
                        : finish === 'volLattice'
                          ? 9
                          : finish === 'xrayHalo'
                            ? 10
                            : finish === 'latticeMono'
                              ? 11
                              : 12
    gl.uniform1i(uFinish, finishId)
    gl.uniform1f(uHeatmap, heatmap ? 1.0 : 0.0)
    gl.uniform1i(uBeamMode, beamMode === 'subtle' ? 0 : beamMode === 'ringOnly' ? 1 : 2)
    gl.uniform1i(
      uSelectMode,
      selectMode === 'none'
        ? 0
        : selectMode === 'caliperRing'
          ? 1
          : selectMode === 'focusDim'
            ? 2
            : 3,
    )
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }, [finish, angleDeg, heatmap, beamMode, selectMode])

  return (
    <canvas
      ref={canvasRef}
      width={520}
      height={680}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  )
}
