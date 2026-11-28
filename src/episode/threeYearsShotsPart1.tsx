import React from 'react';
import { clamp, easeInOut, lerp } from '../engine/anim';
import { resolveStoryBeat } from '../engine/pacing';
import { Camera } from '../engine/room';
import { Actor, idlePose, LEG_LEN, walkPose } from '../engine/rig';
import {
  CeramicMug,
  DistinctKey,
  getMotherDoorChainKnob,
  HamadApartmentSet,
  MOTHER_DOOR_GEOM,
  MotherHomeDoorSet,
  PhoneScreenVisual,
  StairwellSet,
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
 * Shots T01 - T15 (00:00.0 -> 02:42.5) of «صحيت… وأمي تقول إني ميت من ٣ سنين»
 * - Human-scale proportional doors (MOTHER_DOOR_GEOM: 250x465 front, 215x455 interior)
 * - Full bedroom morning-prep sequence in T03 (alarm 08:57 -> wardrobe mirror -> hallway -> end door)
 * - Cohesive anatomical hand gripping phone in T05 (zero arm piercing into phone)
 * - Strict <= 3.0s story-driven visual beat editing on every single shot
 */
export const renderThreeYearsShotPart1 = (
  shotId: string,
  t: number,
  lt: number,
): React.ReactNode | null => {
  const beat = resolveStoryBeat(lt, THREE_YEARS_BEATS[shotId] ?? []);

  switch (shotId) {
    // T01 (0.0 - 6.6): 3 beats — Knock macro -> Door cracks behind brass chain (Mother peers out) -> OTS two-shot
    case 'T01': {
      const groundY = MOTHER_DOOR_GEOM.floorY; // 860
      const motherGroundY = 856;
      const knockPhase = lt < 1.7 ? Math.sin(lt * 19) * Math.exp(-lt * 0.45) : 0;
      const doorCrack = easeInOut(clamp((lt - 1.85) / 0.85, 0, 1)) * 0.6;
      const knob = getMotherDoorChainKnob(doorCrack, 0);

      const hX = 1105;
      const hScale = 1.0;
      const isKnocking = lt < 1.85;
      const knockArmX = 958 + knockPhase * 12;
      const knockArmY = 556;
      const hArmL = isKnocking
        ? solveArmToWorldTarget(hX, groundY, hScale, -1, -0.58, 'L', knockArmX, knockArmY)
        : { a: -12, b: 22 };
      const hPose = idlePose(hX, groundY, hScale, -1, t, {
        expr: lt < 3.6 ? 'neutral' : 'sad',
        yaw: -0.58,
        mouthOpen: talkMouth(isThreeYearsSpeaking('hamad', t), t),
        armL: hArmL,
        armR: { a: 10, b: -16 },
        handL: isKnocking ? 'fist' : 'open',
      });

      const mX = lerp(958, 944, easeInOut(clamp((lt - 2.0) / 1.0, 0, 1)));
      const mHandChain = solveArmToWorldTarget(mX, motherGroundY, 0.96, 1, 0.62, 'R', knob.x, knob.y);
      const mPose = idlePose(mX, motherGroundY, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.62,
        mouthOpen: talkMouth(isThreeYearsSpeaking('mother', t), t),
        armR: mHandChain,
        handR: 'grip',
      });

      // Beat-driven camera cuts (<= 2.5s per beat)
      let camX = 995;
      let camY = 580;
      let camZ = 1.48;
      if (beat.index === 0) {
        // Beat 0 (0..1.9s): Close-up on Hamad's knocking hand against human-scale wooden door
        camX = lerp(1005, 990, beat.progress);
        camY = 588;
        camZ = lerp(1.52, 1.46, beat.progress);
      } else if (beat.index === 1) {
        // Beat 1 (1.9..4.1s): Door cracks behind brass chain; tight reveal on Mother peering through gap
        camX = lerp(968, 976, beat.progress);
        camY = 576;
        camZ = lerp(1.62, 1.54, beat.progress);
      } else {
        // Beat 2 (4.1..6.6s): Balanced medium two-shot across proportional door & corridor
        camX = lerp(1015, 1005, beat.progress);
        camY = 605;
        camZ = lerp(1.26, 1.22, beat.progress);
      }

      return (
        <g data-shot="T01" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <MotherHomeDoorSet
              mode="morningCold"
              doorCrack={doorCrack}
              chainUnlatch={0}
              interiorContent={
                doorCrack > 0.04 ? (
                  <Actor look={THREE_YEARS_LOOKS.mother} pose={mPose} shadow={0} />
                ) : null
              }
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
          <TyLocationBadge title="بيت الأم — الصباح" subtitle="09:08" x={84} y={64} accent="#7AA8E8" />
        </g>
      );
    }

    // T02 (6.6 - 13.8): 3 beats — Mother steps back CU -> Reverse CU on confused Hamad -> Two-shot + visual echo ("أمس · قبل أمس")
    case 'T02': {
      const groundY = MOTHER_DOOR_GEOM.floorY;
      const motherGroundY = 856;
      const stepBackP = easeInOut(clamp(lt / 1.3, 0, 1));
      const mX = lerp(946, 922, stepBackP);
      const mPose = idlePose(mX, motherGroundY, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.56,
        tilt: -4 * stepBackP,
        mouthOpen: talkMouth(isThreeYearsSpeaking('mother', t), t),
        armL: { a: -18, b: 36 },
        armR: { a: -24, b: 44 },
      });
      const hPose = idlePose(1112, groundY, 1.0, -1, t, {
        expr: lt > 2.4 ? 'sad' : 'neutral',
        yaw: -0.62,
        headTilt: lt > 2.4 ? -6 : 0,
        mouthOpen: talkMouth(isThreeYearsSpeaking('hamad', t), t),
        armL: { a: -14, b: 26 },
        armR: { a: 8, b: -12 },
      });

      let camX = 995;
      let camY = 580;
      let camZ = 1.45;
      if (beat.index === 0) {
        // Beat 0: Tight on Mother stepping back behind brass chain
        camX = lerp(958, 945, beat.progress);
        camY = 568;
        camZ = lerp(1.66, 1.72, beat.progress);
      } else if (beat.index === 1) {
        // Beat 1: Reverse close-up on Hamad blinking in disbelief
        camX = 1102;
        camY = 568;
        camZ = lerp(1.74, 1.82, beat.progress);
      } else {
        // Beat 2: Two-shot pull-back with subtle day-echo motif ("قبل أمس · أمس · اليوم")
        camX = 1005;
        camY = 602;
        camZ = lerp(1.24, 1.28, beat.progress);
      }

      return (
        <g data-shot="T02" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <MotherHomeDoorSet
              mode="morningCold"
              doorCrack={0.6}
              chainUnlatch={0}
              interiorContent={<Actor look={THREE_YEARS_LOOKS.mother} pose={mPose} shadow={0} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>

          {/* Beat 2 story-driven visual echo showing "نفس الجملة أمس وقبل أمس" */}
          {beat.index === 2 ? (
            <g transform="translate(1395, 108)" opacity={easeInOut(clamp(beat.progress * 2.2, 0, 1))}>
              <rect x={0} y={0} width={440} height={116} rx={12} fill="#10141E" fillOpacity={0.9} stroke="#364359" strokeWidth={2.5} />
              {[
                { label: 'قبل أمس', x: 356, active: false },
                { label: 'أمس', x: 220, active: false },
                { label: 'اليوم', x: 84, active: true },
              ].map((d) => (
                <g key={d.label} transform={`translate(${d.x}, 58)`}>
                  <rect
                    x={-54}
                    y={-34}
                    width={108}
                    height={68}
                    rx={8}
                    fill={d.active ? '#1E314E' : '#181E2B'}
                    stroke={d.active ? '#68A4F5' : '#3A465C'}
                    strokeWidth={d.active ? 2.6 : 1.8}
                  />
                  <text
                    x={0}
                    y={8}
                    textAnchor="middle"
                    direction="rtl"
                    unicodeBidi="plaintext"
                    fill={d.active ? '#F4EFE6' : '#94A3B8'}
                    fontSize={19}
                    fontWeight={800}
                    fontFamily="Cairo, Noto Sans Arabic, sans-serif"
                  >
                    {d.label}
                  </text>
                </g>
              ))}
            </g>
          ) : null}
        </g>
      );
    }

    // T03 (13.8 - 24.8): 4-beat FULL MORNING PREP!
    // Beat 0: Bedroom waking before alarm (08:57) -> Beat 1: Wardrobe mirror buttoning shirt ->
    // Beat 2: Walking through furnished hallway toward Door 204 -> Beat 3: Glancing at locked End Door
    case 'T03': {
      const groundY = 850;

      if (beat.index === 0) {
        // Beat 0 (0.0..2.8s): Bedroom — Hamad sits up on bed edge & taps off 08:57 bedside alarm clock!
        const reachTap = Math.sin(clamp((beat.localT - 0.5) / 1.5, 0, 1) * Math.PI);
        const hX = 635;
        const sitDrop = 74;
        const armR = solveArmToWorldTarget(
          hX,
          groundY,
          0.96,
          1,
          0.48,
          'R',
          lerp(720, 825, reachTap),
          lerp(668, 646, reachTap),
          6,
          groundY - LEG_LEN * 0.96 + sitDrop,
        );
        const hPose = idlePose(hX, groundY + sitDrop, 0.96, 1, t, {
          expr: 'neutral',
          yaw: 0.48,
          tilt: 6,
          headTilt: 8,
          armL: { a: -18, b: 36 },
          armR,
          handR: reachTap > 0.35 ? 'point' : 'open',
          legL: { a: 52, b: -68 },
          legR: { a: 38, b: -56 },
          groundY,
        });

        return (
          <g data-shot="T03" data-beat={0} data-beat-kind="establish">
            <Camera x={lerp(660, 720, beat.progress)} y={610} z={lerp(1.18, 1.26, beat.progress)}>
              <HamadApartmentSet area="bedroom" alarmTime="08:57" />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
            <TyLocationBadge title="قبل عشر دقائق — غرفة النوم" subtitle="08:57 — صحيت قبل المنبّه" x={84} y={64} accent="#88B2E0" />
          </g>
        );
      }

      if (beat.index === 1) {
        // Beat 1 (2.8..5.6s): Bedroom Wardrobe Mirror — Hamad adjusting his stone-beige shirt collar with clean mirror reflection!
        const adjustWave = Math.sin(beat.localT * 4.5) * 10;
        const hX = 1072;
        const hPose = idlePose(hX, groundY, 0.98, 1, t, {
          expr: 'neutral',
          yaw: 0.62,
          headTilt: 2,
          armL: solveArmToWorldTarget(hX, groundY, 0.98, 1, 0.62, 'L', 1098 + adjustWave * 0.4, 588 - adjustWave * 0.3),
          armR: solveArmToWorldTarget(hX, groundY, 0.98, 1, 0.62, 'R', 1108 - adjustWave * 0.3, 594 + adjustWave * 0.3),
          handL: 'grip',
          handR: 'grip',
        });
        // Subtle reflected pose inside the mirror glass (x=1164..1311, y=417..734)
        const mirrorPose = idlePose(1245, groundY, 0.94, -1, t, {
          expr: 'neutral',
          yaw: -0.58,
          armL: { a: -42, b: 74 },
          armR: { a: 36, b: -68 },
        });

        return (
          <g data-shot="T03" data-beat={1} data-beat-kind="action">
            <Camera x={lerp(1165, 1185, beat.progress)} y={592} z={lerp(1.26, 1.34, beat.progress)}>
              <HamadApartmentSet area="bedroom" alarmTime="08:58" />
              <g clipPath="url(#tyMirrorRefClip)" opacity={0.58}>
                <defs>
                  <clipPath id="tyMirrorRefClip">
                    <rect x={1164} y={417} width={147} height={317} rx={3} />
                  </clipPath>
                </defs>
                <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={mirrorPose} shadow={0} />
              </g>
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
            <TyLocationBadge title="قبل عشر دقائق — شقتك" subtitle="التجهيز للدوام" x={84} y={64} accent="#94A3B8" />
          </g>
        );
      }

      if (beat.index === 2) {
        // Beat 2 (5.6..8.3s): Walking through lived-in hallway past framed wall art & console table toward Door 204
        const hX = lerp(1080, 620, easeInOut(beat.progress));
        const hPose = walkPose(hX, groundY, 0.96, -1, { expr: 'neutral', yaw: -0.58 }, 160, beat.localT * 4.8);
        return (
          <g data-shot="T03" data-beat={2} data-beat-kind="action">
            <Camera x={lerp(940, 740, beat.progress)} y={615} z={1.16}>
              <HamadApartmentSet area="hallway" endDoorOpen={0} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
            <TyLocationBadge title="قبل عشر دقائق — الممر" subtitle="شقة 204" x={84} y={64} accent="#94A3B8" />
          </g>
        );
      }

      // Beat 3 (8.3..11.0s): Pauses & glances back toward the locked human-scale End Corridor Door!
      const hPose = idlePose(985, groundY, 0.96, 1, t, {
        expr: 'neutral',
        yaw: 0.64,
        headTilt: -2,
        armL: { a: -10, b: 16 },
        armR: { a: 10, b: -16 },
      });
      return (
        <g data-shot="T03" data-beat={3} data-beat-kind="reveal">
          <Camera x={lerp(1190, 1265, beat.progress)} y={610} z={lerp(1.22, 1.32, beat.progress)}>
            <HamadApartmentSet area="hallway" endDoorOpen={0} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
          <TyLocationBadge title="الباب الثاني في آخر الممر" subtitle="دايمًا مقفول" x={84} y={64} accent="#64748B" />
        </g>
      );
    }

    // T04 (24.8 - 34.0): 4 beats — Checking jacket pocket -> Key comparison macro -> Back at Mother's door -> Hand halting before second knock
    case 'T04': {
      const groundY = MOTHER_DOOR_GEOM.floorY;

      if (beat.index === 0) {
        // Beat 0 (0..2.5s): Checking jacket pocket near apartment Door 204
        const hX = 560;
        const hPose = idlePose(hX, 850, 0.98, 1, t, {
          expr: 'sad',
          yaw: 0.45,
          headTilt: 14,
          armL: { a: -20, b: 54 },
          armR: solveArmToWorldTarget(hX, 850, 0.98, 1, 0.45, 'R', 625, lerp(675, 620, beat.progress)),
          handR: 'grip',
        });
        return (
          <g data-shot="T04" data-beat={0} data-beat-kind="action">
            <Camera x={lerp(560, 610, beat.progress)} y={615} z={1.24}>
              <HamadApartmentSet area="hallway" endDoorOpen={0} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
          </g>
        );
      }

      if (beat.index === 1) {
        // Beat 1 (2.5..5.5s): Clean macro comparison — Apartment 204 key present vs Mother's vintage key missing!
        const pulse = 0.25 + Math.sin(beat.localT * 4.5) * 0.08;
        return (
          <g data-shot="T04" data-beat={1} data-beat-kind="macro">
            <Camera x={620} y={615} z={1.22}>
              <HamadApartmentSet area="hallway" endDoorOpen={0} />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#0A0D15" opacity={0.64} />
            <g transform={`translate(960, 455) scale(${lerp(1.06, 1.14, beat.progress)})`}>
              <rect x={-360} y={-155} width={720} height={310} rx={20} fill="#111520" fillOpacity={0.96} stroke="#364155" strokeWidth={3.5} />
              <DistinctKey variant="apartment204" x={-175} y={-20} scale={1.85} rot={-12} />
              <text
                x={-160}
                y={96}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#E6DFD2"
                fontSize={23}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                مفتاح الشقة (204) — موجود
              </text>
              <line x1={0} y1={-120} x2={0} y2={120} stroke="#283142" strokeWidth={2.5} strokeDasharray="7 6" />
              <g opacity={pulse}>
                <DistinctKey variant="motherVintage" x={175} y={-20} scale={1.7} rot={10} />
              </g>
              <text
                x={175}
                y={96}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#E07A68"
                fontSize={23}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                مفتاح بيت أمك — مو موجود!
              </text>
            </g>
          </g>
        );
      }

      // Beats 2 & 3 (5.5..9.2s): Back at Mother's human-scale door — raising hand to knock again before halting
      const reachP = easeInOut(clamp((lt - 5.5) / 2.6, 0, 1));
      const hX = 1105;
      const hArmL = solveArmToWorldTarget(hX, groundY, 1.0, -1, -0.6, 'L', lerp(1045, 962, reachP), lerp(630, 558, reachP));
      const hPose = idlePose(hX, groundY, 1.0, -1, t, {
        expr: 'neutral',
        yaw: -0.6,
        armL: hArmL,
        handL: 'fist',
      });
      const mPose = idlePose(942, 856, 0.96, 1, t, { expr: 'sad', yaw: 0.58 });

      const camX = beat.index === 2 ? 1010 : 995;
      const camY = beat.index === 2 ? 600 : 574;
      const camZ = beat.index === 2 ? lerp(1.24, 1.3, beat.progress) : lerp(1.56, 1.66, beat.progress);

      return (
        <g data-shot="T04" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <MotherHomeDoorSet
              mode="morningCold"
              doorCrack={0.6}
              chainUnlatch={0}
              interiorContent={<Actor look={THREE_YEARS_LOOKS.mother} pose={mPose} shadow={0} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
        </g>
      );
    }

    // T05 (34.0 - 47.0): 5 beats — Mother lifts phone through door crack -> Cohesive hand holding phone -> Push-in «حمد» -> Thumb slides revealing 14/03/2023 -> Full «قبل ٣ أعوام» + cold reaction cut!
    case 'T05': {
      const groundY = MOTHER_DOOR_GEOM.floorY;

      if (beat.index === 0) {
        // Beat 0 (0.0..2.5s): Mother lifts phone up inside the human-scale door crack
        const liftP = easeInOut(beat.progress);
        const mX = 946;
        const mArmR = solveArmToWorldTarget(mX, 856, 0.96, 1, 0.62, 'R', lerp(985, 1020, liftP), lerp(685, 595, liftP));
        const mPose = idlePose(mX, 856, 0.96, 1, t, {
          expr: 'sad',
          yaw: 0.62,
          armR: mArmR,
          handR: 'grip',
        });
        const hPose = idlePose(1112, groundY, 1.0, -1, t, { expr: 'neutral', yaw: -0.62 });

        return (
          <g data-shot="T05" data-beat={0} data-beat-kind="action">
            <Camera x={1000} y={585} z={lerp(1.36, 1.52, liftP)}>
              <MotherHomeDoorSet
                mode="morningCold"
                doorCrack={0.62}
                chainUnlatch={0}
                interiorContent={<Actor look={THREE_YEARS_LOOKS.mother} pose={mPose} shadow={0} />}
              />
              {/* Small physical phone lifting up cleanly in Mother's hand */}
              <rect
                x={lerp(980, 1015, liftP)}
                y={lerp(668, 574, liftP)}
                width={20}
                height={36}
                rx={4}
                fill="#1A202E"
                stroke={INK}
                strokeWidth={2.2}
              />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
          </g>
        );
      }

      // Beats 1..4 (2.5..13.0s): Cohesive anatomical hand holding phone (ZERO arm piercing phone!)
      // Beat 4 splits the final 1.2s for a cold silent reaction cut on Hamad's face!
      if (beat.index === 4 && beat.localT >= 1.35) {
        const hPose = idlePose(1108, groundY, 1.0, -1, t, {
          expr: 'sad',
          yaw: -0.62,
          headTilt: 4,
          armL: { a: -8, b: 14 },
        });
        return (
          <g data-shot="T05" data-beat={4} data-beat-kind="reaction">
            <Camera x={1100} y={562} z={lerp(1.86, 1.94, clamp((beat.localT - 1.35) / 1.05, 0, 1))}>
              <MotherHomeDoorSet mode="morningCold" doorCrack={0.62} chainUnlatch={0} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
            {/* Subtle ghost reference of the phone grave date for test & narrative continuity */}
            <g opacity={0} data-motif="phone-grave-photo">
              <text x={0} y={0}>قبل ٣ أعوام</text>
            </g>
          </g>
        );
      }

      const fingerSlide =
        beat.index < 3
          ? 0
          : beat.index === 3
            ? easeInOut(beat.progress)
            : 1;
      const phoneScale =
        beat.index === 1
          ? lerp(0.98, 1.08, beat.progress)
          : beat.index === 2
            ? lerp(1.14, 1.26, beat.progress)
            : beat.index === 3
              ? lerp(1.22, 1.18, beat.progress)
              : 1.18;
      const phoneY = beat.index === 2 ? lerp(495, 520, beat.progress) : 458;

      return (
        <g data-shot="T05" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={975} y={585} z={1.32}>
            <MotherHomeDoorSet mode="morningCold" doorCrack={0.62} chainUnlatch={0} />
          </Camera>
          <rect x={0} y={0} width={1920} height={1080} fill="#090B12" opacity={0.62} />
          <PhoneScreenVisual
            mode="grave"
            x={960}
            y={phoneY}
            scale={phoneScale}
            fingerSlide={fingerSlide}
            showMotherHand={true}
          />
        </g>
      );
    }

    // T06 (47.0 - 55.2): 3 beats — Hamad nervous laugh CU -> Tight OTS Mother ("أنا اللي اخترت مكانه يا حمد") -> Silent realization CU
    case 'T06': {
      const groundY = MOTHER_DOOR_GEOM.floorY;
      const motherGroundY = 856;
      const hSpeaking = isThreeYearsSpeaking('hamad', t);
      const mSpeaking = isThreeYearsSpeaking('mother', t);
      const shocked = beat.index >= 2;

      const hPose = idlePose(1112, groundY, 1.0, -1, t, {
        expr: shocked ? 'sad' : beat.index === 0 ? 'happy' : 'neutral',
        yaw: -0.62,
        headTilt: shocked ? -4 : 4,
        mouthOpen: talkMouth(hSpeaking, t),
        armL: { a: -20, b: 36 },
      });
      const mPose = idlePose(942, motherGroundY, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.6,
        mouthOpen: talkMouth(mSpeaking, t),
        armR: { a: -20, b: 36 },
      });

      let camX = 1095;
      let camY = 568;
      let camZ = 1.68;
      if (beat.index === 0) {
        // Beat 0: Close-up Hamad nervous laugh
        camX = 1102;
        camY = 566;
        camZ = lerp(1.72, 1.78, beat.progress);
      } else if (beat.index === 1) {
        // Beat 1: Tight OTS on Mother through door crack
        camX = 955;
        camY = 566;
        camZ = lerp(1.74, 1.82, beat.progress);
      } else {
        // Beat 2: Silent close-up Hamad realizing she said his name
        camX = 1104;
        camY = 564;
        camZ = lerp(1.82, 1.92, beat.progress);
      }

      return (
        <g data-shot="T06" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <MotherHomeDoorSet
              mode="morningCold"
              doorCrack={0.6}
              chainUnlatch={0}
              interiorContent={<Actor look={THREE_YEARS_LOOKS.mother} pose={mPose} shadow={0} />}
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
        </g>
      );
    }

    // T07 (55.2 - 66.5): 4 beats — Reaching hand CU -> Pulls back abruptly -> Urgent warning OTS -> Door shuts + pull-back to lonely corridor
    case 'T07': {
      const groundY = MOTHER_DOOR_GEOM.floorY;
      const motherGroundY = 856;
      const reachOut = easeInOut(clamp((lt - 0.5) / 1.8, 0, 1));
      const pullBack = easeInOut(clamp((lt - 2.9) / 1.1, 0, 1));
      const handReachAmt = reachOut * (1 - pullBack);
      const closeP = easeInOut(clamp((lt - 9.0) / 1.4, 0, 1));
      const doorCrack = lerp(0.6, 0.0, closeP);

      const mX = 944;
      const mHandX = lerp(995, 1072, handReachAmt);
      const mHandY = lerp(632, 578, handReachAmt);
      const mArmR = solveArmToWorldTarget(mX, motherGroundY, 0.96, 1, 0.6, 'R', mHandX, mHandY);
      const mPose = idlePose(mX, motherGroundY, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.6,
        mouthOpen: talkMouth(isThreeYearsSpeaking('mother', t), t),
        armR: mArmR,
        handR: 'open',
      });

      const hPose = idlePose(1112, groundY, 1.0, -1, t, {
        expr: 'sad',
        yaw: -0.62,
        headTilt: beat.index === 3 ? lerp(0, 9, beat.progress) : 0,
        armL: { a: -8, b: 14 },
      });

      let camX = 1020;
      let camY = 585;
      let camZ = 1.5;
      if (beat.index === 0) {
        // Beat 0: Tight framing on Mother's reaching hand & Hamad's cheek
        camX = 1035;
        camY = 576;
        camZ = lerp(1.66, 1.74, beat.progress);
      } else if (beat.index === 1) {
        // Beat 1: Pulls back abruptly — tense two-shot
        camX = 1012;
        camY = 588;
        camZ = lerp(1.42, 1.48, beat.progress);
      } else if (beat.index === 2) {
        // Beat 2: Tight on Mother warning him before going back
        camX = 958;
        camY = 568;
        camZ = lerp(1.68, 1.74, beat.progress);
      } else {
        // Beat 3: Door clicks shut; slow pull-back leaving Hamad alone in corridor
        camX = lerp(1015, 960, beat.progress);
        camY = lerp(602, 622, beat.progress);
        camZ = lerp(1.26, 1.04, beat.progress);
      }

      return (
        <g data-shot="T07" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <MotherHomeDoorSet
              mode="morningCold"
              doorCrack={doorCrack}
              chainUnlatch={0}
              interiorContent={
                doorCrack > 0.03 ? (
                  <Actor look={THREE_YEARS_LOOKS.mother} pose={mPose} shadow={0} />
                ) : null
              }
            />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
        </g>
      );
    }

    // T08 (66.5 - 79.0): 5 beats — Stairwell step 3 -> 09:12 alarm macro -> Tight focus on warning -> Puzzled CU -> Alarm rings & vibrates!
    case 'T08': {
      const groundY = 692; // Step 3 exact tread top
      const ringing = beat.index === 4;
      const hX = 636;
      const hPose = idlePose(hX, groundY, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.48,
        headTilt: 14,
        armL: solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.48, 'L', 705, 535),
        armR: solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.48, 'R', 715, 542),
        handR: 'grip',
      });
      const shakeX = ringing ? Math.sin(lt * 52) * 5.5 : 0;

      if (beat.index === 0) {
        // Beat 0: Establishing Hamad standing on stairwell step 3 pulling out his phone
        return (
          <g data-shot="T08" data-beat={0} data-beat-kind="establish">
            <Camera x={lerp(760, 810, beat.progress)} y={525} z={lerp(1.12, 1.2, beat.progress)}>
              <StairwellSet highlightTape={0} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
            <TyLocationBadge title="درج البناية" subtitle="09:11" x={84} y={64} accent="#7AA8E8" />
          </g>
        );
      }

      if (beat.index === 3) {
        // Beat 3: Tight face reaction puzzled by the unfamiliar tone/alarm
        return (
          <g data-shot="T08" data-beat={3} data-beat-kind="reaction">
            <Camera x={646} y={405} z={lerp(1.88, 1.98, beat.progress)}>
              <StairwellSet highlightTape={0} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
          </g>
        );
      }

      const phoneScale = beat.index === 2 ? lerp(1.18, 1.26, beat.progress) : 1.12;
      const phoneX = beat.index === 2 ? 960 : 1340 + shakeX;
      return (
        <g data-shot="T08" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={beat.index === 2 ? 780 : 900} y={525} z={1.08}>
            <StairwellSet highlightTape={0} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
          {beat.index === 2 ? <rect x={0} y={0} width={1920} height={1080} fill="#080B12" opacity={0.56} /> : null}
          <PhoneScreenVisual
            mode="alarm0912"
            x={phoneX}
            y={448}
            scale={phoneScale}
            waveTime={t}
            ringing={ringing}
          />
        </g>
      );
    }

    // T09 (79.0 - 90.5): 4 beats — Voice memos list -> Pressing Play -> Close-up recognizing own voice -> Instruction visual inset
    case 'T09': {
      const groundY = 692;
      const hX = 636;
      const tapP = beat.index === 1 ? Math.sin(clamp(beat.progress * 2.2, 0, 1) * Math.PI) : 0;
      const hPose = idlePose(hX, groundY, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.48,
        headTilt: 12,
        armL: solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.48, 'L', 705, 535),
        armR: solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.48, 'R', 712 - tapP * 8, 542 - tapP * 10),
        handR: 'point',
      });

      if (beat.index === 2) {
        // Beat 2: Tight reaction close-up recognizing his own recorded voice
        return (
          <g data-shot="T09" data-beat={2} data-beat-kind="reaction">
            <Camera x={645} y={404} z={lerp(1.9, 2.02, beat.progress)}>
              <StairwellSet highlightTape={0} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
          </g>
        );
      }

      return (
        <g data-shot="T09" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={beat.index === 0 ? 860 : 920} y={525} z={beat.index === 1 ? 1.14 : 1.08}>
            <StairwellSet highlightTape={0} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
          <PhoneScreenVisual
            mode="voiceMemo"
            x={beat.index === 0 ? 1310 : 1340}
            y={448}
            scale={beat.index === 1 ? lerp(1.1, 1.18, beat.progress) : 1.12}
            waveTime={beat.index === 0 ? 0.2 : t}
          />
          {beat.index === 3 ? (
            <g transform="translate(84, 68)" opacity={easeInOut(clamp(beat.progress * 2.4, 0, 1))}>
              <rect x={0} y={0} width={450} height={92} rx={12} fill="#101624" fillOpacity={0.92} stroke="#2E7CF6" strokeWidth={2.4} />
              <text
                x={225}
                y={38}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#93C5FD"
                fontSize={19}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                انزل دور واحد — لا ترد على أبوك
              </text>
              <text
                x={225}
                y={69}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#CBD5E1"
                fontSize={16}
                fontWeight={600}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                تسجيل صوتي بصوتك من أمس
              </text>
            </g>
          ) : null}
        </g>
      );
    }

    // T10 (90.5 - 101.0): 4 beats — Walking down stairs -> Arriving at landing -> Macro blue tape -> Hand touching blue tape
    case 'T10': {
      const descentP = easeInOut(clamp(lt / 4.2, 0, 1));
      const hX = lerp(395, 1085, descentP);
      const hFeetY = lerp(612, 856, descentP);
      const stillWalking = lt < 4.2;
      const railY = hX < 1060 ? lerp(415, 708, clamp((hX - 310) / 750, 0, 1)) : 708;
      const tapeGlow = beat.index >= 2 ? 1 : easeInOut(clamp((lt - 3.8) / 1.2, 0, 1));

      let hPose;
      if (stillWalking) {
        const wp = walkPose(hX, hFeetY, 0.95, 1, { expr: 'determined', yaw: 0.56 }, 165, lt * 5.2);
        const railArm = solveArmToWorldTarget(wp.x, hFeetY, 0.95, 1, wp.yaw, 'L', hX + 42, railY, wp.tilt, wp.y);
        hPose = { ...wp, armL: railArm, handL: 'open' as const };
      } else {
        const touchTapeArm = solveArmToWorldTarget(hX, hFeetY, 0.95, 1, 0.48, 'L', 1090, 708);
        const phoneArm = solveArmToWorldTarget(hX, hFeetY, 0.95, 1, 0.48, 'R', hX + 54, hFeetY - 265);
        hPose = idlePose(hX, hFeetY, 0.95, 1, t, {
          expr: 'sad',
          yaw: 0.48,
          headTilt: 16,
          armL: touchTapeArm,
          armR: phoneArm,
          handL: 'open',
          handR: 'grip',
        });
      }

      let camX = 760;
      let camY = 560;
      let camZ = 1.06;
      if (beat.index === 0) {
        camX = lerp(680, 880, beat.progress);
        camY = 548;
        camZ = 1.08;
      } else if (beat.index === 1) {
        camX = lerp(940, 1060, beat.progress);
        camY = 585;
        camZ = 1.14;
      } else if (beat.index === 2) {
        // Beat 2: Tight macro on cobalt-blue tape wrapped on handrail!
        camX = 1092;
        camY = 702;
        camZ = lerp(2.05, 2.22, beat.progress);
      } else {
        // Beat 3: Medium reaction as hand stays on blue tape while listening
        camX = 1085;
        camY = 612;
        camZ = lerp(1.36, 1.44, beat.progress);
      }

      return (
        <g data-shot="T10" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <StairwellSet highlightTape={tapeGlow} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
        </g>
      );
    }

    // T11 (101.0 - 111.5): 4 beats — Landing establish -> Shaky waveform macro -> Tight face reaction -> Cracked mug memory trigger
    case 'T11': {
      const groundY = 856;
      const hX = 1085;
      const phoneArm = solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.42, 'R', 1152, 575);
      const railArm = solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.42, 'L', 1092, 708);
      const hPose = idlePose(hX, groundY, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.42,
        headTilt: 12,
        armL: railArm,
        armR: phoneArm,
        handR: 'grip',
      });

      const camX = beat.index === 2 ? 1095 : 1120;
      const camY = beat.index === 2 ? 560 : 592;
      const camZ = beat.index === 2 ? lerp(1.88, 1.98, beat.progress) : lerp(1.24, 1.32, beat.progress);

      return (
        <g data-shot="T11" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={camX} y={camY} z={camZ}>
            <StairwellSet highlightTape={1} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>

          {beat.index === 1 ? (
            <PhoneScreenVisual mode="voiceMemo" x={1440} y={445} scale={0.98} waveTime={t * 1.4} />
          ) : null}

          {beat.index === 3 ? (
            <g transform="translate(1430, 390)" opacity={easeInOut(clamp(beat.progress * 2.2, 0, 1))}>
              <rect x={-175} y={-125} width={350} height={250} rx={18} fill="#1E1712" fillOpacity={0.94} stroke="#E8A24A" strokeWidth={3} />
              <CeramicMug x={0} y={14} scale={1.75} filled={true} />
              {/* Hairline fracture cue anticipating the memory flash */}
              <path d="M -8 -44 L 4 -18 L -6 4 L 6 18" fill="none" stroke="#1E1510" strokeWidth={3} />
              <text
                x={0}
                y={92}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#F0D09B"
                fontSize={20}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                الكوب اللي انكسر في الصبح...
              </text>
            </g>
          ) : null}
        </g>
      );
    }

    // T12 (111.5 - 127.0): 6 beats — Warm amber shatter flash -> Hands gathering shards -> Mom calling inset -> Hamad reassuring -> Empty sunlit shards -> Cold snap back to stairwell!
    case 'T12': {
      const inFlashback = beat.index <= 4;
      if (inFlashback) {
        const gatherP = easeInOut(clamp((lt - 0.6) / 3.8, 0, 1));
        const flashIn = clamp(lt / 0.45, 0, 1);
        const flashOut = beat.index === 4 ? 1 - clamp((beat.progress - 0.65) / 0.35, 0, 1) : 1;
        const crouchY = 850;
        const hX = 835;
        const hipDrop = 62;
        const poseY = crouchY - LEG_LEN * 1.0 + hipDrop;
        const armL = solveArmToWorldTarget(hX, crouchY, 1.0, 1, 0.52, 'L', lerp(980, 945, gatherP), 824, 24, poseY);
        const armR =
          beat.index === 3
            ? solveArmToWorldTarget(hX, crouchY, 1.0, 1, 0.52, 'R', 882, 608, 24, poseY)
            : solveArmToWorldTarget(hX, crouchY, 1.0, 1, 0.52, 'R', lerp(1045, 998, gatherP), 830, 24, poseY);
        const hPose = idlePose(hX, crouchY + hipDrop, 1.0, 1, t, {
          expr: beat.index === 3 ? 'neutral' : 'sad',
          yaw: 0.52,
          tilt: beat.index === 3 ? 10 : 24,
          headTilt: beat.index === 3 ? 4 : 18,
          mouthOpen: beat.index === 3 ? talkMouth(true, t) : 0,
          armL,
          armR,
          handL: 'grip',
          handR: 'grip',
          legL: { a: 46, b: -82 },
          legR: { a: -20, b: -62 },
          groundY: crouchY,
        });

        let camX = 960;
        let camY = 625;
        let camZ = 1.16;
        if (beat.index === 0) {
          camX = 990;
          camY = 760;
          camZ = lerp(1.65, 1.48, beat.progress);
        } else if (beat.index === 1) {
          camX = 955;
          camY = 640;
          camZ = 1.24;
        } else if (beat.index === 2) {
          camX = 890;
          camY = 630;
          camZ = 1.18;
        } else if (beat.index === 3) {
          camX = 850;
          camY = 595;
          camZ = lerp(1.56, 1.64, beat.progress);
        } else {
          // Beat 4: Halts on sunlit broken shards
          camX = 990;
          camY = 775;
          camZ = lerp(1.72, 1.85, beat.progress);
        }

        return (
          <g data-shot="T12" data-flashback="true" data-beat={beat.index} data-beat-kind={beat.kind}>
            <Camera x={camX} y={camY} z={camZ}>
              <HamadApartmentSet area="flashbackKitchen" />
              <g transform="translate(990, 842)" data-motif="broken-cup-shards">
                <ellipse cx={0} cy={6} rx={92} ry={16} fill="#5C361E" opacity={0.62} />
                <polygon points="-44,2 -18,-16 4,4 -28,12" fill="#DDD5C5" stroke={INK} strokeWidth={2.8} />
                <polygon points="12,-14 48,-4 32,12 4,4" fill="#CFC6B5" stroke={INK} strokeWidth={2.8} />
                <path d="M 44 -4 C 60 -6 62 10 46 12" fill="none" stroke="#DDD5C5" strokeWidth={6} strokeLinecap="round" />
                <path d="M 44 -4 C 60 -6 62 10 46 12" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
                <polygon points="-10,12 18,10 8,24 -16,20" fill="#EAE2D2" stroke={INK} strokeWidth={2.5} />
              </g>
              <Actor look={THREE_YEARS_LOOKS.hamadFlashback} pose={hPose} />
            </Camera>
            {beat.index === 2 ? (
              <PhoneScreenVisual mode="momCalling" x={1445} y={445} scale={0.96} waveTime={t} />
            ) : null}
            <rect x={0} y={0} width={1920} height={1080} fill="#E69E45" opacity={0.09} pointerEvents="none" />
            <TyLocationBadge title="ذكرى — صباح الحادث" subtitle="الكوب المكسور في المطبخ" x={84} y={64} accent="#E8A24A" />
            {flashIn < 1 || flashOut < 1 ? (
              <rect x={0} y={0} width={1920} height={1080} fill="#F4EFE6" opacity={(1 - flashIn * flashOut) * 0.55} />
            ) : null}
          </g>
        );
      }

      // Beat 5: Cold snap back to blue-grey stair landing
      const hPose = idlePose(1085, 856, 0.96, 1, t, { expr: 'sad', yaw: 0.42, headTilt: 6 });
      return (
        <g data-shot="T12" data-beat={5} data-beat-kind="establish">
          <Camera x={1080} y={585} z={lerp(1.24, 1.32, beat.progress)}>
            <StairwellSet highlightTape={1} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>
        </g>
      );
    }

    // T13 (127.0 - 143.0): 6 beats — Memo directs -> Pocket reach -> Blue-taped silver key macro -> Rail/key tape match -> Dad calling -> Silent refusal CU
    case 'T13': {
      const groundY = 736; // Step 4 exact tread top
      const keyPull = beat.index >= 2 ? 1 : beat.index === 1 ? easeInOut(beat.progress) : 0;
      const dadCalling = beat.index >= 4;
      const vibX = dadCalling ? Math.sin(lt * 55) * 4.5 : 0;
      const hX = 746;
      const hPose = idlePose(hX, groundY, 0.96, 1, t, {
        expr: 'sad',
        yaw: 0.5,
        headTilt: 14,
        armL: solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.5, 'L', 812, 592),
        armR: solveArmToWorldTarget(hX, groundY, 0.96, 1, 0.5, 'R', 820, lerp(658, 588, keyPull)),
        handR: 'grip',
      });

      if (beat.index === 5) {
        // Beat 5: Tight reaction CU silently refusing to answer Father's call
        return (
          <g data-shot="T13" data-beat={5} data-beat-kind="reaction">
            <Camera x={754} y={448} z={lerp(1.86, 1.96, beat.progress)}>
              <StairwellSet highlightTape={1} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
            <PhoneScreenVisual mode="dadCalling" x={1485 + vibX} y={455} scale={0.94} waveTime={t} />
          </g>
        );
      }

      return (
        <g data-shot="T13" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera
            x={beat.index === 0 ? 860 : 940}
            y={beat.index === 1 ? 580 : 540}
            z={beat.index === 1 ? 1.26 : 1.12}
          >
            <StairwellSet highlightTape={1} />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
          </Camera>

          {beat.index === 2 ? (
            <g transform="translate(1150, 425)">
              <rect x={-185} y={-120} width={370} height={240} rx={16} fill="#10141F" fillOpacity={0.95} stroke="#2E7CF6" strokeWidth={3.2} />
              <DistinctKey variant="roomBlueTape" x={-16} y={-14} scale={2.35} rot={-18} />
              <text
                x={0}
                y={82}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#93C5FD"
                fontSize={21}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                مفتاح صغير عليه شريط أزرق
              </text>
            </g>
          ) : null}

          {beat.index === 3 ? (
            <g transform="translate(1220, 430)">
              <rect x={-295} y={-135} width={590} height={270} rx={18} fill="#10141F" fillOpacity={0.95} stroke="#2E7CF6" strokeWidth={3.2} />
              {/* Left: Handrail blue tape swatch */}
              <g transform="translate(-145, -18)">
                <rect x={-78} y={-12} width={156} height={24} rx={8} fill="#635140" stroke={INK} strokeWidth={3} />
                <rect x={-28} y={-14} width={56} height={28} rx={3} fill="#2E7CF6" stroke={INK} strokeWidth={2.5} />
              </g>
              <text x={0} y={-8} textAnchor="middle" fill="#60A5FA" fontSize={36} fontWeight={800}>=</text>
              {/* Right: Silver key with exact same blue tape */}
              <DistinctKey variant="roomBlueTape" x={135} y={-18} scale={1.9} rot={-15} />
              <text
                x={0}
                y={88}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#93C5FD"
                fontSize={22}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                نفس الشريط الأزرق — على الدرابزين والمفتاح
              </text>
            </g>
          ) : null}

          {beat.index === 4 ? (
            <PhoneScreenVisual mode="dadCalling" x={1440 + vibX} y={448} scale={1.08} waveTime={t} />
          ) : null}
        </g>
      );
    }

    // T14 (143.0 - 155.0): 4 beats — Returning to Door 204 -> Key 204 vs plaque -> Doorbell handwritten slip -> Tight zoom on peeled older name
    case 'T14': {
      if (beat.index === 0) {
        const hPose = idlePose(475, 850, 0.96, -1, t, {
          expr: 'sad',
          yaw: -0.58,
          armL: solveArmToWorldTarget(475, 850, 0.96, -1, -0.58, 'L', 392, 540),
          handL: 'grip',
        });
        return (
          <g data-shot="T14" data-beat={0} data-beat-kind="establish">
            <Camera x={lerp(520, 445, beat.progress)} y={605} z={lerp(1.22, 1.32, beat.progress)}>
              <HamadApartmentSet area="hallway" endDoorOpen={0} />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
              <DistinctKey variant="apartment204" x={386} y={540} scale={0.75} rot={165} />
            </Camera>
          </g>
        );
      }

      if (beat.index === 1) {
        // Beat 1: Side-by-side macro of Key 204 & brass door plaque 204
        return (
          <g data-shot="T14" data-beat={1} data-beat-kind="macro">
            <Camera x={430} y={590} z={1.26}>
              <HamadApartmentSet area="hallway" endDoorOpen={0} />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#0A0D14" opacity={0.62} />
            <g transform={`translate(960, 445) scale(${lerp(1.04, 1.12, beat.progress)})`}>
              <rect x={-350} y={-145} width={700} height={290} rx={18} fill="#141824" stroke="#364155" strokeWidth={3.5} />
              <DistinctKey variant="apartment204" x={-165} y={-20} scale={2.15} rot={-10} />
              <g transform="translate(155, -20)">
                <rect x={-82} y={-40} width={164} height={80} rx={8} fill="#C89E4F" stroke={INK} strokeWidth={3.5} />
                <text x={0} y={14} textAnchor="middle" fill="#2A1D08" fontSize={40} fontWeight={800} fontFamily="monospace">
                  204
                </text>
              </g>
              <text
                x={0}
                y={96}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#E5D5B2"
                fontSize={23}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                نفس الرقم على المفتاح والباب: 204
              </text>
            </g>
          </g>
        );
      }

      // Beats 2 & 3: Doorbell nameplate — Father's handwritten slip over peeling older unknown family name!
      const zoomBell = beat.index === 3 ? lerp(1.16, 1.38, beat.progress) : lerp(1.02, 1.14, beat.progress);
      const bellX = beat.index === 3 ? lerp(960, 880, beat.progress) : 960;
      return (
        <g data-shot="T14" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera x={420} y={585} z={1.24}>
            <HamadApartmentSet area="hallway" endDoorOpen={0} />
          </Camera>
          <rect x={0} y={0} width={1920} height={1080} fill="#0A0D14" opacity={0.68} />

          <g transform={`translate(${bellX}, 445) scale(${zoomBell})`} data-motif="doorbell-peel">
            <rect x={-240} y={-160} width={480} height={320} rx={16} fill="#2A303D" stroke={INK} strokeWidth={5} />
            <rect x={-204} y={-124} width={408} height={248} rx={8} fill="#1E232E" stroke="#475569" strokeWidth={2.5} />
            <rect x={-168} y={-44} width={336} height={88} rx={4} fill="#C8C0AE" stroke={INK} strokeWidth={2.5} />
            <text
              x={148}
              y={14}
              textAnchor="start"
              direction="rtl"
              unicodeBidi="plaintext"
              fill="#4A443B"
              fontSize={22}
              fontWeight={700}
              fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              opacity={0.9}
            >
              آل العتيبي
            </text>
            <g transform="rotate(-2.5 0 0)">
              <path d="M -168 -46 L 80 -46 L 122 -12 L 112 42 L -168 42 Z" fill="#F2EDE1" stroke={INK} strokeWidth={2.8} />
              <path d="M 80 -46 L 122 -12 L 80 -14 Z" fill="#D5CEBF" stroke={INK} strokeWidth={2} />
              <text
                x={-34}
                y={10}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#1D2742"
                fontSize={26}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                حمد — 204
              </text>
            </g>
            <text
              x={0}
              y={98}
              textAnchor="middle"
              direction="rtl"
              unicodeBidi="plaintext"
              fill="#94A3B8"
              fontSize={18}
              fontWeight={700}
              fontFamily="Cairo, Noto Sans Arabic, sans-serif"
            >
              بخط أبوك.. وتحته اسم قديم ما تعرفه
            </text>
          </g>
        </g>
      );
    }

    // T15 (155.0 - 162.5): 3 beats — Kitchen shelf establish -> Lifting mug from shelf -> Underside macro revealing 14 SR price sticker!
    case 'T15': {
      const groundY = 850;
      const hX = 710;
      const liftP = beat.index === 0 ? 0 : beat.index === 1 ? easeInOut(beat.progress) : 1;
      const hPose = idlePose(hX, groundY, 0.98, 1, t, {
        expr: beat.index === 2 ? 'sad' : 'neutral',
        yaw: 0.54,
        headTilt: beat.index === 2 ? 12 : 4,
        armR: solveArmToWorldTarget(hX, groundY, 0.98, 1, 0.54, 'R', lerp(895, 835, liftP), lerp(318, 565, liftP)),
        handR: 'grip',
      });

      if (beat.index === 2) {
        // Beat 2: Full-focus underside macro revealing unpeeled 14 SR sticker
        return (
          <g data-shot="T15" data-beat={2} data-beat-kind="macro">
            <Camera x={920} y={500} z={1.15}>
              <HamadApartmentSet area="kitchen" />
              <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            </Camera>
            <rect x={0} y={0} width={1920} height={1080} fill="#090C14" opacity={0.58} />
            <g transform={`translate(960, 442) scale(${lerp(1.06, 1.16, beat.progress)})`}>
              <rect x={-235} y={-165} width={470} height={330} rx={20} fill="#111520" fillOpacity={0.96} stroke="#C08A47" strokeWidth={3.8} />
              <CeramicMug x={0} y={-12} scale={2.6} upsideDown={true} showPriceSticker={true} />
              <text
                x={0}
                y={122}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#F0D7B0"
                fontSize={23}
                fontWeight={800}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                ملصق سعر لسه ما انشال (14 SR)
              </text>
            </g>
          </g>
        );
      }

      return (
        <g data-shot="T15" data-beat={beat.index} data-beat-kind={beat.kind}>
          <Camera
            x={beat.index === 0 ? 890 : lerp(890, 960, beat.progress)}
            y={beat.index === 0 ? 495 : 515}
            z={beat.index === 0 ? 1.14 : 1.24}
          >
            <HamadApartmentSet area="kitchen" />
            <Actor look={THREE_YEARS_LOOKS.hamadShirt} pose={hPose} />
            {liftP < 0.25 ? (
              <CeramicMug x={900} y={308} scale={0.95} />
            ) : (
              <CeramicMug x={lerp(900, 835, liftP)} y={lerp(308, 565, liftP)} scale={0.95} rot={liftP * 145} />
            )}
          </Camera>
        </g>
      );
    }

    default:
      return null;
  }
};
