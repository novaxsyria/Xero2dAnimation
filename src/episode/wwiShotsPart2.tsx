import React from 'react';
import { clamp, easeInOut, lerp } from '../engine/anim';
import { Camera } from '../engine/room';
import { Actor, idlePose, LEG_LEN, walkPose } from '../engine/rig';
import {
  ArchivalMapFrame,
  ArchivalMapHeader,
  BeirutHomeSet,
  BeirutPrintshopSet,
  DesertFrontSet,
  FieldHospitalBedFront,
  FieldHospitalSet,
  getBeirutDrawerKnobPos,
  LocationCard,
  MapArrow,
  RtlCard,
  RtlText,
} from '../engine/sets/wwiSets';
import { WWI_LOOKS } from './wwiCast';
import { solveArmToWorldTarget } from './wwiShotsPart1';
import { isWwiSpeakerTalking } from './wwiTimelineData';

const INK = '#131118';

/** Shared WWI field stretcher handle & geometry constants (430px pole span, 300px canvas bed) */
const STRETCHER_HANDLE_DX = 196;
const STRETCHER_HANDLE_DY = 12;

/** Back layer of the WWI wooden-pole canvas stretcher (rendered behind Yusuf's supine body) */
const FieldStretcherBack: React.FC<{
  x: number;
  y: number;
  groundY?: number;
}> = ({ x, y, groundY = 918 }) => {
  const heightAboveGround = Math.max(0, groundY - (y + 24));
  const shadowScale = clamp(1 - heightAboveGround / 220, 0.45, 1);
  return (
    <g data-prop="field-stretcher-back">
      {/* Ground-locked stretcher contact shadow */}
      <ellipse
        cx={x}
        cy={groundY + 4}
        rx={192 * shadowScale}
        ry={16 * shadowScale}
        fill="#120E0A"
        opacity={0.36 * shadowScale}
      />
      <g transform={`translate(${x} ${y})`}>
        {/* Short folding iron feet touching earth when resting at y=892 */}
        <path d="M -134 12 L -134 26 L -120 26" fill="none" stroke="#363434" strokeWidth={5} strokeLinecap="round" />
        <path d="M 134 12 L 134 26 L 120 26" fill="none" stroke="#363434" strokeWidth={5} strokeLinecap="round" />
        {/* Back wooden carrying pole */}
        <line x1={-216} y1={2} x2={216} y2={2} stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <line x1={-216} y1={2} x2={216} y2={2} stroke="#5B442D" strokeWidth={7} strokeLinecap="round" />
        {/* Stretched heavy khaki canvas bed */}
        <rect x={-152} y={-2} width={304} height={20} rx={5} fill="#C6B79B" stroke={INK} strokeWidth={3.2} />
        {/* Folded canvas head bolster on right end supporting Yusuf's head */}
        <ellipse cx={120} cy={-3} rx={30} ry={11} fill="#D7C9AE" stroke={INK} strokeWidth={2.8} />
      </g>
    </g>
  );
};

/** Front layer of the WWI wooden-pole canvas stretcher (rendered over Yusuf's back edge so he sits cleanly inside) */
const FieldStretcherFront: React.FC<{
  x: number;
  y: number;
}> = ({ x, y }) => (
  <g data-prop="field-stretcher-front" transform={`translate(${x} ${y})`} pointerEvents="none">
    {/* Subtle front canvas hem lip */}
    <path d="M -148 8 Q 0 15 148 8 L 148 16 L -148 16 Z" fill="#B6A688" stroke={INK} strokeWidth={2.4} />
    {/* Front wooden pole */}
    <line x1={-216} y1={STRETCHER_HANDLE_DY} x2={216} y2={STRETCHER_HANDLE_DY} stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <line x1={-216} y1={STRETCHER_HANDLE_DY} x2={216} y2={STRETCHER_HANDLE_DY} stroke="#6E5338" strokeWidth={8} strokeLinecap="round" />
    {/* Wrapped leather hand-grips at exact left & right handle coordinates */}
    <rect x={-STRETCHER_HANDLE_DX - 16} y={STRETCHER_HANDLE_DY - 6} width={32} height={12} rx={4} fill="#3E2D1E" stroke={INK} strokeWidth={2.2} />
    <rect x={STRETCHER_HANDLE_DX - 16} y={STRETCHER_HANDLE_DY - 6} width={32} height={12} rx={4} fill="#3E2D1E" stroke={INK} strokeWidth={2.2} />
  </g>
);

/** Fallen Ottoman field cap resting on Gaza earth */
const FallenCap: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = -18 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} data-prop="fallen-cap">
    <ellipse cx={0} cy={8} rx={26} ry={6} fill="#14100C" opacity={0.34} />
    <path d="M -22 4 Q -18 -14 4 -14 Q 22 -14 24 4 Z" fill="#5D5841" stroke={INK} strokeWidth={2.8} />
    <path d="M -25 4 L 26 4" stroke="#3B3527" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/**
 * Renders WWI Episode Acts 5–8 (Shots W20–W33, 03:41.5 – 07:04.132).
 * Every shot uses:
 * - Shared RTL text/card engine (`RtlText`/`RtlCard`/`ArchivalMapHeader`) with zero clipping
 * - Physically accurate supine/propped ground poses (zero standing-leg tilt bugs!)
 * - Exact 2-bone IK stretcher handle locking & synchronized medic evacuation
 * - Split front/back hospital bed layering + direct stretcher-to-ward injury continuity
 * - Exact 2-bone IK drawer grip in W27
 * - Narration-synced visual progression every ~3–4.5s (strictly <= 5s max)
 */
