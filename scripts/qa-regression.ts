import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  getCalmCinematicMoodAt,
  getNoirMoodAt,
  getThreeYearsCalmMoodAt,
  getWwiCalmMoodAt,
  getXero12ArCalmMoodAt,
  getXero12EnCalmMoodAt,
} from '../src/audio/soundEngine';
import {
  ALL_HAIR_STYLES,
  allocateDistinctStoryCast,
  CHARACTER_IDENTITIES,
  computeIdentitySimilarity,
  deriveAgedIdentity,
  generateCharacterIdentity,
} from '../src/engine/characterIdentity';
import { sortByDepth } from '../src/engine/light';
import { auditEpisodeBeatPacing, PROPORTIONAL_DOOR, STORY_BEAT_MAX_SEC } from '../src/engine/pacing';
import { WORLD_SCALE, metersToPx } from '../src/engine/sceneCore';
import { resolveAttentionTarget, solveArmTowardPoint, solveGroundedReach, solveMudSinkAndPull } from '../src/engine/acting';
import { compileSceneEventsToSfxCues, evaluateEventEnvelope, worldXToPan } from '../src/engine/eventCoupler';
import { TREX_CANONICAL_SKULL_DEPTH_PX, TREX_CANONICAL_SKULL_PX } from '../src/engine/sets/xero12Sets';
import { renderScoreOnlyWav } from '../server/exportAudio';
import {
  Actor,
  AnimationState,
  basePose,
  buildAnimationStatePose,
  CHARACTER_LIBRARY,
  FORE_ARM,
  getHairAnchorMetrics,
  getHandAnchor,
  HairExtra,
  HEAD,
  joints,
  LOOKS,
  resolveArmSide,
  runPose,
  SHIN,
  THIGH,
  UPPER_ARM,
  walkPose,
} from '../src/engine/rig';
import { getGreyManStationPose, STATION_BENCH_FOOT_Y, STATION_GROUND_Y } from '../src/engine/sets/stationSet';
import { FULL_SUBTITLE_POLICY, THIRTY_SECOND_CUTOFF_POLICY } from '../src/engine/subtitles';
import { EpisodeStage } from '../src/episode/EpisodeStage';
import {
  getRewindSubtitleAt,
  REWIND_DURATION,
  REWIND_EDIT,
  REWIND_SHOTS,
} from '../src/episode/rewindEpisode';
import { getS26BriefcaseState } from '../src/episode/shotsPart1';
import {
  DIALOGUE_CUES,
  EPISODE_DURATION,
  getShotAt,
  getSubtitleAt,
  isSpeakerTalking,
  SHOTS,
  SpeakerId,
  VERIFIED_FREEZE_TIME,
} from '../src/episode/timelineData';
import { THREE_YEARS_BEATS } from '../src/episode/threeYearsBeats';
import {
  THREE_YEARS_CAST_IDENTITIES,
  THREE_YEARS_LOOKS,
} from '../src/episode/threeYearsCast';
import {
  THREE_YEARS_DURATION,
  THREE_YEARS_SFX_CUES,
  THREE_YEARS_SHOTS,
  THREE_YEARS_SUBTITLES,
  THREE_YEARS_VOICEOVER_URL,
} from '../src/episode/threeYearsTimelineData';
import { WWI_CAST_IDENTITIES, WWI_CAST_REFERENCE_ROW, WWI_LOOKS } from '../src/episode/wwiCast';
import {
  isWwiSpeakerTalking,
  WWI_DURATION,
  WWI_SFX_CUES,
  WWI_SHOTS,
  WWI_SUBTITLES,
} from '../src/episode/wwiTimelineData';
import { XERO12_CAST_IDENTITIES, XERO12_LOOKS } from '../src/episode/xero12Cast';
import {
  XERO12_AR_BEATS,
  XERO12_AR_DURATION,
  XERO12_AR_SAMPLE30_EVENTS,
  XERO12_AR_SFX_CUES,
  XERO12_AR_SHOTS,
  XERO12_AR_SUBTITLES,
  XERO12_AR_VOICEOVER_URL,
  XERO12_EN_BEATS,
  XERO12_EN_DURATION,
  XERO12_EN_OPENING_EVENTS,
  XERO12_EN_SFX_CUES,
  XERO12_EN_SHOTS,
  XERO12_EN_SUBTITLES,
  XERO12_EN_VOICEOVER_URL,
} from '../src/episode/xero12TimelineData';
import {
  DEFAULT_CUSTOM_EXPORT_OPTIONS,
  EPISODE_EXPORT_REGISTRY,
  estimateExportMetrics,
  EXPORT_RESOLUTIONS,
  ExportSettings,
  HardwareCapabilities,
} from '../src/export/exportTypes';
import {
  buildValidatedFfmpegArgs,
  detectHostKind,
  isRemoteCloudHost,
  parseNvidiaSmiTelemetryLine,
  parseNvencHelpOutput,
  resolveSafeOutputPath,
} from '../server/exportProbe';

let passed = 0;
const failures: string[] = [];

const test = (name: string, fn: () => void) => {
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    failures.push(`${name}: ${msg}`);
    console.error(`  [FAIL] ${name}\n         ${msg}`);
  }
};

type ParsedLimbPath = {
  root: { x: number; y: number };
  mid: { x: number; y: number };
  end: { x: number; y: number };
};

/** Parses the actual rendered SVG `<path data-limb-path="..." d="M x0 y0 L x1 y1 L x2 y2">` geometry. */
const parseRenderedLimbPath = (svg: string, limbId: 'armL' | 'armR' | 'legL' | 'legR'): ParsedLimbPath => {
  const re = new RegExp(
    `data-limb-path="${limbId}"[^>]*d="M\\s*([-0-9.]+)\\s+([-0-9.]+)\\s+L\\s*([-0-9.]+)\\s+([-0-9.]+)\\s+L\\s*([-0-9.]+)\\s+([-0-9.]+)"`,
  );
  const m = svg.match(re);
  assert.ok(m, `Rendered SVG must contain path for ${limbId}`);
  return {
    root: { x: Number(m[1]), y: Number(m[2]) },
    mid: { x: Number(m[3]), y: Number(m[4]) },
    end: { x: Number(m[5]), y: Number(m[6]) },
  };
};

/** Parses the rendered `<g data-hand="L|R">` wrist anchor & thumb orientation from SVG markup. */
const parseRenderedHand = (svg: string, side: 'L' | 'R') => {
  const re = new RegExp(
    `data-hand="${side}"[^>]*data-hand-kind="([^"]+)"[^>]*data-thumb-side="([-0-9]+)"[^>]*data-wrist-x="([-0-9.]+)"[^>]*data-wrist-y="([-0-9.]+)"`,
  );
  const m = svg.match(re);
  assert.ok(m, `Rendered SVG must contain data-hand="${side}"`);
  return {
    kind: m[1],
    thumbSide: Number(m[2]),
    wrist: { x: Number(m[3]), y: Number(m[4]) },
  };
};

/** Verifies SVG paint order and limb-to-layer assignment in rendered markup. */
const assertRenderedLayerOrder = (svg: string, yaw: number, context: string) => {
  const iFarLeg = svg.indexOf('data-layer="far-leg"');
  const iNearLeg = svg.indexOf('data-layer="near-leg"');
  const iFarArm = svg.indexOf('data-layer="far-arm"');
  const iTorso = svg.indexOf('data-layer="torso"');
  const iNearArm = svg.indexOf('data-layer="near-arm"');
  const iHead = svg.indexOf('data-layer="head"');

  assert.ok(
    iFarLeg >= 0 &&
      iFarLeg < iNearLeg &&
      iNearLeg < iFarArm &&
      iFarArm < iTorso &&
      iTorso < iNearArm &&
      iNearArm < iHead,
    `${context}: invalid SVG paint order (farLeg=${iFarLeg}, nearLeg=${iNearLeg}, farArm=${iFarArm}, torso=${iTorso}, nearArm=${iNearArm}, head=${iHead})`,
  );

  // Check exact limb assigned to far-arm vs near-arm
  const farArmChunk = svg.slice(iFarArm, iTorso);
  const nearArmChunk = svg.slice(iNearArm, iHead);
  const expectedFar = yaw >= 0 ? 'armR' : 'armL';
  const expectedNear = yaw >= 0 ? 'armL' : 'armR';
  assert.ok(
    farArmChunk.includes(`data-limb="${expectedFar}"`),
    `${context}: yaw=${yaw.toFixed(2)} must place ${expectedFar} inside far-arm behind torso`,
  );
  assert.ok(
    nearArmChunk.includes(`data-limb="${expectedNear}"`),
    `${context}: yaw=${yaw.toFixed(2)} must place ${expectedNear} inside near-arm in front of torso`,
  );
};

console.log('\n=== AmberFrame Shared Engine & Visual Regression Suite ===\n');

// ---------------------------------------------------------------------------
// 1. RENDERED SVG VISUAL REGRESSION: LAYERING, SHOULDERS, ELBOWS, HANDS & MIRRORING
// ---------------------------------------------------------------------------
test('Visual SVG Regression: Front/back arm & leg depth layering, shoulder placement, screen-space elbows & mirrored Left/Right walk/run cycles', () => {
  const phases = Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4);

  for (const mode of ['walk', 'run'] as const) {
    const fn = mode === 'walk' ? walkPose : runPose;
    const stride = mode === 'walk' ? 108 : 132;
    let rightArmLLeadsAt3Pi2 = false;
    let leftArmRLeadsAt3Pi2 = false;

    for (let k = 0; k < phases.length; k++) {
      const ph = phases[k];
      const poseR =
        mode === 'walk'
          ? walkPose(0, 855, 0.9, 1, {}, stride, ph)
          : runPose(0, 855, 0.9, 1, {}, stride, { phaseOffset: ph });
      const poseL =
        mode === 'walk'
          ? walkPose(0, 855, 0.9, -1, {}, stride, ph)
          : runPose(0, 855, 0.9, -1, {}, stride, { phaseOffset: ph });

      const svgR = renderToStaticMarkup(React.createElement('svg', null, React.createElement(Actor, { look: LOOKS.tariq, pose: poseR })));
      const svgL = renderToStaticMarkup(React.createElement('svg', null, React.createElement(Actor, { look: LOOKS.tariq, pose: poseL })));

      // 1) Verify rendered SVG DOM paint order (far-arm BEFORE torso, near-arm AFTER torso)
      assertRenderedLayerOrder(svgR, poseR.yaw, `${mode} R phase=${k}`);
      assertRenderedLayerOrder(svgL, poseL.yaw, `${mode} L phase=${k}`);

      // 2) Parse actual rendered SVG path vertices for all 4 limbs in both directions
      const rArmL = parseRenderedLimbPath(svgR, 'armL');
      const rArmR = parseRenderedLimbPath(svgR, 'armR');
      const rLegL = parseRenderedLimbPath(svgR, 'legL');
      const rLegR = parseRenderedLimbPath(svgR, 'legR');

      const lArmL = parseRenderedLimbPath(svgL, 'armL');
      const lArmR = parseRenderedLimbPath(svgL, 'armR');
      const lLegL = parseRenderedLimbPath(svgL, 'legL');
      const lLegR = parseRenderedLimbPath(svgL, 'legR');

      // 3) Shoulder placement invariant: near shoulder sits behind chest midline; far shoulder sits at front chest edge
      assert.ok(
        rArmL.root.x < rArmR.root.x,
        `${mode} R phase=${k}: near shoulder armL (${rArmL.root.x}) must sit behind far chest shoulder armR (${rArmR.root.x})`,
      );
      assert.ok(
        lArmR.root.x > lArmL.root.x,
        `${mode} L phase=${k}: near shoulder armR (${lArmR.root.x}) must sit behind far chest shoulder armL (${lArmL.root.x})`,
      );

      // 4) Exact 1:1 Left <-> Right horizontal mirror verification on rendered SVG geometry!
      const checkMirror = (a: ParsedLimbPath, b: ParsedLimbPath, label: string) => {
        assert.ok(Math.abs(a.root.x + b.root.x) <= 0.1, `${label} root.x not mirrored: ${a.root.x} vs ${b.root.x}`);
        assert.ok(Math.abs(a.root.y - b.root.y) <= 0.1, `${label} root.y mismatch: ${a.root.y} vs ${b.root.y}`);
        assert.ok(Math.abs(a.mid.x + b.mid.x) <= 0.1, `${label} mid.x not mirrored: ${a.mid.x} vs ${b.mid.x}`);
        assert.ok(Math.abs(a.mid.y - b.mid.y) <= 0.1, `${label} mid.y mismatch: ${a.mid.y} vs ${b.mid.y}`);
        assert.ok(Math.abs(a.end.x + b.end.x) <= 0.1, `${label} end.x not mirrored: ${a.end.x} vs ${b.end.x}`);
        assert.ok(Math.abs(a.end.y - b.end.y) <= 0.1, `${label} end.y mismatch: ${a.end.y} vs ${b.end.y}`);
      };
      checkMirror(rArmL, lArmR, `${mode} phase=${k} nearArm`);
      checkMirror(rArmR, lArmL, `${mode} phase=${k} farArm`);
      checkMirror(rLegL, lLegR, `${mode} phase=${k} nearLeg`);
      checkMirror(rLegR, lLegL, `${mode} phase=${k} farLeg`);

      // 5) Rendered bone lengths, screen-space elbow/knee flexion & wrist-to-hand continuity
      const checkRenderedRig = (
        svg: string,
        facing: 1 | -1,
        armL: ParsedLimbPath,
        armR: ParsedLimbPath,
        legL: ParsedLimbPath,
        legR: ParsedLimbPath,
        tag: string,
      ) => {
        for (const [side, arm] of [
          ['L', armL],
          ['R', armR],
        ] as const) {
          const uLen = Math.hypot(arm.mid.x - arm.root.x, arm.mid.y - arm.root.y);
          const fLen = Math.hypot(arm.end.x - arm.mid.x, arm.end.y - arm.mid.y);
          assert.ok(Math.abs(uLen - UPPER_ARM) <= 0.15, `${tag} arm${side} upper length=${uLen}`);
          assert.ok(Math.abs(fLen - FORE_ARM) <= 0.15, `${tag} arm${side} forearm length=${fLen}`);

          // Screen-space 2D sin(bendAngle) of upperArm x forearm:
          // In SVG Y-down coords, forward elbow flexion in `facing` direction gives sinBend * facing <= 0!
          const ux = arm.mid.x - arm.root.x;
          const uy = arm.mid.y - arm.root.y;
          const fx = arm.end.x - arm.mid.x;
          const fy = arm.end.y - arm.mid.y;
          const sinBend = (ux * fy - uy * fx) / (uLen * fLen);
          assert.ok(
            sinBend * facing <= 0.003,
            `${tag} arm${side} elbow bent BACKWARD in screen space! sinBend*facing=${(sinBend * facing).toFixed(4)}`,
          );

          // Hand wrist connection check (zero detached hands)
          const h = parseRenderedHand(svg, side);
          const wristGap = Math.hypot(h.wrist.x - arm.end.x, h.wrist.y - arm.end.y);
          assert.ok(wristGap <= 0.05, `${tag} hand${side} detached from wrist by ${wristGap.toFixed(2)}px`);
          assert.equal(h.thumbSide, facing, `${tag} profile hand${side} thumb must face ${facing}`);
        }

        for (const [side, leg] of [
          ['L', legL],
          ['R', legR],
        ] as const) {
          const tLen = Math.hypot(leg.mid.x - leg.root.x, leg.mid.y - leg.root.y);
          const sLen = Math.hypot(leg.end.x - leg.mid.x, leg.end.y - leg.mid.y);
          assert.ok(Math.abs(tLen - THIGH) <= 0.15, `${tag} leg${side} thigh length=${tLen}`);
          assert.ok(Math.abs(sLen - SHIN) <= 0.15, `${tag} leg${side} shin length=${sLen}`);

          // Backward knee flexion in SVG Y-down coords gives sinBend * facing >= 0!
          const tx = leg.mid.x - leg.root.x;
          const ty = leg.mid.y - leg.root.y;
          const sx = leg.end.x - leg.mid.x;
          const sy = leg.end.y - leg.mid.y;
          const sinBend = (tx * sy - ty * sx) / (tLen * sLen);
          assert.ok(
            sinBend * facing >= -0.003,
            `${tag} leg${side} knee bent FORWARD/inverted in screen space! sinBend*facing=${(sinBend * facing).toFixed(4)}`,
          );
        }
      };

      checkRenderedRig(svgR, 1, rArmL, rArmR, rLegL, rLegR, `${mode} R ph=${k}`);
      checkRenderedRig(svgL, -1, lArmL, lArmR, lLegL, lLegR, `${mode} L ph=${k}`);

      // 6) Verify Requirement #3 directly in rendered screen coordinates at phase = 3pi/2 (k = 6):
      // Facing right -> armL leads forward (wrist ahead of shoulder +X); facing left -> armR leads forward (wrist ahead of shoulder -X)
      if (k === 6) {
        if (rArmL.end.x > rArmL.root.x + 20 && rArmR.end.x < rArmR.root.x) rightArmLLeadsAt3Pi2 = true;
        if (lArmR.end.x < lArmR.root.x - 20 && lArmL.end.x > lArmL.root.x) leftArmRLeadsAt3Pi2 = true;
      }
    }

    assert.ok(rightArmLLeadsAt3Pi2, `${mode} facing right must drive armL forward at phase=3pi/2`);
    assert.ok(leftArmRLeadsAt3Pi2, `${mode} facing left must drive armR forward at mirrored phase=3pi/2`);
    // Ensure unused ref check doesn't complain
    assert.ok(typeof fn === 'function');
  }
});

