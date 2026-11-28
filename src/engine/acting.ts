import { clamp, easeInOut, easeOut, lerp } from './anim';
import { FORE_ARM, Pose, UPPER_ARM } from './rig';

/**
 * Shared AmberFrame Biomechanical Acting, Contact IK & Attention-Target Helpers.
 *
 * Designed to work directly with the existing shared `<Actor />` rig (`src/engine/rig.tsx`)
 * so any episode can drive grounded weight shifts, hand-to-prop contact, and
 * camera-independent attention switches from declarative shot parameters.
 */

export interface ArmAngles {
  a: number;
  b: number;
}

/**
 * Analytical 2-bone arm IK solver matching `rig.tsx`'s exact limb angle convention:
 * - Upper arm angle `a` (degrees): `0°` points straight down, `+90°` reaches horizontally in `facing` direction.
 * - Forearm bend `b` (degrees): positive `b >= 0` flexes the elbow naturally forward/upward in `facing` direction.
 *
 * Given a shoulder world position and a world target point, returns `{ a, b }` that places
 * the wrist right at the target contact point (clamped cleanly to anatomical arm reach).
 */
export const solveArmTowardPoint = (
  shoulderWorld: { x: number; y: number },
  targetWorld: { x: number; y: number },
  scale: number,
  facing: 1 | -1,
): ArmAngles => {
  const L1 = UPPER_ARM * scale;
  const L2 = FORE_ARM * scale;
  // Convert delta into character-facing space (x > 0 is forward, y > 0 is down)
  const dx = (targetWorld.x - shoulderWorld.x) * facing;
  const dy = targetWorld.y - shoulderWorld.y;

  const rawDist = Math.hypot(dx, dy);
  const maxReach = (L1 + L2) * 0.985;
  const minReach = Math.max(12 * scale, Math.abs(L1 - L2) + 8 * scale);
  const d = clamp(rawDist, minReach, maxReach);

  // Target direction angle measured from straight-down (+Y) toward forward (+X)
  const targetAngleRad = Math.atan2(dx, dy);

  // Law of cosines for elbow flexion (keep elbow bending anatomically forward: b >= 0)
  const cosElbow = clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1);
  const interiorElbow = Math.acos(cosElbow);
  const bendRad = Math.PI - interiorElbow; // 0 = straight, +PI = folded

  const cosShoulderOffset = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const shoulderOffset = Math.acos(cosShoulderOffset);

  // Subtract shoulderOffset so elbow drops naturally downward and forearm bends forward/upward
  const upperRad = targetAngleRad - shoulderOffset;

  return {
    a: +(upperRad * (180 / Math.PI)).toFixed(1),
    b: +clamp(bendRad * (180 / Math.PI), 4, 132).toFixed(1),
  };
};

/**
 * Computes approximate world-space shoulder anchor for a Pose so `solveArmTowardPoint`
 * can align hands accurately onto door frames, chairs, microphones, or props.
 */
export const estimateShoulderWorld = (
  pose: Pick<Pose, 'x' | 'y' | 'scale' | 'facing' | 'tilt'>,
  side: 'L' | 'R',
): { x: number; y: number } => {
  const rad = (pose.tilt * Math.PI) / 180;
  // In rig.tsx torso space, shoulders sit ~76px above pelvis `y` and slightly offset horizontally
  const localX = (side === 'R' ? 14 : -14) * pose.facing;
  const localY = -76;
  const rx = localX * Math.cos(rad) - localY * Math.sin(rad);
  const ry = localX * Math.sin(rad) + localY * Math.cos(rad);
  return {
    x: pose.x + rx * pose.scale,
    y: pose.y + ry * pose.scale,
  };
};

export interface GroundedReachInput {
  /** Planted rear foot X coordinate (remains locked while pelvis shifts forward) */
  plantedFootX: number;
  /** Ground contact Y coordinate */
  groundY: number;
  scale: number;
  facing: 1 | -1;
  /** 0..1 forward peek/crouch weight shift before reaching */
  peekAmt: number;
  /** 0..1 active forward lean & arm extension toward target */
  reachAmt: number;
  /** 0..1 sharp defensive recoil back behind cover */
  recoilAmt: number;
  /** World-space point the reaching arm extends toward (e.g., blue sneaker) */
  reachTarget: { x: number; y: number };
  /** World-space anchor the bracing arm touches for balance (e.g., red door frame) */
  braceTarget: { x: number; y: number };
}

