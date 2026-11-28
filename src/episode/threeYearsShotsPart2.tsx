import React from 'react';
import { clamp, easeInOut, lerp } from '../engine/anim';
import { resolveStoryBeat } from '../engine/pacing';
import { Camera } from '../engine/room';
import { Actor, idlePose, walkPose } from '../engine/rig';
import {
  DistinctKey,
  getMotherDoorChainKnob,
  HamadApartmentSet,
  InkNotebookVisual,
  MOTHER_DOOR_GEOM,
  MotherHomeDoorSet,
  SecretOfficeSet,
  TyLocationBadge,
} from '../engine/sets/threeYearsSets';
import { THREE_YEARS_BEATS } from './threeYearsBeats';
import { THREE_YEARS_LOOKS } from './threeYearsCast';
import { isThreeYearsSpeaking } from './threeYearsTimelineData';
import { solveArmToWorldTarget } from './wwiShotsPart1';

const INK = '#111018';

const talkMouth = (speaking: boolean, t: number): number =>
  speaking ? 0.35 + Math.abs(Math.sin(t * 14.5)) * 0.55 : 0;

/**
 * Reusable inner-monitor rendering of yesterday's Hamad sitting in the exact same chair & stone shirt!
 */
const ScreenHamadVideo: React.FC<{
  t: number;
  playing: boolean;
  typingAlarm?: boolean;
  stopped?: boolean;
  showDadWave?: boolean;
}> = ({ t, playing, typingAlarm = false, stopped = false, showDadWave = false }) => {
  const speak = playing && isThreeYearsSpeaking('hamadScreen', t);
  const screenPose = idlePose(145, 224, 0.52, 1, t, {
    expr: stopped ? 'neutral' : 'sad',
    yaw: 0.14,
    headTilt: typingAlarm ? 16 : 0,
    mouthOpen: talkMouth(speak, t),
    armL: typingAlarm ? { a: -28, b: 64 } : { a: -12, b: 30 },
    armR: typingAlarm ? { a: 28, b: -60 } : { a: 14, b: -26 },
  });

  return (
    <g data-motif="video-screen-hamad">
      <rect x={12} y={12} width={266} height={160} fill="#1E2530" />
      <rect x={102} y={76} width={86} height={92} rx={10} fill="#2A2F3A" stroke={INK} strokeWidth={2.5} />
      <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={screenPose} shadow={0} />
      <rect x={18} y={18} width={96} height={20} rx={4} fill="#0D121A" fillOpacity={0.86} />
      <circle cx={29} cy={28} r={4} fill={stopped ? '#E5A94C' : playing ? '#EF4444' : '#94A3B8'} />
      <text
        x={74}
        y={32}
        textAnchor="middle"
        direction="rtl"
        unicodeBidi="plaintext"
        fill="#E2E8F0"
        fontSize={10.5}
        fontWeight={700}
        fontFamily="Cairo, Noto Sans Arabic, sans-serif"
      >
        {stopped ? 'حمد' : playing ? 'تسجيل أمس' : 'متوقف'}
      </text>
      {showDadWave ? (
        <g transform="translate(184, 28)">
          <rect x={-4} y={-10} width={86} height={20} rx={4} fill="#0D121A" fillOpacity={0.85} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const h = 3 + Math.abs(Math.sin(t * 9 + i * 1.1)) * 10;
            return <rect key={i} x={6 + i * 10} y={-h / 2} width={4} height={h} rx={2} fill="#E5B168" />;
          })}
        </g>
      ) : null}
      {typingAlarm ? (
        <g transform="translate(178, 114)">
          <rect x={0} y={0} width={84} height={34} rx={5} fill="#0F172A" stroke="#3B82F6" strokeWidth={2} />
          <text x={42} y={23} textAnchor="middle" fill="#93C5FD" fontSize={17} fontWeight={800} fontFamily="monospace">
            09:12
          </text>
        </g>
      ) : null}
      {stopped ? (
        <g transform="translate(16, 134)">
          <rect x={0} y={0} width={258} height={32} rx={4} fill="#101824" fillOpacity={0.92} stroke="#E5A94C" strokeWidth={1.6} />
          <text
            x={129}
            y={21}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#F4D396"
            fontSize={12.5}
            fontWeight={700}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            حمد — الاستعادة متوقفة
          </text>
        </g>
      ) : null}
    </g>
  );
};

/**
 * Shots T16 - T30 (02:42.5 -> 05:56.945) of «صحيت… وأمي تقول إني ميت من ٣ سنين»
 * - Human-scale proportional doors (end corridor lock at 1399,651; Mother's door via MOTHER_DOOR_GEOM + getMotherDoorChainKnob)
 * - Strict <= 3.0s story-driven visual beat editing on every single shot (including T24 neural trace, T26 memory inserts, T27 fan slowdown macro)
 */