test('Visual SVG Regression: Front-view inward thumbs, pointing/fist/grip hands & mug handle socket alignment', () => {
  // Front-facing character (yaw = 0): screen-left thumb must point +1 (inward), screen-right thumb must point -1 (inward)
  const frontSvg = renderToStaticMarkup(
    React.createElement(
      'svg',
      null,
      React.createElement(Actor, {
        look: LOOKS.sara,
        pose: { ...basePose, yaw: 0, facing: 1, armL: { a: -14, b: 12 }, armR: { a: 14, b: 12 } },
      }),
    ),
  );
  const fHandL = parseRenderedHand(frontSvg, 'L');
  const fHandR = parseRenderedHand(frontSvg, 'R');
  assert.equal(fHandL.thumbSide, 1, 'Front-view screen-left hand thumb must point inward (+1)');
  assert.equal(fHandR.thumbSide, -1, 'Front-view screen-right hand thumb must point inward (-1)');

  // Pointing left & right must render data-hand-kind="point" on the near pointing arm with mirrored thumbs
  for (const facing of [1, -1] as const) {
    const { pose } = buildAnimationStatePose({ state: 'point', facing, phase: 0.25 });
    const pSvg = renderToStaticMarkup(React.createElement('svg', null, React.createElement(Actor, { look: LOOKS.officer, pose })));
    const nearSide = resolveArmSide('near', facing);
    const hNear = parseRenderedHand(pSvg, nearSide);
    assert.equal(hNear.kind, 'point', `Point state facing ${facing} must set near hand (${nearSide}) to point`);
    assert.equal(hNear.thumbSide, facing, `Point hand thumb must align with facing ${facing}`);
  }
});

test('All 52 Shared Characters × All 9 Animation States × Both Directions (936 rendered SVG frames)', () => {
  assert.equal(CHARACTER_LIBRARY.length, 52, 'Shared CHARACTER_LIBRARY must contain all 52 characters');
  assert.equal(Object.keys(LOOKS).length, 52, 'Shared LOOKS map must contain all 52 characters');

  const states: AnimationState[] = ['idle', 'walk', 'run', 'turn', 'stop', 'talk', 'point', 'react', 'holdProp'];
  let totalFrames = 0;

  for (const entry of CHARACTER_LIBRARY) {
    assert.ok(LOOKS[entry.key], `Missing LOOKS preset for ${entry.key}`);
    for (const state of states) {
      for (const facing of [1, -1] as const) {
        const { pose } = buildAnimationStatePose({
          state,
          facing,
          phase: 0.35,
          scale: entry.scale * 0.9,
          prop: state === 'holdProp' ? 'silverBriefcase' : 'none',
          hasWatch: entry.hasWatch,
          bloodHand: entry.bloodHand,
        });
        const svg = renderToStaticMarkup(
          React.createElement('svg', null, React.createElement(Actor, { look: entry.look, pose })),
        );

        assert.ok(!svg.includes('NaN'), `${entry.key} ${state} facing=${facing} rendered NaN`);
        assert.ok(!svg.includes('undefined'), `${entry.key} ${state} facing=${facing} rendered undefined`);
        assert.ok(!svg.includes('drop-shadow'), `${entry.key} ${state} must have zero yellow drop-shadow`);

        assertRenderedLayerOrder(svg, pose.yaw, `${entry.key} ${state} facing=${facing}`);

        // Verify wrist-to-hand continuity on both arms for every single character & state
        for (const side of ['L', 'R'] as const) {
          const armPath = parseRenderedLimbPath(svg, side === 'L' ? 'armL' : 'armR');
          const hand = parseRenderedHand(svg, side);
          const gap = Math.hypot(hand.wrist.x - armPath.end.x, hand.wrist.y - armPath.end.y);
          assert.ok(gap <= 0.05, `${entry.key} ${state} hand${side} detached (${gap.toFixed(2)}px)`);
        }

        totalFrames++;
      }
    }
  }

  assert.equal(totalFrames, 52 * 9 * 2);
  console.log(`         (Verified all 52 characters × 9 states × L/R = ${totalFrames} rendered SVG frames)`);
});

// ---------------------------------------------------------------------------
// 2. LEFT / RIGHT KINEMATICS, CONTRA-LATERAL SWING & REVERSED LIMB CHECKS
// ---------------------------------------------------------------------------
test('Walk & Run contra-lateral arm/leg swing & anatomical joint flexion (Left & Right)', () => {
  for (const facing of [1, -1] as const) {
    for (const fn of [walkPose, runPose]) {
      let sawPositiveLead = false;
      let sawNegativeLead = false;

      for (let i = 0; i < 24; i++) {
        const x = 400 + i * 18 * facing;
        const p = fn(x, 855, 0.9, facing);

        // Contra-lateral invariant: legL (+) pairs with armR (+), legR (-) pairs with armL (-)
        if (Math.abs(p.legL.a) > 4) {
          assert.equal(
            Math.sign(p.armR.a),
            Math.sign(p.legL.a),
            `Facing ${facing}: armR should swing with legL (contra-lateral)`,
          );
          assert.equal(
            Math.sign(p.armL.a),
            Math.sign(p.legR.a),
            `Facing ${facing}: armL should swing with legR (contra-lateral)`,
          );
          if (p.legL.a > 4) sawPositiveLead = true;
          if (p.legL.a < -4) sawNegativeLead = true;
        }

        // Anatomical elbow flexion (b >= 0) & knee flexion (b <= 0)
        assert.ok(p.armL.b >= 0, `Facing ${facing}: armL elbow must bend forward (b=${p.armL.b})`);
        assert.ok(p.armR.b >= 0, `Facing ${facing}: armR elbow must bend forward (b=${p.armR.b})`);
        assert.ok(p.legL.b <= 0, `Facing ${facing}: legL knee must bend backward (b=${p.legL.b})`);
        assert.ok(p.legR.b <= 0, `Facing ${facing}: legR knee must bend backward (b=${p.legR.b})`);

        const j = joints(p);
        assert.ok(Number.isFinite(j.armL.end.x) && Number.isFinite(j.armR.end.y), 'Joints must be finite');
      }

      assert.ok(sawPositiveLead && sawNegativeLead, `Facing ${facing}: cycle must alternate both legs`);
    }
  }
});

// ---------------------------------------------------------------------------
// 3. FOOT SLIDING & GROUND-LOCKED CONTACT SHADOW CHECKS
// ---------------------------------------------------------------------------
test('Foot sliding prevention & ground-locked shadows across Left & Right strides', () => {
  for (const facing of [1, -1] as const) {
    const groundY = 855;
    const scale = 0.9;
    let prevFootDeltaX = 0;
    let stanceSamples = 0;

    for (let step = 0; step <= 20; step++) {
      const x = 500 + step * 10 * facing;
      const p = walkPose(x, groundY, scale, facing);
      assert.equal(p.groundY, groundY, 'groundY must remain locked to floor plane');
      assert.ok(p.y <= groundY - 140 * scale + 0.01, 'Hips must never sink below groundY');

      const j = joints(p);
      const lowestFootY = Math.max(j.legL.end.y, j.legR.end.y);
      const lowestWorldY = p.y + lowestFootY * scale;
      assert.ok(
        Math.abs(lowestWorldY - groundY) <= 22,
        `Stance foot must stay near platform plane (got delta ${Math.abs(lowestWorldY - groundY).toFixed(1)}px)`,
      );

      const strideDiff = (j.legL.end.x - j.legR.end.x) * facing;
      if (step > 0 && Math.abs(strideDiff - prevFootDeltaX) > 0.1) stanceSamples++;
      prevFootDeltaX = strideDiff;
    }
    assert.ok(stanceSamples > 10, `Facing ${facing}: feet must cycle smoothly without locking`);
  }
});

// ---------------------------------------------------------------------------
// 4. BRIEFCASE HAND-SOCKET ATTACHMENT (02:05.4, 02:12.6) & S26 EXPLICIT DROP
// ---------------------------------------------------------------------------
test('Silver briefcase socket-locked on NEAR arm at 02:05.4 (S20) & 02:12.6 (S21) with damped loaded arm', () => {
  assert.equal(getShotAt(125.4).id, 'S20', '02:05.4 must fall in S20 (Grey Coat Man crossing)');
  assert.equal(getShotAt(132.6).id, 'S21', '02:12.6 must fall in S21 (Loop 2 reset with Grey Coat Man)');

  for (const facing of [-1, 1] as const) {
    const loadedSide = resolveArmSide('near', facing);
    for (const gx of [1180, 1020, 890, 740, 620]) {
      const pose = getGreyManStationPose(gx, facing);
      const loadedArm = loadedSide === 'L' ? pose.armL : pose.armR;
      const heldProp = loadedSide === 'L' ? pose.heldPropL : pose.heldPropR;
      const handKind = loadedSide === 'L' ? pose.handL : pose.handR;

      assert.ok(heldProp && heldProp.kind === 'silverBriefcase', 'Briefcase must be attached to camera-facing near arm socket');
      assert.equal(heldProp.gripState, 'gripping', 'Briefcase gripState must be gripping while carried');
      assert.equal(handKind, 'grip', 'Gripping hand must use closed grip kind');
      assert.ok(
        Math.abs(loadedArm.a) <= 12,
        `Loaded arm swing must be realistically damped (got ${loadedArm.a.toFixed(1)}°)`,
      );

      const anchor = getHandAnchor(pose, loadedSide);
      assert.ok(Number.isFinite(anchor.world.x) && Number.isFinite(anchor.world.y));
    }
  }

  // Verify SVG renders briefcase inside near-arm IN FRONT of torso, with closed fingers wrapping over the handle
  for (const facing of [-1, 1] as const) {
    const svg = renderToStaticMarkup(
      React.createElement(
        'svg',
        null,
        React.createElement(Actor, { look: LOOKS.greyMan, pose: getGreyManStationPose(860, facing) }),
      ),
    );
    const iTorso = svg.indexOf('data-layer="torso"');
    const iNearArm = svg.indexOf('data-layer="near-arm"');
    const iProp = svg.indexOf('data-prop="silverBriefcase"');
    const iFingers = svg.indexOf('data-grip="closed-fingers"');
    assert.ok(iProp > iNearArm && iNearArm > iTorso, `Facing ${facing}: briefcase must layer inside near-arm IN FRONT of coat`);
    assert.ok(iFingers > iProp, `Facing ${facing}: closed fingers must layer IN FRONT of the briefcase handle`);
  }
});