export interface GroundedReachResult {
  x: number;
  y: number;
  tilt: number;
  armL: ArmAngles;
  armR: ArmAngles;
  legL: ArmAngles;
  legR: ArmAngles;
  /** World coordinates of the planted rear foot for visual/QA verification */
  plantedRearFootWorld: { x: number; y: number };
  /** World coordinates of the bracing contact point */
  braceContactWorld: { x: number; y: number };
}

/**
 * Biomechanical crouch -> lean -> reach -> recoil solver.
 * Guarantees the supporting rear foot stays anchored to `groundY`, pelvis shifts
 * ahead of the shoulder before the arm reaches, and the opposite hand maintains
 * authentic contact on the cover/door frame until recoil pulls it back.
 */
export const solveGroundedReach = (input: GroundedReachInput): GroundedReachResult => {
  const {
    plantedFootX,
    groundY,
    scale,
    facing,
    peekAmt,
    reachAmt,
    recoilAmt,
    reachTarget,
    braceTarget,
  } = input;

  const peek = easeInOut(clamp(peekAmt, 0, 1));
  const reach = easeOut(clamp(reachAmt, 0, 1));
  const recoil = easeOut(clamp(recoilAmt, 0, 1));

  // Pelvis leads smoothly forward over the front knee during peek/reach, then snaps back behind cover
  const pelvisForward = (peek * 26 + reach * 52 - recoil * 68) * facing;
  const x = plantedFootX + 26 * facing + pelvisForward;

  // Legs: BOTH shoes remain grounded on groundY!
  // Front leg bends into a sturdy lunge; rear leg stays anchored diagonally back with subtle knee flex (never lifted off floor!)
  const legForward: ArmAngles = {
    a: lerp(18, 28, peek) + reach * 10 - recoil * 14,
    b: lerp(-26, -42, peek) - reach * 10 + recoil * 18,
  };
  const legRear: ArmAngles = {
    a: lerp(-12, -20, peek) - reach * 9 + recoil * 12,
    b: lerp(-8, -14, peek) - reach * 4 + recoil * 4,
  };

  // Compute exact grounded pelvis height so front/rear feet rest squarely on groundY (THIGH=66, SHIN=66)
  const rad1 = (legForward.a * Math.PI) / 180;
  const rad2 = ((legForward.a + legForward.b) * Math.PI) / 180;
  const legSpanY = (66 * Math.cos(rad1) + 66 * Math.cos(rad2) + 8) * scale;
  const y = groundY - legSpanY;

  // Torso lean follows pelvis shift naturally (shoulder leads reach; torso pulls upright/back on recoil)
  const tilt = (lerp(6, 14, peek) + reach * 18 - recoil * 22) * facing;

  const shoulderFar = estimateShoulderWorld({ x, y, scale, facing, tilt }, facing === 1 ? 'R' : 'L');
  const shoulderNear = estimateShoulderWorld({ x, y, scale, facing, tilt }, facing === 1 ? 'L' : 'R');

  // Compensate for `<Actor />` rendering arms inside the `rotate(tilt)` torso group:
  // a forward torso lean (+tilt * facing) rotates local 0° backward, so we add `+ tilt * facing`
  // to aim the arm accurately toward world-space targets.
  const torsoComp = tilt * facing;
  const rawReach = solveArmTowardPoint(shoulderNear, reachTarget, scale, facing);
  const fullReachAngles: ArmAngles = {
    a: clamp(rawReach.a + torsoComp, -25, 118),
    b: clamp(rawReach.b, 6, 85),
  };
  const readyReachAngles: ArmAngles = { a: lerp(22, 48, peek), b: lerp(40, 22, peek) };
  const recoilGuardAngles: ArmAngles = { a: 16, b: 84 };

  const activeReachArm: ArmAngles =
    recoil > 0.05
      ? {
          a: lerp(fullReachAngles.a, recoilGuardAngles.a, recoil),
          b: lerp(fullReachAngles.b, recoilGuardAngles.b, recoil),
        }
      : {
          a: lerp(readyReachAngles.a, fullReachAngles.a, reach),
          b: lerp(readyReachAngles.b, fullReachAngles.b, reach),
        };

  // Far/bracing arm stays planted on the red door edge during peek & reach, keeping true physical contact!
  const rawBrace = solveArmTowardPoint(shoulderFar, braceTarget, scale, facing);
  const braceAngles: ArmAngles = {
    a: clamp(rawBrace.a + torsoComp, -20, 108),
    b: clamp(rawBrace.b, 8, 95),
  };
  const recoilBraceAngles: ArmAngles = { a: 18, b: 68 };
  const activeBraceArm: ArmAngles = {
    a: lerp(braceAngles.a, recoilBraceAngles.a, recoil),
    b: lerp(braceAngles.b, recoilBraceAngles.b, recoil),
  };

  return {
    x,
    y,
    tilt,
    armL: facing === 1 ? activeReachArm : activeBraceArm,
    armR: facing === 1 ? activeBraceArm : activeReachArm,
    legL: facing === 1 ? legForward : legRear,
    legR: facing === 1 ? legRear : legForward,
    plantedRearFootWorld: { x: plantedFootX, y: groundY },
    braceContactWorld: braceTarget,
  };
};