export const renderThreeYearsShotPart2 = (
  shotId: string,
  t: number,
  lt: number,
): React.ReactNode | null => {
  const beat = resolveStoryBeat(lt, THREE_YEARS_BEATS[shotId] ?? []);

  switch (shotId) {
    // T16 (162.5 - 171.5): 3 beats — Pull drawer -> Top-down 4 weekday keys -> Push-in onto empty dashed «اليوم» slot
    case 'T16': {
      const openP = beat.index === 0 ? easeInOut(clamp(beat.progress * 1.4, 0, 1)) : 1;
      const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء'];
      const focusToday = beat.index === 2 ? easeInOut(beat.progress) : 0;

      if (beat.index === 0 && beat.progress < 0.65) {
        const hX = 955;
        const hPose = idlePose(hX, 850, 0.98, 1, t, {
          expr: 'sad',
          yaw: 0.56,
          headTilt: 14,
          armR: solveArmToWorldTarget(hX, 850, 0.98, 1, 0.56, 'R', 1140 - openP * 24, 650 + openP * 16),
          handR: 'grip',
        });
        return (
          <g data-shot="T16" data-beat={0} data-beat-kind="action">
            <Camera x={1060} y={560} z={lerp(1.12, 1.24, beat.progress)}>
              <HamadApartmentSet area="kitchen" drawerOpen={openP} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
          </g>
        );
      }

      return (
        <g data-shot="T16" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={1060} y={540} z={1.12}>
            <HamadApartmentSet area="kitchen" drawerOpen={1} />
          </Camera>
          <rect x={0} y={0} width={1920} height={1080} fill="#0B0E16" opacity={0.68} />

          <g
            transform={`translate(${lerp(960, 745, focusToday)}, ${lerp(445, 455, focusToday)}) scale(${lerp(1.0, 1.32, focusToday)})`}
            data-motif="duplicate-keys-drawer"
          >
            <rect x={-520} y={-190} width={1040} height={380} rx={16} fill="#36281E" stroke={INK} strokeWidth={6} />
            <rect x={-492} y={-162} width={984} height={324} rx={8} fill="#221914" stroke="#533D2D" strokeWidth={3} />
            {days.map((day, idx) => {
              const cx = -380 + idx * 190;
              return (
                <g key={day} transform={`translate(${cx}, -22)`}>
                  <rect x={-76} y={-110} width={152} height={240} rx={8} fill="#2A201A" stroke="#45352A" strokeWidth={2} />
                  <DistinctKey variant="apartment204" x={-16} y={-24} rot={90} scale={1.12} />
                  <rect x={-58} y={64} width={116} height={44} rx={4} fill="#EFE6D3" stroke={INK} strokeWidth={2.2} />
                  <text
                    x={0}
                    y={93}
                    textAnchor="middle"
                    direction="rtl"
                    unicodeBidi="plaintext"
                    fill="#1C1915"
                    fontSize={20}
                    fontWeight={800}
                    fontFamily="Cairo, Noto Sans Arabic, sans-serif"
                  >
                    {day}
                  </text>
                </g>
              );
            })}

            <g transform="translate(380, -22)" data-motif="empty-today-slot">
              <rect
                x={-76}
                y={-110}
                width={152}
                height={240}
                rx={8}
                fill="#181310"
                stroke="#E09A48"
                strokeWidth={beat.index === 2 ? 4 : 2.8}
                strokeDasharray="8 6"
              />
              <text
                x={0}
                y={-18}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#E09A48"
                fontSize={20}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                فارغ
              </text>
              <rect x={-58} y={64} width={116} height={44} rx={4} fill="#F5DFB8" stroke={INK} strokeWidth={2.2} />
              <text
                x={0}
                y={93}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#5E261A"
                fontSize={20}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                اليوم
              </text>
            </g>
          </g>
        </g>
      );
    }

    // T17 (171.5 - 175.5): 2 beats — Walk to human-scale End Corridor Door -> Macro blue-taped key turning smoothly in keyhole (1399, 651)!
    case 'T17': {
      const groundY = 850;
      const walkP = beat.index === 0 ? easeInOut(beat.progress) : 1;
      const openP = beat.index === 1 ? easeInOut(beat.progress) : 0;
      const hX = lerp(1020, 1275, walkP);
      const isWalking = beat.index === 0;

      let hPose;
      if (isWalking) {
        hPose = walkPose(hX, groundY, 0.96, 1, { expr: 'determined', yaw: 0.56 }, 160, beat.localT * 5.0);
      } else {
        const keyArm = solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.56, 'R', 1396, 651);
        hPose = idlePose(hX, groundY, 0.96, 1, t, {
          expr: 'determined',
          yaw: 0.56,
          armR: keyArm,
          handR: 'grip',
        });
      }

      const camX = beat.index === 0 ? lerp(1160, 1280, beat.progress) : 1385;
      const camY = beat.index === 0 ? 610 : 635;
      const camZ = beat.index === 0 ? 1.18 : lerp(1.52, 1.68, beat.progress);

      return (
        <g data-shot="T17" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <HamadApartmentSet area="hallway" endDoorOpen={openP} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            {!isWalking ? (
              <DistinctKey variant="roomBlueTape" x={1396} y={651} scale={0.78} rot={openP * 65} />
            ) : null}
          </Camera>
        </g>
      );
    }

    // T18 (175.5 - 186.5): 4 beats — Stepping into secret office -> Scanning desk & fan -> Reaching notebook -> Macro cover «دفتر حمد» + ink stain
    case 'T18': {
      const groundY = 850;
      const walkP = beat.index === 0 ? easeInOut(beat.progress) : 1;
      const hX = lerp(1520, 1185, walkP);
      const hPose =
        beat.index === 0
          ? walkPose(hX, groundY, 0.96, -1, { expr: 'determined', yaw: -0.58 }, 155, beat.localT * 4.4)
          : idlePose(hX, groundY, 0.96, -1, t, {
              expr: 'sad',
              yaw: -0.58,
              headTilt: beat.index === 2 ? 14 : 6,
              armL:
                beat.index >= 2
                  ? solveArmToWorldTarget(hX, groundY, 0.96, -1, -0.58, 'L', 1020, 560)
                  : { a: -12, b: 22 },
            });

      let camX = 1140;
      let camY = 535;
      let camZ = 1.06;
      if (beat.index === 0) {
        camX = lerp(1180, 1080, beat.progress);
        camY = 550;
        camZ = 1.06;
      } else if (beat.index === 1) {
        // Beat 1: Scanning across desk lamp, monitor, webcam & spinning cooling fan
        camX = lerp(960, 740, beat.progress);
        camY = 475;
        camZ = 1.26;
      } else {
        camX = 960;
        camY = 515;
        camZ = 1.18;
      }

      return (
        <g data-shot="T18" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={(t * 210) % 360}
              screenMode="paused"
              screenContent={<ScreenHamadVideo t={t} playing={false} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>

          {beat.index === 3 ? (
            <g>
              <rect x={0} y={0} width={1920} height={1080} fill="#0A0D14" opacity={0.58} />
              <InkNotebookVisual mode="closedCover" x={960} y={445} scale={lerp(1.12, 1.24, beat.progress)} />
              <TyLocationBadge title="دفترك القديم" subtitle="بقعة الحبر على الغلاف" x={84} y={64} accent="#6AA3E8" />
            </g>
          ) : null}
        </g>
      );
    }

    // T19 (186.5 - 200.0): 5 beats — Open spread -> Left page reveal -> Lines 1-2 -> Lines 3-4 -> Push-in on underlined «أبي أقدر أتذكر الثنتين»
    case 'T19': {
      let tx = 960;
      let ty = 445;
      let sc = 1.14;
      if (beat.index === 0) {
        tx = 960;
        ty = 445;
        sc = lerp(1.1, 1.16, beat.progress);
      } else if (beat.index === 1) {
        tx = lerp(960, 1070, beat.progress);
        ty = 445;
        sc = lerp(1.16, 1.28, beat.progress);
      } else if (beat.index === 2) {
        tx = 1100;
        ty = 495;
        sc = lerp(1.3, 1.38, beat.progress);
      } else if (beat.index === 3) {
        tx = 1110;
        ty = 425;
        sc = lerp(1.36, 1.44, beat.progress);
      } else {
        // Beat 4: Tight dramatic push-in onto the underlined final line!
        tx = 1125;
        ty = 365;
        sc = lerp(1.44, 1.56, beat.progress);
      }

      return (
        <g data-shot="T19" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={840} y={500} z={1.06}>
            <SecretOfficeSet fanAngle={(t * 210) % 360} screenMode="paused" />
          </Camera>
          <rect x={0} y={0} width={1920} height={1080} fill="#090C12" opacity={0.74} />
          <g transform={`translate(${tx}, ${ty}) scale(${sc})`}>
            <InkNotebookVisual mode="openPages" x={0} y={0} scale={1} />
          </g>
        </g>
      );
    }

    // T20 (200.0 - 214.0): 5 beats — OTS paused video -> Match shirt/chair -> Press Play -> Monitor CU yesterday's Hamad -> Present Hamad reaction CU
    case 'T20': {
      const groundY = 850;
      const playing = beat.index >= 2;
      const pressP = beat.index === 2 ? Math.sin(clamp(beat.progress * 1.8, 0, 1) * Math.PI) : 0;
      const hX = 1135;
      const hPose = idlePose(hX, groundY, 0.98, -1, t, {
        expr: 'sad',
        yaw: -0.62,
        armL: solveArmToWorldTarget(hX, groundY, 0.98, -1, -0.62, 'L', lerp(960, 860, pressP), lerp(560, 540, pressP)),
        handL: pressP > 0.2 ? 'point' : 'open',
      });

      let camX = 910;
      let camY = 495;
      let camZ = 1.18;
      if (beat.index === 0) {
        camX = 930;
        camY = 500;
        camZ = 1.16;
      } else if (beat.index === 1) {
        // Beat 1: Tight comparison framing both present Hamad & screen Hamad in identical stone shirts
        camX = 925;
        camY = 490;
        camZ = lerp(1.26, 1.34, beat.progress);
      } else if (beat.index === 2) {
        // Beat 2: Pressing Play — pushing into screen
        camX = lerp(900, 785, beat.progress);
        camY = lerp(490, 445, beat.progress);
        camZ = lerp(1.3, 1.56, beat.progress);
      } else if (beat.index === 3) {
        // Beat 3: Tight monitor close-up of yesterday's Hamad pleading
        camX = 765;
        camY = 434;
        camZ = lerp(1.74, 1.84, beat.progress);
      } else {
        // Beat 4: Reaction close-up on present Hamad watching himself!
        camX = 1120;
        camY = 545;
        camZ = lerp(1.78, 1.88, beat.progress);
      }

      return (
        <g data-shot="T20" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={(t * 210) % 360}
              screenMode={playing ? 'playing' : 'paused'}
              screenContent={<ScreenHamadVideo t={t} playing={playing} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
        </g>
      );
    }

    // T21 (214.0 - 225.5): 4 beats — Monitor CU + off-camera Dad waveform -> Screen Hamad reaction -> Screen Hamad insists -> OTS present Hamad leaning in
    case 'T21': {
      const hPose = idlePose(1125, 850, 0.98, -1, t, { expr: 'sad', yaw: -0.62, tilt: -6 });
      let camX = 765;
      let camY = 434;
      let camZ = 1.78;
      if (beat.index === 0) {
        camX = 765;
        camY = 434;
        camZ = lerp(1.72, 1.82, beat.progress);
      } else if (beat.index === 1) {
        camX = 765;
        camY = 436;
        camZ = lerp(1.88, 1.96, beat.progress);
      } else if (beat.index === 2) {
        camX = 765;
        camY = 432;
        camZ = lerp(1.8, 1.9, beat.progress);
      } else {
        camX = 940;
        camY = 492;
        camZ = lerp(1.28, 1.36, beat.progress);
      }

      return (
        <g data-shot="T21" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={(t * 210) % 360}
              screenMode="playing"
              screenContent={<ScreenHamadVideo t={t} playing={true} showDadWave={beat.index <= 1} />}
            />
            {beat.index === 3 ? <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} /> : null}
          </Camera>
        </g>
      );
    }

    // T22 (225.5 - 235.5): 4 beats — Screen Hamad typing -> 09:12 badge pops -> Realization link (09:12 + blue tape) -> Pull-back reaction
    case 'T22': {
      const groundY = 850;
      const hPose = idlePose(1145, groundY, 0.98, -1, t, {
        expr: 'sad',
        yaw: -0.6,
        headTilt: -4,
      });

      let camX = 765;
      let camY = 435;
      let camZ = 1.82;
      if (beat.index === 0) {
        camX = 765;
        camY = 438;
        camZ = 1.82;
      } else if (beat.index === 1) {
        camX = 790;
        camY = 452;
        camZ = lerp(1.92, 2.04, beat.progress);
      } else if (beat.index === 2) {
        camX = 860;
        camY = 472;
        camZ = 1.35;
      } else {
        camX = lerp(900, 960, beat.progress);
        camY = 495;
        camZ = lerp(1.26, 1.18, beat.progress);
      }

      return (
        <g data-shot="T22" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={(t * 210) % 360}
              screenMode="playing"
              screenContent={<ScreenHamadVideo t={t} playing={true} typingAlarm={beat.index >= 1} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>

          {/* Beat 2 realization insert connecting 09:12 alarm + blue tape + voice memo */}
          {beat.index === 2 ? (
            <g transform="translate(1335, 195)">
              <rect x={-230} y={-88} width={460} height={176} rx={16} fill="#0F1522" fillOpacity={0.94} stroke="#3B82F6" strokeWidth={3} />
              <text x={-110} y={-10} textAnchor="middle" fill="#93C5FD" fontSize={36} fontWeight={800} fontFamily="monospace">
                09:12
              </text>
              <text x={0} y={-12} textAnchor="middle" fill="#64748B" fontSize={28} fontWeight={800}>+</text>
              <DistinctKey variant="roomBlueTape" x={105} y={-20} scale={1.35} rot={-14} />
              <text
                x={0}
                y={58}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#E2E8F0"
                fontSize={19}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                أنت اللي جهّزت الأثر لنفسك أمس
              </text>
            </g>
          ) : null}
        </g>
      );
    }

    // T23 (235.5 - 245.0): 4 beats — Key turns -> Father enters proportional doorway -> Sees monitor -> Sinks onto floor
    case 'T23': {
      const groundY = 850;
      const walkInP = beat.index === 0 ? 0 : beat.index === 1 ? easeInOut(beat.progress) : 1;
      const sitDownP = beat.index === 3 ? easeInOut(beat.progress) : 0;
      const fX = lerp(1710, 1560, walkInP);

      let fPose;
      if (beat.index === 0) {
        fPose = idlePose(1740, groundY, 0.98, -1, t, { expr: 'tired', yaw: -0.5 });
      } else if (beat.index === 1) {
        fPose = walkPose(fX, groundY, 0.98, -1, { expr: 'sad', yaw: -0.58 }, 145, beat.localT * 3.8);
      } else {
        const sitDrop = sitDownP * 92;
        fPose = idlePose(fX, groundY + sitDrop, 0.98, -1, t, {
          expr: 'sad',
          yaw: -0.56,
          tilt: 8 * sitDownP,
          headTilt: 10 * sitDownP,
          armL: { a: lerp(-12, 30, sitDownP), b: lerp(18, 44, sitDownP) },
          armR: { a: lerp(10, 22, sitDownP), b: lerp(-14, 38, sitDownP) },
          legL: { a: lerp(6, 78, sitDownP), b: lerp(-4, -72, sitDownP) },
          legR: { a: lerp(-6, 62, sitDownP), b: lerp(-4, -64, sitDownP) },
          groundY,
        });
      }

      const hPose = idlePose(1110, groundY, 0.98, 1, t, {
        expr: 'sad',
        yaw: 0.56,
        mouthOpen: talkMouth(isThreeYearsSpeaking('hamad', t), t),
      });

      let camX = 1160;
      let camY = 560;
      let camZ = 1.14;
      if (beat.index === 0) {
        camX = 1125;
        camY = 550;
        camZ = lerp(1.42, 1.5, beat.progress);
      } else if (beat.index === 1) {
        camX = 1520;
        camY = 595;
        camZ = 1.24;
      } else if (beat.index === 2) {
        camX = 1280;
        camY = 540;
        camZ = 1.1;
      } else {
        camX = 1485;
        camY = lerp(590, 645, sitDownP);
        camZ = lerp(1.26, 1.38, sitDownP);
      }

      return (
        <g data-shot="T23" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={(t * 210) % 360}
              screenMode="paused"
              screenContent={<ScreenHamadVideo t={t} playing={false} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            {beat.index >= 1 ? <Actor look={THREE_YEARS_LOOKS.father} pose={fPose} /> : null}
          </Camera>
        </g>
      );
    }

    // T24 (245.0 - 262.0): 6 beats — Two-shot -> Father CU -> Delicate neural-trace memory schematic -> Father CU (3 years) -> Silent Hamad CU -> Quiet two-shot
    case 'T24': {
      const groundY = 850;
      const sitDrop = 92;
      const fPose = idlePose(1540, groundY + sitDrop, 0.98, -1, t, {
        expr: 'sad',
        yaw: -0.56,
        tilt: 8,
        headTilt: 8,
        mouthOpen: talkMouth(isThreeYearsSpeaking('father', t), t),
        armL: { a: 30, b: 44 },
        armR: { a: 22, b: 38 },
        legL: { a: 78, b: -72 },
        legR: { a: 62, b: -64 },
        groundY,
      });
      const hPose = idlePose(1120, groundY, 0.98, 1, t, {
        expr: 'sad',
        yaw: 0.56,
        headTilt: 6,
      });

      let camX = 1320;
      let camY = 580;
      let camZ = 1.18;
      if (beat.index === 1 || beat.index === 3) {
        // Close-up on seated Father confessing
        camX = 1525;
        camY = 635;
        camZ = lerp(1.74, 1.84, beat.progress);
      } else if (beat.index === 4) {
        // Silent close-up on Hamad absorbing the 3-year truth
        camX = 1130;
        camY = 550;
        camZ = lerp(1.78, 1.88, beat.progress);
      } else {
        camX = 1320;
        camY = 585;
        camZ = lerp(1.16, 1.24, beat.progress);
      }

      return (
        <g data-shot="T24" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={(t * 210) % 360}
              screenMode="paused"
              screenContent={<ScreenHamadVideo t={t} playing={false} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            <Actor look={THREE_YEARS_LOOKS.father} pose={fPose} />
          </Camera>

          {/* Beat 2: Delicate neural-activity trace schematic (story-faithful science cue, never loud sci-fi!) */}
          {beat.index === 2 ? (
            <g transform="translate(960, 295)" opacity={easeInOut(clamp(beat.progress * 2.2, 0, 1))} data-motif="neural-trace-inset">
              <rect x={-310} y={-110} width={620} height={220} rx={16} fill="#0F1420" fillOpacity={0.93} stroke="#3B5374" strokeWidth={2.8} />
              {/* Gentle synchronized neural activity waveform */}
              <path
                d={`M -260 0 Q -220 ${-28 * Math.sin(t * 2)} -180 0 T -100 0 T -20 -18 T 60 10 T 140 -14 T 220 0 L 260 0`}
                fill="none"
                stroke="#6AA3E8"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              {[-180, -100, -20, 60, 140].map((nx, idx) => (
                <circle key={nx} cx={nx} cy={idx % 2 === 0 ? -6 : 6} r={5.5} fill="#93C5FD" stroke="#0F1420" strokeWidth={2} />
              ))}
              <text
                x={0}
                y={68}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#CBD5E1"
                fontSize={20}
                fontWeight={700}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                حفظ آخر نشاط عصبي — ٣ سنوات لإعادة بناء الذاكرة
              </text>
            </g>
          ) : null}
        </g>
      );
    }

    // T25 (262.0 - 271.0): 3 beats — Macro hands + ink notebook -> Hamad CU ("هذي يدي؟") -> Father CU ("اللي كتبت الكلام")
    case 'T25': {
      const groundY = 850;
      const sitDrop = 92;
      const hX = 1160;
      const hPose = idlePose(hX, groundY, 1.02, 1, t, {
        expr: 'sad',
        yaw: 0.5,
        headTilt: 18,
        mouthOpen: talkMouth(isThreeYearsSpeaking('hamad', t), t),
        armL: solveArmToWorldTarget(hX, groundY, 1.02, 1, 0.5, 'L', 1265, 575),
        armR: solveArmToWorldTarget(hX, groundY, 1.02, 1, 0.5, 'R', 1295, 582),
        handL: 'grip',
        handR: 'open',
      });
      const fPose = idlePose(1535, groundY + sitDrop, 0.98, -1, t, {
        expr: 'sad',
        yaw: -0.58,
        tilt: 8,
        mouthOpen: talkMouth(isThreeYearsSpeaking('father', t), t),
        armL: { a: 30, b: 44 },
        armR: { a: 22, b: 38 },
        legL: { a: 78, b: -72 },
        legR: { a: 62, b: -64 },
        groundY,
      });

      let camX = 1265;
      let camY = 582;
      let camZ = 1.85;
      if (beat.index === 0) {
        camX = 1270;
        camY = 580;
        camZ = lerp(1.78, 1.92, beat.progress);
      } else if (beat.index === 1) {
        camX = 1170;
        camY = 545;
        camZ = lerp(1.78, 1.88, beat.progress);
      } else {
        camX = 1525;
        camY = 635;
        camZ = lerp(1.78, 1.88, beat.progress);
      }

      return (
        <g data-shot="T25" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={(t * 210) % 360}
              screenMode="paused"
              screenContent={<ScreenHamadVideo t={t} playing={false} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            <InkNotebookVisual mode="closedCover" x={1278} y={576} scale={0.28} />
            <Actor look={THREE_YEARS_LOOKS.father} pose={fPose} />
          </Camera>
        </g>
      );
    }

    // T26 (271.0 - 299.0): 10 STORY-DRIVEN BEATS (<=2.9s each!) intercutting two-shot with brief visual memories!
    case 'T26': {
      const groundY = 850;
      const sitDrop = 92;

      // Beat 1 (2.8..5.7s): Memory insert — Father placing key bowl on Apartment 204 console table so walls feel familiar
      if (beat.index === 1) {
        const fMemPose = idlePose(715, 850, 0.96, -1, t, {
          expr: 'tired',
          yaw: -0.54,
          headTilt: 10,
          armL: solveArmToWorldTarget(715, 850, 0.96, -1, -0.54, 'L', 632, 658),
          handL: 'open',
        });
        return (
          <g data-shot="T26" data-beat={1} data-beat-kind="memory">
            <Camera x={lerp(560, 660, beat.progress)} y={600} z={1.2}>
              <HamadApartmentSet area="hallway" endDoorOpen={0} />
              <Actor look={THREE_YEARS_LOOKS.father} pose={fMemPose} />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#7B93B2" opacity={0.1} />
            <TyLocationBadge title="شقة 204 — نسخة طبق الأصل" subtitle="علشان تصحى في مكان تعرفه" x={84} y={64} accent="#88A8CC" />
          </g>
        );
      }

      // Beat 3 (8.5..11.4s): Memory insert — Hamad waking early & rushing straight to Mother's door
      if (beat.index === 3) {
        const hRushX = lerp(1280, 1110, easeInOut(beat.progress));
        const hRushPose = walkPose(hRushX, 860, 1.0, -1, { expr: 'determined', yaw: -0.6 }, 160, beat.localT * 5.2);
        return (
          <g data-shot="T26" data-beat={3} data-beat-kind="memory">
            <Camera x={1030} y={600} z={1.26}>
              <MotherHomeDoorSet mode="morningCold" doorCrack={0} chainUnlatch={0} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hRushPose} />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#7B93B2" opacity={0.12} />
          </g>
        );
      }

      // Beat 5 (14.3..17.2s): Brief haunting memory vision of Mother behind brass chain fearing tomorrow
      if (beat.index === 5) {
        const mMemPose = idlePose(942, 856, 0.96, 1, t, { expr: 'sad', yaw: 0.62 });
        return (
          <g data-shot="T26" data-beat={5} data-beat-kind="memory">
            <Camera x={960} y={568} z={lerp(1.68, 1.82, beat.progress)}>
              <MotherHomeDoorSet
                mode="morningCold"
                doorCrack={0.58}
                chainUnlatch={0}
                interiorContent={<Actor look={THREE_YEARS_LOOKS.mother} pose={mMemPose} shadow={0} />}
              />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#141826" opacity={0.28} />
          </g>
        );
      }

      // Beat 7 (20.0..22.9s): Day 1 Memory — Late night at monitor asking Father to reset
      if (beat.index === 7) {
        const hDay1 = idlePose(1135, 850, 0.98, -1, t, { expr: 'sad', yaw: -0.6, headTilt: 14 });
        return (
          <g data-shot="T26" data-beat={7} data-beat-kind="memory">
            <Camera x={940} y={500} z={lerp(1.24, 1.32, beat.progress)}>
              <SecretOfficeSet fanAngle={(t * 240) % 360} screenMode="paused" screenContent={<ScreenHamadVideo t={t} playing={false} />} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hDay1} />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#0F172A" opacity={0.22} />
            <TyLocationBadge title="اليوم الأول" subtitle="«لو تقدر تمسح اليوم.. امسحه»" x={84} y={64} accent="#60A5FA" />
          </g>
        );
      }

      // Beat 8 (22.9..25.8s): Day 2 Memory — Father's hand hesitating over restore switch
      if (beat.index === 8) {
        const hes = Math.sin(beat.localT * 6) * 6;
        const fDay2 = idlePose(1235, 850, 0.98, -1, t, {
          expr: 'sad',
          yaw: -0.58,
          armL: solveArmToWorldTarget(1235, 850, 0.98, -1, -0.58, 'L', 1054 + hes, 430),
          handL: 'point',
        });
        return (
          <g data-shot="T26" data-beat={8} data-beat-kind="memory">
            <Camera x={1060} y={470} z={lerp(1.52, 1.64, beat.progress)}>
              <SecretOfficeSet fanAngle={(t * 240) % 360} screenMode="paused" restoreStatus="active" />
              <Actor look={THREE_YEARS_LOOKS.father} pose={fDay2} />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#0F172A" opacity={0.2} />
            <TyLocationBadge title="اليوم الثاني" subtitle="إعادة الاستعادة مرة ثانية" x={84} y={64} accent="#60A5FA" />
          </g>
        );
      }

      // Present Office Beats (0, 2, 4, 6, 9): Dynamic alternating close-ups & two-shots
      const nodAmt = beat.index === 6 ? Math.sin(beat.localT * 4.2) * 8 : 0;
      const hPose = idlePose(1165, groundY, 0.98, 1, t, {
        expr: 'sad',
        yaw: 0.56,
        mouthOpen: talkMouth(isThreeYearsSpeaking('hamad', t), t),
        armL: { a: -16, b: 34 },
      });
      const fPose = idlePose(1525, groundY + sitDrop, 0.98, -1, t, {
        expr: 'tired',
        yaw: -0.56,
        tilt: 8,
        headTilt: 10 + nodAmt,
        mouthOpen: talkMouth(isThreeYearsSpeaking('father', t), t),
        armL: { a: 30, b: 44 },
        armR: { a: 22, b: 38 },
        legL: { a: 78, b: -72 },
        legR: { a: 62, b: -64 },
        groundY,
      });

      let camX = 1330;
      let camY = 580;
      let camZ = 1.2;
      if (beat.index === 2 || beat.index === 6) {
        camX = 1520;
        camY = 635;
        camZ = lerp(1.72, 1.82, beat.progress);
      } else if (beat.index === 4) {
        camX = 1175;
        camY = 548;
        camZ = lerp(1.74, 1.84, beat.progress);
      }

      return (
        <g data-shot="T26" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={(t * 210) % 360}
              screenMode="paused"
              screenContent={<ScreenHamadVideo t={t} playing={false} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            <Actor look={THREE_YEARS_LOOKS.father} pose={fPose} />
          </Camera>
        </g>
      );
    }

    // T27 (299.0 - 322.0): 9 beats — Offer notebook -> Steady fingers macro -> Hamad CU -> Father agrees CU -> Agreement OTS -> Stop switch -> Amber «حمد» monitor macro -> Slowing fan macro -> Cold & thirsty Hamad CU
    case 'T27': {
      const groundY = 850;
      const sitDrop = 92;

      // Beats 0 & 1 (0..5.8s): Open notebook spread + Father's fingers steadying page edge
      if (beat.index <= 1) {
        const steady = beat.index === 1;
        return (
          <g data-shot="T27" data-beat={beat.index} data-beat-kind={beat.kind}>
            <Camera x={1150} y={530} z={1.08}>
              <SecretOfficeSet fanAngle={(t * 210) % 360} screenMode="paused" />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#090C12" opacity={0.68} />
            <InkNotebookVisual
              mode="openPages"
              x={steady ? 1020 : 960}
              y={440}
              scale={steady ? lerp(1.26, 1.38, beat.progress) : 1.2}
              fatherFingersSteady={steady}
            />
          </g>
        );
      }

      // Beats 2..4 (5.8..13.6s): Hamad & Father sealing the agreement ("اسألني بكرة")
      if (beat.index <= 4) {
        const hPose = idlePose(1165, groundY, 0.98, 1, t, {
          expr: 'determined',
          yaw: 0.56,
          mouthOpen: talkMouth(isThreeYearsSpeaking('hamad', t), t),
          armL: { a: -14, b: 30 },
        });
        const fPose = idlePose(1525, groundY + sitDrop, 0.98, -1, t, {
          expr: 'neutral',
          yaw: -0.56,
          tilt: 6,
          headTilt: -4,
          mouthOpen: talkMouth(isThreeYearsSpeaking('father', t), t),
          armL: { a: 30, b: 44 },
          armR: { a: 22, b: 38 },
          legL: { a: 78, b: -72 },
          legR: { a: 62, b: -64 },
          groundY,
        });
        const camX = beat.index === 2 ? 1175 : beat.index === 3 ? 1520 : 1330;
        const camY = beat.index === 2 ? 548 : beat.index === 3 ? 632 : 580;
        const camZ = beat.index === 4 ? 1.24 : lerp(1.74, 1.84, beat.progress);
        return (
          <g data-shot="T27" data-beat={beat.index} data-beat-kind={beat.kind}>
            <Camera x={camX} y={camY} z={camZ}>
              <SecretOfficeSet
                fanAngle={(t * 210) % 360}
                screenMode="paused"
                screenContent={<ScreenHamadVideo t={t} playing={false} />}
              />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
              <Actor look={THREE_YEARS_LOOKS.father} pose={fPose} />
            </Camera>
          </g>
        );
      }

      // Beats 5..8 (13.6..23.0s): Father presses stop switch -> Monitor amber «حمد» -> Slowing fan blades macro -> Hamad feeling cold & thirsty
      const stopP = beat.index === 5 ? easeInOut(clamp(beat.progress * 1.4, 0, 1)) : 1;
      const stopped = lt >= 15.4;
      const dtAfterStop = Math.max(0, lt - 15.4);
      const fanAngle = stopped
        ? (210 * 314.4 + 210 * (1 - Math.exp(-dtAfterStop * 0.55)) * 1.4) % 360
        : (t * 210) % 360;

      const fX = 1235;
      // Only raise arm while pressing the top-left stop switch (beat 5); lower calmly once stopped so fan blades are 100% clear!
      const fArmL =
        beat.index === 5
          ? solveArmToWorldTarget(fX, groundY, 0.98, -1, -0.58, 'L', lerp(1145, 1048, stopP), lerp(530, 426, stopP))
          : { a: -12, b: 18 };
      const fPose = idlePose(fX, groundY, 0.98, -1, t, {
        expr: 'neutral',
        yaw: -0.58,
        mouthOpen: talkMouth(isThreeYearsSpeaking('father', t), t),
        armL: fArmL,
        handL: beat.index === 5 ? 'point' : 'open',
      });
      const hPose = idlePose(1415, groundY, 0.98, -1, t, {
        expr: 'neutral',
        yaw: -0.56,
        mouthOpen: talkMouth(isThreeYearsSpeaking('hamad', t), t),
      });

      let camX = 1100;
      let camY = 500;
      let camZ = 1.24;
      if (beat.index === 5) {
        camX = lerp(1140, 1070, stopP);
        camY = 485;
        camZ = lerp(1.24, 1.38, stopP);
      } else if (beat.index === 6) {
        // Beat 6: Tight macro on amber «حمد — الاستعادة متوقفة» monitor!
        camX = 765;
        camY = 434;
        camZ = lerp(1.78, 1.9, beat.progress);
      } else if (beat.index === 7) {
        // Beat 7: Tight macro on cooling tower fan blades slowing to a gentle stop!
        camX = 1102;
        camY = 485;
        camZ = lerp(2.1, 2.25, beat.progress);
      } else {
        // Beat 8: Quiet reaction CU on Hamad feeling cold & thirsty
        camX = 1405;
        camY = 548;
        camZ = 1.8;
      }

      return (
        <g data-shot="T27" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <SecretOfficeSet
              fanAngle={fanAngle}
              screenMode={stopped ? 'stopped' : 'paused'}
              restoreStatus={stopped ? 'stopped' : 'active'}
              screenContent={<ScreenHamadVideo t={t} playing={false} stopped={stopped} />}
            />
            <Actor look={THREE_YEARS_LOOKS.father} pose={fPose} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
        </g>
      );
    }

    // T28 (322.0 - 338.0): 6 beats — Pour two water glasses -> Pass glass -> Fingers lingering macro -> Open drawer -> Vintage brass key macro -> Key handoff!
    case 'T28': {
      const groundY = 850;
      const giveKeyPhase = beat.index >= 3;
      const handGlassP = beat.index === 0 ? 0 : beat.index === 1 ? easeInOut(beat.progress) : 1;
      const keyHandP = beat.index === 5 ? easeInOut(beat.progress) : 0;

      const hX = 835;
      const fX = 1145;
      const contactX = 990;
      const contactY = 596;

      const hArmR = solveArmToWorldTarget(
        hX,
        groundY,
        0.98,
        1,
        0.54,
        'R',
        giveKeyPhase ? lerp(920, contactX - 8, keyHandP) : lerp(780, contactX - 8, handGlassP),
        beat.index === 0 ? 548 : contactY,
      );
      const fArmL = solveArmToWorldTarget(
        fX,
        groundY,
        0.98,
        -1,
        -0.54,
        'L',
        giveKeyPhase ? lerp(1145, contactX + 8, keyHandP) : lerp(1070, contactX + 8, handGlassP),
        beat.index === 3 ? 650 : contactY,
      );

      const hPose = idlePose(hX, groundY, 0.98, 1, t, {
        expr: 'neutral',
        yaw: 0.54,
        armR: hArmR,
        handR: giveKeyPhase ? 'open' : 'grip',
      });
      const fPose = idlePose(fX, groundY, 0.98, -1, t, {
        expr: 'sad',
        yaw: -0.54,
        armL: fArmL,
        handL: 'grip',
      });

      let camX = 980;
      let camY = 535;
      let camZ = 1.18;
      if (beat.index === 0) {
        camX = 820;
        camY = 550;
        camZ = 1.28;
      } else if (beat.index === 2) {
        // Beat 2: Intimate macro on Father's fingers lingering on Hamad's hand!
        camX = contactX;
        camY = contactY;
        camZ = lerp(2.05, 2.2, beat.progress);
      } else if (beat.index === 3) {
        camX = 1130;
        camY = 585;
        camZ = 1.3;
      } else if (beat.index === 5) {
        camX = contactX;
        camY = contactY;
        camZ = lerp(1.68, 1.85, beat.progress);
      }

      return (
        <g data-shot="T28" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <HamadApartmentSet area="kitchen" drawerOpen={giveKeyPhase ? 0.85 : 0} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            <Actor look={THREE_YEARS_LOOKS.father} pose={fPose} />

            {!giveKeyPhase ? (
              <g data-motif="two-water-glasses">
                <g transform="translate(722, 544)">
                  <rect x={-13} y={-24} width={26} height={38} rx={3} fill="#A7CBE8" fillOpacity={0.62} stroke={INK} strokeWidth={2.5} />
                  <rect x={-10} y={-6} width={20} height={18} fill="#7DB5E2" fillOpacity={0.78} />
                </g>
                <g transform={`translate(${lerp(768, contactX, handGlassP)}, ${lerp(544, contactY - 6, handGlassP)})`}>
                  <rect x={-13} y={-24} width={26} height={38} rx={3} fill="#A7CBE8" fillOpacity={0.65} stroke={INK} strokeWidth={2.6} />
                  <rect x={-10} y={-6} width={20} height={18} fill="#7DB5E2" fillOpacity={0.78} />
                </g>
              </g>
            ) : beat.index === 5 ? (
              <DistinctKey variant="motherVintage" x={contactX} y={contactY} scale={1.15} rot={-12} />
            ) : null}
          </Camera>

          {/* Beat 4: Clean macro reveal of Mother's vintage brass key inside the drawer */}
          {beat.index === 4 ? (
            <g>
              <rect x={0} y={0} width={1920} height={1080} fill="#0B0D14" opacity={0.58} />
              <g transform={`translate(960, 445) scale(${lerp(1.06, 1.16, beat.progress)})`}>
                <rect x={-230} y={-135} width={460} height={270} rx={18} fill="#181310" stroke="#DFB567" strokeWidth={3.5} />
                <DistinctKey variant="motherVintage" x={-12} y={-18} scale={2.45} rot={-10} />
                <text
                  x={0}
                  y={96}
                  textAnchor="middle"
                  direction="rtl"
                  unicodeBidi="plaintext"
                  fill="#F3D89E"
                  fontSize={22}
                  fontWeight={800}
                  fontFamily="Cairo, Noto Sans Arabic, sans-serif"
                >
                  مفتاح بيت أمك القديم
                </text>
              </g>
            </g>
          ) : null}
        </g>
      );
    }

    // T29 (338.0 - 345.0): 3 beats — Golden sunset approach -> Pocket vintage key inset -> Choosing to knock gently on proportional wooden door!
    case 'T29': {
      const groundY = MOTHER_DOOR_GEOM.floorY;
      const hX = beat.index === 0 ? lerp(1245, 1105, easeInOut(beat.progress)) : 1105;
      const knockRaise = beat.index === 2 ? easeInOut(clamp(beat.progress * 1.4, 0, 1)) : 0;
      const knockTap = beat.index === 2 && beat.localT >= 1.1 ? Math.sin((beat.localT - 1.1) * 20) * 12 : 0;

      const hPose =
        beat.index === 0
          ? walkPose(hX, groundY, 1.0, -1, { expr: 'neutral', yaw: -0.58 }, 150, beat.localT * 4.0)
          : idlePose(hX, groundY, 1.0, -1, t, {
              expr: 'neutral',
              yaw: -0.58,
              armL: solveArmToWorldTarget(
                hX,
                groundY,
                1.0,
                -1,
                -0.58,
                'L',
                lerp(1055, 958 + knockTap, knockRaise),
                lerp(640, 556, knockRaise),
              ),
              armR: { a: 18, b: 36 },
              handL: knockRaise > 0.55 ? 'fist' : 'open',
            });

      const camX = beat.index === 2 ? 995 : 1030;
      const camY = beat.index === 2 ? 585 : 605;
      const camZ = beat.index === 2 ? lerp(1.42, 1.54, beat.progress) : 1.24;

      return (
        <g data-shot="T29" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <MotherHomeDoorSet mode="sunsetWarm" doorCrack={0} chainUnlatch={0} showTwoCups={true} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
          <TyLocationBadge title="قبل الغروب — بيت الأم" subtitle="المفتاح في جيبك.. لكنك تدق الباب" x={84} y={64} accent="#E8A24A" />
          {beat.index === 1 ? (
            <g transform="translate(1510, 270)">
              <rect x={-165} y={-88} width={330} height={176} rx={16} fill="#1A140F" fillOpacity={0.94} stroke="#E09A48" strokeWidth={3} />
              <DistinctKey variant="motherVintage" x={-8} y={-14} scale={1.75} rot={-12} />
              <text
                x={0}
                y={64}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#F0D09B"
                fontSize={18}
                fontWeight={700}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                في جيبك.. لكن ما تستعمله
              </text>
            </g>
          ) : null}
        </g>
      );
    }

    // T30 (345.0 - 356.945): 5 beats matching T01 human-scale angle in warm sunset light ->
    // Two cups visible on table behind Mother -> "هذي ثاني مرة أدق عليك اليوم" ->
    // Mother's hand slides exact brass chain knob free -> IMMEDIATE CUT TO BLACK at lt >= 11.42!
    case 'T30': {
      if (lt >= 11.42) {
        return <rect x={0} y={0} width={1920} height={1080} fill="#000000" data-shot="T30" data-beat={4} data-cut-black="true" />;
      }

      const groundY = MOTHER_DOOR_GEOM.floorY;
      const motherGroundY = 856;
      const doorCrack = easeInOut(clamp(lt / 1.2, 0, 1)) * 0.65;
      const reachChain = easeInOut(clamp((lt - 8.6) / 1.0, 0, 1));
      const chainUnlatch = easeInOut(clamp((lt - 9.8) / 1.45, 0, 1));

      const mX = 934;
      const knob = getMotherDoorChainKnob(doorCrack, chainUnlatch);
      const restHandX = 980;
      const restHandY = 678;
      const mHandX = lerp(restHandX, knob.x, reachChain);
      const mHandY = lerp(restHandY, knob.y, reachChain);
      const mArmR =
        reachChain > 0.02
          ? solveArmToWorldTarget(mX, motherGroundY, 0.96, 1, 0.62, 'R', mHandX, mHandY)
          : { a: -8, b: 18 };

      const mPose = idlePose(mX, motherGroundY, 0.96, 1, t, {
        expr: lt > 6.4 ? 'happy' : 'sad',
        yaw: 0.62,
        armR: mArmR,
        handR: reachChain > 0.5 ? 'grip' : 'open',
      });

      const hPose = idlePose(1108, groundY, 1.0, -1, t, {
        expr: 'happy',
        yaw: -0.6,
        mouthOpen: talkMouth(isThreeYearsSpeaking('hamad', t), t),
        armL: { a: -10, b: 16 },
      });

      let camX = 1005;
      let camY = 602;
      let camZ = 1.26;
      if (beat.index === 0) {
        // Beat 0: Proportional door cracks open in warm golden sunset light
        camX = 1005;
        camY = 605;
        camZ = lerp(1.24, 1.32, beat.progress);
      } else if (beat.index === 1) {
        // Beat 1: Push-in revealing Mother & BOTH cups on the fixed waist-height table behind her!
        camX = 972;
        camY = 626;
        camZ = lerp(1.48, 1.62, beat.progress);
      } else if (beat.index === 2) {
        // Beat 2: Warm dialogue OTS — "يمّه هذي ثاني مرة أدق عليك اليوم، وأنا أتذكر الأولى"
        camX = 1035;
        camY = 582;
        camZ = lerp(1.44, 1.5, beat.progress);
      } else {
        // Beat 3: Intimate macro onto Mother's hand sliding the brass security chain free!
        camX = lerp(985, 975, beat.progress);
        camY = lerp(590, 586, beat.progress);
        camZ = lerp(1.74, 1.98, beat.progress);
      }

      return (
        <g data-shot="T30" data-beat={beat.index} data-beat-kind={beat.kind} data-chain-unlatch={chainUnlatch.toFixed(2)}>
          <Camera x={camX} y={camY} z={camZ}>
            <MotherHomeDoorSet
              mode="sunsetWarm"
              doorCrack={doorCrack}
              chainUnlatch={chainUnlatch}
              showTwoCups={true}
              interiorContent={<Actor look={THREE_YEARS_LOOKS.mother} pose={mPose} shadow={0} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
        </g>
      );
    }

    default:
      return null;
  }
};
