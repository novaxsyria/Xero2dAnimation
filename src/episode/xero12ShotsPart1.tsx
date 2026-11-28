import React from 'react';
import { autoBlink, clamp, easeInOut, easeOut, lerp } from '../engine/anim';
import {
  AttentionKey,
  estimateShoulderWorld,
  resolveAttentionTarget,
  solveArmTowardPoint,
  solveGroundedReach,
  solveMudSinkAndPull,
} from '../engine/acting';
import { evaluateEventEnvelope, evaluatePresetAmplitude } from '../engine/eventCoupler';
import { resolveStoryBeat } from '../engine/pacing';
import { Actor, basePose, getHandAnchor, idlePose, Pose, runPose, walkPose } from '../engine/rig';
import {
  ContactShadow,
  metersToPx,
  OccludedMaskRegion,
  ParallaxStageCamera,
  WORLD_SCALE,
} from '../engine/sceneCore';
import {
  AncientForestSet,
  BlueSneakerProp,
  DoubleClickWaveRings,
  EarpieceProp,
  ForestForegroundOverlay,
  GiantMillipede,
  MudOcclusionSurface,
  MuseumForegroundOverlay,
  MuseumHallSet,
  RedElevatorDoor,
  ReemEarpieceInset,
  RiverbankForegroundOverlay,
  RiverbankSet,
  TRexArticulated,
  Triceratops2D,
  WetSockProp,
} from '../engine/sets/xero12Sets';
import { XERO12_LOOKS } from './xero12Cast';
import {
  isXero12SpeakerTalking,
  XERO12_AR_ANCHORS,
  XERO12_AR_BEATS,
  XERO12_AR_SAMPLE30_EVENTS,
  XERO12_EN_ANCHORS,
  XERO12_EN_BEATS,
  XERO12_EN_OPENING_EVENTS,
  Xero12ActionBeat,
  Xero12Lang,
} from './xero12TimelineData';

const mouthVal = (talking: boolean, t: number) =>
  talking ? 0.35 + Math.abs(Math.sin(t * 15.5)) * 0.45 : 0;

export interface Xero12ShotRenderOptions {
  /** Opt-in Wide Scale Reference proof framing for X01 (shows Hero + Red Door + Sneaker + full-body T. rex on one ground plane) */
  wideScaleCheck?: boolean;
}

const X01_AR_ATTENTION_KEYS: readonly AttentionKey[] = [
  { at: 0.0, targetId: 'timer-scramble', look: 0.65, headTilt: -26, yaw: 0.55 },
  { at: 1.2, targetId: 'bare-wet-sock', look: 0.25, headTilt: 28, yaw: 0.34 },
  { at: 2.02, targetId: 'tremor-snap-right', look: 0.94, headTilt: -6, yaw: 0.78 },
  { at: 2.62, targetId: 'blue-sneaker', look: 0.9, headTilt: 14, yaw: 0.74 },
  { at: 4.1, targetId: 'approach-shadow', look: 0.78, headTilt: -6, yaw: 0.64 },
  { at: 5.35, targetId: 'blue-sneaker-reach', look: 0.92, headTilt: 16, yaw: 0.8 },
  { at: 6.95, targetId: 'trex-head', look: 0.68, headTilt: -24, yaw: 0.68 },
  { at: 11.15, targetId: 'earpiece-ping', look: -0.42, headTilt: -8, yaw: 0.34 },
  { at: 13.35, targetId: 'reem-quip', look: -0.56, headTilt: 4, yaw: 0.28 },
];

const X01_EN_ATTENTION_KEYS: readonly AttentionKey[] = [
  { at: 0.0, targetId: 'timer-scramble', look: 0.65, headTilt: -26, yaw: 0.55 },
  { at: 1.25, targetId: 'bare-wet-sock', look: 0.25, headTilt: 28, yaw: 0.34 },
  { at: 2.08, targetId: 'tremor-snap-right', look: 0.94, headTilt: -6, yaw: 0.78 },
  { at: 2.55, targetId: 'blue-sneaker', look: 0.9, headTilt: 14, yaw: 0.74 },
  { at: 4.4, targetId: 'approach-shadow', look: 0.78, headTilt: -6, yaw: 0.64 },
  { at: 6.1, targetId: 'blue-sneaker-reach', look: 0.92, headTilt: 16, yaw: 0.8 },
  { at: 7.35, targetId: 'trex-head', look: 0.68, headTilt: -24, yaw: 0.68 },
  { at: 13.0, targetId: 'earpiece-ping', look: -0.42, headTilt: -8, yaw: 0.34 },
  { at: 14.8, targetId: 'reem-quip', look: -0.56, headTilt: 4, yaw: 0.28 },
];

const X02_AR_HERO_ATTENTION: readonly AttentionKey[] = [
  { at: 0.0, targetId: 'gallery-enter', look: 0.35, headTilt: -4, yaw: 0.38 },
  { at: 2.4, targetId: 'red-door', look: 0.72, headTilt: -10, yaw: 0.56 },
  { at: 3.3, targetId: 'exhibit-screen', look: -0.82, headTilt: -8, yaw: -0.58 },
  { at: 10.0, targetId: 'two-stations', look: 0.48, headTilt: 0, yaw: 0.32 },
  { at: 12.1, targetId: 'watch-reem-chair', look: 0.84, headTilt: -3, yaw: 0.62 },
  { at: 19.6, targetId: 'clip-earpiece', look: 0.28, headTilt: -4, yaw: 0.35 },
];

const X02_EN_HERO_ATTENTION: readonly AttentionKey[] = [
  { at: 0.0, targetId: 'gallery-enter', look: 0.35, headTilt: -4, yaw: 0.38 },
  { at: 2.2, targetId: 'red-door', look: 0.72, headTilt: -10, yaw: 0.56 },
  { at: 3.25, targetId: 'exhibit-screen', look: -0.82, headTilt: -8, yaw: -0.58 },
  { at: 10.0, targetId: 'two-stations', look: 0.48, headTilt: 0, yaw: 0.32 },
  { at: 12.85, targetId: 'watch-reem-chair', look: 0.84, headTilt: -3, yaw: 0.62 },
  { at: 20.6, targetId: 'clip-earpiece', look: 0.28, headTilt: -4, yaw: 0.35 },
];

/**
 * Shared parameterized Xero 12 Minutes renderer — Part 1 (Shots X01..X07).
 * Every shot directly consumes its real audio-synced `anchors` AND its `<= 3.0s`
 * `actionId` beat timeline so zero stretches ever feel static or frozen.
 */