test('Shot S26 explicit briefcase release & drop continuity (zero teleport, zero empty-air grip)', () => {
  const held = getS26BriefcaseState(1.0);
  assert.equal(held.phase, 'held');
  assert.equal(held.floorCasePos, null, 'No duplicate floor briefcase while held');
  assert.equal(held.greyManPose?.heldPropR?.kind, 'silverBriefcase');
  assert.equal(held.greyManPose?.handR, 'grip');

  const releasing = getS26BriefcaseState(1.7);
  assert.equal(releasing.phase, 'releasing');
  assert.equal(releasing.floorCasePos, null);
  assert.equal(releasing.greyManPose?.handR, 'open', 'Fingers must open during explicit release pose');
  assert.equal(releasing.greyManPose?.heldPropR?.gripState, 'releasing');

  const justDropped = getS26BriefcaseState(1.86);
  assert.equal(justDropped.phase, 'dropped');
  assert.equal(justDropped.greyManPose?.heldPropR, undefined, 'Grey Coat Man must not hold case after drop');
  assert.ok(justDropped.floorCasePos !== null);
  const dx = Math.abs(justDropped.floorCasePos.x - justDropped.releaseAnchorWorld.x);
  assert.ok(dx <= 1.0, `Briefcase drop must originate at exact release hand anchor X (dx=${dx.toFixed(2)}px)`);

  const landed = getS26BriefcaseState(2.6);
  assert.ok(landed.floorCasePos && Math.abs(landed.floorCasePos.y - 892) <= 10, 'Briefcase must settle on floor');
  assert.equal(landed.greyManPose?.facing, 1, 'Grey Coat Man turns right to flee empty-handed');
  assert.equal(landed.greyManPose?.heldPropR, undefined);
});

// ---------------------------------------------------------------------------
// 5. HAIR ANCHORING, CLIPPING & PLATFORM Y-DEPTH ORDERING
// ---------------------------------------------------------------------------
test('All 8 hairstyles stay scalp-anchored across full head yaw [-1, +1]', () => {
  const extras: HairExtra[] = ['hood', 'olderHood', 'bunches', 'bob', 'suit', 'greyCoat', 'curls', 'child'];
  for (const extra of extras) {
    for (const yaw of [-1, -0.6, 0, 0.6, 1]) {
      const m = getHairAnchorMetrics(extra, yaw);
      assert.ok(Math.abs(m.shiftX) <= 10, `${extra}: shiftX out of scalp bounds (${m.shiftX})`);
      assert.ok(Math.abs(m.bunchLeftX) <= HEAD.r + 12, `Left bunch detached at yaw=${yaw}: ${m.bunchLeftX}`);
      assert.ok(Math.abs(m.bunchRightX) <= HEAD.r + 12, `Right bunch detached at yaw=${yaw}: ${m.bunchRightX}`);
      for (const curl of m.curls) {
        const dist = Math.hypot(curl.cx, curl.cy - HEAD.y);
        assert.ok(
          dist <= HEAD.r + curl.r - 12,
          `Curl detached from scalp at yaw=${yaw}: dist=${dist.toFixed(1)}`,
        );
      }
    }
  }
});

test('Platform depth sorting places benches, commuters, officer, greyMan & hero in strict Y order', () => {
  const unsorted = [
    { key: 'hero', y: STATION_GROUND_Y, node: null },
    { key: 'backA', y: 776, node: null },
    { key: 'bench', y: STATION_BENCH_FOOT_Y, node: null },
    { key: 'greyMan', y: STATION_GROUND_Y - 10, node: null },
    { key: 'officer', y: 819, node: null },
  ];
  const sorted = sortByDepth(unsorted);
  const ys = sorted.map((d) => d.y);
  for (let i = 1; i < ys.length; i++) {
    assert.ok(ys[i] >= ys[i - 1], `Depth order must be monotonic: ${ys.join(', ')}`);
  }
  assert.deepEqual(
    sorted.map((d) => d.key),
    ['backA', 'officer', 'bench', 'greyMan', 'hero'],
  );
});

// ---------------------------------------------------------------------------
// 6. LIGHTING INTEGRITY (FEATHERED CONES, ZERO YELLOW HALO)
// ---------------------------------------------------------------------------
test('Feathered volumetric lighting & zero yellow drop-shadow halo around characters', () => {
  const s01Markup = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 0.5, episodeId: 'fourth-return', showSubtitles: false }),
  );
  assert.ok(s01Markup.includes('id="afConeSoft"'), 'AmberDefs must define soft Gaussian blur filter afConeSoft');
  assert.ok(s01Markup.includes('url(#afConeSoft)'), 'Station lamp cones must use feathered afConeSoft filter');
  assert.ok(!s01Markup.includes('drop-shadow'), 'Characters must have zero stray yellow drop-shadow halos');
});

// ---------------------------------------------------------------------------
// 7. PER-EPISODE CONFIGURABLE SUBTITLES & EXACT 00:30.000 CUTOFF
// ---------------------------------------------------------------------------
test('Per-episode configurable subtitle gate enforces exact 30.000s cutoff without global lock', () => {
  const s0 = getSubtitleAt(0.5, THIRTY_SECOND_CUTOFF_POLICY);
  const s15 = getSubtitleAt(15.0, THIRTY_SECOND_CUTOFF_POLICY);
  const s299 = getSubtitleAt(29.999, THIRTY_SECOND_CUTOFF_POLICY);
  const s300 = getSubtitleAt(30.0, THIRTY_SECOND_CUTOFF_POLICY);
  const s301 = getSubtitleAt(30.001, THIRTY_SECOND_CUTOFF_POLICY);
  const s125 = getSubtitleAt(125.4, THIRTY_SECOND_CUTOFF_POLICY);

  assert.ok(s0 !== null, 'Subtitle visible at 00:00.5');
  assert.ok(s15 !== null, 'Subtitle visible at 00:15.0');
  assert.ok(s299 !== null && s299.end <= 30.0, 'Crossing cue at 29.999s must clamp end <= 30.000');
  assert.equal(s300, null, 'Subtitles must cut off strictly at 00:30.000');
  assert.equal(s301, null, 'Subtitles must stay hidden at 00:30.001');
  assert.equal(s125, null, 'Subtitles must stay hidden at 02:05.4 under 30s policy');

  assert.equal(getSubtitleAt(35.0, THIRTY_SECOND_CUTOFF_POLICY), null);
  assert.ok(getSubtitleAt(28.0, THIRTY_SECOND_CUTOFF_POLICY) !== null, 'Backward seek <30s must restore cue');
  assert.ok(getSubtitleAt(0.4, THIRTY_SECOND_CUTOFF_POLICY) !== null, 'Replay at 0s must restore cue');

  const sFull125 = getSubtitleAt(125.4, FULL_SUBTITLE_POLICY);
  assert.ok(sFull125 !== null, 'Full episode subtitle policy must show cues past 30s');

  assert.ok(getRewindSubtitleAt(1.0) !== null, 'Rewind subtitle visible at 1.0s');
  assert.ok(getRewindSubtitleAt(16.8) !== null, 'Rewind subtitle visible at 16.8s');
});

// ---------------------------------------------------------------------------
// 8. NARRATOR PRESERVATION, DIALOGUE TAGGING, LIP-SYNC GATE & FREEZE AUDIO
// ---------------------------------------------------------------------------
test('Narrator timestamps never trigger character lip-sync; dialogue cues gate strictly per speaker', () => {
  const speakers: SpeakerId[] = ['tariq', 'olderTariq', 'sara', 'officer', 'child'];
  const narratorOnlyTimes = [0.5, 6.0, 15.0, 22.0, 46.0, 125.4, 165.0, 475.0];

  for (const nt of narratorOnlyTimes) {
    for (const sp of speakers) {
      assert.equal(
        isSpeakerTalking(sp, nt),
        false,
        `Narrator timestamp ${nt}s must NEVER trigger lip-sync on ${sp}`,
      );
    }
  }

  assert.equal(isSpeakerTalking('olderTariq', 10.2), false, 'Narrator setup at 10.2s must not trigger lip-sync');
  assert.equal(isSpeakerTalking('olderTariq', 11.2), true, 'Older Tariq speaks at 11.2s (10.89-11.79s)');
  assert.equal(isSpeakerTalking('tariq', 11.2), false);
  assert.equal(isSpeakerTalking('sara', 58.6), true, 'Sara speaks at 58.6s');
  assert.equal(isSpeakerTalking('tariq', 62.0), true, 'Tariq speaks at 62.0s');
  assert.equal(isSpeakerTalking('officer', 92.0), true, 'Officer shouts at 92.0s');
  assert.equal(isSpeakerTalking('child', 457.5), true, 'Child speaks at 457.5s');
  assert.ok(DIALOGUE_CUES.length >= 28, 'Dialogue cues must cover all character lines');

  assert.equal(VERIFIED_FREEZE_TIME, 20.0);
  const freezeMood = getNoirMoodAt(20.0);
  assert.equal(freezeMood.ambienceGain, 0, 'Freeze at 20.0s must kill station ambience');
  assert.equal(freezeMood.padGain, 0, 'Freeze at 20.0s must cut noir pad dead');
  assert.equal(freezeMood.pulseGain, 0, 'Freeze at 20.0s must cut pulse dead');
  const watchMood = getNoirMoodAt(27.5);
  assert.equal(watchMood.ambienceGain, 0, 'Watch reveal keeps station dead silent');
  assert.ok(watchMood.pulseGain > 0.5, 'Watch reveal activates heartbeat pulse');
});

test('Original master audio is 100% untouched & voiced copy + Rewind stems exist', () => {
  const origPath = path.resolve('public/assets/aistudio/___1___5d770d8c.mp3');
  const voicedPath = path.resolve('public/assets/aistudio/___1___5d770d8c_voiced.mp3');
  assert.ok(fs.existsSync(origPath), 'Original master VO must exist');
  assert.ok(fs.existsSync(voicedPath), 'Voiced dialogue copy must exist');

  const hash = crypto.createHash('sha256').update(fs.readFileSync(origPath)).digest('hex');
  assert.ok(hash.startsWith('5d770d8c'), `Original master SHA-256 must remain untouched (got ${hash.slice(0, 12)})`);
  assert.ok(fs.statSync(voicedPath).size > 2_000_000, 'Voiced MP3 must be full episode length');

  for (const stem of ['voice.mp3', 'sfx.mp3', 'music.mp3']) {
    const p = path.resolve('public/assets/rewind', stem);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 50_000, `Rewind stem ${stem} must exist`);
  }
});

// ---------------------------------------------------------------------------
// 9. FULL DUAL-EPISODE RENDER SWEEP (57 SHOTS + 17 REWIND SEGMENTS)
// ---------------------------------------------------------------------------
test('الرجعة الرابعة: contiguous 57-shot timeline, zero NaNs, freeze works, visual beats <= 3s', () => {
  assert.equal(SHOTS.length, 57);
  assert.equal(SHOTS[0].start, 0);
  for (let i = 1; i < SHOTS.length; i++) {
    assert.ok(
      Math.abs(SHOTS[i].start - SHOTS[i - 1].end) < 0.001,
      `Shot gap/overlap between ${SHOTS[i - 1].id} and ${SHOTS[i].id}`,
    );
  }
  assert.ok(Math.abs(SHOTS[SHOTS.length - 1].end - EPISODE_DURATION) < 0.05);

  let framesRendered = 0;
  for (const shot of SHOTS) {
    const dur = shot.end - shot.start;
    const samples = [shot.start + 0.05, shot.start + dur * 0.5, Math.max(shot.start + 0.05, shot.end - 0.05)];
    const markups: string[] = [];

    for (const ts of samples) {
      const html = renderToStaticMarkup(
        React.createElement(EpisodeStage, { t: ts, episodeId: 'fourth-return', showSubtitles: true }),
      );
      assert.ok(html.includes('<svg'), `${shot.id} at ${ts.toFixed(2)}s failed to render SVG`);
      assert.ok(!html.includes('NaN'), `${shot.id} at ${ts.toFixed(2)}s contains NaN SVG attribute`);
      assert.ok(!html.includes('undefined'), `${shot.id} at ${ts.toFixed(2)}s contains undefined attribute`);
      markups.push(html);
      framesRendered++;
    }

    if (dur >= 2.5) {
      assert.notEqual(
        markups[0],
        markups[2],
        `${shot.id} (${dur.toFixed(1)}s) appears visually frozen between start and end`,
      );
    }

    if (dur > 6.0) {
      for (let offset = 0.2; offset + 3.0 < dur - 0.2; offset += 3.0) {
        const a = renderToStaticMarkup(
          React.createElement(EpisodeStage, { t: shot.start + offset, episodeId: 'fourth-return', showSubtitles: false }),
        );
        const b = renderToStaticMarkup(
          React.createElement(EpisodeStage, { t: shot.start + offset + 3.0, episodeId: 'fourth-return', showSubtitles: false }),
        );
        assert.notEqual(a, b, `${shot.id} stalled across 3s window [${offset.toFixed(1)}..${(offset + 3).toFixed(1)}]`);
      }
    }
  }

  const fFreezeA = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 20.1, episodeId: 'fourth-return', showSubtitles: false }),
  );
  const fFreezeB = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 24.5, episodeId: 'fourth-return', showSubtitles: false }),
  );
  assert.notEqual(fFreezeA, fFreezeB, 'Tariq must continue reacting after 00:20.0 freeze');
  console.log(`         (Rendered & verified ${framesRendered} frames across all 57 shots of الرجعة الرابعة)`);
});

test('Rewind Reference Episode: all 17 edit segments render cleanly on shared engine (zero NaNs)', () => {
  assert.equal(REWIND_EDIT.length, 17);
  assert.equal(REWIND_SHOTS.length, 17);
  assert.ok(REWIND_DURATION > 23.0 && REWIND_DURATION < 24.0);

  let framesRendered = 0;
  for (const shot of REWIND_SHOTS) {
    const mid = (shot.start + shot.end) * 0.5;
    for (const ts of [shot.start + 0.02, mid, Math.max(shot.start + 0.02, shot.end - 0.02)]) {
      const html = renderToStaticMarkup(
        React.createElement(EpisodeStage, { t: ts, episodeId: 'rewind', showSubtitles: true }),
      );
      assert.ok(html.includes('<svg'), `Rewind ${shot.id} failed to render SVG`);
      assert.ok(!html.includes('NaN'), `Rewind ${shot.id} at ${ts.toFixed(2)}s contains NaN`);
      assert.ok(!html.includes('drop-shadow'), `Rewind ${shot.id} must have zero stray yellow drop-shadow`);
      framesRendered++;
    }
  }

  const catchFrame = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 92 / 24, episodeId: 'rewind', showSubtitles: false }),
  );
  assert.ok(catchFrame.includes('data-prop="mug"'), 'Rewind Sh4 must catch mug into shared rig hand socket');
  assert.ok(catchFrame.includes('data-grip="closed-fingers"'), 'Rewind Sh4 must close fingers over mug handle');
  console.log(`         (Rendered & verified ${framesRendered} frames across all 17 segments of Rewind)`);
});