export interface AttentionKey {
  at: number;
  /** Target ID for debugging/QA (e.g., 'timer', 'sneaker', 'trex-snout', 'earpiece') */
  targetId: string;
  look: number;
  headTilt: number;
  yaw: number;
}

/**
 * Separates character attention focus (eyes -> head -> body yaw) from camera movement.
 * Directly applies the Closet reference lesson (`00:08–00:16`): a new sensory event
 * snaps character attention cleanly even while the camera holds or glides independently.
 */
export const resolveAttentionTarget = (
  t: number,
  keys: readonly AttentionKey[],
  transitionSec = 0.28,
): { targetId: string; look: number; headTilt: number; yaw: number } => {
  if (keys.length === 0) {
    return { targetId: 'default', look: 0, headTilt: 0, yaw: 0 };
  }
  let idx = 0;
  for (let i = 0; i < keys.length; i++) {
    if (t >= keys[i].at) idx = i;
    else break;
  }
  const cur = keys[idx];
  if (idx === 0) {
    return { targetId: cur.targetId, look: cur.look, headTilt: cur.headTilt, yaw: cur.yaw };
  }
  const prev = keys[idx - 1];
  const p = easeOut(clamp((t - cur.at) / Math.max(0.05, transitionSec), 0, 1));
  return {
    targetId: cur.targetId,
    look: lerp(prev.look, cur.look, p),
    headTilt: lerp(prev.headTilt, cur.headTilt, p),
    yaw: lerp(prev.yaw, cur.yaw, p),
  };
};

export interface MudSinkInput {
  /** Base horizontal stance center on the mud surface */
  baseX: number;
  /** Mud surface Y plane (where occlusion mask clips the submerged shoe/shin) */
  mudSurfaceY: number;
  scale: number;
  facing: 1 | -1;
  /** 0..1 Stage 1: initial plunge ankle-deep into mud */
  ankleAmt: number;
  /** 0..1 Stage 2: weight transfer onto sunken leg driving it knee-deep */
  kneeAmt: number;
  /** 0..1 Stage 3: straining lean-back tug against sticky mud suction */
  pullAmt: number;
  /** 0..1 Stage 4: suction release pop lifting muddy sock free above surface */
  releaseAmt: number;
  /** Continuous animation clock for subtle struggle micro-tremor */
  t: number;
}

export interface MudSinkResult {
  x: number;
  y: number;
  /** Total vertical sink of the front foot below mudSurfaceY (px) */
  sinkDepthPx: number;
  /** Exact Y line at which OccludedMaskRegion hides shoe & lower shin beneath mud */
  occlusionClipY: number;
  /** 0..1 sticky mud tension stretching strands from surface to emerging leg */
  stretchAmt: number;
  /** 0..1 burst envelope right when suction pops loose */
  releasePopAmt: number;
  tilt: number;
  headTilt: number;
  armL: ArmAngles;
  armR: ArmAngles;
  legL: ArmAngles;
  legR: ArmAngles;
}

/**
 * Reusable two-stage ground-sink + sticky suction-pull biomechanical solver.
 * Stage 1 (`ankleAmt`): foot drops ankle-deep (~26px) with surprise balance catch.
 * Stage 2 (`kneeAmt`): weight shifts forward onto that leg, sinking smoothly to knee-deep (~78px)
 * so the mud surface naturally occludes both the shoe and lower shin below the knee.
 * Stage 3 (`pullAmt`): torso leans back straining against suction (`stretchAmt` drives sticky strands).
 * Stage 4 (`releaseAmt`): foot pops free above surface with wet-sock recoil & balance recovery.
 */