export const renderXero12ShotPart1 = (
  lang: Xero12Lang,
  shotId: string,
  t: number,
  lt: number,
  options?: Xero12ShotRenderOptions,
): React.ReactNode | null => {
  const anchors = lang === 'ar' ? XERO12_AR_ANCHORS : XERO12_EN_ANCHORS;
  const beatsMap = lang === 'ar' ? XERO12_AR_BEATS : XERO12_EN_BEATS;
  const resolved = resolveStoryBeat(lt, beatsMap[shotId] ?? []);
  const actionId = (resolved.beat as Xero12ActionBeat).actionId ?? '';
  const heroTalking = isXero12SpeakerTalking(lang, 'hero', t);
  const reemTalking = isXero12SpeakerTalking(lang, 'reem', t);
  const isAr = lang === 'ar';
  const wideScaleCheck = Boolean(options?.wideScaleCheck);

  // =========================================================================
  // X01 (AR UPGRADED 30s SAMPLE): UNIFIED WORLD SCALE, 3-PLANE PARALLAX,
  // GROUNDED BIOMECHANICS, CANONICAL T. REX HEAD+NECK, COUPLED SNIFF & EARPIECE
  // =========================================================================
  if (shotId === 'X01' && isAr) {
    const ev = anchors.X01;
    // Active opening 0.00–2.55s beat sequence (NEVER static!):
    // 0.00–1.10s: Hero scrambles urgently from left up against the red elevator door & glances UP at 00:13->00:12 flip
    const scrambleP = easeOut(clamp(lt / 1.05, 0, 1));
    // 1.20–2.10s: Hero lifts his missing-shoe right foot in panicked double-take («where's my sneaker?!»)
    const sockCheckPhase = clamp((lt - 1.18) / 0.92, 0, 1);
    const sockCheckArc = sockCheckPhase > 0 && sockCheckPhase < 1 ? Math.sin(sockCheckPhase * Math.PI) : 0;
    // 0.14–1.48s: Camera opens TIGHT on the flashing red countdown timer, then pulls dynamically out to reveal the scene!
    const openRevealP = easeInOut(clamp((lt - 0.14) / 1.38, 0, 1));

    const peekP = easeInOut(clamp((lt - (ev.peekShoe - 0.2)) / 1.85, 0, 1));
    const reachIn = easeOut(clamp((lt - ev.reach) / 1.15, 0, 1));
    const pullBackP = easeOut(clamp((lt - ev.pullBack) / 0.68, 0, 1));
    const reachAmt = reachIn * (1 - pullBackP);

    // Canonical T. rex descent synced to «وينزل خشم تي ريكس من فوق راسك» (6.85s)
    const snoutDrop = easeOut(clamp((lt - ev.snoutDrop) / 1.25, 0, 1));

    // Coupled event envelopes (single source of truth shared with AmberSoundEngine!)
    const timerPulse = evaluatePresetAmplitude(XERO12_AR_SAMPLE30_EVENTS, 'timer_tick', t);
    const distantRumbleEv = XERO12_AR_SAMPLE30_EVENTS.find((e) => e.id === 'xar30-distant-rumble');
    const distantRumbleAmp = distantRumbleEv ? evaluateEventEnvelope(distantRumbleEv, t).amplitude : 0;
    const approachEv = XERO12_AR_SAMPLE30_EVENTS.find((e) => e.id === 'xar30-approach-thud');
    const approachAmp = approachEv ? evaluateEventEnvelope(approachEv, t).amplitude : 0;
    const sniffAmp = evaluatePresetAmplitude(XERO12_AR_SAMPLE30_EVENTS, 'close_sniff_airflow', t);
    const earpiecePingAmp = evaluatePresetAmplitude(XERO12_AR_SAMPLE30_EVENTS, 'earpiece_ping', t);

    // River shockwave ripple right at 1.92s distant predator thud!
    const riverRippleP = clamp((lt - 1.92) / 1.45, 0, 1);
    // Subtle glint spark on blue sneaker right when narrator says «وفردتك الزرقا على يمينه» (~2.7s–3.9s)
    const sneakerGlintP = clamp((lt - 2.65) / 1.15, 0, 1);

    // Sustained approach shadow builds smoothly from early 2.1s telegraph right into T. rex descent
    const approachShadowAmt = clamp(
      easeOut(clamp((t - 2.05) / 1.6, 0, 1)) * 0.22 +
        easeOut(clamp((t - 3.85) / 2.2, 0, 1)) * 0.48 +
        snoutDrop * 0.35 +
        approachAmp * 0.25,
      0,
      1,
    );

    // Continuous subtle nostril breath after descent + strong coupled sniff peak at 8.28s–9.73s
    const ambientBreath = lt >= ev.snoutDrop + 0.9 ? 0.18 + Math.sin(t * 5.2) * 0.1 : 0;
    const sniffIntensity = clamp(Math.max(ambientBreath, sniffAmp), 0, 1);
    const laceFlutter = clamp(Math.max(sniffIntensity * 1.15, distantRumbleAmp * 0.55 + 0.14), 0, 1);

    const touchEarpieceP = easeInOut(clamp((lt - 11.15) / 0.55, 0, 1));
    const reemVisible = lt >= ev.reemLine;

    // Live countdown: flips 00:13 -> 00:12 at 0.16s right on «باقي اثنعشر ثانية», then 00:11 at 2.58s, 00:10 at 5.15s...
    const countdownSec =
      lt < 0.16 ? 13 : lt < 2.58 ? 12 : lt < 5.15 ? 11 : lt < 7.7 ? 10 : lt < 10.25 ? 9 : 8;

    // Grounded biomechanical crouch -> lean -> reach -> recoil with real door-frame contact!
    const groundY = 895;
    const doorLeftEdgeX = 809;
    const sneakerPos = { x: 1232, y: 874 };
    const reachSolved = solveGroundedReach({
      plantedFootX: wideScaleCheck ? 688 : lerp(552, 688, scrambleP),
      groundY,
      scale: 0.96,
      facing: 1,
      peekAmt: peekP,
      reachAmt,
      recoilAmt: pullBackP,
      reachTarget: { x: 958, y: 818 }, // realistic forward reach across lower red door toward sneaker
      braceTarget: { x: doorLeftEdgeX + 4, y: 696 }, // far palm bracing red elevator frame!
    });

    // Opening 0.00–1.05s scrambling stride + 1.18–2.10s bare-sock lift double-take!
    const scrambleWalkOsc = !wideScaleCheck && lt < 1.08 ? Math.sin(lt * 14.5) * (1 - scrambleP * 0.85) : 0;
    const scrambleLegL =
      Math.abs(scrambleWalkOsc) > 0.02
        ? { a: reachSolved.legL.a + scrambleWalkOsc * 28, b: reachSolved.legL.b - Math.abs(scrambleWalkOsc) * 20 }
        : sockCheckArc > 0.02
          ? { a: lerp(reachSolved.legL.a, 46, sockCheckArc), b: lerp(reachSolved.legL.b, -68, sockCheckArc) }
          : reachSolved.legL;
    const scrambleLegR =
      Math.abs(scrambleWalkOsc) > 0.02
        ? { a: reachSolved.legR.a - scrambleWalkOsc * 26, b: reachSolved.legR.b - Math.abs(scrambleWalkOsc) * 16 }
        : reachSolved.legR;

    // Decoupled attention targeting (eyes -> head -> yaw independent of camera!)
    const attn = resolveAttentionTarget(lt, X01_AR_ATTENTION_KEYS, 0.24);
    const headShake = reemVisible ? Math.sin((lt - ev.reemLine) * 8.5) * 4.5 : 0;

    // When earpiece pings at 11.15s, solve left arm via 2-bone IK directly up to Hero's ear!
    const heroX = reachSolved.x + (reemVisible ? Math.sin(lt * 3.4) * 2.5 : 0);
    const heroY = reachSolved.y - Math.abs(scrambleWalkOsc) * 10 - sockCheckArc * 4;
    const heroTilt =
      reachSolved.tilt +
      (!wideScaleCheck && lt < 1.05 ? (1 - scrambleP) * 14 : 0) +
      sockCheckArc * 10 +
      (reemVisible ? -3 : 0);
    const earWorldX = heroX + Math.sin((heroTilt * Math.PI) / 180) * 142 - 18;
    const earWorldY = heroY - Math.cos((heroTilt * Math.PI) / 180) * 142 - 8;

    const shoulderL = estimateShoulderWorld(
      { x: heroX, y: heroY, scale: 0.96, facing: 1, tilt: heroTilt },
      'L',
    );
    const earTouchAngles = solveArmTowardPoint(shoulderL, { x: earWorldX, y: earWorldY }, 0.96, 1);
    const baseArmL =
      Math.abs(scrambleWalkOsc) > 0.02
        ? { a: reachSolved.armL.a - scrambleWalkOsc * 36, b: 48 }
        : sockCheckArc > 0.02
          ? { a: lerp(reachSolved.armL.a, 42, sockCheckArc), b: lerp(reachSolved.armL.b, 64, sockCheckArc) }
          : reachSolved.armL;
    const armL =
      touchEarpieceP > 0.04
        ? {
            a: lerp(baseArmL.a, earTouchAngles.a, touchEarpieceP),
            b: lerp(baseArmL.b, earTouchAngles.b, touchEarpieceP),
          }
        : baseArmL;

    // Motivated 3-plane camera choreography:
    // Opens TIGHT on the flashing red 00:13->00:12 countdown header, pulls smoothly out to reveal Hero + Red Door + Sneaker!
    const baseCx =
      lerp(948, 995, peekP) +
      reachAmt * 22 -
      snoutDrop * 12 +
      pullBackP * 8 +
      (reemVisible ? -14 : 0);
    const baseCy = lerp(522, 558, peekP) + snoutDrop * 14 - pullBackP * 8;
    const baseZoom = 1.02 + peekP * 0.04 + reachAmt * 0.03 + snoutDrop * 0.035 - pullBackP * 0.025;

    const camCx = wideScaleCheck ? 1280 : lerp(935, baseCx, openRevealP);
    const camCy = wideScaleCheck ? 550 : lerp(442, baseCy, openRevealP);
    const camZoom = wideScaleCheck ? 0.56 : lerp(1.62, baseZoom, openRevealP);

    // Subtle heavy weight-shift settle shake when distant tremor (1.92s) or close predator thuds
    const thudShakeY =
      (approachAmp > 0.1 ? Math.sin(t * 36) * approachAmp * 3.2 : 0) +
      (distantRumbleAmp > 0.08 ? Math.sin(t * 32) * distantRumbleAmp * 2.4 : 0);

    // Hero stays behind the door's front left edge when recoiled into cover, and leans in front while reaching!
    const heroBehindDoorCover = pullBackP > 0.45 && !wideScaleCheck;

    const heroNode = (
      <g data-prop="hero-grounded-actor" data-attention={attn.targetId}>
        <ContactShadow x={heroX - 8} groundY={groundY} rx={48} ry={10} lightDirX={-0.35} castLength={22} opacity={0.34} />
        <Actor
          look={XERO12_LOOKS.heroWetSock}
          pose={{
            ...basePose,
            x: heroX,
            y: heroY,
            scale: 0.96,
            facing: 1,
            yaw: attn.yaw,
            tilt: heroTilt,
            headTilt: attn.headTilt + headShake,
            look: attn.look,
            expr: reemVisible
              ? 'worried'
              : snoutDrop > 0.2 || sockCheckArc > 0.35
                ? 'shock'
                : reachAmt > 0.25
                  ? 'determined'
                  : 'worried',
            blink: autoBlink(t, 3.9),
            armL,
            armR: reachSolved.armR,
            legL: scrambleLegL,
            legR: scrambleLegR,
            groundY,
          }}
        />
        <EarpieceProp
          x={earWorldX}
          y={earWorldY}
          scale={0.74}
          soundPulse={clamp(
            Math.max(
              earpiecePingAmp,
              reemVisible ? 0.55 + Math.abs(Math.sin(t * 14)) * 0.4 : 0,
            ),
            0,
            1,
          )}
        />
      </g>
    );

    return (
      <g
        data-shot="X01"
        data-action={actionId}
        data-sample30="ar"
        data-wide-scale-check={wideScaleCheck ? '1' : '0'}
      >
        <ParallaxStageCamera
          camera={{
            cx: camCx,
            cy: camCy,
            zoom: camZoom,
            shakeY: thudShakeY,
            bgParallax: wideScaleCheck ? 1.0 : 0.76,
            fgParallax: wideScaleCheck ? 1.0 : 1.16,
          }}
          background={<RiverbankSet t={t} showKickRock={false} layerMode="bg-only" />}
          midground={
            <g>
              <RiverbankSet
                t={t}
                showKickRock={false}
                layerMode="mid-only"
                approachShadowAmt={wideScaleCheck ? 0.45 : approachShadowAmt}
                sniffAirflowAmt={sniffIntensity}
                windRustleAmt={0.42}
              />

              {/* Expanding concentric water tremor ripples on the riverbank at 1.92s distant predator thud! */}
              {riverRippleP > 0.01 && riverRippleP < 0.99 ? (
                <g data-prop="river-tremor-ripples" pointerEvents="none" opacity={(1 - riverRippleP) * 0.85}>
                  <ellipse
                    cx={1490}
                    cy={712}
                    rx={28 + riverRippleP * 175}
                    ry={7 + riverRippleP * 26}
                    fill="none"
                    stroke="#E8F9FF"
                    strokeWidth={3.5 * (1 - riverRippleP * 0.5)}
                  />
                  <ellipse
                    cx={1490}
                    cy={712}
                    rx={12 + Math.max(0, riverRippleP - 0.18) * 140}
                    ry={4 + Math.max(0, riverRippleP - 0.18) * 20}
                    fill="none"
                    stroke="#BDEEFF"
                    strokeWidth={2.5}
                    opacity={0.75}
                  />
                </g>
              ) : null}

              {/* When recoiled behind cover, Hero tucks partially behind the red door's left frame (declarative occlusion!) */}
              {heroBehindDoorCover ? (
                <OccludedMaskRegion
                  id="x01-hero-door-cover"
                  clipRect={{ x: -200, y: 0, width: doorLeftEdgeX + 206, height: 1120 }}
                >
                  {heroNode}
                </OccludedMaskRegion>
              ) : null}

              {/* Center standalone Red Elevator Door (2.25m = 465px canonical height!) */}
              <RedElevatorDoor
                x={960}
                groundY={groundY}
                scale={1.0}
                openAmt={0}
                timerText={`00:${String(countdownSec).padStart(2, '0')}`}
                lampBlink={Math.max(timerPulse * 0.85, lt < 0.65 ? 0.65 : 0)}
                standalone
              />

              {/* Crisp crimson LED pulse glow centered directly over the countdown LED box whenever digits flip */}
              {timerPulse > 0.06 ? (
                <g data-prop="timer-led-flash" pointerEvents="none" opacity={clamp(timerPulse * 0.72, 0, 0.72)}>
                  <rect
                    x={888}
                    y={386}
                    width={144}
                    height={36}
                    rx={6}
                    fill="none"
                    stroke="#FF6352"
                    strokeWidth={3.5}
                  />
                  <ellipse cx={960} cy={404} rx={88} ry={22} fill="#FF4B3A" opacity={0.28} />
                </g>
              ) : null}

              {/* Blue Sneaker on RIGHT of Red Door — grounded ContactShadow + loose lace lifting in sniff airflow! */}
              <ContactShadow x={sneakerPos.x} groundY={groundY - 2} rx={42} ry={8} lightDirX={-0.4} castLength={14} opacity={0.36} />
              <BlueSneakerProp
                x={sneakerPos.x}
                y={sneakerPos.y}
                scale={1.04}
                wet
                looseLace
                laceLift={sniffIntensity * 0.34}
                laceFlutter={laceFlutter}
                t={t}
              />

              {/* Brief visual glint spark on the blue sneaker right as «وفردتك الزرقا على يمينه» lands (2.65s–3.8s) */}
              {sneakerGlintP > 0.02 && sneakerGlintP < 0.98 ? (
                <g
                  data-prop="sneaker-glint"
                  transform={`translate(${sneakerPos.x + 12}, ${sneakerPos.y - 26}) scale(${Math.sin(sneakerGlintP * Math.PI) * 1.15})`}
                  opacity={Math.sin(sneakerGlintP * Math.PI) * 0.92}
                  pointerEvents="none"
                >
                  <path d="M 0 -22 L 4 -4 L 22 0 L 4 4 L 0 22 L -4 4 L -22 0 L -4 -4 Z" fill="#FFFDF0" />
                  <circle cx={0} cy={0} r={5} fill="#8FE3FF" />
                </g>
              ) : null}

              {/* When peeking/reaching, Hero's body & reaching arm overlap cleanly in front of door edge */}
              {!heroBehindDoorCover ? heroNode : null}

              {/* Canonical World-Scale Articulated T. rex (305px / 1.48m skull + pitched theropod body & muscular neck!) */}
              {wideScaleCheck || snoutDrop > 0.01 ? (
                <TRexArticulated
                  mode={wideScaleCheck ? 'full-wide-check' : 'head-neck-descend'}
                  groundX={1695}
                  groundY={groundY}
                  descendAmt={wideScaleCheck ? Math.max(0.95, snoutDrop) : snoutDrop}
                  inhaleAmt={wideScaleCheck ? 0.55 : sniffIntensity}
                  t={t}
                  perspectiveScale={1.0}
                  targetPos={sneakerPos}
                />
              ) : null}

              {/* Optional metric scale ruler overlay ONLY in Wide Scale Reference Proof mode */}
              {wideScaleCheck ? (
                <g data-prop="world-scale-ruler" opacity={0.9}>
                  <line x1={380} y1={groundY} x2={380} y2={groundY - metersToPx(4)} stroke="#F5C45E" strokeWidth={4} />
                  {[0, 1, 2, 3, 4].map((m) => {
                    const ry = groundY - metersToPx(m);
                    return (
                      <g key={m}>
                        <line x1={362} y1={ry} x2={410} y2={ry} stroke="#F5C45E" strokeWidth={3.5} />
                        <line
                          x1={410}
                          y1={ry}
                          x2={2350}
                          y2={ry}
                          stroke="#F5C45E"
                          strokeWidth={1.6}
                          strokeDasharray="10 12"
                          opacity={0.32}
                        />
                        <text
                          x={348}
                          y={ry + 6}
                          textAnchor="end"
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                          fontSize={24}
                          fontWeight={800}
                          fill="#FFE196"
                        >
                          {m}m
                        </text>
                      </g>
                    );
                  })}
                  <rect x={540} y={-20} width={1480} height={62} rx={12} fill="#0F111A" opacity={0.88} stroke="#F5C45E" strokeWidth={2.5} />
                  <text
                    x={1280}
                    y={19}
                    textAnchor="middle"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    fontSize={24}
                    fontWeight={800}
                    fill="#F7F1E6"
                  >
                    WORLD SCALE PROOF (206 px/m): Hero 1.75m · Door 2.25m · T. rex Skull 1.48m (305px)
                  </text>
                </g>
              ) : null}
            </g>
          }
          foreground={wideScaleCheck ? null : <RiverbankForegroundOverlay t={t} />}
        />

        {/* Reem earpiece inset top-left (strictly clear of T. rex on right & subtitles at bottom) */}
        {reemVisible && !wideScaleCheck ? (
          <ReemEarpieceInset lang={lang} t={t} x={58} y={54} talking={reemTalking} />
        ) : null}
      </g>
    );
  }

  // =========================================================================
  // X01 (EN UPGRADED — INDEPENDENTLY DIRECTED & TIMED TO ENGLISH RECORDING)
  // Uses the exact same canonical WORLD_SCALE (206 px/m), 3-plane parallax,
  // grounded biomechanics, articulated T. rex & coupled EN spatial events!
  // =========================================================================
  if (shotId === 'X01') {
    const ev = anchors.X01;
    const scrambleP = easeOut(clamp(lt / 1.08, 0, 1));
    const sockCheckPhase = clamp((lt - 1.22) / 0.92, 0, 1);
    const sockCheckArc = sockCheckPhase > 0 && sockCheckPhase < 1 ? Math.sin(sockCheckPhase * Math.PI) : 0;
    const openRevealP = easeInOut(clamp((lt - 0.14) / 1.42, 0, 1));

    const peekP = easeInOut(clamp((lt - (ev.peekShoe - 0.15)) / 2.2, 0, 1));
    const reachIn = easeOut(clamp((lt - ev.reach) / 1.05, 0, 1));
    const pullBackP = easeOut(clamp((lt - ev.pullBack) / 0.68, 0, 1));
    const reachAmt = reachIn * (1 - pullBackP);

    const snoutDrop = easeOut(clamp((lt - ev.snoutDrop) / 1.28, 0, 1));

    const timerPulse = evaluatePresetAmplitude(XERO12_EN_OPENING_EVENTS, 'timer_tick', t);
    const distantRumbleEv = XERO12_EN_OPENING_EVENTS.find((e) => e.id === 'xen-distant-rumble');
    const distantRumbleAmp = distantRumbleEv ? evaluateEventEnvelope(distantRumbleEv, t).amplitude : 0;
    const approachEv = XERO12_EN_OPENING_EVENTS.find((e) => e.id === 'xen-approach-thud');
    const approachAmp = approachEv ? evaluateEventEnvelope(approachEv, t).amplitude : 0;
    const sniffAmp = evaluatePresetAmplitude(XERO12_EN_OPENING_EVENTS, 'close_sniff_airflow', t);
    const earpiecePingAmp = evaluatePresetAmplitude(XERO12_EN_OPENING_EVENTS, 'earpiece_ping', t);

    const riverRippleP = clamp((lt - 2.02) / 1.45, 0, 1);
    const sneakerGlintP = clamp((lt - 2.55) / 1.25, 0, 1);

    const approachShadowAmt = clamp(
      easeOut(clamp((t - 2.15) / 1.7, 0, 1)) * 0.22 +
        easeOut(clamp((t - 4.35) / 2.3, 0, 1)) * 0.48 +
        snoutDrop * 0.35 +
        approachAmp * 0.25,
      0,
      1,
    );

    const ambientBreath = lt >= ev.snoutDrop + 0.9 ? 0.18 + Math.sin(t * 5.2) * 0.1 : 0;
    const sniffIntensity = clamp(Math.max(ambientBreath, sniffAmp), 0, 1);
    const laceFlutter = clamp(Math.max(sniffIntensity * 1.15, distantRumbleAmp * 0.55 + 0.14), 0, 1);

    const touchEarpieceP = easeInOut(clamp((lt - 13.1) / 0.55, 0, 1));
    const reemVisible = lt >= ev.reemLine;

    // Live EN countdown ticks cleanly across the 17.75s English cold open (00:13 -> 00:12 -> ... -> 00:07)
    const countdownSec =
      lt < 0.16 ? 13 : lt < 2.65 ? 12 : lt < 5.4 ? 11 : lt < 8.4 ? 10 : lt < 11.4 ? 9 : lt < 14.5 ? 8 : 7;

    const groundY = 895;
    const doorLeftEdgeX = 809;
    const sneakerPos = { x: 1232, y: 874 };
    const reachSolved = solveGroundedReach({
      plantedFootX: wideScaleCheck ? 688 : lerp(552, 688, scrambleP),
      groundY,
      scale: 0.96,
      facing: 1,
      peekAmt: peekP,
      reachAmt,
      recoilAmt: pullBackP,
      reachTarget: { x: 958, y: 818 },
      braceTarget: { x: doorLeftEdgeX + 4, y: 696 },
    });

    const scrambleWalkOsc = !wideScaleCheck && lt < 1.1 ? Math.sin(lt * 14.5) * (1 - scrambleP * 0.85) : 0;
    const scrambleLegL =
      Math.abs(scrambleWalkOsc) > 0.02
        ? { a: reachSolved.legL.a + scrambleWalkOsc * 28, b: reachSolved.legL.b - Math.abs(scrambleWalkOsc) * 20 }
        : sockCheckArc > 0.02
          ? { a: lerp(reachSolved.legL.a, 46, sockCheckArc), b: lerp(reachSolved.legL.b, -68, sockCheckArc) }
          : reachSolved.legL;
    const scrambleLegR =
      Math.abs(scrambleWalkOsc) > 0.02
        ? { a: reachSolved.legR.a - scrambleWalkOsc * 26, b: reachSolved.legR.b - Math.abs(scrambleWalkOsc) * 16 }
        : reachSolved.legR;

    const attn = resolveAttentionTarget(lt, X01_EN_ATTENTION_KEYS, 0.24);
    const headShake = reemVisible ? Math.sin((lt - ev.reemLine) * 8.5) * 4.5 : 0;

    const heroX = reachSolved.x + (reemVisible ? Math.sin(lt * 3.4) * 2.5 : 0);
    const heroY = reachSolved.y - Math.abs(scrambleWalkOsc) * 10 - sockCheckArc * 4;
    const heroTilt =
      reachSolved.tilt +
      (!wideScaleCheck && lt < 1.08 ? (1 - scrambleP) * 14 : 0) +
      sockCheckArc * 10 +
      (reemVisible ? -3 : 0);
    const earWorldX = heroX + Math.sin((heroTilt * Math.PI) / 180) * 142 - 18;
    const earWorldY = heroY - Math.cos((heroTilt * Math.PI) / 180) * 142 - 8;

    const shoulderL = estimateShoulderWorld(
      { x: heroX, y: heroY, scale: 0.96, facing: 1, tilt: heroTilt },
      'L',
    );
    const earTouchAngles = solveArmTowardPoint(shoulderL, { x: earWorldX, y: earWorldY }, 0.96, 1);
    const baseArmL =
      Math.abs(scrambleWalkOsc) > 0.02
        ? { a: reachSolved.armL.a - scrambleWalkOsc * 36, b: 48 }
        : sockCheckArc > 0.02
          ? { a: lerp(reachSolved.armL.a, 42, sockCheckArc), b: lerp(reachSolved.armL.b, 64, sockCheckArc) }
          : reachSolved.armL;
    const armL =
      touchEarpieceP > 0.04
        ? {
            a: lerp(baseArmL.a, earTouchAngles.a, touchEarpieceP),
            b: lerp(baseArmL.b, earTouchAngles.b, touchEarpieceP),
          }
        : baseArmL;

    // English-directed camera choreography: tight timer open -> wide reveal -> favor sneaker on EN beat -> push on T. rex sniff -> settle for Reem punchline
    const baseCx =
      lerp(948, 1008, peekP) +
      reachAmt * 26 -
      snoutDrop * 16 +
      pullBackP * 10 +
      (reemVisible ? -18 : 0);
    const baseCy = lerp(522, 562, peekP) + snoutDrop * 12 - pullBackP * 8;
    const baseZoom = 1.02 + peekP * 0.045 + reachAmt * 0.035 + snoutDrop * 0.04 - pullBackP * 0.03;

    const camCx = wideScaleCheck ? 1280 : lerp(935, baseCx, openRevealP);
    const camCy = wideScaleCheck ? 550 : lerp(442, baseCy, openRevealP);
    const camZoom = wideScaleCheck ? 0.56 : lerp(1.62, baseZoom, openRevealP);

    const thudShakeY =
      (approachAmp > 0.1 ? Math.sin(t * 36) * approachAmp * 3.2 : 0) +
      (distantRumbleAmp > 0.08 ? Math.sin(t * 32) * distantRumbleAmp * 2.4 : 0);

    const heroBehindDoorCover = pullBackP > 0.45 && !wideScaleCheck;

    const heroNode = (
      <g data-prop="hero-grounded-actor" data-attention={attn.targetId}>
        <ContactShadow x={heroX - 8} groundY={groundY} rx={48} ry={10} lightDirX={-0.35} castLength={22} opacity={0.34} />
        <Actor
          look={XERO12_LOOKS.heroWetSock}
          pose={{
            ...basePose,
            x: heroX,
            y: heroY,
            scale: 0.96,
            facing: 1,
            yaw: attn.yaw,
            tilt: heroTilt,
            headTilt: attn.headTilt + headShake,
            look: attn.look,
            expr: reemVisible
              ? 'worried'
              : snoutDrop > 0.2 || sockCheckArc > 0.35
                ? 'shock'
                : reachAmt > 0.25
                  ? 'determined'
                  : 'worried',
            blink: autoBlink(t, 3.9),
            armL,
            armR: reachSolved.armR,
            legL: scrambleLegL,
            legR: scrambleLegR,
            groundY,
          }}
        />
        <EarpieceProp
          x={earWorldX}
          y={earWorldY}
          scale={0.74}
          soundPulse={clamp(
            Math.max(
              earpiecePingAmp,
              reemVisible ? 0.55 + Math.abs(Math.sin(t * 14)) * 0.4 : 0,
            ),
            0,
            1,
          )}
        />
      </g>
    );

    return (
      <g
        data-shot="X01"
        data-action={actionId}
        data-lang="en"
        data-wide-scale-check={wideScaleCheck ? '1' : '0'}
      >
        <ParallaxStageCamera
          camera={{
            cx: camCx,
            cy: camCy,
            zoom: camZoom,
            shakeY: thudShakeY,
            bgParallax: wideScaleCheck ? 1.0 : 0.76,
            fgParallax: wideScaleCheck ? 1.0 : 1.16,
          }}
          background={<RiverbankSet t={t} showKickRock={false} layerMode="bg-only" />}
          midground={
            <g>
              <RiverbankSet
                t={t}
                showKickRock={false}
                layerMode="mid-only"
                approachShadowAmt={wideScaleCheck ? 0.45 : approachShadowAmt}
                sniffAirflowAmt={sniffIntensity}
                windRustleAmt={0.42}
              />

              {riverRippleP > 0.01 && riverRippleP < 0.99 ? (
                <g data-prop="river-tremor-ripples" pointerEvents="none" opacity={(1 - riverRippleP) * 0.85}>
                  <ellipse
                    cx={1490}
                    cy={712}
                    rx={28 + riverRippleP * 175}
                    ry={7 + riverRippleP * 26}
                    fill="none"
                    stroke="#E8F9FF"
                    strokeWidth={3.5 * (1 - riverRippleP * 0.5)}
                  />
                  <ellipse
                    cx={1490}
                    cy={712}
                    rx={12 + Math.max(0, riverRippleP - 0.18) * 140}
                    ry={4 + Math.max(0, riverRippleP - 0.18) * 20}
                    fill="none"
                    stroke="#BDEEFF"
                    strokeWidth={2.5}
                    opacity={0.75}
                  />
                </g>
              ) : null}

              {heroBehindDoorCover ? (
                <OccludedMaskRegion
                  id="x01-en-hero-door-cover"
                  clipRect={{ x: -200, y: 0, width: doorLeftEdgeX + 206, height: 1120 }}
                >
                  {heroNode}
                </OccludedMaskRegion>
              ) : null}

              <RedElevatorDoor
                x={960}
                groundY={groundY}
                scale={1.0}
                openAmt={0}
                timerText={`00:${String(countdownSec).padStart(2, '0')}`}
                lampBlink={Math.max(timerPulse * 0.85, lt < 0.65 ? 0.65 : 0)}
                standalone
              />

              {timerPulse > 0.06 ? (
                <g data-prop="timer-led-flash" pointerEvents="none" opacity={clamp(timerPulse * 0.72, 0, 0.72)}>
                  <rect
                    x={888}
                    y={386}
                    width={144}
                    height={36}
                    rx={6}
                    fill="none"
                    stroke="#FF6352"
                    strokeWidth={3.5}
                  />
                  <ellipse cx={960} cy={404} rx={88} ry={22} fill="#FF4B3A" opacity={0.28} />
                </g>
              ) : null}

              <ContactShadow x={sneakerPos.x} groundY={groundY - 2} rx={42} ry={8} lightDirX={-0.4} castLength={14} opacity={0.36} />
              <BlueSneakerProp
                x={sneakerPos.x}
                y={sneakerPos.y}
                scale={1.04}
                wet
                looseLace
                laceLift={sniffIntensity * 0.34}
                laceFlutter={laceFlutter}
                t={t}
              />

              {sneakerGlintP > 0.02 && sneakerGlintP < 0.98 ? (
                <g
                  data-prop="sneaker-glint"
                  transform={`translate(${sneakerPos.x + 12}, ${sneakerPos.y - 26}) scale(${Math.sin(sneakerGlintP * Math.PI) * 1.15})`}
                  opacity={Math.sin(sneakerGlintP * Math.PI) * 0.92}
                  pointerEvents="none"
                >
                  <path d="M 0 -22 L 4 -4 L 22 0 L 4 4 L 0 22 L -4 4 L -22 0 L -4 -4 Z" fill="#FFFDF0" />
                  <circle cx={0} cy={0} r={5} fill="#8FE3FF" />
                </g>
              ) : null}

              {!heroBehindDoorCover ? heroNode : null}

              {wideScaleCheck || snoutDrop > 0.01 ? (
                <TRexArticulated
                  mode={wideScaleCheck ? 'full-wide-check' : 'head-neck-descend'}
                  groundX={1695}
                  groundY={groundY}
                  descendAmt={wideScaleCheck ? Math.max(0.95, snoutDrop) : snoutDrop}
                  inhaleAmt={wideScaleCheck ? 0.55 : sniffIntensity}
                  t={t}
                  perspectiveScale={1.0}
                  targetPos={sneakerPos}
                />
              ) : null}

              {wideScaleCheck ? (
                <g data-prop="world-scale-ruler" opacity={0.9}>
                  <line x1={380} y1={groundY} x2={380} y2={groundY - metersToPx(4)} stroke="#F5C45E" strokeWidth={4} />
                  {[0, 1, 2, 3, 4].map((m) => {
                    const ry = groundY - metersToPx(m);
                    return (
                      <g key={m}>
                        <line x1={362} y1={ry} x2={410} y2={ry} stroke="#F5C45E" strokeWidth={3.5} />
                        <line
                          x1={410}
                          y1={ry}
                          x2={2350}
                          y2={ry}
                          stroke="#F5C45E"
                          strokeWidth={1.6}
                          strokeDasharray="10 12"
                          opacity={0.32}
                        />
                        <text
                          x={348}
                          y={ry + 6}
                          textAnchor="end"
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                          fontSize={24}
                          fontWeight={800}
                          fill="#FFE196"
                        >
                          {m}m
                        </text>
                      </g>
                    );
                  })}
                  <rect x={540} y={-20} width={1480} height={62} rx={12} fill="#0F111A" opacity={0.88} stroke="#F5C45E" strokeWidth={2.5} />
                  <text
                    x={1280}
                    y={19}
                    textAnchor="middle"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    fontSize={24}
                    fontWeight={800}
                    fill="#F7F1E6"
                  >
                    WORLD SCALE PROOF (206 px/m): Hero 1.75m · Door 2.25m · T. rex Skull 1.48m (305px)
                  </text>
                </g>
              ) : null}
            </g>
          }
          foreground={wideScaleCheck ? null : <RiverbankForegroundOverlay t={t} />}
        />

        {reemVisible && !wideScaleCheck ? (
          <ReemEarpieceInset lang={lang} t={t} x={58} y={54} talking={reemTalking} />
        ) : null}
      </g>
    );
  }

  // =========================================================================
  // X02 (AR UPGRADED 30s SAMPLE): 3-PLANE PARALLAX GALLERY, FEATHERED LIGHTING,
  // LOCALIZED EXHIBIT SCREEN, TWO-STATION CLARITY & REEM CLAIMING CHAIR/MIC
  // =========================================================================
  if (shotId === 'X02' && isAr) {
    const ev = anchors.X02;
    const arriveP = easeOut(clamp(lt / 2.1, 0, 1));
    const pointP =
      easeInOut(clamp((lt - 2.2) / 0.75, 0, 1)) * (1 - clamp((lt - ev.signFocus) / 0.7, 0, 1));
    const signFocus =
      easeInOut(clamp((lt - ev.signFocus) / 1.15, 0, 1)) *
      (1 - easeInOut(clamp((lt - ev.layoutSplit) / 1.05, 0, 1)));

    const uiChimeAmp = evaluatePresetAmplitude(XERO12_AR_SAMPLE30_EVENTS, 'ui_screen_chime', t);
    const micClickAmp = evaluatePresetAmplitude(XERO12_AR_SAMPLE30_EVENTS, 'earpiece_ping', t);
    const diagramGlow =
      lt >= ev.signFocus + 2.8 && lt < ev.layoutSplit
        ? clamp(0.42 + uiChimeAmp * 0.55 + Math.sin(t * 6) * 0.16, 0, 1)
        : 0;

    const reemWalkP = easeInOut(
      clamp((lt - ev.reemWalk) / Math.max(1.2, ev.reemChair - ev.reemWalk), 0, 1),
    );
    const reemSeated = lt >= ev.reemChair;
    const micTouchAmt = reemSeated
      ? clamp(easeOut(clamp((lt - ev.reemChair) / 0.45, 0, 1)) + micClickAmp * 0.35, 0, 1)
      : 0;
    const chairHighlight =
      lt >= ev.layoutSplit + 1.2 && lt < ev.putEarpiece
        ? clamp(easeOut(clamp((lt - (ev.layoutSplit + 1.2)) / 0.8, 0, 1)), 0, 1)
        : 0;

    const reemWaveP = lt >= ev.reemChair + 2.2 && lt < ev.stepIn ? 1 : 0;
    const putEarpieceP = easeInOut(clamp((lt - ev.putEarpiece) / 0.75, 0, 1));
    const stepInP = easeInOut(clamp((lt - ev.stepIn) / 1.45, 0, 1));
    const doorOpen =
      lt >= ev.putEarpiece - 0.45
        ? clamp((lt - (ev.putEarpiece - 0.45)) / 0.7, 0, 1) *
          (1 - clamp((lt - (ev.stepIn + 1.25)) / 0.65, 0, 1))
        : 0;

    // Motivated 3-plane parallax camera: wide gallery -> exhibit screen -> clean two-station wide -> Reem chair favor
    const chairFavor = reemSeated && putEarpieceP < 0.2
      ? easeOut(clamp((lt - ev.reemChair) / 0.85, 0, 1))
      : 0;
    const camCx =
      lerp(960, 725, signFocus) +
      chairFavor * 185 +
      stepInP * 10;
    const camCy = lerp(540, 520, signFocus) + chairFavor * 14;
    const camZoom =
      lerp(1.0, 1.22, signFocus) +
      chairFavor * 0.08 +
      stepInP * 0.1;

    const heroBaseX = lerp(675, 792, arriveP);
    const heroX = lerp(heroBaseX, 960, stepInP);
    const heroInCabin = stepInP > 0.76;
    const reemX = lerp(1118, 1468, reemWalkP);
    const isSplitting = lt >= ev.layoutSplit && lt < ev.reemWalk;
    const heroAttn = resolveAttentionTarget(lt, X02_AR_HERO_ATTENTION, 0.3);

    // IK arm pointing cleanly at the Red Elevator Door when narrator says «شفتوا باب مصعد أحمر»
    const heroShoulderR = estimateShoulderWorld(
      { x: heroX, y: 836 - 134 * 0.95, scale: 0.95, facing: 1, tilt: 0 },
      'R',
    );
    const pointAtDoorArm = solveArmTowardPoint(heroShoulderR, { x: 960, y: 560 }, 0.95, 1);

    return (
      <g data-shot="X02" data-action={actionId} data-sample30="ar">
        <ParallaxStageCamera
          camera={{
            cx: camCx,
            cy: camCy,
            zoom: camZoom,
            bgParallax: 0.78,
            fgParallax: 1.15,
          }}
          background={<MuseumHallSet lang="ar" layerMode="bg-only" featheredLighting t={t} />}
          midground={
            <g>
              <MuseumHallSet
                lang="ar"
                layerMode="mid-only"
                showControlDesk
                reemAtDesk={reemSeated}
                reemTalking={reemTalking || reemWaveP > 0}
                reemLaughing={reemWaveP > 0}
                chairHighlight={chairHighlight}
                micTouchAmt={micTouchAmt}
                signStyle="museum-curated"
                t={t}
              />

              {/* Subtle muted-burgundy highlight frame around «١٢ دقيقة» card synced to ui_screen_chime */}
              {diagramGlow > 0.05 ? (
                <rect
                  x={386}
                  y={468}
                  width={268}
                  height={110}
                  rx={9}
                  fill="none"
                  stroke="#B8525B"
                  strokeWidth={3.5}
                  opacity={diagramGlow * 0.85}
                  data-prop="sign-rule-highlight"
                />
              ) : null}

              {/* Red Elevator Door built into center museum wall */}
              <RedElevatorDoor
                x={960}
                groundY={830}
                scale={1.0}
                openAmt={doorOpen}
                timerText="12:00"
                standalone={false}
                childrenInside={
                  heroInCabin ? (
                    <Actor
                      look={XERO12_LOOKS.hero}
                      pose={idlePose(0, -4, 0.92, 1, t, {
                        yaw: 0.12,
                        expr: 'calmSmile',
                        armL: { a: 18, b: 36 },
                      })}
                    />
                  ) : null
                }
              />

              {/* Reem: enters gallery -> eyes operator chair -> strides across -> sits & pulls mic! */}
              {!reemSeated ? (
                <g data-prop="reem-museum-actor">
                  <ContactShadow x={reemWalkP > 0.02 ? reemX : lerp(1220, 1118, arriveP)} groundY={834} rx={36} ry={8} opacity={0.3} />
                  <Actor
                    look={XERO12_LOOKS.reem}
                    pose={
                      reemWalkP > 0.02
                        ? walkPose(reemX, 834, 0.92, 1, {
                            expr: 'smug',
                            blink: autoBlink(t, 3.8),
                          })
                        : arriveP < 0.95
                          ? walkPose(lerp(1220, 1118, arriveP), 834, 0.92, -1, {
                              expr: 'calmSmile',
                              blink: autoBlink(t, 3.8),
                            })
                          : idlePose(1118, 834, 0.92, lt >= ev.signFocus + 4.4 ? 1 : -1, t, {
                              expr: lt >= ev.signFocus + 4.4 ? 'smug' : 'calmSmile',
                              headTilt: lt >= ev.signFocus + 4.4 ? -6 : 3,
                              look: lt >= ev.signFocus + 4.4 ? 0.82 : -0.68,
                              armL: lt >= ev.signFocus + 4.4 ? { a: 34, b: 48 } : { a: -4, b: 14 },
                            })
                    }
                  />
                </g>
              ) : null}

              {/* Hero: enters -> points at red door -> reads sign -> gestures two stations -> watches Reem claim chair */}
              {!heroInCabin ? (
                <g data-prop="hero-museum-actor" data-attention={heroAttn.targetId}>
                  <ContactShadow x={heroX} groundY={836} rx={38} ry={8} opacity={0.3} />
                  <Actor
                    look={XERO12_LOOKS.hero}
                    pose={
                      stepInP > 0.04
                        ? walkPose(heroX, 836, 0.95, 1, {
                            expr: 'calmSmile',
                            blink: autoBlink(t, 4.0),
                          })
                        : arriveP < 0.96
                          ? walkPose(heroBaseX, 836, 0.95, 1, {
                              expr: 'neutral',
                              blink: autoBlink(t, 4.0),
                            })
                          : idlePose(heroX, 836, 0.95, signFocus > 0.35 ? -1 : 1, t, {
                              expr:
                                putEarpieceP > 0.2
                                  ? 'calmSmile'
                                  : reemWalkP > 0.2
                                    ? 'oops'
                                    : isSplitting
                                      ? 'determined'
                                      : 'neutral',
                              tilt: signFocus > 0.35 ? -6 : isSplitting ? 5 : 0,
                              headTilt: heroAttn.headTilt,
                              look: heroAttn.look,
                              yaw: heroAttn.yaw,
                              armL:
                                putEarpieceP > 0.1
                                  ? { a: lerp(12, 42, putEarpieceP), b: lerp(24, 98, putEarpieceP) }
                                  : isSplitting
                                    ? { a: 48, b: 22 }
                                    : { a: -5, b: 12 },
                              armR:
                                pointP > 0.1
                                  ? {
                                      a: lerp(10, pointAtDoorArm.a, pointP),
                                      b: lerp(18, pointAtDoorArm.b, pointP),
                                    }
                                  : isSplitting
                                    ? { a: -38, b: 32 }
                                    : { a: 8, b: 14 },
                            })
                    }
                  />
                </g>
              ) : null}

              {/* Earpiece clipping onto Hero's ear right on cue */}
              {putEarpieceP > 0.15 && !heroInCabin ? (
                <EarpieceProp
                  x={heroX + 14}
                  y={lerp(720, 666, putEarpieceP)}
                  scale={0.78}
                  soundPulse={putEarpieceP > 0.8 ? 0.55 : 0}
                />
              ) : null}
            </g>
          }
          foreground={<MuseumForegroundOverlay t={t} />}
        />

        {/* Curated charcoal/burgundy flashback timecard harmonized with museum signage */}
        {lt < 2.9 ? (
          <g transform="translate(960, 102)" opacity={clamp(1 - Math.max(0, lt - 2.3) / 0.6, 0, 1)}>
            <rect
              x={-215}
              y={-26}
              width={430}
              height={50}
              rx={8}
              fill="#1A1822"
              opacity={0.92}
              stroke="#474254"
              strokeWidth={2.2}
            />
            <rect x={-215} y={-26} width={430} height={4} rx={2} fill="#8C333B" />
            <text
              x={0}
              y={6}
              textAnchor="middle"
              fontSize={23}
              fontWeight={700}
              fill="#F4EFE6"
              className="font-ar"
              direction="rtl"
            >
              قبل نص ساعة — المتحف
            </text>
          </g>
        ) : null}
      </g>
    );
  }

  // =========================================================================
  // X02 (EN UPGRADED): 3-PLANE PARALLAX GALLERY, FEATHERED LIGHTING,
  // CURATED MUSEUM SIGNAGE & REEM CLAIMING OPERATOR CHAIR ON EN TIMING!
  // =========================================================================
  if (shotId === 'X02') {
    const ev = anchors.X02;
    const arriveP = easeOut(clamp(lt / 2.1, 0, 1));
    const pointP =
      easeInOut(clamp((lt - 2.15) / 0.75, 0, 1)) * (1 - clamp((lt - ev.signFocus) / 0.7, 0, 1));
    const signFocus =
      easeInOut(clamp((lt - ev.signFocus) / 1.15, 0, 1)) *
      (1 - easeInOut(clamp((lt - ev.layoutSplit) / 1.05, 0, 1)));

    const uiChimeAmp = evaluatePresetAmplitude(XERO12_EN_OPENING_EVENTS, 'ui_screen_chime', t);
    const micClickAmp = evaluatePresetAmplitude(XERO12_EN_OPENING_EVENTS, 'earpiece_ping', t);
    const diagramGlow =
      lt >= ev.signFocus + 2.1 && lt < ev.layoutSplit
        ? clamp(0.42 + uiChimeAmp * 0.55 + Math.sin(t * 6) * 0.16, 0, 1)
        : 0;

    const reemWalkP = easeInOut(
      clamp((lt - ev.reemWalk) / Math.max(1.2, ev.reemChair - ev.reemWalk), 0, 1),
    );
    const reemSeated = lt >= ev.reemChair;
    const micTouchAmt = reemSeated
      ? clamp(easeOut(clamp((lt - ev.reemChair) / 0.45, 0, 1)) + micClickAmp * 0.35, 0, 1)
      : 0;
    const chairHighlight =
      lt >= ev.layoutSplit + 1.0 && lt < ev.putEarpiece
        ? clamp(easeOut(clamp((lt - (ev.layoutSplit + 1.0)) / 0.8, 0, 1)), 0, 1)
        : 0;

    const reemWaveP = lt >= ev.reemChair + 2.2 && lt < ev.stepIn ? 1 : 0;
    const putEarpieceP = easeInOut(clamp((lt - ev.putEarpiece) / 0.75, 0, 1));
    const stepInP = easeInOut(clamp((lt - ev.stepIn) / 1.45, 0, 1));
    const doorOpen =
      lt >= ev.putEarpiece - 0.45
        ? clamp((lt - (ev.putEarpiece - 0.45)) / 0.7, 0, 1) *
          (1 - clamp((lt - (ev.stepIn + 1.25)) / 0.65, 0, 1))
        : 0;

    const chairFavor = reemSeated && putEarpieceP < 0.2
      ? easeOut(clamp((lt - ev.reemChair) / 0.85, 0, 1))
      : 0;
    const camCx = lerp(960, 720, signFocus) + chairFavor * 188 + stepInP * 12;
    const camCy = lerp(540, 520, signFocus) + chairFavor * 14;
    const camZoom = lerp(1.0, 1.22, signFocus) + chairFavor * 0.08 + stepInP * 0.1;

    const heroBaseX = lerp(675, 792, arriveP);
    const heroX = lerp(heroBaseX, 960, stepInP);
    const heroInCabin = stepInP > 0.76;
    const reemX = lerp(1118, 1468, reemWalkP);
    const isSplitting = lt >= ev.layoutSplit && lt < ev.reemWalk;
    const heroAttn = resolveAttentionTarget(lt, X02_EN_HERO_ATTENTION, 0.3);

    const heroShoulderR = estimateShoulderWorld(
      { x: heroX, y: 836 - 134 * 0.95, scale: 0.95, facing: 1, tilt: 0 },
      'R',
    );
    const pointAtDoorArm = solveArmTowardPoint(heroShoulderR, { x: 960, y: 560 }, 0.95, 1);

    return (
      <g data-shot="X02" data-action={actionId} data-lang="en">
        <ParallaxStageCamera
          camera={{
            cx: camCx,
            cy: camCy,
            zoom: camZoom,
            bgParallax: 0.78,
            fgParallax: 1.15,
          }}
          background={<MuseumHallSet lang="en" layerMode="bg-only" featheredLighting t={t} />}
          midground={
            <g>
              <MuseumHallSet
                lang="en"
                layerMode="mid-only"
                showControlDesk
                reemAtDesk={reemSeated}
                reemTalking={reemTalking || reemWaveP > 0}
                reemLaughing={reemWaveP > 0}
                chairHighlight={chairHighlight}
                micTouchAmt={micTouchAmt}
                signStyle="museum-curated"
                t={t}
              />

              {diagramGlow > 0.05 ? (
                <rect
                  x={386}
                  y={466}
                  width={268}
                  height={110}
                  rx={9}
                  fill="none"
                  stroke="#B8525B"
                  strokeWidth={3.5}
                  opacity={diagramGlow * 0.85}
                  data-prop="sign-rule-highlight"
                />
              ) : null}

              <RedElevatorDoor
                x={960}
                groundY={830}
                scale={1.0}
                openAmt={doorOpen}
                timerText="12:00"
                standalone={false}
                childrenInside={
                  heroInCabin ? (
                    <Actor
                      look={XERO12_LOOKS.hero}
                      pose={idlePose(0, -4, 0.92, 1, t, {
                        yaw: 0.12,
                        expr: 'calmSmile',
                        armL: { a: 18, b: 36 },
                      })}
                    />
                  ) : null
                }
              />

              {!reemSeated ? (
                <g data-prop="reem-museum-actor">
                  <ContactShadow x={reemWalkP > 0.02 ? reemX : lerp(1220, 1118, arriveP)} groundY={834} rx={36} ry={8} opacity={0.3} />
                  <Actor
                    look={XERO12_LOOKS.reem}
                    pose={
                      reemWalkP > 0.02
                        ? walkPose(reemX, 834, 0.92, 1, {
                            expr: 'smug',
                            blink: autoBlink(t, 3.8),
                          })
                        : arriveP < 0.95
                          ? walkPose(lerp(1220, 1118, arriveP), 834, 0.92, -1, {
                              expr: 'calmSmile',
                              blink: autoBlink(t, 3.8),
                            })
                          : idlePose(1118, 834, 0.92, lt >= ev.signFocus + 4.4 ? 1 : -1, t, {
                              expr: lt >= ev.signFocus + 4.4 ? 'smug' : 'calmSmile',
                              headTilt: lt >= ev.signFocus + 4.4 ? -6 : 3,
                              look: lt >= ev.signFocus + 4.4 ? 0.82 : -0.68,
                              armL: lt >= ev.signFocus + 4.4 ? { a: 34, b: 48 } : { a: -4, b: 14 },
                            })
                    }
                  />
                </g>
              ) : null}

              {!heroInCabin ? (
                <g data-prop="hero-museum-actor" data-attention={heroAttn.targetId}>
                  <ContactShadow x={heroX} groundY={836} rx={38} ry={8} opacity={0.3} />
                  <Actor
                    look={XERO12_LOOKS.hero}
                    pose={
                      stepInP > 0.04
                        ? walkPose(heroX, 836, 0.95, 1, {
                            expr: 'calmSmile',
                            blink: autoBlink(t, 4.0),
                          })
                        : arriveP < 0.96
                          ? walkPose(heroBaseX, 836, 0.95, 1, {
                              expr: 'neutral',
                              blink: autoBlink(t, 4.0),
                            })
                          : idlePose(heroX, 836, 0.95, signFocus > 0.35 ? -1 : 1, t, {
                              expr:
                                putEarpieceP > 0.2
                                  ? 'calmSmile'
                                  : reemWalkP > 0.2
                                    ? 'oops'
                                    : isSplitting
                                      ? 'determined'
                                      : 'neutral',
                              tilt: signFocus > 0.35 ? -6 : isSplitting ? 5 : 0,
                              headTilt: heroAttn.headTilt,
                              look: heroAttn.look,
                              yaw: heroAttn.yaw,
                              armL:
                                putEarpieceP > 0.1
                                  ? { a: lerp(12, 42, putEarpieceP), b: lerp(24, 98, putEarpieceP) }
                                  : isSplitting
                                    ? { a: 48, b: 22 }
                                    : { a: -5, b: 12 },
                              armR:
                                pointP > 0.1
                                  ? {
                                      a: lerp(10, pointAtDoorArm.a, pointP),
                                      b: lerp(18, pointAtDoorArm.b, pointP),
                                    }
                                  : isSplitting
                                    ? { a: -38, b: 32 }
                                    : { a: 8, b: 14 },
                            })
                    }
                  />
                </g>
              ) : null}

              {putEarpieceP > 0.15 && !heroInCabin ? (
                <EarpieceProp
                  x={heroX + 14}
                  y={lerp(720, 666, putEarpieceP)}
                  scale={0.78}
                  soundPulse={putEarpieceP > 0.8 ? 0.55 : 0}
                />
              ) : null}
            </g>
          }
          foreground={<MuseumForegroundOverlay t={t} />}
        />

        {lt < 3.0 ? (
          <g transform="translate(960, 102)" opacity={clamp(1 - Math.max(0, lt - 2.4) / 0.6, 0, 1)}>
            <rect
              x={-228}
              y={-26}
              width={456}
              height={50}
              rx={8}
              fill="#1A1822"
              opacity={0.92}
              stroke="#474254"
              strokeWidth={2.2}
            />
            <rect x={-228} y={-26} width={456} height={4} rx={2} fill="#8C333B" />
            <text x={0} y={6} textAnchor="middle" fontSize={22} fontWeight={700} fill="#F4EFE6">
              Half an Hour Earlier — The Museum
            </text>
          </g>
        ) : null}
      </g>
    );
  }

  // =========================================================================
  // X03 (UPGRADED AR & EN): STOP 1 FOREST ARRIVAL — TWO-STAGE ANKLE -> KNEE-DEEP
  // MUD SINKING WITH SURFACE OCCLUSION & STICKY PULL RESISTANCE + STANDALONE DOOR
  // =========================================================================
  if (shotId === 'X03') {
    const ev = anchors.X03;
    const mudSurfaceY = 895;
    const doorOpen = 1 - easeInOut(clamp((lt - (ev.mudSink + 0.8)) / 1.1, 0, 1));
    const stepOutP = easeInOut(clamp((lt - ev.stepOut) / Math.max(1.2, ev.mudSink - ev.stepOut), 0, 1));

    // Two-stage mud sink & resistance pull timeline:
    // Stage 1 (ev.mudSink .. +0.55s): Ankle-deep splash right on the spoken ankle-mud line!
    const ankleAmt = clamp((lt - ev.mudSink) / 0.55, 0, 1);
    // Stage 2 (ev.mudSink + 1.05s .. +2.0s): Weight shifts onto that leg -> sinks down to KNEE-DEEP!
    const kneeStart = ev.mudSink + 1.05;
    const kneeAmt = clamp((lt - kneeStart) / 0.95, 0, 1);
    // Stage 3 (ev.lookSock - 0.55s .. ev.lookSock + 0.25s): Body leans back fighting sticky mud suction!
    const pullStart = Math.max(kneeStart + 1.05, ev.lookSock - 0.55);
    const pullAmt = clamp((lt - pullStart) / 0.72, 0, 1);
    // Stage 4 (ev.lookSock + 0.18s .. +0.85s): Suction pop releases muddy wet sock free into air!
    const releaseStart = pullStart + 0.68;
    const releaseAmt = clamp((lt - releaseStart) / 0.62, 0, 1);

    const inMudSequence = lt >= ev.mudSink && lt < ev.turnBack;
    const mudSolved = solveMudSinkAndPull({
      baseX: 812,
      mudSurfaceY,
      scale: 0.96,
      facing: -1,
      ankleAmt,
      kneeAmt,
      pullAmt,
      releaseAmt,
      t,
    });

    // Dynamic ripples & splashes at BOTH ankle impact AND knee-deep plunge
    const ankleSplash = lt >= ev.mudSink && lt < ev.mudSink + 0.9 ? Math.sin(clamp((lt - ev.mudSink) / 0.9, 0, 1) * Math.PI) : 0;
    const kneeSplash = lt >= kneeStart && lt < kneeStart + 0.85 ? Math.sin(clamp((lt - kneeStart) / 0.85, 0, 1) * Math.PI) * 0.88 : 0;
    const mudSplashAmt = Math.max(ankleSplash, kneeSplash);
    const mudRipple =
      lt >= kneeStart
        ? clamp((lt - kneeStart) / 2.2, 0, 1)
        : lt >= ev.mudSink
          ? clamp((lt - ev.mudSink) / 2.2, 0, 1)
          : 0;

    const sockLiftP =
      easeOut(clamp((lt - (releaseStart + 0.25)) / 0.65, 0, 1)) *
      (1 - clamp((lt - ev.turnBack) / 0.55, 0, 1));
    const shrugP = lt >= ev.lookSock + 2.5 && lt < ev.turnBack ? 1 : 0;
    const turnedBack = lt >= ev.turnBack;
    const reachBehindP =
      easeInOut(clamp((lt - ev.noWall) / 0.75, 0, 1)) *
      (1 - clamp((lt - ev.pushButton) / 0.5, 0, 1));
    const buttonPressed = lt >= ev.pushButton;
    const glanceTimerP = lt >= ev.pushButton + 1.8 && lt < ev.reemRule ? 1 : 0;
    const showReem = lt >= ev.reemRule - 0.3;
    const showLeaflet = lt >= ev.leaflet;
    const askingP = lt >= ev.heroAsk && lt < ev.leaflet ? 1 : 0;

    // Motivated 3-plane camera: pushes closer onto the mud pit during knee-deep sink & sticky pull!
    const mudFocusP =
      easeInOut(clamp((lt - ev.mudSink) / 0.95, 0, 1)) *
      (1 - easeInOut(clamp((lt - (ev.turnBack - 0.4)) / 0.75, 0, 1)));
    const camZoom = lerp(1.0, 1.28, mudFocusP) + (buttonPressed ? 0.08 : 0);
    const camCx =
      lerp(960, 825, mudFocusP) +
      (reachBehindP > 0.15 ? 95 * reachBehindP : 0) +
      (buttonPressed ? 75 : 0);
    const camCy = lerp(540, 665, mudFocusP);

    const postMudX =
      lt < ev.noWall
        ? lerp(812, 832, clamp((lt - ev.turnBack) / 1.1, 0, 1))
        : lerp(832, 872, clamp((lt - ev.noWall) / 1.3, 0, 1));

    const heroX = lt < ev.mudSink ? lerp(960, 812, stepOutP) : inMudSequence ? mudSolved.x : postMudX;
    const heroY = inMudSequence ? mudSolved.y : mudSurfaceY - 136 * 0.96;

    // Occlude Hero below mudSurfaceY whenever submerged (`sinkDepthPx > 4`) so mud hides shoe & shin below knee!
    const isSubmergedInMud = inMudSequence && mudSolved.sinkDepthPx > 4;

    const heroActorNode = (
      <Actor
        look={ankleAmt > 0.25 ? XERO12_LOOKS.heroMuddy : XERO12_LOOKS.hero}
        pose={
          lt < ev.mudSink && stepOutP > 0.04 && stepOutP < 0.98
            ? walkPose(heroX, mudSurfaceY, 0.96, -1, {
                expr: 'calmSmile',
                blink: autoBlink(t, 4.0),
              })
            : inMudSequence && releaseAmt < 0.92
              ? {
                  ...basePose,
                  x: mudSolved.x,
                  y: mudSolved.y,
                  scale: 0.96,
                  facing: -1,
                  yaw: -0.62,
                  tilt: mudSolved.tilt,
                  headTilt: mudSolved.headTilt,
                  look: pullAmt > 0.15 && releaseAmt < 0.6 ? -0.45 : -0.78,
                  expr: pullAmt > 0.15 && releaseAmt < 0.7 ? 'strain' : 'shock',
                  mouthOpen: pullAmt > 0.2 && releaseAmt < 0.6 ? 0.55 : mouthVal(heroTalking, t),
                  blink: autoBlink(t, 3.6),
                  armL: mudSolved.armL,
                  armR: mudSolved.armR,
                  legL: mudSolved.legL,
                  legR: mudSolved.legR,
                  groundY: mudSurfaceY + mudSolved.sinkDepthPx,
                }
              : {
                  ...basePose,
                  x: heroX,
                  y: heroY,
                  scale: 0.96,
                  facing: turnedBack ? 1 : -1,
                  yaw: turnedBack ? 0.62 : -0.62,
                  tilt: reachBehindP > 0.2 ? 14 : sockLiftP > 0.3 ? -9 : 0,
                  headTilt:
                    glanceTimerP > 0
                      ? -22
                      : sockLiftP > 0.3 && shrugP === 0
                        ? 18
                        : shrugP > 0
                          ? Math.sin(t * 5) * 8
                          : 0,
                  expr: showLeaflet
                    ? 'worried'
                    : askingP > 0
                      ? 'worried'
                      : !turnedBack
                        ? 'shock'
                        : reachBehindP > 0.2
                          ? 'oops'
                          : 'neutral',
                  mouthOpen: mouthVal(heroTalking, t),
                  blink: autoBlink(t, 3.7),
                  armL:
                    reachBehindP > 0.2
                      ? { a: lerp(20, 96, reachBehindP), b: 6 }
                      : buttonPressed && lt < ev.pushButton + 1.8
                        ? { a: 66, b: 14 }
                        : shrugP > 0 || askingP > 0
                          ? { a: 46, b: 48 }
                          : sockLiftP > 0.3
                            ? { a: 38, b: 22 }
                            : { a: -8, b: 16 },
                  armR:
                    shrugP > 0 || askingP > 0
                      ? { a: -38, b: 46 }
                      : sockLiftP > 0.3
                        ? { a: -34, b: 28 }
                        : { a: 12, b: 18 },
                  legL: sockLiftP > 0.25 ? { a: 52 * sockLiftP, b: -54 * sockLiftP } : { a: 6, b: -4 },
                  legR: { a: -8, b: -6 },
                  groundY: mudSurfaceY,
                }
        }
      />
    );

    return (
      <g
        data-shot="X03"
        data-action={actionId}
        data-mud-stage={
          releaseAmt > 0.75
            ? 'released'
            : pullAmt > 0.1
              ? 'pulling-resistance'
              : kneeAmt > 0.35
                ? 'knee-deep-occluded'
                : ankleAmt > 0.1
                  ? 'ankle-deep'
                  : 'approach'
        }
      >
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: camCy, zoom: camZoom, bgParallax: 0.76, fgParallax: 1.16 }}
          background={<AncientForestSet showMudPuddle={false} layerMode="bg-only" t={t} />}
          midground={
            <g>
              <AncientForestSet showMudPuddle mudRipple={mudRipple} layerMode="mid-only" t={t} />

              <RedElevatorDoor
                x={1060}
                groundY={mudSurfaceY}
                scale={1.0}
                openAmt={doorOpen}
                timerText="12:00"
                timerVisible={buttonPressed}
                buttonPressed={buttonPressed}
                standalone
              />

              {!isSubmergedInMud ? (
                <ContactShadow x={heroX} groundY={mudSurfaceY} rx={42} ry={9} opacity={0.34} />
              ) : null}

              {/* When sunk into mud (ankle -> knee-deep), OccludedMaskRegion clips Hero cleanly at mudSurfaceY! */}
              {isSubmergedInMud ? (
                <OccludedMaskRegion
                  id="x03-mud-surface-clip"
                  clipRect={{ x: -300, y: -200, width: 2520, height: mudSolved.occlusionClipY + 200 }}
                >
                  {heroActorNode}
                </OccludedMaskRegion>
              ) : (
                heroActorNode
              )}

              {/* Foreground mud collar, knee-deep sheen rim, sticky mud suction strands & pop splatter! */}
              <MudOcclusionSurface
                x={heroX - 6 - pullAmt * 16}
                surfaceY={mudSurfaceY}
                sinkDepthPx={inMudSequence ? mudSolved.sinkDepthPx : 0}
                stretchAmt={inMudSequence ? mudSolved.stretchAmt : 0}
                splashAmt={mudSplashAmt}
                releasePopAmt={inMudSequence ? mudSolved.releasePopAmt : 0}
              />

              {/* Visual empty-air motion wave behind standalone door frame */}
              {reachBehindP > 0.25 ? (
                <g transform="translate(1080, 688)" opacity={reachBehindP} data-prop="empty-air-wave">
                  <path d="M 0 -22 Q 26 -8 0 12" fill="none" stroke="#F6E5B6" strokeWidth={4} strokeDasharray="6 6" />
                  <path d="M 22 -30 Q 48 -8 22 20" fill="none" stroke="#F6E5B6" strokeWidth={3.5} strokeDasharray="6 6" />
                </g>
              ) : null}
            </g>
          }
          foreground={<ForestForegroundOverlay t={t} />}
        />

        {showReem ? (
          <ReemEarpieceInset
            lang={lang}
            t={t}
            x={1485}
            y={56}
            talking={reemTalking}
            holdingLeaflet={showLeaflet}
          />
        ) : null}
      </g>
    );
  }

  // =========================================================================
  // X04 (UPGRADED AR & EN): THE WALKING BENCH — GIANT MILLIPEDE (ARTHROPLEURA)
  // =========================================================================
  if (shotId === 'X04') {
    const ev = anchors.X04;
    const walkLogP = easeInOut(clamp((lt - ev.spotLog) / Math.max(1.2, ev.sitLog - ev.spotLog), 0, 1));
    const seated = lt >= ev.sitLog;
    const wringing = lt >= ev.wringSock && lt < ev.benchQuote;
    const patting = lt >= ev.benchQuote && lt < ev.logMoves;
    const logMoving = lt >= ev.logMoves;
    const legsRevealP = easeOut(clamp((lt - ev.legsReveal) / 1.25, 0, 1));
    const walkAmt = logMoving ? easeOut(clamp((lt - ev.logMoves) / 0.85, 0, 1)) : 0;
    const milliX = logMoving ? 960 + easeInOut(clamp((lt - ev.logMoves) / 5.5, 0, 1)) * 185 : 960;

    const camZoom =
      legsRevealP > 0.1
        ? lerp(1.06, 1.38, legsRevealP)
        : wringing
          ? 1.14
          : 1.02;
    const camCx = legsRevealP > 0.1 ? lerp(960, milliX + 20, legsRevealP * 0.72) : 960;
    const camCy = legsRevealP > 0.1 ? lerp(540, 665, legsRevealP) : wringing ? 575 : 540;

    const heroX = seated ? milliX - 24 : lerp(580, 936, walkLogP);
    const milliWaveY = walkAmt > 0.05 ? Math.sin(t * 9 - 5.5 * 0.45) * 3.5 * walkAmt * 1.16 : 0;
    const milliTopY = 885 - (62 + walkAmt * 22) * 1.16 + milliWaveY;
    const seatedY = milliTopY - 4;
    const legLiftU = clamp((legsRevealP - 0.05) / 0.35, 0, 1);

    const heroPose: Pose =
      !seated && walkLogP > 0.04
        ? walkPose(heroX, 888, 0.95, 1, {
            expr: 'calmSmile',
            blink: autoBlink(t, 3.8),
          })
        : !seated
          ? idlePose(heroX, 888, 0.95, lt < 2.3 ? 1 : -1, t, {
              expr: 'calmSmile',
              headTilt: lt < 2.3 ? -6 : 6,
              armR: lt < 2.3 ? { a: 24, b: 36 } : { a: 8, b: 14 },
            })
          : {
              ...basePose,
              x: heroX,
              y: seatedY,
              scale: 0.95,
              facing: 1,
              yaw: logMoving ? 0.25 : 0.48,
              tilt: logMoving ? -15 + Math.sin(t * 20) * 3 : wringing ? 15 : patting ? 6 : 4,
              headTilt: logMoving ? -16 : wringing ? 14 : 0,
              expr: logMoving ? 'shock' : patting ? 'happy' : 'calmSmile',
              mouthOpen: mouthVal(heroTalking, t),
              blink: autoBlink(t, 3.5),
              handL: wringing ? 'grip' : 'open',
              handR: wringing ? 'grip' : 'open',
              armL: logMoving
                ? { a: -42, b: 28 }
                : wringing
                  ? { a: 60 + Math.sin(t * 14) * 10, b: 46 }
                  : patting
                    ? { a: 36, b: 28 + Math.sin(t * 12) * 14 }
                    : { a: 28, b: 44 },
              armR: logMoving
                ? { a: 62, b: 24 }
                : wringing
                  ? { a: 42 - Math.sin(t * 14) * 10, b: 60 }
                  : { a: 32, b: 34 },
              legL: { a: lerp(86, 102, legLiftU), b: lerp(-96, -118, legLiftU) },
              legR: { a: lerp(83, 96, legLiftU), b: lerp(-94, -112, legLiftU) },
              groundY: 888,
            };

    const handL = getHandAnchor(heroPose, 'L');
    const handR = getHandAnchor(heroPose, 'R');
    const sockX = (handL.world.x + handR.world.x) * 0.5;
    const sockY = (handL.world.y + handR.world.y) * 0.5;
    const sockRotDeg =
      (Math.atan2(handR.world.y - handL.world.y, handR.world.x - handL.world.x) * 180) / Math.PI;

    return (
      <g data-shot="X04" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: camCy, zoom: camZoom, bgParallax: 0.75, fgParallax: 1.16 }}
          background={<AncientForestSet showMudPuddle={false} layerMode="bg-only" t={t} />}
          midground={
            <g>
              <AncientForestSet
                showMudPuddle={false}
                layerMode="mid-only"
                chaseBendX={logMoving ? milliX : -999}
                t={t}
              />

              {/* Red elevator door visible safely in left background */}
              <RedElevatorDoor x={300} groundY={868} scale={0.74} openAmt={0} timerText="10:42" standalone />

              {/* Mossy Brown Log -> Reveals Undulating Giant Millipede Legs! */}
              <GiantMillipede x={milliX} groundY={885} scale={1.16} facing={1} walkAmt={walkAmt} t={t} />

              {!seated ? (
                <ContactShadow x={heroX} groundY={888} rx={38} ry={8} opacity={0.34} />
              ) : (
                <g>
                  {/* Seated weight contact crease right on the millipede's upper shell */}
                  <ellipse
                    cx={heroX + 6}
                    cy={milliTopY + 3}
                    rx={30}
                    ry={5.5}
                    fill="#1C1009"
                    opacity={0.44}
                    data-prop="millipede-seat-contact"
                  />
                  {legLiftU < 0.5 ? (
                    <ContactShadow x={heroX + 42} groundY={892} rx={34} ry={7} opacity={0.28 * (1 - legLiftU * 2)} />
                  ) : null}
                </g>
              )}

              {/* Hero walking over -> sitting firmly on log & wringing sock -> patting bench -> snapping both legs up in shock! */}
              <Actor look={seated ? XERO12_LOOKS.heroWetSock : XERO12_LOOKS.heroMuddy} pose={heroPose} />

              {/* Blue sneaker set beside log, and wet sock held right between Hero's wringing hands! */}
              {seated ? (
                <g>
                  <ContactShadow x={milliX - 115} groundY={888} rx={34} ry={7} opacity={0.34} />
                  <BlueSneakerProp x={milliX - 115} y={880} scale={1.06} wet looseLace />
                </g>
              ) : null}
              {wringing ? (
                <WetSockProp
                  x={sockX}
                  y={sockY}
                  scale={1.04}
                  rotation={sockRotDeg}
                  dripping
                  wrung
                  t={t}
                />
              ) : null}
            </g>
          }
          foreground={<ForestForegroundOverlay t={t} />}
        />
      </g>
    );
  }

  // =========================================================================
  // X05 (UPGRADED AR & EN): SNEAKER CHASE THROUGH BENDING FERNS & REEM LAUGHING
  // =========================================================================
  if (shotId === 'X05') {
    const ev = anchors.X05;
    const leapP = easeOut(clamp(lt / Math.max(0.8, ev.shoeLands), 0, 1));
    const shoeLanded = lt >= ev.shoeLands;
    const chaseDur = Math.max(2.0, ev.twigSnag - ev.chaseStart);
    const chaseP = easeInOut(clamp((lt - ev.chaseStart) / chaseDur, 0, 1));
    const snagP = easeOut(clamp((lt - ev.twigSnag) / 1.1, 0, 1));
    const putOnP = easeInOut(clamp((lt - ev.putBackOn) / 1.6, 0, 1));

    const milliX = lerp(740, 1680, clamp((lt - ev.shoeLands) / Math.max(2, ev.twigSnag - ev.shoeLands + 1.8), 0, 1));
    const heroX =
      lt < ev.chaseStart
        ? lerp(695, 585, leapP)
        : lt < ev.twigSnag
          ? lerp(585, 1185, chaseP)
          : lerp(1185, 1290, snagP);

    const showReem = lt >= ev.reemLaughs - 0.25 && lt < ev.twigSnag + 0.6;
    const heroYelling = lt >= ev.heroYells && lt < ev.twigSnag;

    const camZoom = lt >= ev.twigSnag && lt < ev.putBackOn ? 1.2 : 1.03;
    const camCx = lt >= ev.twigSnag && lt < ev.putBackOn ? 1200 : lerp(920, 1065, chaseP);

    return (
      <g data-shot="X05" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: 545, zoom: camZoom, bgParallax: 0.72, fgParallax: 1.18 }}
          background={<AncientForestSet showMudPuddle={false} layerMode="bg-only" t={t} />}
          midground={
            <g>
              <AncientForestSet
                showMudPuddle={false}
                layerMode="mid-only"
                chaseBendX={shoeLanded ? milliX : heroX}
                t={t}
              />

              {/* Giant Millipede scurrying away with Blue Sneaker riding its back until twig snags lace! */}
              <GiantMillipede
                x={milliX}
                groundY={888}
                scale={1.08}
                facing={1}
                walkAmt={1}
                t={t}
                carryingShoe={shoeLanded && lt < ev.twigSnag}
              />

              {/* Parabolic spinning blue sneaker arc before landing on millipede back */}
              {!shoeLanded ? (
                <BlueSneakerProp
                  x={lerp(665, milliX + 34, leapP)}
                  y={lerp(810, 792, leapP) - Math.sin(leapP * Math.PI) * 210}
                  rotation={leapP * 380}
                  scale={1.05}
                  wet
                  looseLace
                />
              ) : null}

              {/* Low gnarly branch snagging the shoelace cleanly off millipede's back! */}
              <g transform="translate(1390, 748)" data-prop="snag-branch">
                <path d="M 190 -46 Q 92 -12 0 18 L -32 28" fill="none" stroke="#4D3422" strokeWidth={13} strokeLinecap="round" />
                <path d="M 18 12 L -10 -16" fill="none" stroke="#4D3422" strokeWidth={7} strokeLinecap="round" />
                {lt >= ev.twigSnag && putOnP < 0.65 ? (
                  <BlueSneakerProp
                    x={lerp(-24, -76, putOnP)}
                    y={lerp(56, 108, putOnP)}
                    rotation={lerp(-22, 0, putOnP)}
                    scale={1.06}
                    wet
                    looseLace
                  />
                ) : null}
              </g>

              <ContactShadow x={heroX} groundY={892} rx={40} ry={8} opacity={0.34} />

              {/* Hero leaping -> limping/hopping chase -> grabbing shoe & shoving foot back in! */}
              <Actor
                look={putOnP > 0.6 ? XERO12_LOOKS.heroMuddy : XERO12_LOOKS.heroWetSock}
                pose={
                  lt >= ev.chaseStart && lt < ev.twigSnag
                    ? runPose(heroX, 892 - Math.abs(Math.sin(t * 9.5)) * 22, 0.94, 1, {
                        expr: heroYelling ? 'strain' : 'shock',
                        mouthOpen: mouthVal(heroTalking || heroYelling, t),
                        tilt: 16,
                        armL: heroYelling ? { a: 72, b: 36 } : undefined,
                        armR: heroYelling ? { a: 84, b: 18 } : undefined,
                        blink: autoBlink(t, 3.4),
                      })
                    : {
                        ...basePose,
                        x: heroX,
                        y: 756 - (lt < ev.shoeLands ? Math.sin(leapP * Math.PI) * 75 : 0),
                        scale: 0.94,
                        facing: putOnP > 0.7 ? -1 : 1,
                        yaw: putOnP > 0.7 ? -0.55 : 0.62,
                        tilt: putOnP > 0.15 && putOnP < 0.7 ? 24 : lt < ev.shoeLands ? -16 : 6,
                        expr: putOnP > 0.7 ? 'worried' : 'shock',
                        mouthOpen: mouthVal(heroTalking, t),
                        blink: autoBlink(t, 3.6),
                        armL: putOnP > 0.15 && putOnP < 0.7 ? { a: 62, b: 28 } : { a: -26, b: 32 },
                        armR: putOnP > 0.15 && putOnP < 0.7 ? { a: 68, b: 24 } : { a: 48, b: 24 },
                        legL: putOnP > 0.15 && putOnP < 0.7 ? { a: 48, b: -78 } : { a: 20, b: -24 },
                        legR: { a: -12, b: -14 },
                        groundY: 892,
                      }
                }
              />
            </g>
          }
          foreground={<ForestForegroundOverlay t={t} />}
        />

        {showReem ? (
          <ReemEarpieceInset
            lang={lang}
            t={t}
            x={1485}
            y={56}
            talking={reemTalking}
            laughing
          />
        ) : null}
      </g>
    );
  }

  // =========================================================================
  // X06 (UPGRADED AR & EN): LOST IN IDENTICAL TREES — TWO CLICKS & BLINKING LAMP!
  // =========================================================================
  if (shotId === 'X06') {
    const ev = anchors.X06;
    const isCalling = lt >= ev.callReem && lt < ev.reemQuiet;
    const showReem = lt >= ev.reemQuiet - 0.3 && lt < ev.lampBlink;
    const isFrozenListening = lt >= ev.reemQuiet + 2.2 && lt < ev.lampBlink;
    const turnLeft = lt >= ev.turnLeft && lt < ev.turnRight;
    const turnRight = lt >= ev.turnRight && lt < ev.lampBlink;
    const foundDoorP = easeInOut(clamp((lt - ev.lampBlink) / 1.9, 0, 1));
    const sitWait = lt >= ev.sitWait && lt < ev.stepIn;
    const stepInP = easeInOut(clamp((lt - ev.stepIn) / 1.55, 0, 1));
    const doorOpen = lt >= ev.stepIn - 0.45 ? clamp((lt - (ev.stepIn - 0.45)) / 0.75, 0, 1) : 0;

    const clickWindow = (lt >= ev.click1 && lt < ev.sitWait + 1.8) ? ((lt - ev.click1) % 2.4) : 99;
    const clickPulse1 = clickWindow < 0.55 ? clickWindow / 0.55 : 0;
    const clickPulse2 = clickWindow >= 0.48 && clickWindow < 1.05 ? (clickWindow - 0.48) / 0.57 : 0;
    const clickPulse = Math.max(clickPulse1, clickPulse2);
    const lampBlink = clickPulse > 0.05 && clickPulse < 0.72 ? 1 : 0;

    const heroX =
      lt < ev.lampBlink
        ? 860 + (lt < ev.callReem ? Math.sin(lt * 2.4) * 32 : 0)
        : lt < ev.sitWait
          ? lerp(860, 1270, foundDoorP)
          : lt < ev.stepIn
            ? 1270
            : lerp(1270, 1455, stepInP);

    const heroFacing: 1 | -1 = turnLeft ? -1 : lt < ev.callReem && Math.sin(lt * 2.4) < 0 ? -1 : 1;
    const camZoom = lt >= ev.click1 && lt < ev.lampBlink ? 1.12 : 1.02;
    const camCx = lerp(920, 1110, foundDoorP);

    return (
      <g data-shot="X06" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: 540, zoom: camZoom, bgParallax: 0.74, fgParallax: 1.18 }}
          background={
            <AncientForestSet
              showMudPuddle={false}
              denseIdenticalTrees={lt < ev.lampBlink + 0.8}
              layerMode="bg-only"
              t={t}
            />
          }
          midground={
            <g>
              <AncientForestSet
                showMudPuddle={false}
                denseIdenticalTrees={lt < ev.lampBlink + 0.8}
                chaseBendX={lt >= ev.lampBlink && lt < ev.sitWait ? heroX : -999}
                layerMode="mid-only"
                t={t}
              />

              <g opacity={clamp((lt - ev.turnRight + 0.5) / 1.4, 0.14, 1)}>
                <RedElevatorDoor
                  x={1470}
                  groundY={892}
                  scale={0.94}
                  openAmt={doorOpen}
                  timerText={stepInP > 0.1 ? '00:08' : '00:34'}
                  lampBlink={lampBlink}
                  standalone
                />
              </g>

              {clickPulse > 0.02 ? (
                <DoubleClickWaveRings
                  x={1470}
                  y={395}
                  pulse={clickPulse}
                  label={clickPulse < 0.6 ? (isAr ? 'طَقْ · طَقْ' : 'CLICK · CLICK') : undefined}
                />
              ) : null}

              {stepInP < 0.82 ? (
                <g>
                  <ContactShadow x={heroX} groundY={892} rx={38} ry={8} opacity={0.34} />
                  <Actor
                    look={XERO12_LOOKS.heroMuddy}
                    pose={
                      lt >= ev.lampBlink && lt < ev.sitWait && foundDoorP < 0.96
                        ? walkPose(heroX, 892, 0.95, 1, {
                            expr: 'happy',
                            armR: { a: 54, b: 18 },
                            blink: autoBlink(t, 3.6),
                          })
                        : stepInP > 0.04
                          ? walkPose(heroX, 892, 0.95, 1, {
                              expr: 'calmSmile',
                              mouthOpen: mouthVal(heroTalking, t),
                              blink: autoBlink(t, 3.8),
                            })
                          : sitWait
                            ? {
                                ...basePose,
                                x: heroX,
                                y: 808,
                                scale: 0.94,
                                facing: 1,
                                yaw: 0.45,
                                tilt: -10,
                                headTilt: -14,
                                expr: 'tired',
                                blink: autoBlink(t, 3.2),
                                armL: { a: 28, b: 42 },
                                armR: { a: 18, b: 36 },
                                legL: { a: 68, b: -92 },
                                legR: { a: 52, b: -82 },
                                groundY: 892,
                              }
                            : idlePose(heroX, 892, 0.95, heroFacing, t, {
                                yaw: turnLeft ? -0.78 : turnRight ? 0.78 : heroFacing * 0.55,
                                tilt: isFrozenListening ? 5 : 0,
                                headTilt: turnLeft ? -8 : turnRight ? 8 : 0,
                                expr: turnRight ? 'happy' : isFrozenListening ? 'determined' : 'worried',
                                mouthOpen: mouthVal(heroTalking, t),
                                armL:
                                  isCalling || isFrozenListening
                                    ? { a: 44, b: 96 }
                                    : { a: 22, b: 36 },
                                armR: isCalling ? { a: 32, b: 28 } : { a: -10, b: 16 },
                              })
                    }
                  />
                </g>
              ) : null}
            </g>
          }
          foreground={<ForestForegroundOverlay t={t} />}
        />

        {showReem ? (
          <ReemEarpieceInset
            lang={lang}
            t={t}
            x={1485}
            y={56}
            talking={reemTalking}
            leaningIn
          />
        ) : null}
      </g>
    );
  }

  // =========================================================================
  // X07 (UPGRADED AR & EN): STOP 2 RIVERBANK — KICK ROCK, BLINKING TRICERATOPS
  // & CANONICAL WORLD-SCALE ARTICULATED T. REX WADING ACROSS SHALLOW RIVER!
  // =========================================================================
  if (shotId === 'X07') {
    const ev = anchors.X07;
    const doorOpen = 1 - easeInOut(clamp((lt - 2.1) / 1.0, 0, 1));
    const walkToRockP = easeInOut(clamp((lt - 0.5) / Math.max(0.8, ev.kickRock - 0.5), 0, 1));
    const kickP =
      lt >= ev.kickRock && lt < ev.kickRock + 0.9
        ? Math.sin(clamp((lt - ev.kickRock) / 0.85, 0, 1) * Math.PI)
        : 0;
    const rockShift = lt >= ev.kickRock + 0.2 ? easeOut(clamp((lt - ev.kickRock - 0.2) / 0.45, 0, 1)) * 22 : 0;
    const leanRock = lt >= ev.kickRock + 1.8 && lt < ev.reemRight;

    const tug1 = lt >= ev.trikeEat && lt < ev.eyeBlink1 + 0.6 ? Math.sin((lt - ev.trikeEat) * 5.5) * 0.5 + 0.5 : 0;
    const tug2 = lt >= ev.eyeBlink2 - 1.2 && lt < ev.eyeBlink2 + 0.4 ? Math.sin((lt - ev.eyeBlink2) * 6.5) * 0.5 + 0.5 : 0;
    const bushTug = Math.max(tug1, tug2);

    const drop1 = lt >= ev.eyeBlink1 - 0.65 && lt < ev.eyeBlink1 + 0.12 ? clamp((lt - (ev.eyeBlink1 - 0.65)) / 0.65, 0, 1) : -1;
    const drop2 = lt >= ev.eyeBlink2 - 0.65 && lt < ev.eyeBlink2 + 0.12 ? clamp((lt - (ev.eyeBlink2 - 0.65)) / 0.65, 0, 1) : -1;
    const dropletProgress = drop1 >= 0 ? drop1 : drop2;

    const blink1 = lt >= ev.eyeBlink1 && lt < ev.eyeBlink1 + 0.42 ? Math.sin(((lt - ev.eyeBlink1) / 0.42) * Math.PI) : 0;
    const blink2 = lt >= ev.eyeBlink2 && lt < ev.eyeBlink2 + 0.42 ? Math.sin(((lt - ev.eyeBlink2) / 0.42) * Math.PI) : 0;
    const trikeBlink = Math.max(blink1, blink2);

    const towelMime = lt >= ev.towelThought && lt < ev.reemDrink;
    const showReem = lt >= ev.reemDrink - 0.3 && lt < ev.riverCross + 0.4;
    const reemUrgent = lt >= ev.reemRight;

    const trexRiseP = easeOut(clamp((lt - ev.trexRise) / 1.45, 0, 1));
    const trexCrossP = easeInOut(clamp((lt - ev.riverCross) / 3.2, 0, 1));
    const backUpP = easeInOut(clamp((lt - (ev.riverCross + 1.4)) / 1.8, 0, 1));

    const heroX =
      lt < ev.kickRock
        ? lerp(930, 815, walkToRockP)
        : lt < ev.riverCross + 1.4
          ? 815
          : lerp(815, 920, backUpP);

    const camZoom =
      lt >= ev.eyeBlink1 - 0.6 && lt < ev.reemDrink
        ? 1.15
        : lt >= ev.trexRise
          ? lerp(1.0, 1.08, trexCrossP)
          : 1.0;
    const camCx =
      lt >= ev.eyeBlink1 - 0.6 && lt < ev.reemDrink
        ? 730
        : lt >= ev.trexRise
          ? lerp(960, 1110, trexRiseP)
          : 960;

    return (
      <g data-shot="X07" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: 540, zoom: camZoom, bgParallax: 0.74, fgParallax: 1.16 }}
          background={<RiverbankSet t={t} showKickRock={false} layerMode="bg-only" />}
          midground={
            <g>
              <RiverbankSet
                t={t}
                showKickRock
                rockShift={rockShift}
                bushTug={bushTug}
                layerMode="mid-only"
                windRustleAmt={0.36}
              />

              {/* Far-bank "log" that rears into canonical world-scaled TRexArticulated and wades splashing across river! */}
              <TRexArticulated
                mode="full-wide-check"
                groundX={lerp(1745, 1520, trexCrossP)}
                groundY={lerp(668, 795, trexCrossP)}
                perspectiveScale={lerp(0.46, 0.76, trexCrossP)}
                descendAmt={lerp(0.62, 0.14, trexRiseP)}
                stridePhase={trexCrossP * 11}
                inWater={trexCrossP > 0.08 && trexCrossP < 0.94}
                headPitchOffset={lerp(28, 0, trexRiseP)}
                t={t}
              />

              {/* Standalone Red Elevator Door */}
              <RedElevatorDoor x={975} groundY={888} scale={0.96} openAmt={doorOpen} timerText="09:50" standalone />

              {/* Triceratops eating wet bush on left bank & blinking adorably at water drops! */}
              <Triceratops2D
                x={475}
                groundY={858}
                scale={0.96}
                facing={1}
                blinkAmt={trikeBlink}
                headNod={bushTug * 10 - 4}
                dropletProgress={dropletProgress}
              />

              <ContactShadow x={heroX} groundY={888} rx={38} ry={8} opacity={0.34} />

              {/* Hero kicking rock -> leaning satisfied -> miming towel -> freezing & backing up from T. rex! */}
              <Actor
                look={XERO12_LOOKS.heroMuddy}
                pose={
                  walkToRockP > 0.05 && walkToRockP < 0.95
                    ? walkPose(heroX, 888, 0.94, -1, {
                        expr: 'calmSmile',
                        blink: autoBlink(t, 4.0),
                      })
                    : backUpP > 0.04
                      ? walkPose(heroX, 888, 0.94, 1, {
                          expr: 'shock',
                          tilt: -8,
                          armL: { a: 32, b: 48 },
                          armR: { a: 40, b: 44 },
                          blink: autoBlink(t, 3.2),
                        })
                      : idlePose(heroX, 888, 0.94, lt >= ev.reemRight ? 1 : -1, t, {
                          yaw: lt >= ev.reemRight ? 0.72 : -0.68,
                          tilt: kickP > 0.1 ? 10 : leanRock ? -7 : lt >= ev.trexRise ? -10 : 0,
                          headTilt: lt >= ev.trexRise ? -14 : 0,
                          expr:
                            lt >= ev.trexRise
                              ? 'shock'
                              : towelMime
                                ? 'happy'
                                : leanRock
                                  ? 'calmSmile'
                                  : 'neutral',
                          mouthOpen: mouthVal(heroTalking, t),
                          armL:
                            towelMime
                              ? { a: 54 + Math.sin(t * 7) * 10, b: 22 }
                              : lt >= ev.trexRise
                                ? { a: 30, b: 56 }
                                : leanRock
                                  ? { a: 12, b: 42 }
                                  : { a: -8, b: 16 },
                          armR:
                            lt >= ev.reemDrink && !reemUrgent
                              ? { a: 62, b: 14 }
                              : lt >= ev.trexRise
                                ? { a: 42, b: 48 }
                                : { a: 10, b: 16 },
                          legR: kickP > 0.05 ? { a: 58 * kickP, b: -16 * kickP } : { a: 0, b: 0 },
                        })
                }
              />

              {/* Little dust puff right when Hero kicks rock */}
              {kickP > 0.25 ? (
                <g transform="translate(745, 875)" opacity={kickP} fill="#D5D2C6">
                  <circle cx={-12} cy={-8} r={10} />
                  <circle cx={8} cy={-16} r={7} />
                </g>
              ) : null}
            </g>
          }
          foreground={<RiverbankForegroundOverlay t={t} />}
        />

        {showReem ? (
          <ReemEarpieceInset
            lang={lang}
            t={t}
            x={reemUrgent ? 62 : 1485}
            y={56}
            talking={reemTalking}
            leaningIn={reemUrgent}
          />
        ) : null}
      </g>
    );
  }

  return null;
};