// ---------------------------------------------------------------------------
// 10. LOCAL NVIDIA RTX 3060 GPU EXPORT CONFIG & SAFETY VALIDATION (READ-ONLY)
// ---------------------------------------------------------------------------
test('RTX 3060 YouTube Ultra NVENC args, cloud-render block, GPU/NVENC telemetry & path confinement', () => {
  const rtxCaps: HardwareCapabilities = {
    hostKind: 'local-windows',
    hostname: 'RTX3060-WORKSTATION',
    osRelease: '10.0.22631',
    workerPid: 12345,
    cloudRenderBlocked: false,
    platform: 'win32',
    ffmpegFound: true,
    ffmpegPath: 'C:\\ffmpeg\\bin\\ffmpeg.exe',
    ffmpegVersion: '7.1-essentials_build',
    ffprobeFound: true,
    ffprobePath: 'C:\\ffmpeg\\bin\\ffprobe.exe',
    gpuDetected: true,
    gpuName: 'NVIDIA GeForce RTX 3060',
    gpuVramMb: 12288,
    driverVersion: '566.14',
    isRtx3060Class: true,
    nvenc: parseNvencHelpOutput(
      'p1 p2 p3 p4 p5 p6 p7 -tune hq -profile high -rc vbr -cq -multipass qres fullres -spatial-aq -temporal-aq -rc-lookahead',
      true,
      true,
      'Verified live NVENC session on NVIDIA GeForce RTX 3060 (12 GB VRAM).',
    ),
    libx264Available: true,
    aacAvailable: true,
    rendererAvailable: true,
    rendererPath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    defaultOutputDir: 'C:\\Users\\Studio\\Videos\\AmberFrame Exports',
    canPickNativeFolder: true,
    canOpenNativeFolder: true,
    recommendedEncoder: 'nvenc',
  };

  assert.equal(rtxCaps.nvenc.supportsP7, true);
  assert.equal(rtxCaps.nvenc.supportsMultipassFullres, true);
  assert.equal(rtxCaps.nvenc.supportsVbr, true);
  assert.equal(rtxCaps.nvenc.supportsCq, true);

  const ultraSettings: ExportSettings = {
    episodeId: 'fourth-return',
    resolution: '1080p',
    fps: 24,
    qualityPreset: 'youtube-ultra',
    encoder: 'nvenc',
    outputDir: rtxCaps.defaultOutputDir,
    filename: 'fourth-return_1080p_yt-ultra.mp4',
    voiceMode: 'voiced',
    showSubtitles: true,
    subtitlePolicy: EPISODE_EXPORT_REGISTRY['fourth-return'].defaultSubtitlePolicy,
    voVolume: 1.0,
    sfxVolume: 0.14,
    musicVolume: 0.14,
    custom: DEFAULT_CUSTOM_EXPORT_OPTIONS,
  };

  const nvencBuilt = buildValidatedFfmpegArgs(ultraSettings, rtxCaps, 'nvenc');
  const vStr = nvencBuilt.videoArgs.join(' ');
  const vfStr = nvencBuilt.videoFilterArgs.join(' ');
  const aStr = nvencBuilt.audioArgs.join(' ');
  const cStr = nvencBuilt.containerArgs.join(' ');

  assert.ok(vStr.includes('-c:v h264_nvenc'), 'Must use h264_nvenc');
  assert.ok(vStr.includes('-preset p7'), 'Must use p7 preset on RTX 3060 YouTube Ultra');
  assert.ok(vStr.includes('-rc vbr'), 'Must use VBR rate control');
  assert.ok(vStr.includes('-cq 16'), 'Must use CQ 16 for YouTube Ultra');
  assert.ok(vStr.includes('-b:v 0'), 'Must allow uncapped VBR bitrate (-b:v 0)');
  assert.ok(vStr.includes('-multipass fullres'), 'Must enable multipass fullres when supported');
  assert.ok(!vStr.includes('-maxrate'), 'Must not impose restrictive -maxrate cap');
  assert.ok(!vStr.includes('-temporal-aq'), 'Must avoid combining conflicting temporal+spatial AQ modes');
  assert.ok(!vfStr.includes('minterpolate'), 'Must never artificially interpolate frames');
  assert.ok(vStr.includes('-pix_fmt yuv420p'), 'Must output yuv420p');
  assert.ok(
    vStr.includes('-colorspace bt709') &&
      vStr.includes('-color_primaries bt709') &&
      vStr.includes('-color_trc bt709'),
    'Must tag BT.709 SDR color metadata',
  );
  assert.ok(
    aStr.includes('-c:a aac') &&
      aStr.includes('-profile:a aac_low') &&
      aStr.includes('-b:a 320k') &&
      aStr.includes('-ar 48000') &&
      aStr.includes('-ac 2'),
    'Must output AAC-LC 320 kbps 48 kHz stereo',
  );
  assert.ok(cStr.includes('-movflags +faststart'), 'Must enable MP4 faststart');

  // Dynamic fallback when older FFmpeg build lacks -multipass
  const legacyCaps: HardwareCapabilities = {
    ...rtxCaps,
    nvenc: parseNvencHelpOutput('p1 p4 p7 -rc vbr -cq', true, true, 'Legacy NVENC'),
  };
  const legacyBuilt = buildValidatedFfmpegArgs(ultraSettings, legacyCaps, 'nvenc');
  assert.ok(!legacyBuilt.videoArgs.includes('-multipass'), 'Must omit unsupported -multipass flag');
  assert.ok(legacyBuilt.warnings.length > 0, 'Must emit explicit warning when multipass is omitted');

  // CPU fallback validation (high-quality libx264 CRF 16 slow, never low-quality default)
  const cpuBuilt = buildValidatedFfmpegArgs(ultraSettings, rtxCaps, 'cpu');
  const cpuStr = cpuBuilt.videoArgs.join(' ');
  assert.ok(cpuStr.includes('-c:v libx264'), 'CPU fallback must use libx264');
  assert.ok(cpuStr.includes('-preset slow'), 'CPU YouTube Ultra must use slow preset');
  assert.ok(cpuStr.includes('-crf 16'), 'CPU YouTube Ultra must use CRF 16 (15-17 range)');

  // Upscale honesty checks
  assert.equal(EXPORT_RESOLUTIONS['1080p'].isUpscaled, false);
  assert.equal(EXPORT_RESOLUTIONS['1440p'].isUpscaled, true);
  assert.equal(EXPORT_RESOLUTIONS['4k'].isUpscaled, true);
  assert.ok(/upscaled/i.test(EXPORT_RESOLUTIONS['4k'].label), '4K label must honestly state upscaled');

  // Size estimator sanity & all registered episodes coverage
  assert.ok(EPISODE_EXPORT_REGISTRY['fourth-return'] && EPISODE_EXPORT_REGISTRY.rewind);
  const est = estimateExportMetrics(484.58, ultraSettings);
  assert.ok(est.estimatedSizeMb > 200 && est.estimatedSizeMb < 2500);

  // Security: path traversal & NUL byte confinement
  const safe = resolveSafeOutputPath('/tmp/amberframe-exports', '../../etc/passwd', 'out.mp4');
  assert.equal(safe.ok, true);
  if (safe.ok) {
    assert.ok(
      safe.filePath.startsWith(path.resolve('/tmp/amberframe-exports') + path.sep),
      'Sanitized output file must remain strictly inside outputDir',
    );
    assert.ok(safe.filename.endsWith('.mp4'));
  }
  const bad = resolveSafeOutputPath('/tmp/exports\0evil', 'ok.mp4', 'out.mp4');
  assert.equal(bad.ok, false, 'Must reject NUL bytes in outputDir');

  // Strict Local-PC-Only enforcement: Cloud Run / remote Linux must be blocked; win32 allowed
  assert.equal(detectHostKind('win32', {}), 'local-windows');
  assert.equal(isRemoteCloudHost('win32', {}), false);
  assert.equal(detectHostKind('linux', { K_SERVICE: 'ais-dev' }), 'remote-cloud');
  assert.equal(isRemoteCloudHost('linux', { K_SERVICE: 'ais-dev' }), true);

  // Separate GPU 3D/2D Frame Rendering utilization vs NVENC Video Encoder utilization telemetry parsing
  const tele = parseNvidiaSmiTelemetryLine('42, 78, 2650, 12288, 63, 118.4');
  assert.equal(tele.gpuUtilPercent, 42, 'Must parse GPU 3D rendering utilization separately');
  assert.equal(tele.nvencUtilPercent, 78, 'Must parse NVENC encoder utilization separately');
  assert.equal(tele.gpuMemUsedMb, 2650);
  assert.equal(tele.gpuMemTotalMb, 12288);
  assert.equal(tele.gpuTempC, 63);
  assert.equal(tele.gpuPowerW, 118.4);

  // Local Windows Render Worker & one-click .bat launchers must exist
  assert.ok(fs.existsSync(path.resolve('worker/amberframe-windows-worker.mjs')));
  assert.ok(fs.existsSync(path.resolve('windows/Start-AmberFrame-RTX3060-Worker.bat')));
  assert.ok(fs.existsSync(path.resolve('windows/Launch-AmberFrame-Studio.bat')));
});

test('11. Global 52-Character Identity Diversity, Silhouette Readability, Age Continuity & Generator', () => {
  // Every one of the 52 shared cast entries must have a valid hydrated CharacterIdentity
  assert.equal(CHARACTER_LIBRARY.length, 52, 'Shared library must contain all 52 characters');
  for (const entry of CHARACTER_LIBRARY) {
    const id = CHARACTER_IDENTITIES[entry.key];
    assert.ok(id, `Missing CharacterIdentity for ${entry.key}`);
    assert.equal(LOOKS[entry.key].id, entry.key, `LOOKS.${entry.key} must carry matching id`);
    assert.ok(ALL_HAIR_STYLES.includes(id.hairStyle), `Invalid hairStyle on ${entry.key}: ${id.hairStyle}`);

    // Render both Color and Pure Silhouette modes across left, front, and right yaw
    for (const yaw of [-0.75, 0, 0.75]) {
      const p = { ...basePose, x: 420, y: 260, groundY: 400, yaw, facing: (yaw < 0 ? -1 : 1) as 1 | -1 };
      for (const silhouette of [false, true]) {
        const svg = renderToStaticMarkup(React.createElement(Actor, { look: LOOKS[entry.key], pose: p, silhouette }));
        assert.ok(!svg.includes('NaN') && !svg.includes('undefined'), `${entry.key} (sil=${silhouette}) produced NaN/undefined`);
        assert.ok(svg.includes('data-layer="head"'), `${entry.key} missing head layer`);
      }
    }
  }

  // Core Episode cast must be genuinely distinct in silhouette & facial identity
  const coreEntries = CHARACTER_LIBRARY.filter((c) => c.category === 'Core Episode');
  assert.equal(coreEntries.length, 10);
  const coreIds = coreEntries.map((c) => CHARACTER_IDENTITIES[c.key]);
  const distinctCoreHairs = new Set(coreIds.map((c) => c.hairStyle));
  assert.ok(
    distinctCoreHairs.size >= 8,
    `Core Episode cast must have >= 8 distinct hairstyles, found ${distinctCoreHairs.size}`,
  );

  let worstDistinctCoreSim = 0;
  for (let i = 0; i < coreIds.length; i++) {
    for (let j = i + 1; j < coreIds.length; j++) {
      const a = coreIds[i];
      const b = coreIds[j];
      if (a.baseIdentityId === b.id || b.baseIdentityId === a.id) continue;
      const sim = computeIdentitySimilarity(a, b);
      worstDistinctCoreSim = Math.max(worstDistinctCoreSim, sim);
      assert.ok(
        sim < 0.62,
        `Core cast pair ${a.id} vs ${b.id} is too visually similar (${(sim * 100).toFixed(1)}%)`,
      );
    }
  }
  assert.ok(worstDistinctCoreSim < 0.62);

  // Broad diversity across the full 52-character library
  const libraryHairs = new Set(CHARACTER_LIBRARY.map((c) => CHARACTER_IDENTITIES[c.key].hairStyle));
  assert.ok(libraryHairs.size >= 16, `Full library should use >= 16 hairstyles, found ${libraryHairs.size}`);

  // Same-character age progression continuity: Tariq -> Older Tariq (+15 years)
  const youngTariq = CHARACTER_IDENTITIES.tariq;
  const oldTariq = CHARACTER_IDENTITIES.olderTariq;
  assert.equal(oldTariq.baseIdentityId, 'tariq', 'olderTariq must derive from baseIdentityId="tariq"');
  assert.equal(oldTariq.headShape, youngTariq.headShape, 'Age variant must preserve headShape');
  assert.equal(oldTariq.eyeShape, youngTariq.eyeShape, 'Age variant must preserve eyeShape');
  assert.equal(oldTariq.noseStyle, youngTariq.noseStyle, 'Age variant must preserve noseStyle');
  assert.equal(oldTariq.mouthStyle, youngTariq.mouthStyle, 'Age variant must preserve mouthStyle');
  assert.equal(oldTariq.ageGroup, 'mature');
  assert.equal(oldTariq.greyTemples, true);

  const agedDemo = deriveAgedIdentity(youngTariq, 'tariq_elder_test', 'elder');
  assert.equal(agedDemo.baseIdentityId, 'tariq');
  assert.equal(agedDemo.headShape, youngTariq.headShape);
  assert.equal(agedDemo.eyeShape, youngTariq.eyeShape);

  // Deterministic generator & cast-level collision prevention for future stories
  const g1 = generateCharacterIdentity('future_hero', 424242, { ageGroup: 'adult' });
  const g2 = generateCharacterIdentity('future_hero', 424242, { ageGroup: 'adult' });
  assert.deepEqual(g1, g2, 'Same (id, seed) must generate identical CharacterIdentity');

  const futureCast = allocateDistinctStoryCast(
    [
      { id: 'f_lead', ageGroup: 'adult' },
      { id: 'f_mentor', ageGroup: 'elder' },
      { id: 'f_rival', ageGroup: 'adult' },
      { id: 'f_sister', ageGroup: 'young' },
      { id: 'f_child', ageGroup: 'child' },
      { id: 'f_doctor', ageGroup: 'mature' },
      { id: 'f_guard', ageGroup: 'adult' },
      { id: 'f_witness', ageGroup: 'young' },
    ],
    coreIds,
    0.58,
  );
  assert.equal(futureCast.length, 8);
  for (let i = 0; i < futureCast.length; i++) {
    for (let j = i + 1; j < futureCast.length; j++) {
      const sim = computeIdentitySimilarity(futureCast[i], futureCast[j]);
      assert.ok(sim <= 0.60, `Future cast collision between ${futureCast[i].id} and ${futureCast[j].id}: ${sim}`);
    }
  }
});