export const renderWwiShotPart2 = (
  shotId: string,
  t: number,
  lt: number,
): React.ReactNode | null => {
  const talk = (sp: 'mother' | 'yusuf' | 'maryam' | 'newWorker') =>
    isWwiSpeakerTalking(sp, t) ? 0.52 + 0.35 * Math.abs(Math.sin(t * 15)) : 0;

  switch (shotId) {
    // W20 (221.5 - 231.0): Gaza, Autumn 1917 — march -> distant tension -> concussion & full-body collapse onto earth
    case 'W20': {
      const hitAt = clamp((lt - 5.2) / 1.5, 0, 1);
      const settleDown = easeInOut(clamp((lt - 6.4) / 2.2, 0, 1));
      const subtleShake = lt > 5.2 && lt < 6.3 ? Math.sin(lt * 34) * 5.5 * (1 - (lt - 5.2) / 1.1) : 0;
      const groundY = 842;

      const yScale = 0.94;
      const sScale = 0.96;
      const yusufPose =
        hitAt < 0.15
          ? walkPose(
              lerp(620, 845, clamp(lt / 5.2, 0, 1)),
              groundY,
              yScale,
              1,
              { expr: 'worried' },
              185,
              0,
            )
          : idlePose(
              lerp(845, 785, settleDown),
              lerp(groundY, 838 + LEG_LEN * yScale, easeInOut(hitAt)),
              yScale,
              1,
              t,
              {
                expr: 'strain',
                yaw: 0.62,
                spin: lerp(14, 64, easeInOut(hitAt)),
                tilt: lerp(8, -10, settleDown),
                headTilt: lerp(6, -42, settleDown),
                legL: { a: lerp(-18, -22, settleDown), b: lerp(-24, -14, settleDown) },
                legR: { a: lerp(20, -8, settleDown), b: lerp(-16, -8, settleDown) },
                armL: { a: lerp(54, 96, settleDown), b: lerp(18, 16, settleDown) },
                armR: { a: lerp(34, 48, settleDown), b: lerp(24, 12, settleDown) },
              },
            );

      // Salem collapses onto the Gaza earth naturally (whole-body spin -> supine flush on ground, ZERO standing legs!)
      const salemPose =
        hitAt < 0.15
          ? walkPose(lerp(1030, 1280, clamp(lt / 5.2, 0, 1)), groundY, sScale, 1, { expr: 'determined' }, 185, 1.0)
          : idlePose(
              lerp(1280, 1305, settleDown),
              lerp(groundY, 874 + LEG_LEN * sScale, easeInOut(hitAt)),
              sScale,
              1,
              t,
              {
                expr: 'tired',
                blink: settleDown > 0.3 ? 1 : 0,
                yaw: 0.28,
                spin: lerp(-18, -86, easeInOut(hitAt)),
                tilt: 0,
                headTilt: lerp(4, -6, settleDown),
                legL: { a: lerp(10, 10, settleDown), b: lerp(-14, -16, settleDown) },
                legR: { a: lerp(-6, -4, settleDown), b: lerp(-8, -10, settleDown) },
                armL: { a: lerp(-50, -152, settleDown), b: -10 },
                armR: { a: lerp(8, -10, settleDown), b: 14 },
              },
            );

      return (
        <g>
          <Camera x={960 + subtleShake} y={lerp(525, 575, hitAt)} z={lerp(1.03, 1.2, hitAt)}>
            <DesertFrontSet t={t} mode="gazaAutumn" />
            {hitAt > 0 ? (
              <ellipse
                cx={1510}
                cy={lerp(660, 540, hitAt)}
                rx={lerp(65, 290, hitAt)}
                ry={lerp(35, 155, hitAt)}
                fill="#A8967E"
                opacity={0.48 * (1 - hitAt * 0.35)}
              />
            ) : null}
            {/* Grounded shadows directly underneath both fallen bodies */}
            {hitAt >= 0.4 ? (
              <>
                <ellipse cx={1365} cy={832} rx={190} ry={20} fill="#14100C" opacity={0.38 * hitAt} />
                <ellipse cx={735} cy={836} rx={172} ry={20} fill="#14100C" opacity={0.36 * hitAt} />
              </>
            ) : null}
            <Actor
              look={settleDown > 0.25 ? WWI_LOOKS.salemFallen : WWI_LOOKS.salem}
              pose={salemPose}
              shadow={hitAt >= 0.15 ? 0 : 0.9}
            />
            <Actor
              look={settleDown > 0.25 ? WWI_LOOKS.yusufInjured : WWI_LOOKS.yusufPatched}
              pose={yusufPose}
              shadow={hitAt >= 0.15 ? 0 : 0.9}
            />
            {settleDown > 0.3 ? (
              <g opacity={clamp((settleDown - 0.3) / 0.4, 0, 1)}>
                <FallenCap x={878} y={846} rot={24} />
                <FallenCap x={1152} y={842} rot={-28} />
              </g>
            ) : null}
          </Camera>
          <LocationCard title="غزة، خريف 1917" subtitle="انكسار الخط العثماني" accent="#C4674E" opacity={clamp(lt / 0.8, 0, 1)} />
        </g>
      );
    }

    // W21 (231.0 - 239.5): Ground-level POV — Yusuf propped low on Gaza earth reaching toward Salem's stitched cuff thread
    // Beat 1 (0.0..2.8s): Yusuf calls out & extends trembling arm across dust toward Salem lying naturally flat on ground
    // Beat 2 (2.8..6.0s): Camera pushes in + detail inset reveals Salem's iconic stitched cuff thread (from W12)
    // Beat 3 (6.0..8.5s): Yusuf tries to push up, injured leg fails -> distant field medics with stretcher appear on left horizon
    case 'W21': {
      const reach = easeInOut(clamp(lt / 3.4, 0, 1));
      const strainTry = Math.sin(clamp((lt - 5.4) / 2.2, 0, 1) * Math.PI);
      const tremor = lt > 2.2 ? Math.sin(lt * 13) * 1.8 : 0;
      const medicsHorizonP = easeInOut(clamp((lt - 6.0) / 2.5, 0, 1));
      const yScale = 0.94;
      const sScale = 0.96;

      // Yusuf genuinely down flush on the earth (poseY = 838 -> hips, braced right hand, & injured leg rest directly on dirt!)
      const yusufPose = idlePose(785, 838 - strainTry * 8 + LEG_LEN * yScale, yScale, 1, t, {
        expr: strainTry > 0.2 ? 'strain' : 'sad',
        yaw: 0.65,
        spin: 64 - strainTry * 4,
        tilt: -10 - strainTry * 4,
        headTilt: -42 + strainTry * 4,
        armL: { a: lerp(96, 120, reach) + tremor, b: lerp(18, 6, reach) },
        armR: { a: 48, b: 12 },
        legL: { a: -22, b: -14 },
        legR: { a: -8, b: -8 },
        handL: 'open',
      });

      // Salem lying naturally supine flush on the Gaza earth (spin=-86, head & legs flat on dirt, ZERO standing legs!)
      // Left arm extends cleanly leftward across foreground dust showing his stitched tailor cuff thread (`sleeveThread: true`)
      const salemPose = idlePose(1290, 874 + LEG_LEN * sScale, sScale, 1, t, {
        expr: 'tired',
        blink: 1,
        yaw: 0.28,
        spin: -86,
        tilt: 0,
        headTilt: -6,
        armL: { a: -152, b: -10 },
        armR: { a: -10, b: 14 },
        legL: { a: 10, b: -16 },
        legR: { a: -4, b: -10 },
        handL: 'open',
      });

      const camX = lt < 5.8 ? lerp(985, 1020, easeInOut(lt / 5.8)) : lerp(1020, 915, easeInOut((lt - 5.8) / 2.7));
      const camY = lt < 5.8 ? lerp(590, 622, easeInOut(lt / 5.8)) : lerp(622, 575, easeInOut((lt - 5.8) / 2.7));
      const camZ = lt < 5.8 ? lerp(1.16, 1.34, easeInOut(lt / 5.8)) : lerp(1.34, 1.14, easeInOut((lt - 5.8) / 2.7));

      return (
        <g data-shot="W21">
          <Camera x={camX} y={camY} z={camZ}>
            <DesertFrontSet t={t} mode="gazaAutumn" />

            {/* Beat 3 (6.0..8.5s): Approaching field medics silhouette on left dusty ridge */}
            {medicsHorizonP > 0.02 ? (
              <g opacity={medicsHorizonP * 0.72} transform={`translate(${lerp(180, 355, medicsHorizonP)} 660) scale(0.42)`}>
                <rect x={-70} y={-24} width={140} height={14} rx={4} fill="#4D4438" stroke={INK} strokeWidth={3} />
                <circle cx={-92} cy={-64} r={16} fill="#3F3B31" stroke={INK} strokeWidth={3} />
                <rect x={-106} y={-48} width={28} height={54} rx={8} fill="#4A4638" stroke={INK} strokeWidth={3} />
                <circle cx={92} cy={-64} r={16} fill="#3F3B31" stroke={INK} strokeWidth={3} />
                <rect x={78} y={-48} width={28} height={54} rx={8} fill="#4A4638" stroke={INK} strokeWidth={3} />
              </g>
            ) : null}

            {/* Tailored ground contact shadows directly underneath both lying bodies */}
            <ellipse cx={1355} cy={832} rx={196} ry={21} fill="#14100C" opacity={0.42} />
            <ellipse cx={735} cy={836} rx={174} ry={21} fill="#14100C" opacity={0.4} />
            <FallenCap x={1135} y={842} rot={-26} />
            <FallenCap x={878} y={846} rot={22} />

            {/* Salem lying flat on ground with stitched sleeve thread visible */}
            <Actor look={WWI_LOOKS.salemFallen} pose={salemPose} shadow={0} />
            {/* Yusuf propped low on earth reaching out toward Salem */}
            <Actor look={WWI_LOOKS.yusufInjured} pose={yusufPose} shadow={0} />
          </Camera>

          {/* Beat 2 (2.2..6.6s): Focused macro medallion highlighting Salem's stitched cuff thread & Yusuf's reaching hand */}
          {lt > 2.0 && lt < 6.8 ? (
            <g
              data-motif="cuff-thread-inset"
              opacity={clamp((lt - 2.0) / 0.7, 0, 0.96) * (1 - clamp((lt - 6.0) / 0.8, 0, 1))}
              transform={`translate(1525 255) scale(${lerp(0.94, 1.03, clamp((lt - 2.0) / 4.2, 0, 1))})`}
            >
              <circle cx={0} cy={0} r={146} fill="#342D25" stroke="#D9BF93" strokeWidth={4.5} />
              {/* Salem's khaki sleeve cuff & unmistakable cream tailor stitch thread from W12 */}
              <rect x={-16} y={-34} width={126} height={66} rx={12} fill="#615C44" stroke={INK} strokeWidth={4} />
              <line x1={6} y1={-30} x2={6} y2={30} stroke="#EFE1BC" strokeWidth={4} strokeDasharray="8 6" />
              <line x1={18} y1={-28} x2={18} y2={28} stroke="#C9A86A" strokeWidth={2.5} strokeDasharray="6 6" />
              <path d="M 4 -8 Q -28 -2 -44 26" fill="none" stroke="#F4E7C3" strokeWidth={3.8} strokeLinecap="round" />
              {/* Yusuf's dusty fingertips reaching from the left, falling painfully short */}
              <g transform={`translate(${lerp(-104, -76, reach)} 4)`}>
                <path d="M -28 -16 L 14 -12 Q 24 -8 18 2 L -28 16 Z" fill="#E4CEB2" stroke={INK} strokeWidth={3.2} />
                <line x1={4} y1={-4} x2={18} y2={-4} stroke={INK} strokeWidth={2.2} />
              </g>
              <RtlText text="الخيط في كم سالم" x={0} y={102} maxWidth={230} fontSize={22} fontWeight={700} fill="#E8D8B8" align="center" maxLines={1} />
            </g>
          ) : null}
        </g>
      );
    }

    // W22 (239.5 - 248.0): Stretcher Evacuation & Musical Silence — Salem stays behind on the Gaza earth
    // Phase 1 (0.0..1.75s): Two Ottoman field medics arrive from left carrying stretcher & lower it cleanly BESIDE Yusuf (zero overlap!)
    // Phase 2 (1.75..3.75s): Both medics step beside Yusuf, crouch cleanly, lift him in an arc, and lay him FLUSH ON TOP OF the stretcher canvas
    // Phase 3 (3.75..4.85s): Both medics move to front & rear wooden handles, grip tightly (2-bone IK!), and rise together lifting the stretcher
    // Phase 4 (4.85..7.65s): Medics + stretcher + Yusuf move smoothly LEFTWARD completely out of frame in synchronized stride while Yusuf watches Salem
    // Phase 5 (7.45..8.5s): Quiet stillness on Salem remaining in dust + footstep/curtain bridge directly into W23 Hospital!
    case 'W22': {
      const groundY = 842;
      const stretcherGroundY = 816;
      const stretcherCarryY = 728;
      const stretcherParkX = 585; // Placed cleanly left of Yusuf (x=875) so zero arrival overlap!
      const yusufGroundX = 875;
      const yusufGroundPoseY = 838;
      const yusufOnCanvasScale = 0.86;
      const yusufGroundScale = 0.94;
      const sScale = 0.96;

      const arriveP = easeInOut(clamp(lt / 1.2, 0, 1));
      const lowerP = easeInOut(clamp((lt - 1.1) / 0.65, 0, 1));
      const reachYusufP = easeInOut(clamp((lt - 1.75) / 0.55, 0, 1));
      const liftOntoCanvasP = easeInOut(clamp((lt - 2.3) / 1.25, 0, 1));
      const returnHandlesP = easeInOut(clamp((lt - 3.6) / 0.55, 0, 1));
      const riseCarryP = easeInOut(clamp((lt - 4.15) / 0.7, 0, 1));
      const exitP = clamp((lt - 4.85) / 2.75, 0, 1);
      const exitEase = easeInOut(exitP);
      const fadeToWard = clamp((lt - 7.45) / 1.05, 0, 1);

      const arriveBob = lt < 1.2 ? Math.abs(Math.sin(lt * 7.8)) * 7 * (1 - lowerP) : 0;
      const exitBob = lt >= 4.85 && lt < 7.65 ? Math.abs(Math.sin(exitP * Math.PI * 5)) * 7 : 0;

      // Exact stretcher world coordinates across all 5 phases
      let stretcherX = stretcherParkX;
      let stretcherY = stretcherGroundY;
      if (lt < 1.75) {
        stretcherX = lerp(190, stretcherParkX, arriveP);
        stretcherY = lerp(stretcherCarryY, stretcherGroundY, lowerP) - arriveBob;
      } else if (lt < 4.15) {
        stretcherX = stretcherParkX;
        stretcherY = stretcherGroundY;
      } else if (lt < 4.85) {
        stretcherX = stretcherParkX;
        stretcherY = lerp(stretcherGroundY, stretcherCarryY, riseCarryP);
      } else {
        stretcherX = lerp(stretcherParkX, -440, exitEase);
        stretcherY = stretcherCarryY - exitBob;
      }

      const leftHandle = { x: stretcherX - STRETCHER_HANDLE_DX, y: stretcherY + STRETCHER_HANDLE_DY };
      const rightHandle = { x: stretcherX + STRETCHER_HANDLE_DX, y: stretcherY + STRETCHER_HANDLE_DY };

      // Helper to build a medic crouching or standing with BOTH hands IK-locked to an exact world target
      const buildMedicHolding = (
        mx: number,
        facing: 1 | -1,
        yaw: number,
        crouchAmt: number,
        targetX: number,
        targetY: number,
        walking: boolean,
        stridePhase: number,
        grip: boolean,
      ) => {
        const scale = 0.94;
        if (walking) {
          const wp = walkPose(mx, groundY, scale, facing, { expr: 'determined' }, 170, stridePhase);
          const armL = solveArmToWorldTarget(wp.x, groundY, scale, facing, wp.yaw, 'L', targetX, targetY, wp.tilt, wp.y);
          const armR = solveArmToWorldTarget(wp.x, groundY, scale, facing, wp.yaw, 'R', targetX, targetY, wp.tilt, wp.y);
          return {
            ...wp,
            armL,
            armR,
            handL: grip ? ('grip' as const) : ('open' as const),
            handR: grip ? ('grip' as const) : ('open' as const),
          };
        }
        const hipDrop = crouchAmt * 50;
        const poseY = groundY - LEG_LEN * scale + hipDrop;
        const tilt = facing * crouchAmt * 22;
        const armL = solveArmToWorldTarget(mx, groundY, scale, facing, yaw, 'L', targetX, targetY, tilt, poseY);
        const armR = solveArmToWorldTarget(mx, groundY, scale, facing, yaw, 'R', targetX, targetY, tilt, poseY);
        return idlePose(mx, groundY + hipDrop, scale, facing, t, {
          expr: 'determined',
          yaw,
          tilt,
          headTilt: facing * crouchAmt * 10,
          armL,
          armR,
          handL: grip ? 'grip' : 'open',
          handR: grip ? 'grip' : 'open',
          legL: { a: lerp(6, 42, crouchAmt), b: lerp(-4, -74, crouchAmt) },
          legR: { a: lerp(-6, -24, crouchAmt), b: lerp(-4, -56, crouchAmt) },
          groundY,
        });
      };

      let medicAPose;
      let medicBPose;
      const liftArc = Math.sin(liftOntoCanvasP * Math.PI) * 52;

      // Exact Yusuf supine resting offset ON TOP OF the stretcher canvas (back & head flush atop canvas, zero hair poke below rail!)
      const yusufCanvasX = stretcherX + 54;
      const yusufCanvasPoseY = stretcherY + 28;

      if (lt < 1.75) {
        // Phase 1: Walking in from left holding handles -> crouching to lower stretcher onto dirt BESIDE Yusuf
        const walkingIn = lt < 1.15;
        medicAPose = buildMedicHolding(
          stretcherX - 218,
          1,
          0.55,
          lowerP,
          leftHandle.x,
          leftHandle.y,
          walkingIn,
          0,
          true,
        );
        medicBPose = buildMedicHolding(
          stretcherX + 218,
          1,
          lerp(0.55, -0.52, lowerP),
          lowerP,
          rightHandle.x,
          rightHandle.y,
          walkingIn,
          1.4,
          true,
        );
      } else if (lt < 3.6) {
        // Phase 2: Stepping behind stretcher/Yusuf, crouching cleanly, and lifting him leftward onto the waiting stretcher canvas
        const mAx = lerp(stretcherX - 218, lerp(735, stretcherParkX - 80, liftOntoCanvasP), reachYusufP);
        const mBx = lerp(stretcherX + 218, lerp(970, stretcherParkX + 145, liftOntoCanvasP), reachYusufP);
        // Smoothly release handles and reach onto Yusuf's legs & upper back along the exact lift trajectory
        const liftLegsX = lerp(795, stretcherParkX - 75, liftOntoCanvasP);
        const liftLegsY = lerp(816, stretcherGroundY - 22, liftOntoCanvasP) - liftArc;
        const liftBackX = lerp(915, stretcherParkX + 65, liftOntoCanvasP);
        const liftBackY = lerp(788, stretcherGroundY - 26, liftOntoCanvasP) - liftArc;
        const targetLegsX = lerp(leftHandle.x, liftLegsX, reachYusufP);
        const targetLegsY = lerp(leftHandle.y, liftLegsY, reachYusufP);
        const targetBackX = lerp(rightHandle.x, liftBackX, reachYusufP);
        const targetBackY = lerp(rightHandle.y, liftBackY, reachYusufP);
        const crouchLift = lerp(0.95, 0.55, Math.sin(liftOntoCanvasP * Math.PI));

        medicAPose = buildMedicHolding(mAx, 1, 0.52, crouchLift, targetLegsX, targetLegsY, false, 0, liftOntoCanvasP > 0.02);
        medicBPose = buildMedicHolding(mBx, -1, -0.52, crouchLift, targetBackX, targetBackY, false, 0, liftOntoCanvasP > 0.02);
      } else if (lt < 4.85) {
        // Phase 3: Returning cleanly to left & right wooden handles, gripping firmly, and lifting stretcher together
        const mAx = lerp(stretcherParkX - 80, stretcherX - 218, returnHandlesP);
        const mBx = lerp(stretcherParkX + 145, stretcherX + 218, returnHandlesP);
        const crouchAmt = lerp(0.95, 0.0, riseCarryP);
        medicAPose = buildMedicHolding(mAx, -1, -0.58, crouchAmt, leftHandle.x, leftHandle.y, false, 0, true);
        medicBPose = buildMedicHolding(mBx, -1, -0.58, crouchAmt, rightHandle.x, rightHandle.y, false, 0, true);
      } else {
        // Phase 4: Synchronized evacuation walk LEFTWARD completely out of frame with hands locked to wooden handles!
        const carryPhase = exitP * Math.PI * 5;
        medicAPose = buildMedicHolding(
          stretcherX - 218,
          -1,
          -0.58,
          0,
          leftHandle.x,
          leftHandle.y,
          true,
          carryPhase,
          true,
        );
        medicBPose = buildMedicHolding(
          stretcherX + 218,
          -1,
          -0.58,
          0,
          rightHandle.x,
          rightHandle.y,
          true,
          carryPhase + 0.5,
          true,
        );
      }

      // Yusuf: flush on ground -> lifted smoothly in an arc -> resting FLUSH ON TOP OF the stretcher canvas!
      let yusufPose;
      if (lt < 2.3) {
        yusufPose = idlePose(yusufGroundX, yusufGroundPoseY + LEG_LEN * yusufGroundScale, yusufGroundScale, 1, t, {
          expr: 'sad',
          yaw: 0.62,
          spin: 64,
          tilt: -10,
          headTilt: -42,
          armL: { a: 112, b: 12 },
          armR: { a: 48, b: 12 },
          legL: { a: -22, b: -14 },
          legR: { a: -8, b: -8 },
        });
      } else if (lt < 3.55) {
        const u = liftOntoCanvasP;
        const rolledSupine = u >= 0.42;
        const sc = lerp(yusufGroundScale, yusufOnCanvasScale, u);
        const curPoseY = lerp(yusufGroundPoseY, yusufCanvasPoseY, u) - liftArc;
        yusufPose = idlePose(
          lerp(yusufGroundX, yusufCanvasX, u),
          curPoseY + LEG_LEN * sc,
          sc,
          rolledSupine ? -1 : 1,
          t,
          {
            expr: 'strain',
            yaw: rolledSupine ? -0.32 : 0.55,
            spin: lerp(64, 88, u),
            tilt: lerp(-10, 0, u),
            headTilt: rolledSupine ? 14 : -36,
            armL: { a: lerp(90, -14, u), b: lerp(18, 40, u) },
            armR: { a: lerp(42, -8, u), b: lerp(14, 34, u) },
            legL: { a: lerp(-22, -4, u), b: lerp(-14, -8, u) },
            legR: { a: lerp(-8, 6, u), b: lerp(-8, -10, u) },
          },
        );
      } else {
        // Resting 100% FLUSH ON TOP OF the stretcher canvas cloth (back on canvas, head on bolster, bandaged leg clear!)
        yusufPose = idlePose(
          yusufCanvasX,
          yusufCanvasPoseY + LEG_LEN * yusufOnCanvasScale,
          yusufOnCanvasScale,
          -1,
          t,
          {
            expr: 'sad',
            yaw: -0.32,
            look: 0.72,
            spin: 88,
            tilt: 0,
            headTilt: 14,
            armL: { a: -14, b: 40 },
            armR: { a: -8, b: 34 },
            legL: { a: -4, b: -8 },
            legR: { a: 6, b: -10 },
          },
        );
      }

      // Salem STAYS BEHIND lying naturally supine flush on the Gaza earth (ZERO standing legs! Stitched cuff thread visible!)
      const salemStill = idlePose(1355, 874 + LEG_LEN * sScale, sScale, 1, t, {
        expr: 'tired',
        blink: 1,
        yaw: 0.28,
        spin: -86,
        tilt: 0,
        headTilt: -6,
        armL: { a: -152, b: -10 },
        armR: { a: -10, b: 14 },
        legL: { a: 10, b: -16 },
        legR: { a: -4, b: -10 },
      });

      // Clamp camX <= 1095 at z=1.18 so right edge (1095 + 813.5 = 1908.5) stays strictly inside the 1920 background!
      const camX = lt < 5.0 ? lerp(935, 905, clamp(lt / 5.0, 0, 1)) : lerp(905, 1095, easeInOut(clamp((lt - 5.0) / 3.2, 0, 1)));
      const camZ = lt < 5.0 ? lerp(1.04, 1.08, clamp(lt / 5.0, 0, 1)) : lerp(1.08, 1.18, clamp((lt - 5.0) / 3.2, 0, 1));
      const yusufOnStretcher = lt >= 2.3;
      const medicsBehindForLift = lt >= 1.75 && lt < 3.65;

      return (
        <g data-shot="W22">
          <Camera x={camX} y={565} z={camZ}>
            <DesertFrontSet t={t} mode="gazaAutumn" />

            {/* Salem stays behind flush on the Gaza earth in quiet dust */}
            <ellipse cx={1420} cy={832} rx={192} ry={20} fill="#14100C" opacity={0.42} />
            <FallenCap x={1210} y={842} rot={-26} />
            <Actor look={WWI_LOOKS.salemFallen} pose={salemStill} shadow={0} />

            {/* Yusuf's fallen cap stays behind in the dust as he is evacuated */}
            <FallenCap x={945} y={846} rot={24} />

            {/* Ground shadow directly under Yusuf before he is lifted onto the canvas */}
            {!yusufOnStretcher ? (
              <ellipse cx={825} cy={836} rx={165} ry={20} fill="#14100C" opacity={0.38} />
            ) : null}

            {/* LAYERED EVACUATION STACK: Medics stay unobstructed behind Yusuf during lift, then lock onto handles */}
            <Actor look={WWI_LOOKS.medicB} pose={medicBPose} />
            {medicsBehindForLift ? <Actor look={WWI_LOOKS.medicA} pose={medicAPose} /> : null}
            <FieldStretcherBack x={stretcherX} y={stretcherY} groundY={groundY} />
            <Actor look={WWI_LOOKS.yusufInjured} pose={yusufPose} shadow={0} />
            <FieldStretcherFront x={stretcherX} y={stretcherY} />
            {!medicsBehindForLift ? <Actor look={WWI_LOOKS.medicA} pose={medicAPose} /> : null}
          </Camera>

          {/* Motion-synced dusty veil carrying the leftward stretcher exit directly into W23 Hospital */}
          {fadeToWard > 0.01 ? (
            <rect x={0} y={0} width={1920} height={1080} fill="#18191D" opacity={fadeToWard * 0.88} />
          ) : null}
        </g>
      );
    }

    // W23 (248.0 - 268.0): Direct stretcher-arrival continuity into Field Hospital
    // Phase 1 (0.0..1.45s): Stretcher beside cot + medic helps Yusuf (SAME face + brow dressing + bandaged right leg + folded patched tunic!) settle onto mattress edge
    // Phase 2 (1.45..3.4s): Yusuf eases back onto pillow behind FieldHospitalBedFront blanket & rail while medic exits quietly with empty stretcher
    // Phase 3 (4.05..8.5s): Enamel tin plate drops at 252.2s -> Yusuf jolts & shields head
    // Phase 4 (8.5..11.4s): Embarrassed look under bed; Doctor steps closer
    // Phase 5 (11.4..20.0s): Shell Shock RTL card cleanly inside safe zone
    case 'W23': {
      const arrivalLift = 1 - clamp(lt / 0.45, 0, 1);
      const sitP = easeInOut(clamp(lt / 1.45, 0, 1));
      const reclineP = easeInOut(clamp((lt - 1.45) / 1.45, 0, 1));
      const medicExitP = easeInOut(clamp((lt - 1.75) / 1.85, 0, 1));
      const dropped = lt >= 4.05;
      const flinch = clamp((lt - 4.15) / 0.28, 0, 1) * (1 - clamp((lt - 8.2) / 1.2, 0, 1));
      const lookUnder = clamp((lt - 8.2) / 0.9, 0, 1) * (1 - clamp((lt - 11.4) / 1.1, 0, 1));
      const plateY = dropped ? lerp(668, 845, easeInOut(clamp((lt - 4.05) / 0.32, 0, 1))) : 668;
      const bedSag = clamp(0.45 + sitP * 0.35 + reclineP * 0.2, 0, 1);
      const blanketCover = reclineP;

      let yusufPose;
      if (lt < 1.45) {
        // Phase 1: Sitting on hospital mattress edge right after transfer from stretcher (brow gauze + bandaged right leg clearly visible!)
        const curX = lerp(788, 756, sitP);
        const curFeetY = lerp(846, 828, sitP);
        const braceArmL = solveArmToWorldTarget(curX, curFeetY, 0.95, 1, 0.45, 'L', 712, 702);
        const braceArmR = solveArmToWorldTarget(curX, curFeetY, 0.95, 1, 0.45, 'R', 810, 702);
        yusufPose = idlePose(curX, curFeetY, 0.95, 1, t, {
          expr: 'tired',
          yaw: 0.45,
          tilt: lerp(14, 10, sitP),
          headTilt: lerp(8, 6, sitP),
          armL: braceArmL,
          armR: braceArmR,
          legL: { a: lerp(38, 56, sitP), b: lerp(-52, -68, sitP) },
          legR: { a: lerp(32, 46, sitP), b: lerp(-38, -54, sitP) },
          groundY: 855,
        });
      } else {
        // Phase 2-5: Reclining comfortably INSIDE layered bed (legs behind FieldHospitalBedFront!)
        const curX = lerp(756, 686, reclineP);
        const curFeetY = lerp(828, 818, reclineP);
        const baseTilt = lerp(10, -16, reclineP);
        const finalTilt = baseTilt + flinch * 38 + lookUnder * 32;
        const baseArmL = { a: lerp(18, 12, reclineP), b: lerp(38, 18, reclineP) };
        const baseArmR = { a: lerp(22, 16, reclineP), b: lerp(36, 20, reclineP) };

        yusufPose = idlePose(curX, curFeetY, 0.95, 1, t, {
          expr: flinch > 0.2 ? 'shock' : lt > 8.5 ? 'sad' : 'tired',
          yaw: 0.48,
          tilt: finalTilt,
          headTilt: lerp(4, -6, reclineP) + flinch * 22 + lookUnder * 20,
          armL: {
            a: lerp(baseArmL.a, 82, flinch) - lookUnder * 18,
            b: lerp(baseArmL.b, 96, flinch) - lookUnder * 22,
          },
          armR: {
            a: lerp(baseArmR.a, 74, flinch) + lookUnder * 24,
            b: lerp(baseArmR.b, 92, flinch) - lookUnder * 26,
          },
          legL: { a: lerp(56, 82, reclineP), b: lerp(-68, -14, reclineP) },
          legR: { a: lerp(46, 76, reclineP), b: lerp(-54, -18, reclineP) },
          groundY: 855,
        });
      }

      // Field medic holding empty Gaza stretcher & exiting quietly right (0.0..3.6s) — links directly to W22!
      const showArrivalMedic = lt < 3.65;
      const exitStretcherX = lerp(1360, 2080, medicExitP);
      const exitStretcherY = lt < 1.75 ? 772 : 766 - Math.abs(Math.sin(medicExitP * Math.PI * 3)) * 5;
      const arrivalHandleX = exitStretcherX - STRETCHER_HANDLE_DX;
      const arrivalHandleY = exitStretcherY + STRETCHER_HANDLE_DY;
      const arrivalMedicPose =
        lt < 1.75
          ? idlePose(1185, 855, 0.94, 1, t, {
              expr: 'neutral',
              yaw: -0.45,
              tilt: 4,
              armL: solveArmToWorldTarget(1185, 855, 0.94, 1, -0.45, 'L', arrivalHandleX, arrivalHandleY, 4),
              armR: solveArmToWorldTarget(1185, 855, 0.94, 1, -0.45, 'R', arrivalHandleX, arrivalHandleY, 4),
              handL: 'grip',
              handR: 'grip',
            })
          : (() => {
              const wp = walkPose(exitStretcherX - 210, 855, 0.94, 1, { expr: 'neutral' }, 175, medicExitP * 6);
              return {
                ...wp,
                armL: solveArmToWorldTarget(wp.x, 855, 0.94, 1, wp.yaw, 'L', arrivalHandleX, arrivalHandleY, wp.tilt, wp.y),
                armR: solveArmToWorldTarget(wp.x, 855, 0.94, 1, wp.yaw, 'R', arrivalHandleX, arrivalHandleY, wp.tilt, wp.y),
                handL: 'grip' as const,
                handR: 'grip' as const,
              };
            })();

      const doctorX = lerp(1410, 1225, easeInOut(clamp((lt - 6.8) / 4.5, 0, 1)));
      const doctorPose = idlePose(doctorX, 855, 0.98, -1, t, {
        expr: flinch > 0.2 ? 'worried' : 'neutral',
        yaw: -0.52,
        headTilt: flinch > 0.2 ? 6 : 2,
        armR: { a: 28, b: 56 },
        heldPropR: { kind: 'notebook', scale: 0.95, gripState: 'gripping' },
      });

      const shockCard = clamp((lt - 10.6) / 0.9, 0, 1);
      const camX = lt < 3.6 ? lerp(795, 880, lt / 3.6) : lt < 10.6 ? lerp(880, 935, (lt - 3.6) / 7.0) : lerp(935, 860, (lt - 10.6) / 9.4);
      const camZ = lt < 3.6 ? lerp(1.24, 1.12, lt / 3.6) : lerp(1.12, 1.24, clamp((lt - 3.6) / 16.4, 0, 1));

      return (
        <g data-shot="W23">
          <Camera x={camX} y={548} z={camZ}>
            {/* BACK LAYER: Ward, iron headboard, mattress, pillow, bedside props, resting crutch */}
            <FieldHospitalSet t={t} bedSag={bedSag} crutchOnStand />

            {/* Folded Salem-patched khaki field tunic resting on bedside table lower shelf for unmistakable Gaza continuity */}
            <g transform="translate(1038 776)" data-motif="folded-patched-tunic">
              <rect x={0} y={0} width={72} height={24} rx={4} fill="#686146" stroke={INK} strokeWidth={2.4} />
              <rect x={40} y={5} width={16} height={14} rx={2} fill="#8D7A5B" stroke={INK} strokeWidth={1.6} />
              <rect x={42} y={7} width={12} height={10} fill="none" stroke="#E7D7B2" strokeWidth={1.3} strokeDasharray="2.5 2" />
            </g>

            {/* ACTOR LAYER: Yusuf (same face + brow gauze + bandaged right leg) cleanly inside bed layers */}
            <Actor look={WWI_LOOKS.yusufHospital} pose={yusufPose} shadow={reclineP > 0.35 ? 0 : 0.85} />

            {/* FRONT LAYER: Draped wool hospital blanket + front iron frame rail (zero clipping!) */}
            <FieldHospitalBedFront blanketCover={blanketCover} />

            {/* Arrival field medic exiting quietly with the empty Gaza stretcher (0.0..3.6s) */}
            {showArrivalMedic ? (
              <g opacity={clamp(1 - clamp((lt - 3.1) / 0.5, 0, 1), 0, 1)}>
                <FieldStretcherBack x={exitStretcherX} y={exitStretcherY} groundY={855} />
                <FieldStretcherFront x={exitStretcherX} y={exitStretcherY} />
                <Actor look={WWI_LOOKS.medicA} pose={arrivalMedicPose} />
              </g>
            ) : null}

            {/* Field Hospital Doctor (enters calmly once medic clears) */}
            {lt >= 3.2 ? (
              <Actor look={WWI_LOOKS.doctor} pose={doctorPose} opacity={clamp((lt - 3.2) / 0.8, 0, 1)} />
            ) : null}

            {/* Enamel tin plate falling beside Yusuf's cot at 252.2s */}
            <ellipse
              cx={1068 + (dropped ? 26 : 0)}
              cy={plateY}
              rx={32}
              ry={9}
              fill="#BFC5CC"
              stroke={INK}
              strokeWidth={3}
              transform={dropped ? `rotate(${14 * Math.sin(clamp((lt - 4.05) * 14, 0, 3.14))} 1094 ${plateY})` : undefined}
            />
          </Camera>
          <LocationCard title="مستشفى الميدان — التعافي" opacity={clamp((lt - 0.35) / 0.75, 0, 1)} />
          {/* Fixed RTL Shell Shock Card (clean right alignment inside safe zone, zero overflow!) */}
          {shockCard > 0.02 ? (
            <RtlCard
              title="صدمة القصف (Shell Shock)"
              subtitle={
                lt < 15.2
                  ? 'وصف الأطباء وقتها ردّة الفعل اللاإرادية باسم صدمة القصف'
                  : 'آثار الصدمة النفسية تبقى في الجسد حتى بعد الخروج من الخطر'
              }
              x={1195}
              y={64}
              width={642}
              minHeight={122}
              accent="#8FA6BD"
              bg="#14161D"
              opacity={shockCard}
              dataCard="shell-shock"
            />
          ) : null}
          {/* Opening curtain lifting seamlessly off W22 stretcher transition */}
          {arrivalLift > 0.01 ? (
            <rect x={0} y={0} width={1920} height={1080} fill="#18191D" opacity={arrivalLift * 0.88} />
          ) : null}
        </g>
      );
    }

    // W24 (268.0 - 283.0): Narration-synced Hospital Medicine — X-Ray -> Blood Transfusion -> Crutch Weight-Bearing Step
    // FIXED RTL cards inside safe zone with generous padding and zero overflow!
    case 'W24': {
      // 0..4.8s (268.0..272.8s): X-Ray plate focus (Yusuf resting in layered bed + Doctor)
      // 4.8..9.6s (272.8..277.6s): Blood Preservation & Transfusion focus
      // 9.6..15.0s (277.6..283.0s): Yusuf stands & walks carefully with wooden crutch learning to bear weight
      const walkingStage = lt >= 9.4;
      const walkProg = easeInOut(clamp((lt - 9.4) / 5.6, 0, 1));
      const xrayOpacity = clamp(lt / 0.7, 0, 1) * (1 - clamp((lt - 9.4) / 0.7, 0, 1));
      const bloodOpacity = clamp((lt - 4.4) / 0.8, 0, 1) * (1 - clamp((lt - 9.8) / 0.7, 0, 1));

      const yusufResting = idlePose(686, 818, 0.95, 1, t, {
        expr: 'tired',
        yaw: 0.45,
        tilt: -14,
        headTilt: -4,
        armL: { a: 12, b: 18 },
        armR: { a: 16, b: 20 },
        legL: { a: 82, b: -14 },
        legR: { a: 76, b: -18 },
        groundY: 855,
      });
      const yusufCrutch = walkPose(
        lerp(560, 960, walkProg),
        855,
        0.96,
        1,
        {
          expr: 'determined',
          handL: 'grip',
          heldPropL: { kind: 'crutch', scale: 0.95, gripState: 'gripping' },
        },
        245,
        0,
        { loadedArm: 'near' },
      );
      const doctorPose = idlePose(945, 855, 0.94, -1, t, {
        expr: 'neutral',
        yaw: -0.5,
        armR: { a: 36, b: 56 },
        heldPropR: { kind: 'notebook', scale: 0.95, gripState: 'gripping' },
      });

      return (
        <g>
          <Camera
            x={walkingStage ? lerp(760, 920, walkProg) : lerp(920, 900, clamp(lt / 9.4, 0, 1))}
            y={540}
            z={walkingStage ? lerp(1.06, 1.16, walkProg) : 1.0}
          >
            <FieldHospitalSet t={t} bedSag={walkingStage ? 0 : 0.9} crutchOnStand={!walkingStage} />
            {!walkingStage ? (
              <>
                <Actor look={WWI_LOOKS.yusufHospital} pose={yusufResting} shadow={0} />
                <FieldHospitalBedFront blanketCover={1} />
                <Actor look={WWI_LOOKS.doctor} pose={doctorPose} />
              </>
            ) : (
              <>
                <FieldHospitalBedFront blanketCover={0} />
                <Actor look={WWI_LOOKS.yusufHospital} pose={yusufCrutch} />
              </>
            )}
          </Camera>

          <LocationCard
            title={walkingStage ? 'التعافي — أولى الخطوات بالعكّاز' : 'طب الحرب العالمية الأولى'}
            opacity={1}
          />

          {/* Vintage Medical Schematic Cards (right safe zone x=1208..1844, completely clear of Doctor's face!) */}
          <g transform="translate(1208 82)">
            {/* X-Ray Diagram Card */}
            {xrayOpacity > 0.02 ? (
              <g opacity={xrayOpacity} data-card="hospital-xray">
                <rect x={0} y={0} width={636} height={246} rx={12} fill="#121A24" fillOpacity={0.94} stroke="#7CA8CC" strokeWidth={2.5} />
                <rect x={622} y={14} width={5} height={218} rx={2.5} fill="#7CA8CC" />
                {/* Radiograph plate illustration (left side of card, cleanly separated from right-aligned Arabic!) */}
                <g transform="translate(110 124)">
                  <rect x={-86} y={-72} width={172} height={144} rx={8} fill="#0B131D" stroke="#5E8BB0" strokeWidth={2.5} />
                  <line x1={-28} y1={-50} x2={-15} y2={50} stroke="#CFE6F7" strokeWidth={11} strokeLinecap="round" opacity={0.86} />
                  <line x1={17} y1={-46} x2={10} y2={50} stroke="#CFE6F7" strokeWidth={8} strokeLinecap="round" opacity={0.72} />
                  <circle cx={32} cy={4} r={7 + Math.sin(t * 5) * 2.5} fill="#F2B866" />
                  <circle cx={32} cy={4} r={16} fill="none" stroke="#F2B866" strokeWidth={1.8} strokeDasharray="4 3" opacity={0.7} />
                </g>
                {/* Right-aligned Arabic text strictly inside x=214..606 */}
                <RtlText
                  text="الأشعة السينية (تحديد الشظايا)"
                  x={606}
                  y={52}
                  maxWidth={388}
                  fontSize={25}
                  fontWeight={800}
                  fill="#E8F2FC"
                  align="right"
                  maxLines={2}
                />
                <RtlText
                  text="ساعدت الأطباء على تحديد موضع الشظايا بدقة قبل الجراحة في مستشفيات الحرب."
                  x={606}
                  y={128}
                  maxWidth={388}
                  fontSize={19}
                  fontWeight={500}
                  fill="#B8CDE0"
                  align="right"
                  maxLines={3}
                />
              </g>
            ) : null}

            {/* Blood Preservation & Transfusion Card */}
            {bloodOpacity > 0.02 ? (
              <g transform="translate(0 272)" opacity={bloodOpacity} data-card="hospital-blood">
                <rect x={0} y={0} width={636} height={240} rx={12} fill="#1C1417" fillOpacity={0.94} stroke="#C2716A" strokeWidth={2.5} />
                <rect x={622} y={14} width={5} height={212} rx={2.5} fill="#C2716A" />
                {/* Glass blood preservation bottle & tubing (left side of card) */}
                <g transform="translate(110 118)">
                  <rect x={-30} y={-60} width={60} height={102} rx={12} fill="#2A1D21" stroke="#DFCFC8" strokeWidth={3} />
                  <rect x={-24} y={-12} width={48} height={48} rx={7} fill="#9C2E32" />
                  <circle cx={0} cy={46 + ((t * 28) % 24)} r={3.5} fill="#D4585B" />
                  <path d="M 0 42 L 0 74 Q 0 88 46 88" fill="none" stroke="#C7585B" strokeWidth={4} />
                </g>
                {/* Right-aligned Arabic text strictly inside x=214..606 */}
                <RtlText
                  text="حفظ الدم ونقله للمصابين"
                  x={606}
                  y={52}
                  maxWidth={388}
                  fontSize={25}
                  fontWeight={800}
                  fill="#F6EAE7"
                  align="right"
                  maxLines={2}
                />
                <RtlText
                  text="تطوير طرق حفظ الدم ونقله أنقذ حياة آلاف المصابين ليتعلموا كيف يعيشون يومهم من جديد."
                  x={606}
                  y={124}
                  maxWidth={388}
                  fontSize={19}
                  fontWeight={500}
                  fill="#DFC7C4"
                  align="right"
                  maxLines={3}
                />
              </g>
            ) : null}
          </g>
        </g>
      );
    }

    // W25 (283.0 - 310.8): US & Russia Turning Point (1917-1918) — EXPLICITLY CALLED OUT BY USER!
    // Screen-space ArchivalMapHeader (ZERO clipping at 05:06!) + 7 narration-synced dynamic visual beats!
    case 'W25': {
      // Exact narration beat map:
      // 0.0..3.4s  (283.0..286.4s): Wide Atlantic-to-Russia archival map
      // 3.4..7.2s  (286.4..290.2s): Zoom into US -> April 1917 entry highlighted
      // 7.2..10.4s (290.2..293.4s): U-boat submarine warfare cutaway panel
      // 10.4..13.6s(293.4..296.6s): Zimmermann / Mexico telegram cutaway panel
      // 13.6..18.0s(296.6..301.0s): Widen & pan right to Russia -> Tsar falls & Bolsheviks rise
      // 18.0..22.6s(301.0..305.6s): Separate peace & Russia exits war (March 1918) on map/timeline
      // 22.6..27.8s(305.6..310.8s): Widen across Atlantic -> Surge of US troop convoys arriving in Europe
      const usHighlight = clamp((lt - 3.0) / 1.5, 0, 1);
      const uboatOpacity = clamp((lt - 7.0) / 0.6, 0, 1) * (1 - clamp((lt - 10.2) / 0.6, 0, 1));
      const telegramOpacity = clamp((lt - 10.2) / 0.6, 0, 1) * (1 - clamp((lt - 13.5) / 0.6, 0, 1));
      const rusHighlight = clamp((lt - 13.5) / 1.8, 0, 1);
      const rusExit = clamp((lt - 17.8) / 2.2, 0, 1);
      const troopsSurge = clamp((lt - 22.2) / 3.4, 0, 1);

      // Purposeful camera choreography: Wide -> US zoom -> Pan across Europe to Russia -> Widen to Atlantic convoys
      let camX = 960;
      let camY = 530;
      let camZ = 1.0;
      if (lt < 3.4) {
        const u = easeInOut(lt / 3.4);
        camX = lerp(960, 920, u);
        camZ = lerp(1.0, 1.04, u);
      } else if (lt < 13.5) {
        const u = easeInOut(clamp((lt - 3.4) / 2.0, 0, 1));
        camX = lerp(920, 560, u);
        camY = lerp(530, 465, u);
        camZ = lerp(1.04, 1.24, u);
      } else if (lt < 22.4) {
        const u = easeInOut(clamp((lt - 13.5) / 2.2, 0, 1));
        camX = lerp(560, 1380, u);
        camY = lerp(465, 465, u);
        camZ = lerp(1.24, 1.22, u);
      } else {
        const u = easeInOut(clamp((lt - 22.4) / 2.2, 0, 1));
        camX = lerp(1380, 820, u);
        camY = lerp(465, 510, u);
        camZ = lerp(1.22, 1.04, u);
      }

      const stageBadge =
        lt < 3.4
          ? '1917 — موازين القوى قبل التحوّل الكبير'
          : lt < 7.2
            ? 'أبريل 1917 — دخول الولايات المتحدة الحرب'
            : lt < 10.4
              ? 'حرب الغواصات الألمانية في المحيط الأطلسي'
              : lt < 13.6
                ? 'برقية زيمرمان (المكسيك) — 1917'
                : lt < 18.0
                  ? 'روسيا 1917 — سقوط القيصر وصعود البلاشفة'
                  : lt < 22.6
                    ? 'مارس 1918 — صلح منفصل وخروج روسيا من الحرب'
                    : '1918 — تدفّق القوات الأمريكية نحو أوروبا';

      return (
        <g>
          <Camera x={camX} y={camY} z={camZ}>
            <ArchivalMapFrame title="تحوّل موازين الحرب" yearLabel="1917 — 1918" hideHeader>
              {/* Atlantic Ocean tint band */}
              <rect x={485} y={140} width={310} height={620} rx={12} fill="#9DB3C0" opacity={0.34} />
              <RtlText text="المحيط الأطلسي" x={640} y={670} maxWidth={260} fontSize={22} fontWeight={700} fill="#344B5A" align="center" maxLines={1} />

              {/* UNITED STATES (Left) */}
              <g data-map-region="us">
                <rect
                  x={150}
                  y={275}
                  width={345}
                  height={285}
                  rx={12}
                  fill={usHighlight > 0.15 ? '#6D93BE' : '#B5BEC8'}
                  stroke={usHighlight > 0.15 ? '#1D3E63' : '#362E25'}
                  strokeWidth={usHighlight > 0.15 ? 5 : 3.5}
                />
                <RtlText text="الولايات المتحدة" x={322} y={360} maxWidth={310} fontSize={32} fontWeight={800} fill="#101B29" align="center" maxLines={1} />
                <RtlText text="دخول الحرب — أبريل 1917" x={322} y={418} maxWidth={310} fontSize={23} fontWeight={700} fill="#172A40" align="center" maxLines={1} opacity={clamp(usHighlight * 1.6, 0.25, 1)} />
                <RtlText text="حرب الغواصات + برقية المكسيك" x={322} y={468} maxWidth={300} fontSize={19} fontWeight={600} fill="#243447" align="center" maxLines={2} opacity={usHighlight} />
              </g>

              {/* EUROPE (Center) */}
              <g data-map-region="europe">
                <rect x={785} y={310} width={330} height={280} rx={12} fill="#C6A070" stroke="#362E25" strokeWidth={3.5} />
                <RtlText text="أوروبا" x={950} y={445} maxWidth={280} fontSize={38} fontWeight={800} fill="#261A10" align="center" maxLines={1} />
                <RtlText text="الجبهة الغربية" x={950} y={495} maxWidth={260} fontSize={22} fontWeight={700} fill="#4A321F" align="center" maxLines={1} />
              </g>

              {/* RUSSIA (Right) */}
              <g data-map-region="russia">
                <rect
                  x={1235}
                  y={245}
                  width={520}
                  height={355}
                  rx={12}
                  fill={rusExit > 0.25 ? '#B8A096' : rusHighlight > 0.15 ? '#B8786C' : '#9EB69E'}
                  stroke={rusHighlight > 0.15 ? '#6E241C' : '#362E25'}
                  strokeWidth={rusHighlight > 0.15 ? 5 : 3.5}
                />
                <RtlText text="روسيا" x={1495} y={335} maxWidth={460} fontSize={40} fontWeight={800} fill="#241512" align="center" maxLines={1} />
                {rusHighlight > 0.1 ? (
                  <g opacity={rusHighlight}>
                    {/* Tilted/fallen imperial crown motif */}
                    <g transform={`translate(1495 385) rotate(${lerp(0, -34, rusHighlight)})`} opacity={lerp(0.95, 0.4, rusExit)}>
                      <path d="M -26 12 L -32 -12 L -12 0 L 0 -18 L 12 0 L 32 -12 L 26 12 Z" fill="#C99A44" stroke={INK} strokeWidth={2.4} />
                    </g>
                    <RtlText text="سقوط القيصر وصعود البلاشفة (1917)" x={1495} y={448} maxWidth={480} fontSize={24} fontWeight={800} fill="#3B1813" align="center" maxLines={1} />
                  </g>
                ) : null}
                {rusExit > 0.1 ? (
                  <g opacity={rusExit}>
                    <rect x={1272} y={480} width={446} height={92} rx={8} fill="#241614" fillOpacity={0.88} stroke="#C96454" strokeWidth={2.4} />
                    <RtlText text="صلح منفصل وخروج من الحرب" x={1495} y={518} maxWidth={420} fontSize={23} fontWeight={700} fill="#F5DFD6" align="center" maxLines={1} />
                    <RtlText text="مارس 1918" x={1495} y={552} maxWidth={420} fontSize={20} fontWeight={700} fill="#E2A496" align="center" maxLines={1} />
                  </g>
                ) : null}
              </g>

              {/* Russian Eastern Front withdrawal dashed arrow */}
              <MapArrow d="M 1118 445 L 1232 445" progress={rusExit} color="#8E2B22" width={8} dashed />

              {/* US -> Europe Atlantic Troop Convoy Arrows */}
              <MapArrow d="M 495 365 Q 640 310 785 375" progress={usHighlight} color="#1E4C80" width={9} />
              <MapArrow d="M 495 435 Q 640 420 785 440" progress={troopsSurge} color="#1A4575" width={11} />
              <MapArrow d="M 495 505 Q 640 530 785 505" progress={troopsSurge} color="#1A4575" width={11} />
              {troopsSurge > 0.3 ? (
                <g opacity={troopsSurge}>
                  {/* Small convoy transport silhouettes crossing Atlantic */}
                  {[0, 1, 2].map((ci) => {
                    const cx = lerp(520, 745, clamp(troopsSurge - ci * 0.12, 0, 1));
                    const cy = 370 + ci * 66;
                    return (
                      <g key={ci} transform={`translate(${cx} ${cy})`}>
                        <path d="M -18 6 L -12 -6 L 14 -6 L 20 6 Z" fill="#1D3E63" stroke="#E8E0D0" strokeWidth={1.8} />
                      </g>
                    );
                  })}
                </g>
              ) : null}

              {/* Clean 1917-1918 Timeline strip elevated cleanly above bottom subtitle band */}
              <g transform="translate(190 668)">
                <line x1={0} y1={24} x2={1540} y2={24} stroke="#6E5A44" strokeWidth={5} />
                {[
                  { x: 180, label: 'أبريل 1917 — دخول أمريكا', active: usHighlight > 0.2 },
                  { x: 770, label: '1917 — سقوط القيصر والبلاشفة', active: rusHighlight > 0.2 },
                  { x: 1360, label: '1918 — خروج روسيا وتدفّق القوات', active: rusExit > 0.2 || troopsSurge > 0.2 },
                ].map((node) => (
                  <g key={node.label} transform={`translate(${node.x} 24)`}>
                    <circle cx={0} cy={0} r={node.active ? 14 : 9} fill={node.active ? '#9E3226' : '#8A765C'} stroke="#1B1614" strokeWidth={3} />
                    <RtlText text={node.label} x={0} y={44} maxWidth={420} fontSize={21} fontWeight={700} fill={node.active ? '#231610' : '#6A5844'} align="center" maxLines={1} />
                  </g>
                ))}
              </g>
            </ArchivalMapFrame>
          </Camera>

          {/* SCREEN-SPACE HEADER & ACTIVE BEAT BADGE (OUTSIDE <Camera> -> ZERO CLIPPING AT 05:06!) */}
          <ArchivalMapHeader title="تحوّل موازين الحرب — أمريكا وروسيا" yearLabel="1917 — 1918" />
          <RtlCard
            title={stageBadge}
            x={80}
            y={62}
            width={620}
            minHeight={74}
            accent={lt >= 13.5 && lt < 22.5 ? '#B84D3E' : '#4E82B5'}
            titleSize={24}
          />

          {/* Beat 3 Cutaway (7.0..10.4s): German U-Boat Submarine Warfare */}
          {uboatOpacity > 0.02 ? (
            <g opacity={uboatOpacity} transform="translate(1150 205)" data-cutaway="uboat">
              <rect x={0} y={0} width={686} height={356} rx={12} fill="#121A22" fillOpacity={0.95} stroke="#5F8FB8" strokeWidth={3} />
              <RtlText text="حرب الغواصات في المحيط الأطلسي" x={652} y={48} maxWidth={610} fontSize={26} fontWeight={800} fill="#EAF2FA" align="right" maxLines={1} />
              {/* Ocean horizon & submerged U-boat illustration */}
              <g transform="translate(36 74)">
                <rect x={0} y={0} width={614} height={248} rx={8} fill="#1B2E3E" stroke={INK} strokeWidth={2.5} />
                <rect x={0} y={0} width={614} height={92} fill="#2B3D4D" />
                {/* Merchant ship silhouette on surface */}
                <path d="M 410 92 L 430 62 L 550 62 L 570 92 Z" fill="#3B4248" stroke={INK} strokeWidth={2.5} />
                <rect x={472} y={38} width={18} height={24} fill="#2A2F35" />
                {/* Submerged U-boat silhouette + periscope */}
                <g transform={`translate(${lerp(60, 125, clamp((lt - 7.0) / 3.2, 0, 1))} 154)`}>
                  <ellipse cx={110} cy={22} rx={105} ry={22} fill="#2D363F" stroke={INK} strokeWidth={3} />
                  <rect x={82} y={-14} width={44} height={24} rx={4} fill="#36414B" stroke={INK} strokeWidth={2.5} />
                  <line x1={104} y1={-14} x2={104} y2={-66} stroke="#9BB0C2" strokeWidth={4} />
                  <line x1={104} y1={-66} x2={122} y2={-66} stroke="#9BB0C2" strokeWidth={4} />
                </g>
                {/* Dashed torpedo wake line */}
                <line x1={270} y1={174} x2={455} y2={106} stroke="#E27B58" strokeWidth={4} strokeDasharray="10 8" />
              </g>
            </g>
          ) : null}

          {/* Beat 4 Cutaway (10.2..13.6s): Zimmermann Cipher Telegram (Mexico) */}
          {telegramOpacity > 0.02 ? (
            <g opacity={telegramOpacity} transform="translate(1150 205)" data-cutaway="telegram">
              <rect x={0} y={0} width={686} height={356} rx={12} fill="#1E1814" fillOpacity={0.95} stroke="#D4A15A" strokeWidth={3} />
              <RtlText text="برقية زيمرمان — المكسيك (1917)" x={652} y={48} maxWidth={610} fontSize={26} fontWeight={800} fill="#F5E9D3" align="right" maxLines={1} />
              <g transform="translate(46 78)">
                <rect x={0} y={0} width={594} height={242} rx={6} fill="#EFE2C5" stroke={INK} strokeWidth={3.5} />
                <line x1={24} y1={52} x2={570} y2={52} stroke="#4A3A2B" strokeWidth={3} />
                <RtlText text="برقية مشفّرة سرّية — يناير 1917" x={562} y={36} maxWidth={520} fontSize={21} fontWeight={800} fill="#5C3B24" align="right" maxLines={1} />
                <text x={32} y={92} fill="#362D24" fontSize={18} fontFamily="monospace" fontWeight={700}>
                  13042  13401  8501  115  3528  416  17214
                </text>
                <RtlText text="عرض تحالف ألماني مع المكسيك ضد الولايات المتحدة" x={562} y={142} maxWidth={530} fontSize={22} fontWeight={700} fill="#231912" align="right" maxLines={2} />
                {/* Red intercepted seal */}
                <g transform="translate(115 186) rotate(-10)">
                  <rect x={-82} y={-24} width={164} height={48} rx={4} fill="none" stroke="#9E2A22" strokeWidth={4} />
                  <RtlText text="تم اعتراضها" x={0} y={8} maxWidth={150} fontSize={21} fontWeight={800} fill="#9E2A22" align="center" maxLines={1} />
                </g>
              </g>
            </g>
          ) : null}
        </g>
      );
    }

    // W26 (310.8 - 327.5): Dual Armistices — Mudros (Oct 30, 1918) & Nov 11, 1918 (FIXED RTL cards!) + sunlit Beirut daydream
    case 'W26': {
      const p = clamp(lt / 16.7, 0, 1);
      const card1 = clamp((lt - 0.3) / 0.9, 0, 1);
      const card2 = clamp((lt - 5.2) / 0.9, 0, 1);
      const bridgeLine = easeInOut(clamp((lt - 6.0) / 3.8, 0, 1));
      const daydream = easeInOut(clamp((lt - 10.4) / 1.4, 0, 1));
      const plateScale = lerp(0.98, 1.04, clamp(lt / 10.4, 0, 1));
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#141216" />
          <g
            opacity={1 - daydream * 0.85}
            transform={`translate(960 410) scale(${plateScale}) translate(-960 -410)`}
          >
            {/* Mudros Armistice Card (Right, properly right-anchored RTL!) */}
            <g opacity={card1} transform={`translate(1000 185) scale(${lerp(0.96, 1.0, card1)})`} data-card="armistice-mudros">
              <rect x={0} y={0} width={780} height={310} rx={12} fill="#231D1A" stroke="#D49A52" strokeWidth={3.5} />
              <rect x={764} y={18} width={6} height={274} rx={3} fill="#D49A52" />
              <RtlText text="الدولة العثمانية" x={742} y={76} maxWidth={700} fontSize={26} fontWeight={700} fill="#D9A45B" align="right" maxLines={1} />
              <RtlText text="مودروس، 30 أكتوبر 1918" x={742} y={162} maxWidth={700} fontSize={42} fontWeight={800} fill="#F5E9D3" align="right" maxLines={1} />
              <RtlText text="توقيع الهدنة وإنهاء القتال في الشرق الأوسط" x={742} y={232} maxWidth={700} fontSize={24} fontWeight={500} fill="#C4B5A0" align="right" maxLines={2} />
            </g>

            {/* Nov 11 Armistice Card (Left, properly right-anchored RTL!) */}
            <g opacity={card2} transform={`translate(140 185) scale(${lerp(0.96, 1.0, card2)})`} data-card="armistice-nov11">
              <rect x={0} y={0} width={780} height={310} rx={12} fill="#1B2028" stroke="#7EA4C4" strokeWidth={3.5} />
              <rect x={764} y={18} width={6} height={274} rx={3} fill="#7EA4C4" />
              <RtlText text="الجبهة الغربية — ألمانيا" x={742} y={76} maxWidth={700} fontSize={26} fontWeight={700} fill="#8AB2D4" align="right" maxLines={1} />
              <RtlText text="11 نوفمبر 1918" x={742} y={162} maxWidth={700} fontSize={44} fontWeight={800} fill="#EEF3F8" align="right" maxLines={1} />
              <RtlText text="توقيع الهدنة وتوقف القتال على الجبهة الغربية" x={742} y={232} maxWidth={700} fontSize={24} fontWeight={500} fill="#B8C4D0" align="right" maxLines={2} />
            </g>

            {/* Connecting 12-day armistice timeline bridge (animates smoothly 6.0..10.2s) */}
            <g transform="translate(260 585)" opacity={clamp(card2, 0, 1)}>
              <line x1={0} y1={0} x2={1400} y2={0} stroke="#443D38" strokeWidth={5} strokeLinecap="round" />
              <line x1={1400} y1={0} x2={lerp(1400, 0, bridgeLine)} y2={0} stroke="#D49A52" strokeWidth={6} strokeLinecap="round" />
              <circle cx={1400} cy={0} r={11} fill="#D49A52" />
              <circle cx={0} cy={0} r={11} fill={bridgeLine > 0.9 ? '#7EA4C4' : '#443D38'} />
              <RtlText
                text="اثنا عشر يومًا فصلت بين الهدنتين لتنتهي الحرب العالمية الأولى"
                x={700}
                y={54}
                maxWidth={1100}
                fontSize={25}
                fontWeight={700}
                fill="#DDD0BC"
                align="center"
                maxLines={1}
                opacity={clamp(bridgeLine * 1.6, 0, 1)}
              />
            </g>
          </g>

          {/* Soft sunlit daydream of Beirut doors opening */}
          {daydream > 0.02 ? (
            <g opacity={daydream}>
              <Camera x={960} y={540} z={lerp(1.04, 1.15, p)}>
                <BeirutHomeSet t={t} eraMute={0.25} hasHeirloomLamp flourLevel={0.78} />
                <rect x={0} y={0} width={1920} height={1080} fill="#F2D7A8" opacity={0.16} />
              </Camera>
              <RtlCard
                title="تخيّلتُ للهدنة صوتًا…"
                subtitle="أبوابًا تُفتح وبيوتًا تعود كما كانت"
                x={80}
                y={64}
                width={510}
                accent="#E2B26B"
                opacity={daydream}
              />
            </g>
          ) : null}
        </g>
      );
    }

    // W27 (327.5 - 339.2): EXACT opening camera axis — 2-bone IK hand grips brass knob, pulls drawer, places Maryam's letter
    case 'W27': {
      const p = clamp(lt / 11.7, 0, 1);
      const reachKnob = easeInOut(clamp(lt / 0.8, 0, 1));
      const drawerOpen = easeInOut(clamp((lt - 0.8) / 2.4, 0, 1));
      const reachInside = easeInOut(clamp((lt - 3.2) / 0.8, 0, 1));
      const liftToTable = easeInOut(clamp((lt - 4.0) / 1.4, 0, 1));
      const withdrawHand = easeInOut(clamp((lt - 5.4) / 1.6, 0, 1));
      const letterInHand = lt >= 4.0 && lt < 5.4;
      const onTable = lt >= 5.4;

      const knob = getBeirutDrawerKnobPos(drawerOpen);
      const cavity = { x: 1094, y: 710 };
      const tableSpot = { x: 1104, y: 656 };
      const restSpot = { x: 1055, y: 705 };

      let tx = lerp(1060, knob.x, reachKnob);
      let ty = lerp(700, knob.y, reachKnob);
      if (lt >= 3.2 && lt < 4.0) {
        tx = lerp(knob.x, cavity.x, reachInside);
        ty = lerp(knob.y, cavity.y, reachInside);
      } else if (lt >= 4.0 && lt < 5.4) {
        tx = lerp(cavity.x, tableSpot.x, liftToTable);
        ty = lerp(cavity.y, tableSpot.y, liftToTable);
      } else if (lt >= 5.4) {
        tx = lerp(tableSpot.x, restSpot.x, withdrawHand);
        ty = lerp(tableSpot.y, restSpot.y, withdrawHand);
      }

      const motherArmR = solveArmToWorldTarget(1012, 848, 0.96, 1, 0.56, 'R', tx, ty);
      const motherPose = idlePose(1012, 848, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.56,
        look: 0.55,
        headTilt: lerp(6, 11, p),
        armR: motherArmR,
        handR: lt >= 0.75 && lt < 5.4 ? 'grip' : 'open',
        heldPropR: letterInHand ? { kind: 'letter', scale: 1.0, gripState: 'gripping' } : undefined,
      });
      const yusufPose = idlePose(1345, 855, 1.0, -1, t, {
        expr: 'sad',
        yaw: -0.58,
        look: -0.6,
        headTilt: lerp(5, 11, p),
      });
      return (
        <Camera x={lerp(1105, 1095, p)} y={lerp(592, 608, p)} z={lerp(1.22, 1.4, p)}>
          <BeirutHomeSet
            t={t}
            eraMute={0.94}
            drawerOpen={drawerOpen}
            hasHeirloomLamp={false}
            flourLevel={0.18}
            letterInDrawer={!letterInHand && !onTable}
          />
          <Actor look={WWI_LOOKS.mother} pose={motherPose} />
          <Actor look={WWI_LOOKS.yusufReturnHome} pose={yusufPose} />
          {onTable ? (
            <g transform="translate(1060 648)">
              <rect x={0} y={0} width={92} height={22} rx={2} fill="#EFE2C2" stroke={INK} strokeWidth={2.5} />
              <line x1={14} y1={11} x2={78} y2={11} stroke="#7A654A" strokeWidth={1.8} />
            </g>
          ) : null}
        </Camera>
      );
    }

    // W28 (339.2 - 349.0): Intimate macro on Maryam's final handwritten page — FIXED RTL alignment!
    case 'W28': {
      const p = clamp(lt / 9.8, 0, 1);
      const focusFinalLine = easeInOut(clamp((lt - 2.6) / 2.4, 0, 1));
      const strokeReveal = easeInOut(clamp((lt - 4.4) / 2.2, 0, 1));
      return (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#181517" />
          <Camera
            x={lerp(960, 1055, strokeReveal)}
            y={lerp(495, 595, focusFinalLine)}
            z={lerp(1.0, 1.24, p)}
          >
            <g transform="translate(960 540) rotate(-1.5)">
              <rect x={-460} y={-320} width={920} height={640} rx={8} fill="#F1E4C6" stroke={INK} strokeWidth={5} />
              {[-210, -140, -70, 0, 70, 140, 210].map((ly) => (
                <line key={ly} x1={-410} y1={ly} x2={410} y2={ly} stroke="#9EB0BE" strokeWidth={2} opacity={0.55} />
              ))}
              {/* Fixed RTL right-aligned lines inside x=-400..+390 */}
              <RtlText text="أخي يوسف.. إن شاء الله ترجع بالسلامة" x={390} y={-156} maxWidth={780} fontSize={32} fontWeight={600} fill="#5A4B3C" align="right" maxLines={1} opacity={0.56} />
              <RtlText text="أمي تنتظرك كل يوم عند الشباك.." x={390} y={-86} maxWidth={780} fontSize={32} fontWeight={600} fill="#5A4B3C" align="right" maxLines={1} opacity={0.64} />
              <RtlText text="اليوم الخبّاز فتح" x={390} y={56} maxWidth={780} fontSize={52} fontWeight={800} fill="#231912" align="right" maxLines={1} />
              {/* Tiny unfinished stroke where Maryam's pen stopped */}
              <g opacity={strokeReveal} transform="translate(362 126)">
                <path
                  d="M 10 0 Q -4 4 -18 2"
                  fill="none"
                  stroke="#2B1F16"
                  strokeWidth={4.8}
                  strokeLinecap="round"
                />
                <circle cx={-20} cy={3} r={3.5} fill="#2B1F16" opacity={0.78} />
              </g>
            </g>
          </Camera>
        </g>
      );
    }

    // W29 (349.0 - 354.5): Mother & Yusuf break the loaf together beside the empty window chair
    case 'W29': {
      const p = clamp(lt / 5.5, 0, 1);
      const splitGap = easeInOut(clamp((lt - 1.0) / 1.8, 0, 1)) * 30;
      const motherPose = idlePose(940, 848, 0.94, 1, t, {
        expr: 'sad',
        yaw: 0.45,
        armR: { a: 36, b: 54 },
      });
      const yusufPose = idlePose(1285, 855, 1.0, -1, t, {
        expr: 'sad',
        yaw: -0.5,
        headTilt: 6,
        armL: { a: 38, b: 56 },
      });
      return (
        <Camera x={lerp(940, 855, p)} y={540} z={lerp(1.1, 1.0, p)}>
          <BeirutHomeSet t={t} eraMute={0.86} drawerOpen={0.4} hasHeirloomLamp={false} flourLevel={0.18} />
          <Actor look={WWI_LOOKS.mother} pose={motherPose} />
          <Actor look={WWI_LOOKS.yusufReturnHome} pose={yusufPose} />
          <g transform="translate(1105 654)">
            <ellipse cx={-34 - splitGap} cy={0} rx={36} ry={16} fill="#B87A3C" stroke={INK} strokeWidth={3.2} />
            <ellipse cx={34 + splitGap} cy={0} rx={36} ry={16} fill="#C68848" stroke={INK} strokeWidth={3.2} />
          </g>
        </Camera>
      );
    }

    // W30 (354.5 - 383.0): Four fallen empires -> Czechoslovakia & Poland -> Greater Lebanon 1920 & Mandates (Screen-Space Headers!)
    case 'W30': {
      const p = clamp(lt / 28.5, 0, 1);
      const showLevant = easeInOut(clamp((lt - 14.2) / 1.2, 0, 1));
      const britishFocus = easeInOut(clamp((lt - 20.5) / 2.2, 0, 1));
      return (
        <g>
          <g opacity={1 - showLevant}>
            <Camera x={960} y={lerp(520, 560, clamp(lt / 14.2, 0, 1))} z={lerp(1.0, 1.06, clamp(lt / 14.2, 0, 1))}>
              <ArchivalMapFrame title="نهاية أربع إمبراطوريات ودول جديدة" yearLabel="1918 — 1920" hideHeader>
                {[
                  { x: 185, y: 230, name: 'الإمبراطورية الروسية', delay: 3.2 },
                  { x: 565, y: 230, name: 'الإمبراطورية الألمانية', delay: 4.8 },
                  { x: 945, y: 230, name: 'النمسا والمجر', delay: 6.4 },
                  { x: 1325, y: 230, name: 'الدولة العثمانية', delay: 8.0 },
                ].map((emp) => {
                  const fallen = clamp((lt - emp.delay) / 0.85, 0, 1);
                  return (
                    <g key={emp.name} transform={`translate(${emp.x} ${emp.y})`}>
                      <rect x={0} y={0} width={335} height={152} rx={10} fill="#251F1C" stroke="#8C6E4E" strokeWidth={3} />
                      <RtlText text={emp.name} x={168} y={84} maxWidth={300} fontSize={28} fontWeight={800} fill="#EFE0C6" align="center" maxLines={2} />
                      {fallen > 0.05 ? (
                        <line
                          x1={24}
                          y1={76}
                          x2={lerp(24, 310, fallen)}
                          y2={76}
                          stroke="#B83B2E"
                          strokeWidth={7}
                        />
                      ) : null}
                    </g>
                  );
                })}
                <g opacity={clamp((lt - 9.6) / 1.0, 0, 1)} transform="translate(260 500)">
                  <rect x={0} y={0} width={620} height={240} rx={10} fill="#96B29C" stroke="#2D3C30" strokeWidth={3.5} />
                  <RtlText text="تشيكوسلوفاكيا" x={310} y={106} maxWidth={560} fontSize={40} fontWeight={800} fill="#162218" align="center" maxLines={1} />
                  <RtlText text="دولة جديدة بعد تفكك النمسا والمجر" x={310} y={166} maxWidth={560} fontSize={24} fontWeight={600} fill="#243827" align="center" maxLines={1} />
                </g>
                <g opacity={clamp((lt - 11.4) / 1.0, 0, 1)} transform="translate(1000 500)">
                  <rect x={0} y={0} width={620} height={240} rx={10} fill="#A3B6C6" stroke="#2C3945" strokeWidth={3.5} />
                  <RtlText text="بولندا المستقلة" x={310} y={106} maxWidth={560} fontSize={40} fontWeight={800} fill="#16202A" align="center" maxLines={1} />
                  <RtlText text="عادت دولة مستقلة على خريطة أوروبا" x={310} y={166} maxWidth={560} fontSize={24} fontWeight={600} fill="#233240" align="center" maxLines={1} />
                </g>
              </ArchivalMapFrame>
            </Camera>
            <ArchivalMapHeader title="نهاية أربع إمبراطوريات ودول جديدة" yearLabel="1918 — 1920" />
          </g>

          {/* 1920 Greater Lebanon & French / British Mandates Map */}
          <g opacity={showLevant}>
            <Camera
              x={lerp(840, 960, britishFocus)}
              y={lerp(485, 580, britishFocus)}
              z={lerp(1.12, 1.04, clamp((lt - 24.0) / 4.2, 0, 1))}
            >
              <ArchivalMapFrame title="إعلان دولة لبنان الكبير والانتدابات" yearLabel="بيروت، 1920" hideHeader>
                <rect x={360} y={230} width={660} height={295} rx={12} fill="#8FA8C4" stroke="#2B3D52" strokeWidth={4} />
                <RtlText text="لبنان وسوريا" x={690} y={320} maxWidth={580} fontSize={36} fontWeight={800} fill="#14202E" align="center" maxLines={1} />
                <RtlText text="تحت الانتداب الفرنسي" x={690} y={376} maxWidth={580} fontSize={26} fontWeight={700} fill="#1D2E42" align="center" maxLines={1} />
                <rect x={415} y={412} width={550} height={82} rx={8} fill="#1B2636" stroke="#D9A860" strokeWidth={2.8} />
                <RtlText text="إعلان دولة لبنان الكبير — 1920 (بيروت)" x={690} y={464} maxWidth={520} fontSize={28} fontWeight={800} fill="#F6E6C6" align="center" maxLines={1} />

                <rect
                  x={540}
                  y={565}
                  width={860}
                  height={265}
                  rx={12}
                  fill={britishFocus > 0.2 ? '#CFA17C' : '#C69D7E'}
                  stroke="#4F3524"
                  strokeWidth={britishFocus > 0.2 ? 5 : 4}
                />
                <RtlText text="فلسطين والعراق" x={970} y={672} maxWidth={780} fontSize={36} fontWeight={800} fill="#28190E" align="center" maxLines={1} />
                <RtlText text="تحت الانتداب البريطاني" x={970} y={732} maxWidth={780} fontSize={26} fontWeight={700} fill="#3B2415" align="center" maxLines={1} />
              </ArchivalMapFrame>
            </Camera>
            <ArchivalMapHeader title="إعلان دولة لبنان الكبير والانتدابات" yearLabel="بيروت، 1920" />
          </g>
        </g>
      );
    }

    // W31 (383.0 - 405.0): Treaty of Versailles, League of Nations, Depression & Rise of Nazism (5 crisp <= 4.5s beats!)
    case 'W31': {
      const p = clamp(lt / 22.0, 0, 1);
      const card = lt < 4.8 ? 0 : lt < 9.4 ? 1 : lt < 13.8 ? 2 : lt < 18.0 ? 3 : 4;
      const meta = [
        { date: 'باريس — 1919', title: 'معاهدة فرساي على ألمانيا', body: 'خسارة أراضٍ · قيود على الجيش · تعويضات ثقيلة', accent: '#9E3D2E' },
        { date: 'جنيف — 1920', title: 'قيام عصبة الأمم', body: 'أمل بحل خلافات الدول سلميًا قبل أن تتقاتل', accent: '#3D6B8C' },
        { date: '1929 — ثلاثينيات القرن العشرين', title: 'الكساد والبطالة والأزمة الاقتصادية', body: 'انهيار الأسواق وتفاقم الفقر والصراع السياسي في أوروبا', accent: '#7D5B34' },
        { date: 'ألمانيا — 1933', title: 'استغلال الغضب وصعود النازيين', body: 'توظيف الهزيمة والمعاهدة مع البطالة لإشعال التطرف', accent: '#8C2D24' },
        { date: 'أوروبا — نحو 1939', title: 'طريق مفتوح نحو حرب جديدة', body: 'اجتماع الأزمات المتراكمة أعاد العالم إلى حافة الصدام', accent: '#6B2420' },
      ][card];

      return (
        <g>
          <ArchivalMapFrame title="من فرساي إلى طريق حرب جديدة" yearLabel="1919 — 1938" hideHeader>
            <g transform={`translate(960 545) scale(${lerp(0.98, 1.05, p)})`}>
              <rect x={-560} y={-245} width={1120} height={495} rx={12} fill="#EFE2C6" stroke={INK} strokeWidth={5} />
              <rect x={-560} y={-245} width={1120} height={18} rx={4} fill={meta.accent} />
              <line x1={-500} y1={-142} x2={500} y2={-142} stroke="#2B221B" strokeWidth={3.5} />
              <RtlText text={meta.date} x={0} y={-172} maxWidth={960} fontSize={28} fontWeight={700} fill="#6F4C36" align="center" maxLines={1} />
              <RtlText text={meta.title} x={0} y={-46} maxWidth={1020} fontSize={46} fontWeight={800} fill="#1D1612" align="center" maxLines={2} />
              <RtlText text={meta.body} x={0} y={48} maxWidth={980} fontSize={29} fontWeight={600} fill="#46392E" align="center" maxLines={2} />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle
                  key={i}
                  cx={-160 + i * 80}
                  cy={168}
                  r={i === card ? 14 : 9}
                  fill={i <= card ? meta.accent : '#B5A68E'}
                />
              ))}
            </g>
          </ArchivalMapFrame>
          <ArchivalMapHeader title="من فرساي إلى طريق حرب جديدة" yearLabel="1919 — 1938" />
        </g>
      );
    }

    // W32 (405.0 - 415.0): Beirut, September 1939 — Aged Yusuf (+25 years) reads Poland invasion news
    case 'W32': {
      const p = clamp(lt / 10.0, 0, 1);
      const newsPop = clamp((lt - 2.2) / 0.7, 0, 1) * (1 - clamp((lt - 7.4) / 0.8, 0, 1));
      const somberPush = easeInOut(clamp((lt - 6.8) / 3.2, 0, 1));
      const yusufOld = idlePose(820, 855, 1.0, 1, t, {
        expr: 'sad',
        yaw: 0.42,
        headTilt: lerp(5, 11, p),
        armL: { a: 40, b: 62 },
        heldPropL: { kind: 'letter', scale: 1.25, gripState: 'gripping' },
      });
      const workerPose = idlePose(1140, 855, 0.96, -1, t, {
        expr: 'worried',
        yaw: -0.45,
      });
      return (
        <g>
          <Camera x={lerp(960, 860, somberPush)} y={lerp(540, 515, somberPush)} z={lerp(1.02, 1.22, p)}>
            <BeirutPrintshopSet t={t} era="1939" bakerOpen bakerBreadCount={4} />
            <Actor look={WWI_LOOKS.yusuf1939} pose={yusufOld} />
            <Actor look={WWI_LOOKS.newWorker} pose={workerPose} />
          </Camera>
          <LocationCard title="بيروت، سبتمبر 1939" subtitle="بعد خمسة وعشرين عامًا" accent="#8DA4BA" opacity={clamp(lt / 0.8, 0, 1)} />
          {newsPop > 0.02 ? (
            <g opacity={newsPop} transform="translate(1450 250) rotate(2)">
              <rect x={-325} y={-132} width={650} height={264} rx={10} fill="#EFE2C7" stroke={INK} strokeWidth={4.5} />
              <RtlText text="سبتمبر 1939 — برقية عاجلة من أوروبا" x={0} y={-68} maxWidth={590} fontSize={24} fontWeight={700} fill="#6F4C36" align="center" maxLines={1} />
              <RtlText text="ألمانيا غزت بولندا" x={0} y={4} maxWidth={590} fontSize={38} fontWeight={800} fill="#8A1E1A" align="center" maxLines={1} />
              <RtlText text="بريطانيا وفرنسا تعلنان الحرب على ألمانيا" x={0} y={64} maxWidth={590} fontSize={26} fontWeight={700} fill="#2A2018" align="center" maxLines={1} />
            </g>
          ) : null}
        </g>
      );
    }

    // W33 (415.0 - 424.132): Finale — Apprentice asks what to write to his sister -> «اكتب لها وش أكلت اليوم»
    case 'W33': {
      const p = clamp(lt / 9.132, 0, 1);
      const liftPaper = easeInOut(clamp(lt / 2.6, 0, 1));
      const yusufOld = idlePose(860, 855, 1.02, 1, t, {
        expr: 'calmSmile',
        yaw: 0.54,
        look: 0.5,
        headTilt: lerp(6, 2, p),
        mouthOpen: talk('yusuf'),
        armL: { a: lerp(28, 38, clamp((lt - 6.0) / 2.2, 0, 1)), b: 54 },
      });
      const workerPose = idlePose(1135, 855, 0.96, -1, t, {
        expr: 'worried',
        yaw: -0.54,
        look: -0.5,
        mouthOpen: talk('newWorker'),
        armR: { a: lerp(26, 46, liftPaper), b: lerp(42, 62, liftPaper) },
        heldPropR: { kind: 'letter', scale: 1.05, gripState: 'gripping' },
      });
      const endFade = clamp((lt - 8.2) / 0.9, 0, 1);
      return (
        <g>
          <Camera x={990} y={515} z={lerp(1.14, 1.28, easeInOut(p))}>
            <BeirutPrintshopSet t={t} era="1939" bakerOpen bakerBreadCount={4} />
            <Actor look={WWI_LOOKS.yusuf1939} pose={yusufOld} />
            <Actor look={WWI_LOOKS.newWorker} pose={workerPose} />
          </Camera>
          <rect x={0} y={0} width={1920} height={1080} fill="#09080C" opacity={endFade * 0.72} />
        </g>
      );
    }

    default:
      return null;
  }
};