export const solveMudSinkAndPull = (input: MudSinkInput): MudSinkResult => {
  const { baseX, mudSurfaceY, scale, facing, ankleAmt, kneeAmt, pullAmt, releaseAmt, t } = input;
  const ankle = easeOut(clamp(ankleAmt, 0, 1));
  const knee = easeInOut(clamp(kneeAmt, 0, 1));
  const pull = easeInOut(clamp(pullAmt, 0, 1));
  const rel = easeOut(clamp(releaseAmt, 0, 1));

  // Progressive sink depth below mud surface: 0 -> ~26px (ankle) -> ~78px (knee-deep), then lifted out on release
  const rawSink = (ankle * 26 + knee * 52) * scale;
  const pullLift = pull * 22 * scale;
  const sinkDepthPx = Math.max(0, (rawSink - pullLift) * (1 - rel));

  // Struggle tremor peaks during sticky resistance pull before release pop
  const activeStrain = pull * (1 - rel);
  const strainOsc = activeStrain > 0.04 ? Math.sin(t * 22) * activeStrain : 0;

  // Pelvis shifts forward during weight-transfer knee sink, then pulls sharply back during resistance tug
  const shiftX = (ankle * 14 + knee * 24 - pull * 44 - rel * 12 + strainOsc * 2.4) * facing * scale;
  const x = baseX + shiftX;

  // Base standing pelvis sits ~138px above groundY at scale=1; drops smoothly with sinkDepthPx
  const basePelvisY = mudSurfaceY - 136 * scale;
  const y = basePelvisY + sinkDepthPx * 0.86 - rel * 8 * scale + Math.abs(strainOsc) * 2;

  // Torso tilts slightly forward on sink, then leans hard back (-20°) straining against mud suction!
  const tilt = (ankle * 7 + knee * 10 - pull * 26 - rel * 4 + strainOsc * 2.2) * facing;
  const headTilt = ankle * 14 + knee * 10 - pull * 16 + rel * 12;

  // Sinking front leg (legR when facing=+1, legL when facing=-1) plunges straight down into mud then yanks up on release
  const sinkLeg: ArmAngles =
    rel > 0.04
      ? {
          a: lerp(18 + pull * 16, 48, rel),
          b: lerp(-12 - pull * 22, -62, rel),
        }
      : {
          a: lerp(14, 18, knee) + pull * 16 + strainOsc * 3,
          b: lerp(-8, -12, knee) - pull * 22,
        };

  // Bracing trailing leg stays planted on firmer mud edge behind to provide leverage during the tug!
  const braceLeg: ArmAngles = {
    a: lerp(-10, -24, knee) - pull * 16 + rel * 12,
    b: lerp(-6, -24, knee) - pull * 14 + rel * 16,
  };

  // Arms windmill for balance on sink, grip/counter-pull hard during resistance, then flare out on release pop
  const leadArm: ArmAngles = {
    a: lerp(24, 54, ankle) + knee * 18 - pull * 42 + rel * 34 + strainOsc * 4,
    b: lerp(28, 44, knee) + pull * 48 - rel * 24,
  };
  const backArm: ArmAngles = {
    a: lerp(-16, -34, ankle) - knee * 12 - pull * 28 + rel * 18,
    b: lerp(18, 36, knee) + pull * 42 - rel * 18,
  };

  // Sticky tension peaks mid-pull and snaps cleanly at early release
  const stretchAmt = clamp(activeStrain * 1.15 * (knee > 0.25 ? 1 : 0.65), 0, 1);
  const releasePopAmt = rel > 0.02 && rel < 0.85 ? Math.sin(clamp(rel / 0.85, 0, 1) * Math.PI) : 0;

  return {
    x,
    y,
    sinkDepthPx,
    occlusionClipY: mudSurfaceY + 2,
    stretchAmt,
    releasePopAmt,
    tilt,
    headTilt,
    armL: facing === 1 ? backArm : leadArm,
    armR: facing === 1 ? leadArm : backArm,
    legL: facing === 1 ? braceLeg : sinkLeg,
    legR: facing === 1 ? sinkLeg : braceLeg,
  };
};