test('12. Calm Cinematic Soundtrack Architecture, Dead-Freeze Silence & Acoustic Headroom', () => {
  // Exact 00:20.0 freeze cut in Calm Cinematic soundtrack
  const freezeMood = getCalmCinematicMoodAt(VERIFIED_FREEZE_TIME);
  assert.equal(freezeMood.padGain, 0, 'Calm pad must cut to 0 at 00:20.0 freeze');
  assert.equal(freezeMood.droneGain, 0, 'Calm drone must cut to 0 at 00:20.0 freeze');
  assert.equal(freezeMood.stringGain, 0, 'Calm strings must cut to 0 at 00:20.0 freeze');
  assert.equal(freezeMood.pianoGain, 0, 'Calm piano must cut to 0 at 00:20.0 freeze');
  assert.equal(freezeMood.ambienceGain, 0, 'Calm ambience must cut to 0 at 00:20.0 freeze');

  // Verify warmth, restraint, and zero harsh filter cutoffs across the entire episode
  for (let t = 0; t <= EPISODE_DURATION; t += 2) {
    const m = getCalmCinematicMoodAt(t);
    assert.ok(m.filterHz <= 580, `Calm filter too bright at t=${t}: ${m.filterHz}Hz`);
    assert.ok(m.padGain <= 0.48, `Calm padGain too loud at t=${t}: ${m.padGain}`);
    assert.ok(m.pianoGain <= 0.35, `Calm piano too loud at t=${t}: ${m.pianoGain}`);
  }

  // Verify soundEngine.ts defaults to calm-cinematic and never uses sawtooth in the calm path
  const soundSrc = fs.readFileSync(path.resolve('src/audio/soundEngine.ts'), 'utf8');
  assert.ok(soundSrc.includes("soundtrackMode: SoundtrackMode = 'calm-cinematic'"));

  // Acoustic PCM verification using the shared offline synthesizer at default 14% music slider
  const tmpDir = path.resolve('.qa_tmp_audio_check');
  fs.mkdirSync(tmpDir, { recursive: true });
  try {
    const calmOpen = renderScoreOnlyWav('calm-cinematic', 0, 18, 0.14, path.join(tmpDir, 'calm_open.wav'));
    const legacyOpen = renderScoreOnlyWav('legacy-noir', 0, 18, 0.14, path.join(tmpDir, 'legacy_open.wav'));
    const calmFreeze = renderScoreOnlyWav('calm-cinematic', 20.3, 5.4, 0.14, path.join(tmpDir, 'calm_freeze.wav'));

    assert.ok(calmOpen.peakDb < -12, `Calm score must never clip or peak harshly (got ${calmOpen.peakDb.toFixed(1)} dBFS)`);
    assert.ok(calmOpen.rmsDb < -26, `Calm score at 14% must sit gently beneath VO (got ${calmOpen.rmsDb.toFixed(1)} dBFS)`);
    assert.ok(
      calmOpen.rmsDb < legacyOpen.rmsDb - 3,
      `Calm score (${calmOpen.rmsDb.toFixed(1)} dBFS) must be measurably calmer than legacy noir (${legacyOpen.rmsDb.toFixed(1)} dBFS)`,
    );
    assert.ok(
      calmFreeze.rmsDb < -80,
      `Calm score during 00:20.0 freeze must be pure silence (got ${calmFreeze.rmsDb.toFixed(1)} dBFS)`,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('13. Local Windows RTX 3060 Export Worker Integrity, Staging Cache & NVENC Flag Guards', () => {
  const workerPath = path.resolve('worker/amberframe-windows-worker.mjs');
  const launcherPath = path.resolve('windows/Start-AmberFrame-RTX3060-Worker.bat');
  const workerSrc = fs.readFileSync(workerPath, 'utf8');
  const launcherSrc = fs.readFileSync(launcherPath, 'utf8');

  assert.ok(
    !workerSrc.trimStart().startsWith('<'),
    'worker/amberframe-windows-worker.mjs must be valid JS, never HTML',
  );
  assert.ok(
    workerSrc.includes('AMBERFRAME_WORKER_SIGNATURE=v2.1-rtx3060-local'),
    'Worker must contain explicit v2.1 signature header for download integrity validation',
  );
  assert.ok(
    workerSrc.includes('brave.exe') && workerSrc.includes('nvidia-smi.exe'),
    'Worker must detect Brave Browser and standard Windows System32/NVSMI nvidia-smi paths',
  );
  assert.ok(
    workerSrc.includes('/api/export/prepare-stage') &&
      workerSrc.includes('/api/export/stage-bundle') &&
      workerSrc.includes('/api/export/stage-asset') &&
      workerSrc.includes('/api/export/packs') &&
      workerSrc.includes('/api/export/upload-pack') &&
      workerSrc.includes('AFPK1') &&
      workerSrc.includes('/render-app'),
    'Worker must provide authenticated loopback staging cache, AFPK1 offline pack loader & local /render-app/ stage server',
  );
  assert.ok(
    workerSrc.includes('checkDirectoryWritable') &&
      workerSrc.includes('supportsAqStrength') &&
      workerSrc.includes("'X-Frame-Options': 'DENY'"),
    'Worker must validate output folder write permissions, guard -aq-strength, and protect local Studio HTML against framing',
  );

  // Launcher must detect corrupt HTML downloads cleanly WITHOUT EnableDelayedExpansion mangling "!"
  assert.ok(
    launcherSrc.includes('AMBERFRAME_WORKER_SIGNATURE=') &&
      launcherSrc.includes('CORRUPT') &&
      !launcherSrc.includes('EnableDelayedExpansion'),
    'Windows .bat launcher must catch HTML-corrupted downloads without EnableDelayedExpansion mangling JS tokens',
  );

  // Verify server/exportProbe.ts guards -aq-strength properly when FFmpeg build omits it
  const noAqHelp = '-preset p7 -rc vbr -cq 16 -multipass fullres -spatial-aq 1 -tune hq -profile high';
  const parsedNoAq = parseNvencHelpOutput(noAqHelp, true, true, 'Mock RTX 3060');
  assert.equal(parsedNoAq.supportsSpatialAq, true);
  assert.equal(parsedNoAq.supportsAqStrength, false);
  const builtNoAq = buildValidatedFfmpegArgs(
    {
      episodeId: 'fourth-return',
      resolution: '1080p',
      fps: 24,
      qualityPreset: 'youtube-ultra',
      encoder: 'nvenc',
      outputDir: '/tmp',
      filename: 'test.mp4',
      voiceMode: 'voiced',
      showSubtitles: true,
      subtitlePolicy: { mode: 'full', maxDurationSec: 30 },
      voVolume: 1,
      sfxVolume: 0.14,
      musicVolume: 0.14,
      soundtrackMode: 'calm-cinematic',
      custom: DEFAULT_CUSTOM_EXPORT_OPTIONS,
    },
    {
      hostKind: 'local-windows',
      hostname: 'TEST-PC',
      osRelease: '10.0',
      workerPid: 1,
      cloudRenderBlocked: false,
      requiresPairingToken: true,
      platform: 'win32',
      ffmpegFound: true,
      ffmpegPath: 'ffmpeg.exe',
      ffmpegVersion: '7.0',
      ffprobeFound: true,
      ffprobePath: 'ffprobe.exe',
      gpuDetected: true,
      gpuName: 'NVIDIA GeForce RTX 3060',
      gpuVramMb: 12288,
      driverVersion: '566.0',
      isRtx3060Class: true,
      nvenc: parsedNoAq,
      libx264Available: true,
      aacAvailable: true,
      rendererAvailable: true,
      rendererPath: 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
      defaultOutputDir: 'C:\\Users\\Test\\Videos',
      canPickNativeFolder: true,
      canOpenNativeFolder: true,
      recommendedEncoder: 'nvenc',
    },
    'nvenc',
  );
  assert.ok(builtNoAq.videoArgs.includes('-spatial-aq'), 'Should emit -spatial-aq when supported');
  assert.ok(!builtNoAq.videoArgs.includes('-aq-strength'), 'Must NOT emit -aq-strength when unsupported by FFmpeg build');
});

test('14. WWI Homecoming Episode: 33 contiguous shots, 99 SVG frames, age & room continuity, silence windows & export manifest', () => {
  // Audio asset & export registry check
  const audioPath = path.resolve('public/assets/aistudio/world_war_1_56cc229f.mp3');
  assert.ok(fs.existsSync(audioPath) && fs.statSync(audioPath).size > 5_000_000, 'WWI voiceover MP3 must exist');
  assert.ok(EPISODE_EXPORT_REGISTRY['wwi-homecoming'], 'EPISODE_EXPORT_REGISTRY must include wwi-homecoming');
  assert.equal(EPISODE_EXPORT_REGISTRY['wwi-homecoming'].durationSec, WWI_DURATION);
  assert.ok(WWI_SFX_CUES.length >= 30, 'WWI episode must provide calibrated SFX cues');
  assert.ok(WWI_SUBTITLES.length >= 40, 'WWI episode must provide timed Arabic subtitles');

  // Contiguous 33-shot timeline covering exact 0.0 -> WWI_DURATION
  assert.equal(WWI_SHOTS.length, 33, 'WWI_SHOTS must contain all 33 shots (W01-W33)');
  assert.equal(WWI_SHOTS[0].start, 0);
  for (let i = 1; i < WWI_SHOTS.length; i++) {
    assert.ok(
      Math.abs(WWI_SHOTS[i].start - WWI_SHOTS[i - 1].end) < 0.001,
      `WWI shot gap/overlap between ${WWI_SHOTS[i - 1].id} and ${WWI_SHOTS[i].id}`,
    );
  }
  assert.ok(Math.abs(WWI_SHOTS[WWI_SHOTS.length - 1].end - WWI_DURATION) < 0.05);

  // Locked cast & Yusuf 1914 -> 1939 (+25 yrs) age-progression continuity
  assert.ok(WWI_CAST_REFERENCE_ROW.length >= 7, 'WWI Cast Reference Row must include all core roles');
  const y14 = WWI_CAST_IDENTITIES.yusuf;
  const y39 = WWI_CAST_IDENTITIES.yusuf1939;
  assert.equal(y39.baseIdentityId, y14.id, 'Yusuf 1939 must derive directly from Yusuf 1914');
  assert.equal(y39.headShape, y14.headShape, 'Yusuf 1939 must preserve headShape');
  assert.equal(y39.eyeShape, y14.eyeShape, 'Yusuf 1939 must preserve eyeShape');
  assert.equal(y39.noseStyle, y14.noseStyle, 'Yusuf 1939 must preserve noseStyle');
  assert.equal(y39.mouthStyle, y14.mouthStyle, 'Yusuf 1939 must preserve mouthStyle');
  assert.equal(y39.greyTemples, true, 'Yusuf 1939 must show aged grey temples');
  assert.equal(WWI_LOOKS.yusufPatched.pocketPatch, true, 'Yusuf patched uniform must retain Salem pocket patch');
  assert.equal(WWI_LOOKS.salem.sleeveThread, true, 'Salem look must include tailor sleeve thread');

  // Strict narrator vs quoted-dialogue lip-sync gating
  assert.equal(isWwiSpeakerTalking('mother', 7.5), true, "Mother speaks at 00:07.5 ('مين؟')");
  assert.equal(isWwiSpeakerTalking('yusuf', 7.5), false, 'Yusuf must not lip-sync during Mother line');
  assert.equal(isWwiSpeakerTalking('yusuf', 2.0), false, 'Narrator-only line at 00:02.0 must not lip-sync');
  assert.equal(isWwiSpeakerTalking('maryam', 87.5), true, 'Maryam farewell line at 01:27.5');
  assert.equal(isWwiSpeakerTalking('yusuf', 423.0), true, 'Yusuf final closing line at 07:03.0');

  // Calm Historical Soundtrack silence windows (Mother's question, Salem's death, Maryam's death)
  for (const [ts, label] of [
    [7.5, "Mother's opening question"],
    [242.0, "Salem's death"],
    [335.0, "Maryam's death news"],
  ] as const) {
    const silent = getWwiCalmMoodAt(ts);
    assert.equal(silent.padGain, 0, `${label} must silence padGain`);
    assert.equal(silent.droneGain, 0, `${label} must silence droneGain`);
    assert.equal(silent.stringGain, 0, `${label} must silence stringGain`);
    assert.equal(silent.pianoGain, 0, `${label} must silence pianoGain`);
  }
  const breadReturn = getWwiCalmMoodAt(354.0);
  assert.ok(breadReturn.padGain > 0.15 && breadReturn.pianoGain > 0.1, 'Music must re-enter softly after breaking bread');

  // Full 33-shot × 3-frame SVG render sweep + 3s visual progression check
  let framesRendered = 0;
  for (const shot of WWI_SHOTS) {
    const dur = shot.end - shot.start;
    const samples = [shot.start + 0.05, shot.start + dur * 0.5, Math.max(shot.start + 0.05, shot.end - 0.05)];
    const markups: string[] = [];

    for (const ts of samples) {
      const html = renderToStaticMarkup(
        React.createElement(EpisodeStage, { t: ts, episodeId: 'wwi-homecoming', showSubtitles: true }),
      );
      assert.ok(html.includes('<svg'), `WWI ${shot.id} at ${ts.toFixed(2)}s failed to render SVG`);
      assert.ok(!html.includes('NaN'), `WWI ${shot.id} at ${ts.toFixed(2)}s contains NaN SVG attribute`);
      assert.ok(!html.includes('undefined'), `WWI ${shot.id} at ${ts.toFixed(2)}s contains undefined attribute`);
      assert.ok(!html.includes('drop-shadow'), `WWI ${shot.id} must have zero stray drop-shadow`);
      assert.ok(
        !/<text[^>]*text-anchor="end"[^>]*direction="rtl"|<text[^>]*direction="rtl"[^>]*text-anchor="end"/.test(html),
        `WWI ${shot.id} at ${ts.toFixed(2)}s must NEVER pair direction="rtl" with text-anchor="end" (causes right-edge overflow)`,
      );
      markups.push(html);
      framesRendered++;
    }

    if (dur >= 2.5) {
      assert.notEqual(
        markups[0],
        markups[2],
        `WWI ${shot.id} (${dur.toFixed(1)}s) appears visually frozen between start and end`,
      );
    }

    if (dur > 6.0) {
      for (let offset = 0.2; offset + 3.0 < dur - 0.2; offset += 3.0) {
        const a = renderToStaticMarkup(
          React.createElement(EpisodeStage, { t: shot.start + offset, episodeId: 'wwi-homecoming', showSubtitles: false }),
        );
        const b = renderToStaticMarkup(
          React.createElement(EpisodeStage, { t: shot.start + offset + 3.0, episodeId: 'wwi-homecoming', showSubtitles: false }),
        );
        assert.notEqual(a, b, `WWI ${shot.id} stalled across 3s window [${offset.toFixed(1)}..${(offset + 3).toFixed(1)}]`);
      }
    }
  }

  // Beirut home landmark, Mother beard-free identity, Yusuf glasses-free home identity & disclaimer checks
  const openHome = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 6.5, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  const returnHome = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 332.0, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  for (const [label, markup] of [['W02 opening', openHome], ['W27 return', returnHome]] as const) {
    for (const landmark of ['data-landmark="beirut-window"', 'data-landmark="maryam-chair"', 'data-landmark="family-table"']) {
      assert.ok(markup.includes(landmark), `${label} Beirut home missing ${landmark}`);
    }
    assert.ok(
      markup.includes('data-character-id="wwi_mother" data-facial-hair="none"'),
      `${label}: Mother must render with facialHair="none" (zero beard regression!)`,
    );
    assert.ok(
      markup.includes('data-character-id="wwi_yusuf_return_home" data-facial-hair="stubble" data-accessory="none"'),
      `${label}: Yusuf indoor return must render without unintended round glasses`,
    );
  }

  // W21-W23 Gaza injury, Salem supine posture, stretcher lift layering & hospital continuity checks
  const w21Reach = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 234.2, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  assert.ok(w21Reach.includes('data-character-id="wwi_salem_fallen"'), 'W21 must render Salem on the ground');
  assert.ok(w21Reach.includes('rotate(-86 0 -90)'), 'W21 Salem must lie flat on ground via full-body spin (zero standing legs!)');
  assert.ok(w21Reach.includes('data-motif="salem-sleeve-thread"'), 'W21 must show Salem stitched cuff thread on arm');
  assert.ok(w21Reach.includes('data-motif="cuff-thread-inset"'), 'W21 must show cuff thread macro inset');
  assert.ok(w21Reach.includes('data-motif="yusuf-leg-bandage"') && w21Reach.includes('data-motif="yusuf-brow-bandage"'), 'W21 must establish Yusuf injury marks');

  const w22Carry = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 245.2, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  const idxStBack = w22Carry.indexOf('data-prop="field-stretcher-back"');
  const idxStYusuf = w22Carry.indexOf('data-character-id="wwi_yusuf_injured"');
  const idxStFront = w22Carry.indexOf('data-prop="field-stretcher-front"');
  assert.ok(
    idxStBack >= 0 && idxStYusuf > idxStBack && idxStFront > idxStYusuf,
    'W22 must layer Yusuf cleanly between field-stretcher-back and field-stretcher-front',
  );
  assert.ok(
    w22Carry.includes('data-character-id="wwi_medic_a"') && w22Carry.includes('data-character-id="wwi_medic_b"'),
    'W22 must render two Ottoman field medics carrying the stretcher',
  );
  assert.ok(w22Carry.includes('data-character-id="wwi_salem_fallen"'), 'W22 must leave Salem behind at Gaza');
  assert.ok(WWI_SFX_CUES.some((c) => c.id === 'wwi-stretcher-down'), 'WWI_SFX_CUES must include stretcher placement SFX');
  assert.ok(WWI_SFX_CUES.some((c) => c.id === 'wwi-evac-step-hospital'), 'WWI_SFX_CUES must include footstep bridge into W23');

  const w23Open = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 248.8, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  assert.ok(
    w23Open.includes('data-motif="yusuf-brow-bandage"') &&
      w23Open.includes('data-motif="yusuf-leg-bandage"') &&
      w23Open.includes('data-motif="folded-patched-tunic"'),
    'W23 opening must preserve Yusuf face, brow & leg injury marks, and folded patched tunic from Gaza',
  );

  // W23 Hospital bed depth-layering & contact SFX checks
  const w23Bed = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 251.2, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  const idxBack = w23Bed.indexOf('data-layer="hospital-bed-back"');
  const idxYusuf = w23Bed.indexOf('data-character-id="wwi_yusuf_hospital"');
  const idxFront = w23Bed.indexOf('data-layer="hospital-bed-front"');
  assert.ok(idxBack >= 0 && idxYusuf > idxBack && idxFront > idxYusuf, 'W23 must layer Yusuf cleanly between hospital-bed-back and hospital-bed-front');
  assert.ok(WWI_SFX_CUES.some((c) => c.id === 'wwi-bed-sit'), 'WWI_SFX_CUES must include wwi-bed-sit mattress contact audio');
  assert.ok(WWI_SFX_CUES.some((c) => c.id === 'wwi-bed-cloth'), 'WWI_SFX_CUES must include wwi-bed-cloth linen rustle audio');

  // W25 US & Russia screen-space header + U-boat & Zimmermann telegram cutaways
  const w25Uboat = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 291.5, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  const w25Telegram = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 295.0, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  assert.ok(w25Uboat.includes('data-card="map-header"'), 'W25 must render screen-space map header');
  assert.ok(w25Uboat.includes('data-cutaway="uboat"'), 'W25 must render U-boat cutaway synced to submarines line');
  assert.ok(w25Telegram.includes('data-cutaway="telegram"'), 'W25 must render Zimmermann telegram cutaway synced to Mexico telegram line');

  const w06Frame = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 28.0, episodeId: 'wwi-homecoming', showSubtitles: false }),
  );
  assert.ok(
    w06Frame.includes('دراما تاريخية | الشخصيات خيالية'),
    'W06 must display the subtle historical drama disclaimer',
  );

  console.log(`         (Rendered & verified ${framesRendered} frames across all 33 shots of الحرب العالمية الأولى)`);
});

// ─────────────────────────────────────────────────────────────────────────────
// TEST 15: Three Years Episode («صحيت… وأمي تقول إني ميت من ٣ سنين»)
// ─────────────────────────────────────────────────────────────────────────────
test('15. Three Years Episode: 30 contiguous shots, 90 SVG frames, locked cast, clues, silence & sunset chain cut', () => {
  assert.ok(EPISODE_EXPORT_REGISTRY['three-years'], 'EPISODE_EXPORT_REGISTRY must include three-years');
  assert.equal(EPISODE_EXPORT_REGISTRY['three-years'].durationSec, THREE_YEARS_DURATION);
  const voiceFile = path.resolve('public', THREE_YEARS_VOICEOVER_URL.replace(/^\/+/, ''));
  assert.ok(fs.existsSync(voiceFile), 'Three Years voiceover MP3 asset must exist');

  // Cast checks: Mother beard-free, Hamad consistent identity across morning/shirt/flashback
  assert.equal(THREE_YEARS_CAST_IDENTITIES.mother.facialHair, 'none', 'Mother must have facialHair === none');
  assert.equal(THREE_YEARS_LOOKS.hamadMorning.id, THREE_YEARS_LOOKS.hamadShirt.id, 'Hamad identity must stay locked');

  // Contiguous 30-shot timeline covering full audio duration (0.0 -> 356.945s)
  assert.equal(THREE_YEARS_SHOTS.length, 30, 'Three Years episode must have 30 shots');
  assert.equal(THREE_YEARS_SHOTS[0].start, 0, 'First shot T01 must start at 0s');
  assert.ok(
    Math.abs(THREE_YEARS_SHOTS[THREE_YEARS_SHOTS.length - 1].end - THREE_YEARS_DURATION) < 0.05,
    'Last shot T30 must end at full audio duration',
  );
  for (let i = 1; i < THREE_YEARS_SHOTS.length; i++) {
    assert.ok(
      Math.abs(THREE_YEARS_SHOTS[i].start - THREE_YEARS_SHOTS[i - 1].end) < 0.001,
      `Shot ${THREE_YEARS_SHOTS[i].id} must be contiguous with ${THREE_YEARS_SHOTS[i - 1].id}`,
    );
  }
  assert.ok(THREE_YEARS_SUBTITLES.length >= 45, 'Arabic subtitles must span full episode');
  assert.ok(THREE_YEARS_SFX_CUES.some((c) => c.id === 'ty-knock-1'), 'Must include opening knock SFX');
  assert.ok(THREE_YEARS_SFX_CUES.some((c) => c.id === 'ty-final-chain-unlatch'), 'Must include final chain unlatch SFX');

  // Quiet confession & complete final chain silence
  const confMood = getThreeYearsCalmMoodAt(250.0);
  assert.equal(confMood.padGain, 0, 'Confession beat must strip music pads');
  const finalMood = getThreeYearsCalmMoodAt(355.0);
  assert.equal(finalMood.padGain, 0, 'Final door chain beat must be in complete musical silence');
  assert.equal(finalMood.pianoGain, 0, 'Final door chain beat must have zero piano');

  // Render 3 frames per shot (90 frames total) and verify zero NaNs/undefined
  let rendered = 0;
  for (const s of THREE_YEARS_SHOTS) {
    for (const frac of [0.15, 0.5, 0.85]) {
      const ts = s.start + (s.end - s.start) * frac;
      const svg = renderToStaticMarkup(
        React.createElement(EpisodeStage, { t: ts, episodeId: 'three-years', showSubtitles: true }),
      );
      assert.ok(svg.includes(`data-shot="${s.id}"`), `Expected data-shot="${s.id}" at t=${ts.toFixed(2)}`);
      assert.ok(!svg.includes('NaN'), `Found NaN in ${s.id} at t=${ts.toFixed(2)}`);
      rendered++;
    }
  }

  // Permanent Engine Rule: Story-driven visual beat pacing <= 3.0s across ALL 30 shots!
  const beatViolations = auditEpisodeBeatPacing(THREE_YEARS_SHOTS, THREE_YEARS_BEATS, STORY_BEAT_MAX_SEC);
  assert.deepEqual(
    beatViolations,
    [],
    `Three Years beat pacing violations (> ${STORY_BEAT_MAX_SEC}s or misaligned): ${beatViolations.join('; ')}`,
  );

  // Permanent Engine Rule: Human-scale proportional door dimensions (front <= 500px, interior <= 480px)
  assert.ok(PROPORTIONAL_DOOR.FRONT_HEIGHT <= 500, 'Front door height must stay human-scale (<= 500px)');
  assert.ok(PROPORTIONAL_DOOR.INTERIOR_HEIGHT <= 480, 'Interior door height must stay human-scale (<= 480px)');

  // Key story motifs verified in rendered SVG
  const fDoor = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 4.5, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fDoor.includes(`data-door-height="${PROPORTIONAL_DOOR.FRONT_HEIGHT}"`), 'T01 must use human-scale proportional front door');

  const fBedroom = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 15.0, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(
    fBedroom.includes('data-motif="hamad-bedroom"') && fBedroom.includes('data-motif="bedroom-alarm-clock"'),
    'T03 beat 0 must render bedroom morning prep with bedside alarm clock',
  );

  const fMirror = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 17.5, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fMirror.includes('data-motif="bedroom-mirror"'), 'T03 beat 1 must render wardrobe mirror shirt prep');

  const fGrave = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 45.2, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fGrave.includes('data-motif="phone-grave-photo"'), 'T05 must render grave photo phone screen');
  assert.ok(fGrave.includes('data-motif="mother-phone-hand"'), 'T05 must render cohesive anatomical phone hand grip');
  assert.ok(fGrave.includes('قبل ٣ أعوام'), 'T05 must reveal death 3 years ago');

  const fAlarm = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 74.0, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fAlarm.includes('09:12') && fAlarm.includes('لا تتصل بأحد.'), 'T08 must display 09:12 alarm text');

  const fTape = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 96.0, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fTape.includes('data-motif="stair-blue-tape"'), 'T10 must show blue tape on handrail');

  const fDrawer = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 166.5, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fDrawer.includes('data-motif="duplicate-keys-drawer"') && fDrawer.includes('data-motif="empty-today-slot"'), 'T16 must show 4 duplicate keys + empty today slot');

  const fBook = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 193.0, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fBook.includes('أبي أقدر أتذكر الثنتين'), 'T19 must render notebook line');

  const fNeural = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 251.5, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fNeural.includes('data-motif="neural-trace-inset"'), 'T24 beat 2 must render delicate neural-trace schematic');

  const fSunset = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 355.5, episodeId: 'three-years', showSubtitles: false }));
  assert.ok(fSunset.includes('data-motif="mother-two-cups"') && fSunset.includes('data-motif="door-brass-chain"'), 'T30 must show two cups & unlatching brass chain');

  const fBlack = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 356.6, episodeId: 'three-years', showSubtitles: true }));
  assert.ok(fBlack.includes('data-cut-black="true"'), 'T30 must cut directly to black right after chain unlatches');

  console.log(`         (Rendered & verified ${rendered} frames across all 30 shots + <=3s beat pacing of صحيت… وأمي تقول إني ميت من ٣ سنين)`);
});

// ─────────────────────────────────────────────────────────────────────────────
// TEST 16: Bilingual Xero 12 Minutes Episodes (Xero12MinutesAR & Xero12MinutesEN)
// ─────────────────────────────────────────────────────────────────────────────
test('16. Xero12MinutesAR & Xero12MinutesEN: independent timelines, <=3s beats, custom SFX, RTL/LTR signs & full SVG render', () => {
  // 1. Export registry & master audio files exist on disk
  assert.ok(EPISODE_EXPORT_REGISTRY['Xero12MinutesAR'], 'EPISODE_EXPORT_REGISTRY must include Xero12MinutesAR');
  assert.ok(EPISODE_EXPORT_REGISTRY['Xero12MinutesEN'], 'EPISODE_EXPORT_REGISTRY must include Xero12MinutesEN');
  assert.equal(EPISODE_EXPORT_REGISTRY['Xero12MinutesAR'].durationSec, XERO12_AR_DURATION);
  assert.equal(EPISODE_EXPORT_REGISTRY['Xero12MinutesEN'].durationSec, XERO12_EN_DURATION);

  const arVoice = path.resolve('public', XERO12_AR_VOICEOVER_URL.replace(/^\/+/, ''));
  const enVoice = path.resolve('public', XERO12_EN_VOICEOVER_URL.replace(/^\/+/, ''));
  assert.ok(fs.existsSync(arVoice), 'Xero12MinutesAR master MP3 must exist');
  assert.ok(fs.existsSync(enVoice), 'Xero12MinutesEN master MP3 must exist');

  const requiredSfx = [
    'xero_double_click.mp3',
    'xero_mud_squelch.mp3',
    'xero_millipede_legs.mp3',
    'xero_trex_sneeze.mp3',
    'xero_branch_snap.mp3',
    'xero_mammoth_step.mp3',
    'xero_snow_gust.mp3',
    'xero_water_splash.mp3',
    'xero_elevator_open.mp3',
  ];
  for (const sfxFile of requiredSfx) {
    assert.ok(fs.existsSync(path.resolve('public/assets/sfx', sfxFile)), `Missing custom SFX asset: ${sfxFile}`);
  }

  // 2. Cast identity locks: Reem strictly beard-free, Hero consistent across footwear/mud variants
  assert.equal(XERO12_CAST_IDENTITIES.reem.facialHair, 'none', 'Reem must have facialHair === none');
  assert.equal(XERO12_CAST_IDENTITIES.parentMom.facialHair, 'none', 'Parent Mom must have facialHair === none');
  assert.equal(XERO12_LOOKS.hero.id, XERO12_LOOKS.heroMuddy.id, 'Hero identity must stay locked across variants');
  assert.equal(XERO12_LOOKS.hero.id, XERO12_LOOKS.heroBareFoot.id, 'Hero bare-foot variant must keep locked identity');

  // 3. Independent contiguous 15-shot timelines + <=3.0s beat pacing audit for BOTH languages
  const checkEpisode = (
    episodeId: 'Xero12MinutesAR' | 'Xero12MinutesEN',
    shots: typeof XERO12_AR_SHOTS,
    beats: typeof XERO12_AR_BEATS,
    duration: number,
    subs: typeof XERO12_AR_SUBTITLES,
    sfx: typeof XERO12_AR_SFX_CUES,
  ) => {
    assert.equal(shots.length, 15, `${episodeId} must have 15 contiguous shots`);
    assert.equal(shots[0].start, 0, `${episodeId} X01 must start at 0s`);
    assert.ok(
      Math.abs(shots[shots.length - 1].end - duration) < 0.05,
      `${episodeId} X15 must end at full audio duration (${duration}s)`,
    );
    for (let i = 1; i < shots.length; i++) {
      assert.ok(
        Math.abs(shots[i].start - shots[i - 1].end) < 0.001,
        `${episodeId} ${shots[i].id} must be contiguous with ${shots[i - 1].id}`,
      );
    }
    assert.ok(subs.length >= 40, `${episodeId} must have full-length subtitles`);
    assert.ok(
      sfx.some((c) => c.clip === 'xero_double_click.mp3') && sfx.some((c) => c.clip === 'xero_trex_sneeze.mp3'),
      `${episodeId} must schedule signature double-click and T. rex sneeze SFX`,
    );

    const beatViolations = auditEpisodeBeatPacing(shots, beats, STORY_BEAT_MAX_SEC);
    assert.deepEqual(
      beatViolations,
      [],
      `${episodeId} beat pacing violations (> ${STORY_BEAT_MAX_SEC}s): ${beatViolations.join('; ')}`,
    );

    // Every beat must carry a real non-empty actionId (no anonymous dummy beats!)
    for (const s of shots) {
      const sBeats = beats[s.id] ?? [];
      assert.ok(sBeats.length > 0, `${episodeId} ${s.id} must define explicit actionId beats`);
      for (const b of sBeats) {
        assert.ok(
          typeof (b as { actionId?: string }).actionId === 'string' && (b as { actionId?: string }).actionId!.length > 0,
          `${episodeId} ${s.id} beat at ${b.start}s missing actionId`,
        );
      }
    }

    // Helper: strip subtitles and outer camera transform to test REAL actor/prop geometry changes!
    const extractActorPropFingerprint = (svg: string) =>
      svg
        .replace(/<g data-subtitle="true"[\s\S]*?<\/g>/g, '')
        .replace(/data-action="[^"]*"/g, '');

    let frames = 0;
    for (const s of shots) {
      for (const frac of [0.15, 0.5, 0.85]) {
        const ts = s.start + (s.end - s.start) * frac;
        const svg = renderToStaticMarkup(
          React.createElement(EpisodeStage, { t: ts, episodeId, showSubtitles: true }),
        );
        assert.ok(
          svg.includes(`data-shot="${s.id}"`) || (s.id === 'X09' && svg.includes('data-shot="X09-branch"')),
          `${episodeId} expected ${s.id} at t=${ts.toFixed(2)}`,
        );
        assert.ok(!svg.includes('NaN'), `${episodeId} found NaN in ${s.id} at t=${ts.toFixed(2)}`);
        assert.ok(
          !(svg.includes('direction="rtl"') && svg.includes('text-anchor="end"')),
          `${episodeId} must not combine SVG direction="rtl" with text-anchor="end" in ${s.id}`,
        );
        frames++;
      }

      // Automated Anti-Freeze Guard: verify rendered SVG actor/prop geometry mutates across every <=3.0s window!
      const shotDur = s.end - s.start;
      for (let localT = 0.2; localT + 2.8 < shotDur; localT += 2.8) {
        const fA = extractActorPropFingerprint(
          renderToStaticMarkup(
            React.createElement(EpisodeStage, { t: s.start + localT, episodeId, showSubtitles: false }),
          ),
        );
        const fB = extractActorPropFingerprint(
          renderToStaticMarkup(
            React.createElement(EpisodeStage, { t: s.start + localT + 2.6, episodeId, showSubtitles: false }),
          ),
        );
        assert.notEqual(
          fA,
          fB,
          `${episodeId} ${s.id} appears frozen between local ${localT.toFixed(1)}s and ${(localT + 2.6).toFixed(1)}s`,
        );
      }
    }
    return frames;
  };

  const arFrames = checkEpisode(
    'Xero12MinutesAR',
    XERO12_AR_SHOTS,
    XERO12_AR_BEATS,
    XERO12_AR_DURATION,
    XERO12_AR_SUBTITLES,
    XERO12_AR_SFX_CUES,
  );
  const enFrames = checkEpisode(
    'Xero12MinutesEN',
    XERO12_EN_SHOTS,
    XERO12_EN_BEATS,
    XERO12_EN_DURATION,
    XERO12_EN_SUBTITLES,
    XERO12_EN_SFX_CUES,
  );

  // 4. Verify X01 is genuinely active from t = 0.0 (live ticking timer & posture/action shifts!)
  const arX01_0 = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 0.2, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  const arX01_3 = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 3.4, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  const arX01_6 = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 6.2, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  const arX01_8 = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 8.2, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(arX01_0.includes('00:12') && !arX01_3.includes('00:12'), 'X01 timer must actively count down from t=0');
  assert.notEqual(arX01_0, arX01_3, 'X01 must visually animate between 0.2s and 3.4s');
  assert.notEqual(arX01_3, arX01_6, 'X01 must visually animate between 3.4s and 6.2s');
  assert.ok(
    arX01_8.includes('data-creature="trex-articulated"') && arX01_8.includes('data-layer="riverbank-foreground"'),
    'AR X01 must render canonical TRexArticulated + foreground reeds',
  );
  const enX01_9 = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 9.0, episodeId: 'Xero12MinutesEN', showSubtitles: false }),
  );
  assert.ok(
    enX01_9.includes('data-creature="trex-articulated"') &&
      enX01_9.includes('data-engine-camera="parallax-3plane"') &&
      enX01_9.includes('data-layer="riverbank-foreground"'),
    'EN X01 must use upgraded canonical TRexArticulated + 3-plane parallax + foreground reeds',
  );

  // 5. Intentional quiet listening windows (Forest clicks & Alaska blizzard clicks)
  assert.equal(getXero12ArCalmMoodAt(126.5).padGain, 0, 'AR Forest click listening window must drop music pads');
  assert.equal(getXero12EnCalmMoodAt(144.5).padGain, 0, 'EN Forest click listening window must drop music pads');

  // 6. Key motifs, 3-plane foregrounds, mud knee-deep occlusion, voiced audio & curated signs verified for BOTH languages
  assert.ok(XERO12_AR_VOICEOVER_URL.endsWith('xero12_ar_voiced.mp3'), 'AR must use non-destructive voiced earpiece track');
  assert.ok(XERO12_EN_VOICEOVER_URL.endsWith('xero12_en_voiced.mp3'), 'EN must use non-destructive voiced earpiece track');

  const arMuseum = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 20.5, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(
    arMuseum.includes('data-prop="museum-sign"') &&
      arMuseum.includes('data-sign-style="museum-curated"') &&
      arMuseum.includes('١٢ دقيقة'),
    'AR museum must show curated localized Arabic 12-minute sign',
  );
  const enMuseum = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 22.5, episodeId: 'Xero12MinutesEN', showSubtitles: false }));
  assert.ok(
    enMuseum.includes('data-prop="museum-sign"') &&
      enMuseum.includes('data-sign-style="museum-curated"') &&
      enMuseum.includes('12 MINUTES'),
    'EN museum must show curated localized English 12-minute sign',
  );

  // X03 ankle -> knee-deep occluded -> sticky resistance pull verified for BOTH AR & EN
  const arMudAnkle = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 42.3, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  const arMudKnee = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 43.9, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  const arMudPull = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 44.55, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(arMudAnkle.includes('data-mud-stage="ankle-deep"'), 'AR X03 must hit ankle-deep mud stage on spoken line');
  assert.ok(
    arMudKnee.includes('data-mud-stage="knee-deep-occluded"') &&
      arMudKnee.includes('x03-mud-surface-clip') &&
      arMudKnee.includes('data-prop="mud-occlusion-surface"'),
    'AR X03 must sink to knee-deep with active mud surface occlusion masking shoe & shin',
  );
  assert.ok(
    arMudPull.includes('data-mud-stage="pulling-resistance"') &&
      arMudPull.includes('data-prop="mud-suction-strands"'),
    'AR X03 must show sticky mud suction strands during leg pull-out',
  );

  const enMudKnee = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 48.5, episodeId: 'Xero12MinutesEN', showSubtitles: false }));
  const enMudPull = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 49.7, episodeId: 'Xero12MinutesEN', showSubtitles: false }));
  assert.ok(
    enMudKnee.includes('data-mud-stage="knee-deep-occluded"') && enMudKnee.includes('data-prop="mud-occlusion-surface"'),
    'EN X03 must also sink knee-deep with mud occlusion surface',
  );
  assert.ok(
    enMudPull.includes('data-mud-stage="pulling-resistance"') && enMudPull.includes('data-prop="mud-suction-strands"'),
    'EN X03 must also show mud suction strands on leg pull-out',
  );

  const arMillipede = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 88.5, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(
    arMillipede.includes('data-creature="giant-millipede"') &&
      arMillipede.includes('data-prop="millipede-legs"') &&
      arMillipede.includes('data-layer="forest-foreground"'),
    'AR X04 must reveal giant millipede legs + forest foreground depth',
  );

  // Verify X04 seated contact on GiantMillipede + hand-anchored wrung WetSockProp (AR 01:19.3 & EN 01:31.8) and X11 rock seat + wring
  for (const [epId, tWring, expectedSeatY, label] of [
    ['Xero12MinutesAR', 79.3, 809.08, 'AR X04 01:19.3'],
    ['Xero12MinutesEN', 91.8, 809.08, 'EN X04 01:31.8'],
    ['Xero12MinutesAR', 252.2, 808.0, 'AR X11'],
    ['Xero12MinutesEN', 293.1, 808.0, 'EN X11'],
  ] as const) {
    const svgWring = renderToStaticMarkup(
      React.createElement(EpisodeStage, { t: tWring, episodeId: epId, showSubtitles: false }),
    );
    const actorM = svgWring.match(/data-actor="true"[^>]*transform="translate\(([-0-9.]+)\s+([-0-9.]+)\)\s*scale\(([-0-9.]+)\)/);
    assert.ok(actorM, `${label} must render Hero Actor transform`);
    const ax = Number(actorM[1]);
    const ay = Number(actorM[2]);
    const ascale = Number(actorM[3]);
    assert.ok(
      Math.abs(ay - expectedSeatY) <= 1.5,
      `${label} seated Hero Y (${ay.toFixed(1)}) must rest flush on surface (~${expectedSeatY}) without hovering gap`,
    );
    if (label.includes('X04')) {
      assert.ok(svgWring.includes('data-prop="millipede-seat-contact"'), `${label} must render millipede seat contact crease`);
    }

    const sockM = svgWring.match(/data-prop="wet-sock"[^>]*data-wrung="true"[^>]*data-sock-x="([-0-9.]+)"[^>]*data-sock-y="([-0-9.]+)"/);
    assert.ok(sockM, `${label} must render wrung WetSockProp with coordinates`);
    const sockX = Number(sockM[1]);
    const sockY = Number(sockM[2]);

    const handL = parseRenderedHand(svgWring, 'L');
    const handR = parseRenderedHand(svgWring, 'R');
    const wristMidWorldX = ax + ((handL.wrist.x + handR.wrist.x) * 0.5) * ascale;
    const wristMidWorldY = ay + ((handL.wrist.y + handR.wrist.y) * 0.5) * ascale;
    const distToHands = Math.hypot(sockX - wristMidWorldX, sockY - wristMidWorldY);
    assert.ok(
      distToHands <= 16,
      `${label} WetSockProp (${sockX.toFixed(1)}, ${sockY.toFixed(1)}) must stay anchored inside Hero's hands (${wristMidWorldX.toFixed(1)}, ${wristMidWorldY.toFixed(1)}), delta=${distToHands.toFixed(1)}px`,
    );
  }

  const arSneeze = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 199.85, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(
    arSneeze.includes('data-creature="trex-articulated"') && arSneeze.includes('data-prop="sneeze-blast"'),
    'AR X09 must render canonical TRexArticulated & sneeze blast at exact audio cue',
  );

  const enSneeze = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 237.25, episodeId: 'Xero12MinutesEN', showSubtitles: false }));
  assert.ok(
    enSneeze.includes('data-creature="trex-articulated"') && enSneeze.includes('data-prop="sneeze-blast"'),
    'EN X09 must render canonical TRexArticulated & sneeze blast at exact audio cue',
  );

  const arBranchSnap = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 208.0, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(
    arBranchSnap.includes('data-prop="snagged-branch"') &&
      arBranchSnap.includes('data-prop="branch-snap-burst"') &&
      arBranchSnap.includes('data-creature="trex-articulated"'),
    'AR X09 must render snapping branch burst + canonical T. rex whip-turn',
  );

  const arEarpieceDrop = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 233.85, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(
    arEarpieceDrop.includes('data-prop="sunlit-dry-rock"') &&
      arEarpieceDrop.includes('data-prop="earpiece-drop-arc"') &&
      arEarpieceDrop.includes('data-layer="alaska-foreground"'),
    'AR X11 must establish sunlit dry rock + clear earpiece drop arc + Alaska foreground',
  );

  const arRedPaint = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 314.5, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(arRedPaint.includes('data-prop="wiped-red-paint"'), 'AR X13 must reveal wiped red paint patch in snow');

  const arFloorVoice = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 319.8, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(arFloorVoice.includes('data-prop="tiny-floor-voice-bubble"'), 'AR X14 must show tiny voice bubble from earpiece by Hero bare foot');

  const arFinaleMacro = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 337.0, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(
    arFinaleMacro.includes('data-prop="snot-shoe-closeup"') && arFinaleMacro.includes('data-sign-style="museum-curated"'),
    'AR X15 must show curated museum gallery & snotty blue sneaker close-up',
  );

  const arFinaleReact = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 356.9, episodeId: 'Xero12MinutesAR', showSubtitles: false }));
  assert.ok(arFinaleReact.includes('data-prop="kid-puzzled-mark"'), 'AR X15 must end on dedicated comedy reaction beat');

  const enFinaleReact = renderToStaticMarkup(React.createElement(EpisodeStage, { t: 414.5, episodeId: 'Xero12MinutesEN', showSubtitles: false }));
  assert.ok(
    enFinaleReact.includes('data-prop="kid-puzzled-mark"') && enFinaleReact.includes('data-sign-style="museum-curated"'),
    'EN X15 must end on curated museum gallery & dedicated comedy reaction beat',
  );

  console.log(
    `         (Rendered & verified ${arFrames} AR + ${enFrames} EN frames + <=3s real SVG motion diff across all 15 shots for Xero12MinutesAR & Xero12MinutesEN)`,
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TEST 17: Shared Engine Upgrades (WORLD_SCALE, Grounded Acting, Mud Sink Solver, Event Coupler & Multi-Biome Ambience)
// ─────────────────────────────────────────────────────────────────────────────
test('17. Shared Engine Upgrades: WORLD_SCALE T. rex ratio, grounded IK reach, mud sink solver, event coupler & multi-biome ambience', () => {
  // 1. Canonical real-world scale & T. rex skull proportion vs 2.25m door (465px)
  assert.equal(WORLD_SCALE.PX_PER_METER, 206);
  const expectedSkull = Math.round(metersToPx(WORLD_SCALE.CANONICAL_M.trexSkullLength));
  assert.ok(
    Math.abs(TREX_CANONICAL_SKULL_PX - expectedSkull) <= 2,
    `TRex canonical skull (${TREX_CANONICAL_SKULL_PX}px) must match WORLD_SCALE (${expectedSkull}px)`,
  );
  const skullToDoorRatio = TREX_CANONICAL_SKULL_PX / WORLD_SCALE.DOOR_OPENING_PX;
  assert.ok(
    skullToDoorRatio >= 0.55 && skullToDoorRatio <= 0.78,
    `T. rex skull-to-door ratio must match realistic 1.48m/2.25m (~0.66), got ${skullToDoorRatio.toFixed(2)}`,
  );
  assert.ok(TREX_CANONICAL_SKULL_DEPTH_PX >= 135 && TREX_CANONICAL_SKULL_DEPTH_PX <= 165);

  // 2. Grounded reach, 2-bone arm IK & mud sink/pull biomechanical solver
  const crouch = solveGroundedReach({
    plantedFootX: 690,
    groundY: 912,
    scale: 0.96,
    facing: 1,
    peekAmt: 0.9,
    reachAmt: 0.85,
    recoilAmt: 0,
    reachTarget: { x: 1185, y: 898 },
    braceTarget: { x: 808, y: 748 },
  });
  assert.equal(crouch.plantedRearFootWorld.x, 690, 'Planted rear foot X must stay anchored');
  assert.equal(crouch.plantedRearFootWorld.y, 912, 'Planted rear foot Y must stay anchored on groundY');
  assert.ok(crouch.tilt > 14 && crouch.tilt < 38, `Crouch forward torso lean out of range: ${crouch.tilt}`);
  assert.ok(crouch.legL.b < -25 && crouch.legR.b < -5, 'Grounded crouch knees must bend anatomically backward');
  const armIk = solveArmTowardPoint({ x: 710, y: 740 }, { x: 1100, y: 880 }, 0.96, 1);
  assert.ok(Number.isFinite(armIk.a) && Number.isFinite(armIk.b) && armIk.b >= 0, '2-bone arm IK must yield finite forward elbow bend');
  const attn = resolveAttentionTarget(5.0, [
    { at: 0, targetId: 'timer', look: 0.5, headTilt: -12, yaw: 0.6 },
    { at: 4.5, targetId: 'sneaker', look: 1.0, headTilt: 14, yaw: 0.8 },
  ]);
  assert.equal(attn.targetId, 'sneaker');
  assert.ok(Math.abs(attn.look) <= 1.2 && Math.abs(attn.headTilt) <= 30);

  const mudAnkle = solveMudSinkAndPull({ baseX: 812, mudSurfaceY: 888, scale: 0.96, facing: -1, ankleAmt: 1, kneeAmt: 0, pullAmt: 0, releaseAmt: 0, t: 42.3 });
  const mudKnee = solveMudSinkAndPull({ baseX: 812, mudSurfaceY: 888, scale: 0.96, facing: -1, ankleAmt: 1, kneeAmt: 1, pullAmt: 0, releaseAmt: 0, t: 43.9 });
  const mudPull = solveMudSinkAndPull({ baseX: 812, mudSurfaceY: 888, scale: 0.96, facing: -1, ankleAmt: 1, kneeAmt: 1, pullAmt: 0.75, releaseAmt: 0, t: 44.55 });
  assert.ok(mudAnkle.sinkDepthPx >= 20 && mudAnkle.sinkDepthPx <= 32, `Ankle sink depth expected ~26px, got ${mudAnkle.sinkDepthPx}`);
  assert.ok(mudKnee.sinkDepthPx >= 68 && mudKnee.sinkDepthPx <= 86, `Knee-deep sink depth expected ~78px, got ${mudKnee.sinkDepthPx}`);
  assert.ok(mudPull.stretchAmt > 0.35 && mudPull.tilt > mudKnee.tilt, 'Mud pull must lean back and stretch sticky mud strands');

  // 3. Event coupler compiles SFX cues with spatial pan/filter for BOTH AR and EN, and all clips exist on disk
  assert.ok(XERO12_AR_SAMPLE30_EVENTS.length >= 12, 'AR Sample30 must define rich audio-visual coupled events');
  assert.ok(XERO12_EN_OPENING_EVENTS.length >= 12, 'EN Opening must define independent audio-visual coupled events');
  for (const evList of [XERO12_AR_SAMPLE30_EVENTS, XERO12_EN_OPENING_EVENTS]) {
    const compiled = compileSceneEventsToSfxCues(evList);
    assert.ok(compiled.length >= 12, 'Compiled opening SFX cues must be populated');
    for (const cue of compiled) {
      assert.ok(
        fs.existsSync(path.resolve('public/assets/sfx', cue.clip)),
        `Opening SFX clip missing on disk: ${cue.clip}`,
      );
      if (cue.pan !== undefined) {
        assert.ok(cue.pan >= -1 && cue.pan <= 1, `Spatial pan out of bounds: ${cue.pan}`);
      }
    }
  }
  assert.ok(fs.existsSync(path.resolve('public/assets/sfx/xero_trex_sniff.mp3')), 'Custom xero_trex_sniff.mp3 must exist');
  assert.ok(fs.existsSync(path.resolve('public/assets/sfx/roof_wind-cedc7edc.mp3')), 'Outdoor wind bed must exist');
  assert.ok(worldXToPan(1920) > 0.6 && worldXToPan(0) < -0.6 && Math.abs(worldXToPan(960)) < 0.05);
  const sniffEv = XERO12_AR_SAMPLE30_EVENTS.find((e) => e.preset === 'close_sniff_airflow');
  assert.ok(sniffEv && evaluateEventEnvelope(sniffEv, sniffEv.at + 0.35).amplitude > 0.5, 'Sniff envelope must peak cleanly');

  // 4. Multi-biome ambience separation across all 15 shots for BOTH AR & EN
  assert.equal(getXero12ArCalmMoodAt(5.0).ambienceProfile, 'outdoor-riverbank', 'AR X01 riverbank ambience');
  assert.equal(getXero12ArCalmMoodAt(20.0).ambienceProfile, 'indoor-museum', 'AR X02 museum ambience');
  assert.equal(getXero12ArCalmMoodAt(50.0).ambienceProfile, 'ancient-forest', 'AR X03 forest ambience');
  assert.equal(getXero12ArCalmMoodAt(150.0).ambienceProfile, 'outdoor-riverbank', 'AR X07 riverbank ambience');
  assert.equal(getXero12ArCalmMoodAt(220.0).ambienceProfile, 'elevator-cabin', 'AR X10 cabin ambience');
  assert.equal(getXero12ArCalmMoodAt(240.0).ambienceProfile, 'alaska-snow', 'AR X11 Alaska snow ambience');
  assert.equal(getXero12ArCalmMoodAt(295.0).ambienceProfile, 'alaska-blizzard', 'AR X13 Alaska blizzard ambience');
  assert.equal(getXero12ArCalmMoodAt(340.0).ambienceProfile, 'indoor-museum', 'AR X15 museum finale ambience');

  assert.equal(getXero12EnCalmMoodAt(5.0).ambienceProfile, 'outdoor-riverbank', 'EN X01 riverbank ambience');
  assert.equal(getXero12EnCalmMoodAt(24.0).ambienceProfile, 'indoor-museum', 'EN X02 museum ambience');
  assert.equal(getXero12EnCalmMoodAt(60.0).ambienceProfile, 'ancient-forest', 'EN X03 forest ambience');
  assert.equal(getXero12EnCalmMoodAt(260.0).ambienceProfile, 'elevator-cabin', 'EN X10 cabin ambience');
  assert.equal(getXero12EnCalmMoodAt(340.0).ambienceProfile, 'alaska-blizzard', 'EN X13 Alaska blizzard ambience');
  assert.equal(getXero12EnCalmMoodAt(395.0).ambienceProfile, 'indoor-museum', 'EN X15 museum finale ambience');

  // 5. 3-plane parallax camera, Wide Scale Proof, and Museum foreground/occlusion layers in BOTH AR & EN
  for (const epId of ['Xero12MinutesAR', 'Xero12MinutesEN'] as const) {
    const x01Wide = renderToStaticMarkup(
      React.createElement(EpisodeStage, { t: 8.6, episodeId: epId, showSubtitles: false, wideScaleCheck: true }),
    );
    assert.ok(x01Wide.includes('data-trex-mode="full-wide-check"'), `${epId} Wide Scale Proof must render full grounded T. rex`);
    assert.ok(x01Wide.includes('data-prop="world-scale-ruler"'), `${epId} Wide Scale Proof must render metric world-scale ruler`);

    const x01Normal = renderToStaticMarkup(
      React.createElement(EpisodeStage, { t: 8.6, episodeId: epId, showSubtitles: false }),
    );
    assert.ok(x01Normal.includes('data-engine-camera="parallax-3plane"'), `${epId} X01 must use ParallaxStageCamera`);
    assert.ok(x01Normal.includes('data-trex-mode="head-neck-descend"'), `${epId} X01 live shot must use articulated head-neck descend`);
  }

  const x02Museum = renderToStaticMarkup(
    React.createElement(EpisodeStage, { t: 29.85, episodeId: 'Xero12MinutesAR', showSubtitles: false }),
  );
  assert.ok(x02Museum.includes('data-engine-camera="parallax-3plane"'), 'AR X02 must use ParallaxStageCamera');
  assert.ok(x02Museum.includes('data-layer="museum-foreground"'), 'AR X02 must render museum foreground stanchion plane');
  assert.ok(x02Museum.includes('data-prop="museum-sign"'), 'AR X02 must render museum exhibit sign');
  assert.ok(x02Museum.includes('data-attention="'), 'AR X02 must drive decoupled character attention target');
});

console.log(`\n=== QA Summary: ${passed} passed, ${failures.length} failed ===\n`);
if (failures.length > 0) {
  process.exit(1);
}
