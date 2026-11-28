import React from 'react';
import { autoBlink, clamp, easeInOut, easeOut, lerp } from '../engine/anim';
import { resolveStoryBeat } from '../engine/pacing';
import { Actor, basePose, getHandAnchor, idlePose, Pose, walkPose } from '../engine/rig';
import { ContactShadow, ParallaxStageCamera } from '../engine/sceneCore';
import {
  AlaskaForegroundOverlay,
  AlaskaSnowSet,
  BeetleProp,
  BlueSneakerProp,
  DoubleClickWaveRings,
  EarpieceProp,
  MuseumForegroundOverlay,
  MuseumHallSet,
  RedElevatorDoor,
  ReemEarpieceInset,
  RiverbankForegroundOverlay,
  RiverbankSet,
  TRexArticulated,
  Triceratops2D,
  WetSockProp,
  WoollyMammoth2D,
} from '../engine/sets/xero12Sets';
import { XERO12_LOOKS } from './xero12Cast';
import {
  isXero12SpeakerTalking,
  XERO12_AR_ANCHORS,
  XERO12_AR_BEATS,
  XERO12_EN_ANCHORS,
  XERO12_EN_BEATS,
  Xero12ActionBeat,
  Xero12Lang,
} from './xero12TimelineData';

const mouthVal = (talking: boolean, t: number) =>
  talking ? 0.35 + Math.abs(Math.sin(t * 15.5)) * 0.45 : 0;

/**
 * Shared parameterized Xero 12 Minutes renderer — Part 2 (Shots X08..X15).
 * Upgraded across BOTH Arabic (`Xero12MinutesAR`) and English (`Xero12MinutesEN`) with:
 * - True 3-plane `ParallaxStageCamera` depth (bg / mid / fg)
 * - Canonical `TRexArticulated` (`WORLD_SCALE = 206 px/m`) in X08, X09 & X15 montage
 * - Grounded `ContactShadow` anchors under every actor & creature
 * - Curated environment-matched diegetic signage, insets & speech bubbles (`VIDEO_PRODUCTION.md §3.5`)
 * - Audio-synced `anchors` + `<= 3.0s` `actionId` beats from first frame to final comedy reaction beat.
 */
export const renderXero12ShotPart2 = (
  lang: Xero12Lang,
  shotId: string,
  t: number,
  lt: number,
): React.ReactNode | null => {
  const anchors = lang === 'ar' ? XERO12_AR_ANCHORS : XERO12_EN_ANCHORS;
  const beatsMap = lang === 'ar' ? XERO12_AR_BEATS : XERO12_EN_BEATS;
  const resolved = resolveStoryBeat(lt, beatsMap[shotId] ?? []);
  const actionId = (resolved.beat as Xero12ActionBeat).actionId ?? '';
  const heroTalking = isXero12SpeakerTalking(lang, 'hero', t);
  const reemTalking = isXero12SpeakerTalking(lang, 'reem', t);
  const kidTalking = isXero12SpeakerTalking(lang, 'kid', t);
  const isAr = lang === 'ar';

  // =========================================================================
  // X08: HIDING BEHIND RED DOOR — BOBBING HORN, BEETLE & SLIPPED SNEAKER
  // =========================================================================
  if (shotId === 'X08') {
    const ev = anchors.X08;
    const duckP = easeOut(clamp(lt / 1.4, 0, 1));
    const hornVisible = lt >= ev.hornBob - 0.3;
    const trexCraneP = easeInOut(clamp((lt - ev.trexWatch) / 1.4, 0, 1));
    const toeTwitch = lt >= ev.toeItch && lt < ev.shakeShoe;
    const shaking = lt >= ev.shakeShoe && lt < ev.shoeSlips;
    const beetleP = easeOut(clamp((lt - ev.beetleOut) / 1.4, 0, 1));
    const slipP = easeOut(clamp((lt - ev.shoeSlips) / 1.25, 0, 1));
    const hornBobY = Math.sin(t * 4.2) * 18;
    const countdownSec = Math.max(15, 29 - Math.floor(lt * 0.72));

    const zoom = shaking ? 1.16 : lt >= ev.shoeSlips ? 1.06 : 1.03;
    const camCx = shaking ? 856 : 960 + trexCraneP * 26;
    const camCy = shaking ? 598 : 540;
    const heroX = lerp(762, 718, duckP);

    return (
      <g data-shot="X08" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: camCy, zoom }}
          background={<RiverbankSet t={t} layerMode="bg-only" showKickRock={false} />}
          midground={
            <g>
              <RiverbankSet
                t={t}
                layerMode="mid-only"
                showKickRock={false}
                bushTug={hornVisible ? Math.sin(t * 4.2) * 0.35 + 0.35 : 0}
              />

              {/* Bobbing tip of Triceratops horn peeking over the left bush */}
              <g
                transform={`translate(435, ${712 + (hornVisible ? hornBobY : 26)}) rotate(-18)`}
                data-prop="bobbing-horn"
              >
                <path d="M 0 36 L 24 -34 L 38 30 Z" fill="#EDE4CE" stroke="#111018" strokeWidth={3.5} />
              </g>

              {/* Towering Canonical T. rex on right bank craning neck to watch the bobbing horn */}
              <TRexArticulated
                mode="full-wide-check"
                groundX={1575}
                groundY={892}
                perspectiveScale={0.86}
                facing={-1}
                descendAmt={lerp(0.14, 0.28, trexCraneP)}
                headPitchOffset={lerp(-4, -14, trexCraneP) + Math.sin(t * 2.5) * 3}
                targetPos={{ x: 560, y: 740 }}
                t={t}
              />

              {/* Standalone Red Elevator Door Hero is hiding behind */}
              <RedElevatorDoor
                x={960}
                groundY={895}
                scale={1.0}
                openAmt={0}
                timerText={`00:${String(countdownSec).padStart(2, '0')}`}
                standalone
              />

              <ContactShadow x={heroX} groundY={895} rx={64} ry={13} opacity={0.34} />

              {/* Hero slipping behind door -> wincing/twitching toes -> shaking shoe -> shock as it slips! */}
              <Actor
                look={lt >= ev.shakeShoe ? XERO12_LOOKS.heroWetSock : XERO12_LOOKS.heroMuddy}
                pose={{
                  ...basePose,
                  x: heroX,
                  y: lerp(760, 788, duckP),
                  scale: 0.96,
                  facing: 1,
                  yaw: toeTwitch || shaking ? 0.42 : 0.62,
                  tilt: shaking ? 18 : toeTwitch ? 14 : 10,
                  headTilt: toeTwitch ? 16 : lt >= ev.shoeSlips ? -12 : 4,
                  expr: lt >= ev.shoeSlips ? 'shock' : toeTwitch || shaking ? 'oops' : 'worried',
                  blink: autoBlink(t, 3.8),
                  armL: shaking
                    ? { a: 54 + Math.sin(t * 28) * 18, b: 36 }
                    : lt >= ev.shoeSlips
                      ? { a: 74, b: 14 }
                      : { a: 22, b: 44 },
                  armR: shaking
                    ? { a: 58 - Math.sin(t * 28) * 18, b: 32 }
                    : lt >= ev.shoeSlips
                      ? { a: 82, b: 10 }
                      : { a: 26, b: 40 },
                  legL: { a: 48 + (toeTwitch ? Math.sin(t * 20) * 6 : 0), b: -82 },
                  legR: { a: -18, b: -66 },
                  groundY: 895,
                }}
              />

              {/* Shaken Blue Sneaker -> Slips out of hand & skids right of door under T. rex! */}
              {lt >= ev.shakeShoe ? (
                <g>
                  <ContactShadow
                    x={lerp(788, 1228, slipP)}
                    groundY={896}
                    rx={36 * (1 - Math.sin(slipP * Math.PI) * 0.3)}
                    ry={7}
                    opacity={0.32}
                  />
                  <BlueSneakerProp
                    x={lerp(788, 1228, slipP)}
                    y={lerp(778, 880, slipP) - Math.sin(slipP * Math.PI) * 105}
                    rotation={shaking ? Math.sin(t * 28) * 34 : slipP * 360}
                    scale={1.12}
                    wet
                    looseLace
                  />
                </g>
              ) : null}

              {/* Thumb-sized dark beetle tumbling out of wet sneaker & scurrying away */}
              {beetleP > 0.02 ? (
                <BeetleProp
                  x={lerp(795, 625, beetleP)}
                  y={lerp(792, 892, clamp(beetleP * 1.4, 0, 1))}
                  scale={1.12}
                  t={t}
                />
              ) : null}
            </g>
          }
          foreground={<RiverbankForegroundOverlay t={t} />}
        />
      </g>
    );
  }

  // =========================================================================
  // X09: ABBREVIATED REPRISE -> SHOELACE UP NOSTRIL -> EXPLOSIVE SNEEZE ->
  //      BRANCH VISIBLY SNAPS IN TWO -> T. REX TURNS -> DIVE INSIDE!
  // =========================================================================
  if (shotId === 'X09') {
    const ev = anchors.X09;
    const isMacroLace = lt >= ev.reemEcho + 2.3 && lt < ev.shoeSmack + 0.35;
    const isBranchBeat = lt >= ev.hornSnag && lt < ev.doorClicks;
    const isEscapeBeat = lt >= ev.doorClicks;

    const inhaleP = easeInOut(clamp((lt - ev.inhale) / 1.25, 0, 1));
    const laceLift = easeInOut(clamp((lt - ev.laceUpNose) / 1.4, 0, 1));
    const sneezeP =
      lt >= ev.sneeze
        ? easeOut(clamp((lt - ev.sneeze) / 0.28, 0, 1)) * (1 - clamp((lt - ev.sneeze - 0.85) / 0.55, 0, 1))
        : 0;
    const smackP = easeOut(clamp((lt - ev.shoeSmack) / 0.55, 0, 1));
    const snapP = easeOut(clamp((lt - ev.branchSnap) / 0.45, 0, 1));
    const doorOpen = easeOut(clamp((lt - ev.doorOpens) / 0.7, 0, 1));
    const clickPulse = lt >= ev.doorClicks && lt < ev.doorClicks + 1.1 ? (lt - ev.doorClicks) / 1.1 : 0;

    // Camera shake right on the massive SNEEZE!
    const shakeX = sneezeP > 0.1 ? Math.sin(t * 75) * 18 * sneezeP : 0;
    const shakeY = sneezeP > 0.1 ? Math.cos(t * 68) * 14 * sneezeP : 0;

    // Sub-view B: Startled Triceratops snags horn -> BRANCH VISIBLY SNAPS IN TWO -> T. rex whips head!
    if (isBranchBeat) {
      const trexTurnP = easeOut(clamp((lt - ev.trexTurns) / 0.75, 0, 1));
      const strainShake = snapP < 0.08 ? Math.sin(t * 24) * 14 : 0;
      return (
        <g data-shot="X09-branch" data-action={actionId}>
          <ParallaxStageCamera
            camera={{
              cx: snapP > 0.1 ? 825 : 925,
              cy: 540,
              zoom: snapP > 0.1 ? 1.14 : 1.05,
            }}
            background={<RiverbankSet t={t} layerMode="bg-only" showKickRock={false} />}
            midground={
              <g>
                <RiverbankSet t={t} layerMode="mid-only" showKickRock={false} bushTug={snapP < 0.1 ? 0.9 : 0.2} />
                <ContactShadow x={585} groundY={866} rx={168} ry={22} opacity={0.34} />
                <Triceratops2D
                  x={585}
                  groundY={856}
                  scale={1.06}
                  facing={1}
                  startled
                  hornSnagged
                  branchSnapProgress={snapP}
                  headNod={strainShake}
                />

                {/* Crisp visual CRACK burst right on the snap */}
                {snapP > 0.04 && snapP < 0.85 ? (
                  <g transform="translate(772, 622)" data-prop="branch-snap-burst">
                    <g stroke="#F4DF9B" strokeWidth={5} strokeLinecap="round" opacity={1 - snapP * 0.85}>
                      <line x1={-34} y1={-18} x2={-68} y2={-44} />
                      <line x1={22} y1={-28} x2={52} y2={-62} />
                      <line x1={38} y1={14} x2={76} y2={26} />
                    </g>
                    <text
                      x={12}
                      y={-58}
                      textAnchor="middle"
                      fontSize={34}
                      fontWeight={900}
                      fill="#FAF0D2"
                      stroke="#111018"
                      strokeWidth={5}
                      paintOrder="stroke"
                      direction={isAr ? 'rtl' : undefined}
                    >
                      {isAr ? 'طَقّ!!' : 'SNAP!!'}
                    </text>
                  </g>
                ) : null}

                {/* Canonical T. rex whipping head sharply away toward the snapping branch! */}
                <TRexArticulated
                  mode="full-wide-check"
                  groundX={1530}
                  groundY={888}
                  perspectiveScale={0.86}
                  facing={-1}
                  descendAmt={0.1}
                  headPitchOffset={lerp(0, -28, trexTurnP)}
                  targetPos={{ x: 640, y: 740 }}
                  t={t}
                />
              </g>
            }
            foreground={<RiverbankForegroundOverlay t={t} />}
          />
        </g>
      );
    }

    // Sub-view A & C: Abbreviated Reprise -> Macro Nostril & Lace -> SNEEZE -> Escape Door!
    const macroZoom = isMacroLace ? 1.34 : isEscapeBeat ? 1.07 : 1.04;
    const macroCx = isMacroLace ? 1135 : 960;
    const macroCy = isMacroLace ? 618 : 540;
    const diveP = easeInOut(clamp((lt - ev.doorOpens - 0.15) / 1.15, 0, 1));
    const suppressedLaugh = lt >= ev.reemEcho && lt < ev.inhale;
    const heroX = lerp(698, 952, diveP);

    return (
      <g data-shot="X09" data-action={actionId}>
        <ParallaxStageCamera
          camera={{
            cx: macroCx,
            cy: macroCy,
            zoom: macroZoom,
            shakeX,
            shakeY,
          }}
          background={<RiverbankSet t={t} layerMode="bg-only" showKickRock={false} />}
          midground={
            <g>
              <RiverbankSet t={t} layerMode="mid-only" showKickRock={false} />

              <RedElevatorDoor
                x={960}
                groundY={895}
                scale={1.0}
                openAmt={doorOpen}
                timerText={isEscapeBeat ? '00:10' : '00:12'}
                lampBlink={clickPulse > 0.05 && clickPulse < 0.65 ? 1 : 0}
                standalone
              />

              {/* Blue Sneaker -> loose shoelace visibly flicks UP into T. rex nostril -> smacks door on sneeze! */}
              <ContactShadow
                x={lt >= ev.shoeSmack ? lerp(1228, 1082, smackP) : 1228}
                groundY={896}
                rx={36}
                ry={7}
                opacity={0.34}
              />
              <BlueSneakerProp
                x={lt >= ev.shoeSmack ? lerp(1228, 1082, smackP) : 1228}
                y={lt >= ev.shoeSmack ? lerp(880, 868, smackP) - Math.sin(smackP * Math.PI) * 145 : 880}
                rotation={lt >= ev.shoeSmack ? lerp(0, -18, smackP) : 0}
                scale={1.18}
                wet
                looseLace
                laceLift={lt >= ev.sneeze ? 0 : laceLift}
                laceFlutter={lt < ev.sneeze ? 0.55 + inhaleP * 0.45 : 0}
                t={t}
                snotBlob={lt >= ev.sneeze}
              />

              {/* Hero crouching (abbreviated reprise: already pulling back!) -> diving into opening red door! */}
              {diveP < 0.9 ? (
                <g>
                  <ContactShadow x={heroX} groundY={895} rx={62} ry={13} opacity={0.34} />
                  <Actor
                    look={XERO12_LOOKS.heroWetSock}
                    pose={{
                      ...basePose,
                      x: heroX,
                      y: lerp(784, 750, diveP),
                      scale: 0.96,
                      facing: 1,
                      yaw: 0.72,
                      tilt: diveP > 0.1 ? 34 : suppressedLaugh ? Math.sin(t * 18) * 3 : 8,
                      headTilt: sneezeP > 0.1 ? -18 : -10,
                      expr:
                        sneezeP > 0.1
                          ? 'shock'
                          : suppressedLaugh
                            ? 'oops'
                            : diveP > 0.1
                              ? 'determined'
                              : 'worried',
                      blink: autoBlink(t, 3.6),
                      armL: diveP > 0.1 ? { a: 78, b: 14 } : { a: 22, b: 54 },
                      armR: diveP > 0.1 ? { a: 84, b: 10 } : { a: 26, b: 48 },
                      legL: diveP > 0.1 ? { a: -22, b: -44 } : { a: 48, b: -82 },
                      legR: diveP > 0.1 ? { a: 38, b: -54 } : { a: -18, b: -68 },
                      groundY: 895,
                    }}
                  />
                </g>
              ) : null}

              {/* Canonical T. rex lowered right over sneaker -> INHALE -> EXPLOSIVE SNEEZE! */}
              {!isEscapeBeat ? (
                <TRexArticulated
                  mode="head-neck-descend"
                  groundX={1765}
                  groundY={895}
                  descendAmt={1 - sneezeP * 0.14}
                  inhaleAmt={lt < ev.sneeze ? 0.35 + inhaleP * 0.65 : 0}
                  sneezeAmt={sneezeP}
                  targetPos={{ x: 1230, y: 868 }}
                  t={t}
                />
              ) : null}

              {clickPulse > 0.02 ? (
                <DoubleClickWaveRings
                  x={960}
                  y={355}
                  pulse={clickPulse}
                  label={clickPulse < 0.65 ? (isAr ? 'طَقْ · طَقْ' : 'CLICK · CLICK') : undefined}
                />
              ) : null}
            </g>
          }
          foreground={<RiverbankForegroundOverlay t={t} />}
        />
      </g>
    );
  }

  // =========================================================================
  // X10: INSIDE ELEVATOR CABIN — SNAPPED 2-INCH BLUE LACE & SNOW BLAST!
  // =========================================================================
  if (shotId === 'X10') {
    const ev = anchors.X10;
    const grabP = easeOut(clamp(lt / Math.max(0.6, ev.doorSnap), 0, 1));
    const snapped = lt >= ev.doorSnap;
    const lookSock = lt >= ev.lookSock && lt < ev.askWarm;
    const pleadWarm = lt >= ev.askWarm && lt < ev.snowBlast;
    const showReem = lt >= ev.reemLaugh - 0.3 && lt < ev.snowBlast + 0.5;
    const snowBlastP = easeOut(clamp((lt - ev.snowBlast) / 0.85, 0, 1));
    const doorOpen = snapped ? snowBlastP : 1 - easeInOut(clamp((lt - (ev.doorSnap - 0.7)) / 0.7, 0, 1));
    const heroX = snowBlastP > 0.1 ? lerp(955, 882, snowBlastP) : snapped ? 955 : lerp(1030, 1145, grabP);

    return (
      <g data-shot="X10" data-action={actionId}>
        <ParallaxStageCamera
          camera={{
            cx: 960 - snowBlastP * 26,
            cy: 540,
            zoom: 1.03 + snowBlastP * 0.05 + (snapped && !snowBlastP ? 0.02 : 0),
          }}
          background={
            <g data-set="elevator-cabin-bg">
              <rect x={-200} y={-200} width={2320} height={1480} fill="#241E2B" />
              <rect x={180} y={70} width={1560} height={820} rx={12} fill="#352D3D" stroke="#111018" strokeWidth={5} />
              {/* Vertical brushed metallic wall panels */}
              {[460, 740, 1020].map((px) => (
                <line key={px} x1={px} y1={95} x2={px} y2={845} stroke="#282130" strokeWidth={3} opacity={0.65} />
              ))}
              {/* Soft warm cabin ceiling light */}
              <rect x={680} y={82} width={560} height={26} rx={6} fill="#F9DB96" opacity={0.85} />
              <polygon points="680,108 1240,108 1440,845 480,845" fill="#F9DB96" opacity={0.045} />
              <line x1={220} y1={590} x2={1700} y2={590} stroke="#9E94A8" strokeWidth={12} strokeLinecap="round" />
            </g>
          }
          midground={
            <g>
              <rect x={180} y={845} width={1560} height={260} fill="#231E2A" />
              {/* Cabin view of the sliding red doors */}
              <RedElevatorDoor
                x={1380}
                groundY={868}
                scale={1.06}
                openAmt={doorOpen}
                timerText={snowBlastP > 0.1 ? '12:00' : '00:00'}
                standalone={false}
                interiorFill={snowBlastP > 0.1 ? '#DCEAF7' : '#588266'}
              />

              <ContactShadow x={heroX} groundY={874} rx={62} ry={13} opacity={0.36} />

              {/* Hero lunging -> recoiling with 2-inch snapped blue string -> pleading warm -> blasted by snow! */}
              <Actor
                look={XERO12_LOOKS.heroWetSock}
                pose={{
                  ...basePose,
                  x: heroX,
                  y: 734,
                  scale: 1.02,
                  facing: 1,
                  yaw: lookSock ? 0.38 : 0.68,
                  tilt: snowBlastP > 0.1 ? -20 : snapped ? -8 : 22,
                  headTilt: lookSock ? 22 : snowBlastP > 0.1 ? -14 : pleadWarm ? -8 : 0,
                  expr:
                    snowBlastP > 0.1
                      ? 'shock'
                      : pleadWarm
                        ? 'worried'
                        : snapped
                          ? 'sad'
                          : 'determined',
                  mouthOpen: mouthVal(heroTalking, t),
                  blink: autoBlink(t, 3.6),
                  armL: snowBlastP > 0.1
                    ? { a: 54, b: 82 }
                    : pleadWarm
                      ? { a: 46, b: 68 }
                      : snapped
                        ? { a: 36, b: 56 }
                        : { a: 84, b: 10 },
                  armR: snowBlastP > 0.1
                    ? { a: 48, b: 78 }
                    : pleadWarm
                      ? { a: 50, b: 64 }
                      : snapped
                        ? { a: 42, b: 48 }
                        : { a: 90, b: 8 },
                  legL: { a: 12, b: -8 },
                  legR: { a: -12, b: -8 },
                  groundY: 874,
                }}
              />

              {/* Snapped 2-inch blue shoelace dangling from Hero's hand! */}
              {snapped && snowBlastP < 0.25 ? (
                <g transform="translate(1042, 658)" data-prop="snapped-lace-hand">
                  <path d="M 0 0 Q 12 22 4 44" fill="none" stroke="#5BA4FF" strokeWidth={5} strokeLinecap="round" />
                  {lt < ev.doorSnap + 1.2 ? (
                    <text
                      x={12}
                      y={-22}
                      textAnchor="middle"
                      fontSize={28}
                      fontWeight={900}
                      fill="#FAF0D2"
                      stroke="#111018"
                      strokeWidth={4}
                      paintOrder="stroke"
                    >
                      {isAr ? 'انقطع!' : 'SNAP!'}
                    </text>
                  ) : null}
                </g>
              ) : null}

              {/* Freezing Alaska wind & snow blasting right through open red doors into Hero's face! */}
              {snowBlastP > 0.05 ? (
                <g data-prop="cabin-snow-blast" opacity={snowBlastP}>
                  <polygon points="1360,390 1360,860 660,940 660,310" fill="#E8F4FD" opacity={0.38} />
                  {Array.from({ length: 24 }, (_, i) => {
                    const sx = 1360 - ((t * 580 + i * 74) % 780);
                    const sy = 420 + ((i * 53) % 420);
                    return (
                      <g key={i}>
                        <circle cx={sx} cy={sy} r={5 + (i % 3) * 2.5} fill="#FFFFFF" />
                        <line x1={sx} y1={sy} x2={sx + 48} y2={sy - 6} stroke="#FFFFFF" strokeWidth={3} opacity={0.65} />
                      </g>
                    );
                  })}
                </g>
              ) : null}
            </g>
          }
          foreground={
            <g data-layer="cabin-foreground" pointerEvents="none">
              <rect x={-20} y={-20} width={155} height={1120} fill="#14111A" opacity={0.48} />
              <rect x={1785} y={-20} width={155} height={1120} fill="#14111A" opacity={0.48} />
            </g>
          }
        />

        {showReem ? (
          <ReemEarpieceInset lang={lang} t={t} x={62} y={56} talking={reemTalking} laughing />
        ) : null}
      </g>
    );
  }

  // =========================================================================
  // X11: STOP 3 ALASKA WIDE ESTABLISHING, CLEAR EARPIECE DROP AT THRESHOLD,
  //      GRAZING MAMMOTHS, WALK TO SUNLIT ROCK & WRINGING ICY SOCK!
  // =========================================================================
  if (shotId === 'X11') {
    const ev = anchors.X11;
    const doorOpen = 1 - easeInOut(clamp((lt - (ev.earpieceDrop + 1.3)) / 1.0, 0, 1));
    const stepOutP = easeOut(clamp(lt / Math.max(0.8, ev.earpieceDrop), 0, 1));

    // CLEAR, UNMISTAKABLE EARPIECE DROP ANIMATION (pops from ear -> arcs visibly -> lands on door threshold!)
    const dropDur = 1.05;
    const dropP = easeInOut(clamp((lt - ev.earpieceDrop) / dropDur, 0, 1));
    const earpieceInAir = lt >= ev.earpieceDrop && lt < ev.earpieceDrop + dropDur;
    const earpieceOnThreshold = lt >= ev.earpieceDrop + dropDur;

    const shiverP = lt >= ev.shiverSock && lt < ev.walkToRock;
    const walkRockP = easeInOut(clamp((lt - ev.walkToRock) / Math.max(1.4, ev.sitRock - ev.walkToRock), 0, 1));
    const seatedRock = lt >= ev.sitRock;
    const wringSock = lt >= ev.wringSock && lt < ev.tuckFoot;
    const tuckFoot = lt >= ev.tuckFoot && lt < ev.readyStand;
    const watchTimer = lt >= ev.watchTimer && lt < ev.readyStand;
    const readyStand = lt >= ev.readyStand;

    const heroX =
      lt < ev.walkToRock
        ? lerp(520, 622, stepOutP)
        : lt < ev.sitRock
          ? lerp(622, 1345, walkRockP)
          : 1388;

    const zoom =
      lt < ev.earpieceDrop + 1.8
        ? 0.98
        : seatedRock && !watchTimer && !readyStand
          ? 1.14
          : 1.0;
    const camCx = seatedRock && !watchTimer && !readyStand ? 1160 : 960;

    const heroPose: Pose =
      walkRockP > 0.04 && walkRockP < 0.96
        ? walkPose(heroX, 892, 0.94, 1, {
            expr: 'worried',
            tilt: 8,
            blink: autoBlink(t, 3.8),
          })
        : seatedRock
          ? {
              ...basePose,
              x: heroX,
              y: 808,
              scale: 0.94,
              facing: -1,
              yaw: -0.58,
              tilt: wringSock ? -14 : watchTimer ? -6 : 0,
              headTilt: watchTimer ? -8 : wringSock ? 16 : 0,
              expr: readyStand ? 'worried' : tuckFoot ? 'calmSmile' : 'determined',
              blink: autoBlink(t, 3.7),
              handL: wringSock ? 'grip' : 'open',
              handR: wringSock ? 'grip' : 'open',
              armL: wringSock
                ? { a: 42 - Math.sin(t * 14) * 10, b: 60 }
                : tuckFoot
                  ? { a: 26, b: 64 }
                  : { a: 18, b: 42 },
              armR: wringSock
                ? { a: 60 + Math.sin(t * 14) * 10, b: 46 }
                : tuckFoot
                  ? { a: 28, b: 58 }
                  : { a: 22, b: 36 },
              legL: tuckFoot ? { a: 100, b: -120 } : { a: 84, b: -94 },
              legR: { a: 80, b: -90 },
              groundY: 816,
            }
          : idlePose(heroX, 892, 0.94, 1, t, {
              expr: shiverP ? 'strain' : 'worried',
              tilt: shiverP ? Math.sin(t * 22) * 3 : 5,
              armL: { a: 28, b: 64 },
              armR: { a: 32, b: 62 },
              legR: shiverP ? { a: 34, b: -46 } : { a: 0, b: 0 },
            });

    const handL11 = getHandAnchor(heroPose, 'L');
    const handR11 = getHandAnchor(heroPose, 'R');
    const sockX11 = (handL11.world.x + handR11.world.x) * 0.5;
    const sockY11 = (handL11.world.y + handR11.world.y) * 0.5;
    const sockRotDeg11 =
      (Math.atan2(handR11.world.y - handL11.world.y, handR11.world.x - handL11.world.x) * 180) / Math.PI;

    return (
      <g data-shot="X11" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: 540, zoom }}
          background={<AlaskaSnowSet t={t} layerMode="bg-only" blizzard={0.04} showSunlitRock />}
          midground={
            <g>
              <AlaskaSnowSet
                t={t}
                layerMode="mid-only"
                blizzard={0.04}
                showSunlitRock
                showFootprints={walkRockP}
              />

              {/* Distant Woolly Mammoths & Calves actively scraping snow & grazing on dry grass! */}
              <ContactShadow x={920} groundY={735} rx={68} ry={10} opacity={0.22} />
              <WoollyMammoth2D x={920} groundY={732} scale={0.44} facing={1} t={t} grazing={lt >= ev.mammothsGraze} />
              <ContactShadow x={1075} groundY={738} rx={48} ry={8} opacity={0.2} />
              <WoollyMammoth2D x={1075} groundY={736} scale={0.44} facing={-1} isCalf t={t} grazing={lt >= ev.mammothsGraze + 2.2} />
              <ContactShadow x={1225} groundY={727} rx={62} ry={9} opacity={0.2} />
              <WoollyMammoth2D x={1225} groundY={724} scale={0.4} facing={-1} t={t} grazing={lt >= ev.mammothsGraze} />

              {/* Standalone Red Elevator Door with threshold earpiece clearly resting once dropped! */}
              <RedElevatorDoor
                x={520}
                groundY={892}
                scale={0.96}
                openAmt={doorOpen}
                timerText={readyStand ? '01:58' : watchTimer ? '02:15' : '11:48'}
                standalone
                showThresholdEarpiece={earpieceOnThreshold}
              />

              <ContactShadow x={heroX} groundY={seatedRock ? 816 : 892} rx={seatedRock ? 34 : 58} ry={seatedRock ? 7 : 12} opacity={0.32} />

              {/* Hero stepping out -> shivering -> walking to sunlit rock -> wringing sock -> tucking bare foot! */}
              <Actor look={seatedRock ? XERO12_LOOKS.heroBareFoot : XERO12_LOOKS.heroWetSock} pose={heroPose} />

              {/* CLEAR FALLING EARPIECE ARC rendered IN FRONT of Hero from ear down to Red Door threshold! */}
              {earpieceInAir ? (
                <g data-prop="earpiece-drop-arc">
                  <EarpieceProp
                    x={lerp(600, 536, dropP)}
                    y={lerp(622, 886, dropP) - Math.sin(dropP * Math.PI) * 58}
                    scale={0.96}
                  />
                  {/* Crisp warm glint highlight ring so the viewer unmistakably catches the drop */}
                  <circle
                    cx={lerp(600, 536, dropP)}
                    cy={lerp(622, 886, dropP) - Math.sin(dropP * Math.PI) * 58}
                    r={14 + Math.sin(dropP * Math.PI) * 14}
                    fill="none"
                    stroke="#EAD4A6"
                    strokeWidth={3.2}
                    opacity={Math.sin(dropP * Math.PI) * 0.9}
                  />
                </g>
              ) : null}

              {/* Dripping wet sock held right between Hero's wringing hands on sunlit dry rock */}
              {wringSock ? (
                <WetSockProp
                  x={sockX11}
                  y={sockY11}
                  scale={1.04}
                  rotation={sockRotDeg11}
                  dripping
                  wrung
                  t={t}
                />
              ) : null}

              {/* Giant ominous mammoth shadow sliding across the sunlit rock right at readyStand! */}
              {readyStand ? (
                <ellipse
                  cx={lerp(1680, 1260, easeOut(clamp((lt - ev.readyStand) / 1.8, 0, 1)))}
                  cy={885}
                  rx={260}
                  ry={44}
                  fill="#1E2C3C"
                  opacity={0.42}
                  data-prop="mammoth-shadow"
                />
              ) : null}
            </g>
          }
          foreground={<AlaskaForegroundOverlay t={t} blizzard={0.05} />}
        />
      </g>
    );
  }

  // =========================================================================
  // X12: MAMMOTH HERD TRAMPLING TRACKS & BLIZZARD WHITEOUT BURYING DOOR!
  // =========================================================================
  if (shotId === 'X12') {
    const ev = anchors.X12;
    const herdDur = Math.max(4.0, ev.passLast - ev.babyMammoth);
    const herdP = easeInOut(clamp((lt - ev.babyMammoth) / herdDur, 0, 1));
    const counting = lt >= ev.count123 && lt < ev.windSnow;
    const blizzardP = easeInOut(clamp((lt - ev.windSnow) / Math.max(2.5, ev.doorHidden - ev.windSnow + 1.5), 0, 1));
    const tracksGoneP = easeOut(clamp((lt - ev.herdLine) / Math.max(2.0, ev.tracksGone - ev.herdLine), 0, 1));
    const doorSnowCover = easeInOut(clamp((lt - ev.tracksGone + 0.8) / Math.max(1.5, ev.doorHidden - ev.tracksGone + 1.8), 0, 1));
    const hopDownP = easeOut(clamp((lt - ev.passLast) / 1.15, 0, 1));

    const herdBaseX = lerp(1120, -680, herdP);
    const heroX = lt < ev.passLast ? 1390 : lerp(1390, 1235, hopDownP);
    const heroY = lt < ev.passLast ? 726 : lerp(726, 756, hopDownP);

    return (
      <g data-shot="X12" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: 960, cy: 540, zoom: 1.0 + blizzardP * 0.04 }}
          background={<AlaskaSnowSet t={t} layerMode="bg-only" blizzard={blizzardP * 0.82} showSunlitRock />}
          midground={
            <g>
              <AlaskaSnowSet
                t={t}
                layerMode="mid-only"
                blizzard={blizzardP * 0.82}
                showSunlitRock
                showFootprints={1 - tracksGoneP}
                herdTracks={tracksGoneP * (1 - blizzardP * 0.65)}
              />

              {/* Red Elevator Door progressively buried by drifting white snow! */}
              <RedElevatorDoor
                x={520}
                groundY={892}
                scale={0.96}
                openAmt={0}
                timerText="01:12"
                timerVisible={doorSnowCover < 0.72}
                snowCover={doorSnowCover}
                standalone
                showThresholdEarpiece={doorSnowCover < 0.55}
              />

              {/* Single-file Woolly Mammoth Herd: Calf -> Mother -> Herd! */}
              <ContactShadow x={herdBaseX} groundY={898} rx={112} ry={18} opacity={0.28} />
              <WoollyMammoth2D x={herdBaseX} groundY={895} scale={0.92} facing={-1} isCalf t={t} walking />
              <ContactShadow x={herdBaseX + 340} groundY={908} rx={165} ry={22} opacity={0.3} />
              <WoollyMammoth2D x={herdBaseX + 340} groundY={904} scale={1.06} facing={-1} t={t} walking />
              <ContactShadow x={herdBaseX + 760} groundY={902} rx={155} ry={21} opacity={0.28} />
              <WoollyMammoth2D x={herdBaseX + 760} groundY={898} scale={1.0} facing={-1} t={t} walking />
              <ContactShadow x={herdBaseX + 1150} groundY={912} rx={162} ry={22} opacity={0.3} />
              <WoollyMammoth2D x={herdBaseX + 1150} groundY={908} scale={1.04} facing={-1} t={t} walking />

              <ContactShadow x={heroX} groundY={lt < ev.passLast ? 816 : 892} rx={58} ry={12} opacity={0.28} />

              {/* Hero on sunlit rock counting 1-2-3 -> shielding eyes in blizzard -> hopping down off rock! */}
              <Actor
                look={XERO12_LOOKS.heroBareFoot}
                pose={{
                  ...basePose,
                  x: heroX,
                  y: heroY,
                  scale: 0.94,
                  facing: -1,
                  yaw: -0.62,
                  tilt: blizzardP > 0.25 ? -15 : 0,
                  headTilt: lt >= ev.tracksGone ? 18 : 0,
                  expr: lt >= ev.tracksGone ? 'shock' : blizzardP > 0.25 ? 'strain' : 'worried',
                  blink: autoBlink(t, 3.3),
                  armL: blizzardP > 0.25
                    ? { a: 54, b: 86 }
                    : counting
                      ? { a: 48, b: 54 + Math.sin(t * 7) * 14 }
                      : { a: 22, b: 44 },
                  armR: blizzardP > 0.25 ? { a: 42, b: 64 } : { a: 16, b: 36 },
                  legL: lt < ev.passLast ? { a: 54, b: -68 } : { a: 12, b: -16 },
                  legR: lt < ev.passLast ? { a: 42, b: -60 } : { a: -14, b: -18 },
                  groundY: lt < ev.passLast ? 816 : 892,
                }}
              />
            </g>
          }
          foreground={<AlaskaForegroundOverlay t={t} blizzard={blizzardP * 0.88} />}
        />
      </g>
    );
  }

  // =========================================================================
  // X13: WHITEOUT PANIC — EMPTY EAR, KNEELING FOR SOCK, TWO CLICKS IN SNOW ->
  //      FINGERTIPS WIPE SNOW REVEALING BRIGHT RED PAINT!
  // =========================================================================
  if (shotId === 'X13') {
    const ev = anchors.X13;
    const emptyEar = lt >= ev.earEmpty && lt < ev.kneelFeel;
    const kneeling = lt >= ev.kneelFeel && lt < ev.whiteoutLook;
    const pocketSock = lt >= ev.pocketSock && lt < ev.whiteoutLook;
    const listenClicks = lt >= ev.clicksSnow && lt < ev.doubleBack;
    const turnPhase = lt >= ev.turnHead && lt < ev.doubleBack ? Math.sin((lt - ev.turnHead) * 2.5) : 0;
    const doubleBackP = easeInOut(clamp((lt - ev.doubleBack) / Math.max(1.2, ev.redPaint - ev.doubleBack), 0, 1));
    const wipeP = easeOut(clamp((lt - ev.redPaint) / 1.8, 0, 1));

    const clickWindow = lt >= ev.clicksSnow && lt < ev.redPaint + 0.6 ? (lt - ev.clicksSnow) % 2.4 : 99;
    const clickPulse = clickWindow < 0.9 ? clickWindow / 0.9 : 0;

    const heroX =
      lt < ev.doubleBack
        ? lerp(1240, 1080, clamp(lt / Math.max(2, ev.kneelFeel), 0, 1))
        : lerp(1080, 695, doubleBackP);

    const zoom = wipeP > 0.05 ? lerp(1.04, 1.36, wipeP) : kneeling ? 1.14 : 1.04;
    const camCx = wipeP > 0.05 ? lerp(960, 720, wipeP) : 960;
    const camCy = wipeP > 0.05 ? lerp(540, 554, wipeP) : 540;

    return (
      <g data-shot="X13" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: camCy, zoom }}
          background={<AlaskaSnowSet t={t} layerMode="bg-only" blizzard={0.86} showSunlitRock={false} />}
          midground={
            <g>
              <AlaskaSnowSet t={t} layerMode="mid-only" blizzard={0.86} showSunlitRock={false} showFootprints={0} />

              {/* Snow-buried Red Elevator Door -> Hero wipes snow revealing BRIGHT RED PAINT! */}
              <RedElevatorDoor
                x={520}
                groundY={892}
                scale={0.98}
                openAmt={0}
                timerText="00:14"
                timerVisible={wipeP > 0.55}
                snowCover={0.96}
                wipeReveal={wipeP}
                lampBlink={clickPulse > 0.08 && clickPulse < 0.65 ? 1 : 0}
                standalone
              />

              {clickPulse > 0.02 ? (
                <DoubleClickWaveRings
                  x={520}
                  y={405}
                  pulse={clickPulse}
                  label={clickPulse < 0.65 ? (isAr ? 'طَقْ · طَقْ' : 'CLICK · CLICK') : undefined}
                />
              ) : null}

              <ContactShadow x={heroX} groundY={892} rx={kneeling ? 76 : 58} ry={13} opacity={0.28} />

              {/* Hero calling Reem -> grabbing empty ear -> kneeling sweeping snow -> closing eyes & turning L/R -> wiping red paint! */}
              <Actor
                look={XERO12_LOOKS.heroBareFoot}
                pose={
                  doubleBackP > 0.04 && doubleBackP < 0.95
                    ? walkPose(heroX, 892, 0.95, -1, {
                        expr: 'determined',
                        tilt: -14,
                        armL: { a: 74, b: 14 },
                        armR: { a: 66, b: 18 },
                        blink: autoBlink(t, 3.2),
                      })
                    : kneeling
                      ? {
                          ...basePose,
                          x: heroX,
                          y: 806,
                          scale: 0.95,
                          facing: -1,
                          yaw: -0.55,
                          tilt: -24,
                          headTilt: 24,
                          expr: pocketSock ? 'determined' : 'worried',
                          blink: autoBlink(t, 3.4),
                          armL: pocketSock
                            ? { a: 28, b: 64 }
                            : { a: 58 + Math.sin(t * 9) * 20, b: 18 },
                          armR: { a: 52 - Math.sin(t * 9) * 18, b: 22 },
                          legL: { a: 78, b: -112 },
                          legR: { a: 46, b: -102 },
                          groundY: 892,
                        }
                      : idlePose(
                          heroX,
                          892,
                          0.95,
                          listenClicks ? (turnPhase >= 0 ? -1 : 1) : -1,
                          t,
                          {
                            yaw: listenClicks ? (turnPhase >= 0 ? -0.78 : 0.78) : -0.62,
                            tilt: wipeP > 0.05 ? -14 : emptyEar ? 6 : 0,
                            expr:
                              wipeP > 0.25
                                ? 'happy'
                                : emptyEar
                                  ? 'shock'
                                  : listenClicks
                                    ? 'determined'
                                    : 'worried',
                            mouthOpen: mouthVal(heroTalking, t),
                            blink: listenClicks && lt >= ev.turnHead ? 1 : autoBlink(t, 3.4),
                            armL: emptyEar
                              ? { a: 46, b: 102 }
                              : wipeP > 0.05
                                ? { a: 84, b: 12 + Math.sin(t * 14) * 18 }
                                : lt < ev.earEmpty
                                  ? { a: 48, b: 86 }
                                  : { a: 22, b: 48 },
                            armR: wipeP > 0.05 ? { a: 72, b: 24 } : { a: 18, b: 42 },
                          },
                        )
                }
              />

              {/* Subtle snowdrift collar grounding Hero's knees when sweeping snow */}
              {kneeling ? (
                <path
                  d={`M ${heroX - 88} 894 Q ${heroX - 24} 870 ${heroX + 74} 894 Z`}
                  fill="#EBF4FC"
                  stroke="#9AB3C9"
                  strokeWidth={2.5}
                />
              ) : null}

              {/* Forgotten damp sock found in snow right before pocketing */}
              {kneeling && !pocketSock ? (
                <WetSockProp x={heroX - 72} y={880} scale={0.96} rotation={-18} />
              ) : null}
            </g>
          }
          foreground={<AlaskaForegroundOverlay t={t} blizzard={0.9} />}
        />
      </g>
    );
  }

  // =========================================================================
  // X14: DOOR OPENS & TINY FURIOUS REEM VOICE BLASTS FROM THRESHOLD BY FOOT!
  // =========================================================================
  if (shotId === 'X14') {
    const ev = anchors.X14;
    const doorOpen = easeOut(clamp(lt / 1.0, 0, 1));
    const stepP = easeInOut(clamp((lt - 0.8) / Math.max(0.8, ev.tinyVoice - 0.8), 0, 1));
    const tinyVoiceActive = lt >= ev.tinyVoice && lt < ev.scoopZip;
    const spotLaugh = lt >= ev.spotEarpiece && lt < ev.scoopZip;
    const scoopP = easeInOut(clamp((lt - ev.scoopZip) / 1.65, 0, 1));

    const earpiecePulse = tinyVoiceActive ? 0.65 + Math.abs(Math.sin(t * 22)) * 0.35 : 0;
    const zoom = tinyVoiceActive && !spotLaugh ? 1.28 : spotLaugh ? 1.16 : 1.07;
    const camCx = tinyVoiceActive ? 855 : 908;
    const camCy = tinyVoiceActive ? 642 : 570;

    const heroX = lt < ev.scoopZip ? lerp(950, 822, stepP) : lerp(822, 650, scoopP);

    return (
      <g data-shot="X14" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: camCy, zoom }}
          background={<AlaskaSnowSet t={t} layerMode="bg-only" blizzard={0.55} showSunlitRock={false} />}
          midground={
            <g>
              <AlaskaSnowSet t={t} layerMode="mid-only" blizzard={0.55} showSunlitRock={false} showFootprints={0} />

              {/* Snow-dusted Red Elevator Door opening warmly with pulsing earpiece right on threshold! */}
              <RedElevatorDoor
                x={640}
                groundY={892}
                scale={1.04}
                openAmt={doorOpen}
                timerText="00:07"
                snowCover={0.28}
                wipeReveal={1}
                standalone
                showThresholdEarpiece={scoopP < 0.45}
                earpiecePulse={earpiecePulse}
              />

              {/* Curated charcoal/warm-white/muted-burgundy comic speech bubble shooting from threshold earpiece! */}
              {tinyVoiceActive ? (
                <g
                  transform={`translate(664, ${812 + Math.sin(t * 28) * 4})`}
                  data-prop="tiny-floor-voice-bubble"
                >
                  <rect
                    x={-122}
                    y={-40}
                    width={244}
                    height={50}
                    rx={10}
                    fill="#1A1822"
                    stroke="#474254"
                    strokeWidth={3}
                  />
                  <line x1={-106} y1={-37} x2={106} y2={-37} stroke="#8C333B" strokeWidth={2.5} />
                  <polygon points="-8,10 6,10 -2,26" fill="#1A1822" stroke="#474254" strokeWidth={2.5} />
                  <text
                    x={0}
                    y={-8}
                    textAnchor="middle"
                    fontSize={19}
                    fontWeight={800}
                    fill="#F4EFE6"
                    direction={isAr ? 'rtl' : undefined}
                    className={isAr ? 'font-ar' : ''}
                  >
                    {isAr ? '«ادخل يا حمار!!»' : '"Get IN, you idiot!!"'}
                  </text>
                </g>
              ) : null}

              {/* Hero stepping toward door -> laughing hard looking down -> bending to scoop earpiece & zipping pocket! */}
              {scoopP < 0.85 ? (
                <g>
                  <ContactShadow x={heroX} groundY={892} rx={62} ry={13} opacity={0.3} />
                  <Actor
                    look={XERO12_LOOKS.heroBareFoot}
                    pose={
                      stepP > 0.05 && stepP < 0.94
                        ? walkPose(heroX, 892, 0.98, -1, {
                            expr: 'happy',
                            blink: autoBlink(t, 3.6),
                          })
                        : {
                            ...basePose,
                            x: heroX,
                            y: scoopP > 0.1 && scoopP < 0.5 ? 774 : 754,
                            scale: 0.98,
                            facing: -1,
                            yaw: -0.62,
                            tilt: scoopP > 0.1 && scoopP < 0.5 ? -36 : spotLaugh ? -10 + Math.sin(t * 14) * 4 : -4,
                            headTilt: tinyVoiceActive ? 28 : 0,
                            expr: spotLaugh || scoopP > 0.1 ? 'happy' : 'shock',
                            mouthOpen: spotLaugh ? 0.62 : 0,
                            blink: autoBlink(t, 3.4),
                            armL:
                              scoopP > 0.1 && scoopP < 0.5
                                ? { a: 76, b: 14 }
                                : scoopP >= 0.5
                                  ? { a: 32, b: 68 }
                                  : { a: 28, b: 44 },
                            armR: { a: 22, b: 42 },
                            legL: { a: 12, b: -12 },
                            legR: { a: -10, b: -10 },
                            groundY: 892,
                          }
                    }
                  />
                </g>
              ) : null}
            </g>
          }
          foreground={<AlaskaForegroundOverlay t={t} blizzard={0.58} />}
        />
      </g>
    );
  }

  // =========================================================================
  // X15: MUSEUM FINALE — CURATED GALLERY COHESION, SNOTTY SHORT-LACE SNEAKER,
  //      WAITING KID, BENCH-LEGS PUNCHLINE & DEDICATED COMEDY REACTION BEAT!
  // =========================================================================
  if (shotId === 'X15') {
    const ev = anchors.X15;
    const doorOpen = easeOut(clamp(lt / 1.1, 0, 1)) * (1 - clamp((lt - 4.4) / 0.8, 0, 1));
    const heroWalkOut = easeInOut(clamp((lt - 0.6) / 1.6, 0, 1));
    const showSlotPoint = lt >= ev.slotExplain && lt < ev.flipSnot;
    const flipSnotMacro = lt >= ev.flipSnot + 2.0 && lt < ev.sellJoke;
    const bragSell = lt >= ev.sellJoke && lt < ev.kidAsks - 1.5;
    const familyArriveP = easeOut(clamp((lt - (ev.kidAsks - 2.2)) / 1.6, 0, 1));
    const showFamily = lt >= ev.kidAsks - 2.3;
    const showMontage = lt >= ev.montageThink && lt < ev.montageThink + 2.6;
    const kneelP = easeInOut(clamp((lt - (ev.montageThink + 2.6)) / 1.1, 0, 1));
    const isBenchJoke = lt >= ev.benchJoke;
    const isReactionHold = lt >= ev.reactionHold;

    const heroX =
      lt < ev.kidAsks - 1.8
        ? lerp(960, 1085, heroWalkOut)
        : lerp(1085, 898, easeInOut(clamp((lt - (ev.kidAsks - 1.8)) / 1.6, 0, 1)));
    const heroFacesKid = lt >= ev.kidAsks - 1.5;

    const zoom = flipSnotMacro ? 1.15 : isBenchJoke ? 1.15 : showFamily ? 1.07 : 1.0;
    const camCx = isBenchJoke ? 835 : showFamily ? 865 : 960;
    const camCy = isBenchJoke ? 570 : 540;

    return (
      <g data-shot="X15" data-action={actionId}>
        <ParallaxStageCamera
          camera={{ cx: camCx, cy: camCy, zoom }}
          background={
            <MuseumHallSet
              lang={lang}
              layerMode="bg-only"
              signStyle="museum-curated"
              featheredLighting
              showControlDesk
              reemAtDesk={false}
              showShoeInSlot={false}
              t={t}
            />
          }
          midground={
            <g>
              <MuseumHallSet
                lang={lang}
                layerMode="mid-only"
                signStyle="museum-curated"
                featheredLighting
                showControlDesk
                reemAtDesk={false}
                showShoeInSlot={false}
                t={t}
              />

              <RedElevatorDoor
                x={960}
                groundY={830}
                scale={1.0}
                openAmt={doorOpen}
                timerText="00:00"
                standalone={false}
              />

              {/* Waiting Museum Family + Curious Little Boy stepping up on the left */}
              {showFamily ? (
                <g transform={`translate(${lerp(-180, 0, familyArriveP)}, 0)`}>
                  <ContactShadow x={320} groundY={834} rx={52} ry={11} opacity={0.28} />
                  <Actor
                    look={XERO12_LOOKS.parentDad}
                    pose={idlePose(320, 834, 0.94, 1, t, {
                      expr: isReactionHold ? 'calmSmile' : 'neutral',
                    })}
                  />
                  <ContactShadow x={455} groundY={834} rx={48} ry={11} opacity={0.28} />
                  <Actor
                    look={XERO12_LOOKS.parentMom}
                    pose={idlePose(455, 834, 0.92, 1, t, {
                      expr: 'calmSmile',
                    })}
                  />
                  <ContactShadow x={712} groundY={838} rx={38} ry={9} opacity={0.28} />
                  <Actor
                    look={XERO12_LOOKS.kid}
                    pose={idlePose(712, 838, 0.72, 1, t, {
                      expr: isReactionHold ? 'oops' : isBenchJoke ? 'shock' : 'happy',
                      headTilt: isReactionHold ? 15 : 0,
                      blink:
                        isReactionHold && lt - ev.reactionHold > 0.35 && lt - ev.reactionHold < 0.55
                          ? 1
                          : autoBlink(t, 3.2),
                      mouthOpen: mouthVal(kidTalking, t),
                      armR: kidTalking ? { a: 46, b: 32 } : { a: 12, b: 22 },
                    })}
                  />
                  {/* Subtle puzzled "?" floating cleanly in dark wall gap between museum sign and red door! */}
                  {isReactionHold ? (
                    <text
                      x={724}
                      y={554 + Math.sin(t * 7) * 5}
                      textAnchor="middle"
                      fontSize={38}
                      fontWeight={900}
                      fill="#EAD4A6"
                      stroke="#111018"
                      strokeWidth={4.5}
                      paintOrder="stroke"
                      data-prop="kid-puzzled-mark"
                    >
                      ?
                    </text>
                  ) : null}
                </g>
              ) : null}

              {/* Reem holding sneaker -> pointing at slot -> laughing her head off at the bench-legs punchline! */}
              <ContactShadow x={1255} groundY={836} rx={52} ry={11} opacity={0.3} />
              <Actor
                look={XERO12_LOOKS.reem}
                pose={idlePose(1255, 836, 0.94, -1, t, {
                  expr: isReactionHold ? 'happy' : isBenchJoke ? 'smug' : 'happy',
                  tilt: isReactionHold ? Math.sin(t * 16) * 5 + 4 : 0,
                  mouthOpen: isReactionHold ? 0.68 : mouthVal(reemTalking, t),
                  armL: showSlotPoint
                    ? { a: -54, b: 36 }
                    : lt >= ev.reemHoldsShoe && lt < ev.flipSnot
                      ? { a: 64, b: 24 }
                      : isReactionHold
                        ? { a: 36, b: 64 }
                        : { a: 18, b: 34 },
                  armR: isReactionHold ? { a: 32, b: 60 } : { a: 14, b: 24 },
                })}
              />

              {/* Hero walking out -> flipping snotty shoe -> bragging -> kneeling to deliver bench-legs joke -> smug grin! */}
              <ContactShadow x={heroX} groundY={838} rx={58} ry={12} opacity={0.32} />
              <Actor
                look={XERO12_LOOKS.heroBareFoot}
                pose={
                  heroWalkOut > 0.04 && heroWalkOut < 0.94
                    ? walkPose(heroX, 838, 0.95, 1, {
                        expr: 'happy',
                        blink: autoBlink(t, 3.8),
                      })
                    : kneelP > 0.1
                      ? {
                          ...basePose,
                          x: heroX,
                          y: lerp(705, 748, kneelP),
                          scale: 0.95,
                          facing: -1,
                          yaw: -0.62,
                          tilt: -8,
                          expr: isReactionHold ? 'smug' : 'calmSmile',
                          mouthOpen: mouthVal(heroTalking, t),
                          blink: autoBlink(t, 3.8),
                          armL:
                            isBenchJoke && !isReactionHold
                              ? { a: 68, b: 18 }
                              : { a: 28, b: 44 },
                          armR: { a: 26, b: 42 },
                          legL: { a: 66 * kneelP, b: -94 * kneelP },
                          legR: { a: 32 * kneelP, b: -84 * kneelP },
                          groundY: 838,
                        }
                      : idlePose(heroX, 838, 0.95, heroFacesKid ? -1 : 1, t, {
                          expr: bragSell ? 'smug' : flipSnotMacro ? 'oops' : 'happy',
                          mouthOpen: mouthVal(heroTalking, t),
                          armL: bragSell
                            ? { a: 76, b: 28 }
                            : lt >= ev.flipSnot && !heroFacesKid
                              ? { a: 54, b: 46 }
                              : { a: 14, b: 24 },
                          armR: { a: 18, b: 26 },
                        })
                }
              />

              {/* Blue Sneaker (short snapped lace + dried green dino snot) handed from Reem -> Hero! */}
              {lt >= ev.reemHoldsShoe && lt < ev.kidAsks ? (
                <BlueSneakerProp
                  x={lt < ev.flipSnot ? 1178 : heroX + 54}
                  y={lt < ev.flipSnot ? 692 : bragSell ? 625 : 676}
                  rotation={lt >= ev.flipSnot && lt < ev.sellJoke ? 155 : -14}
                  scale={1.0}
                  snappedLace
                  snotBlob
                />
              ) : null}

              {/* Quick comedic thought-bubble memory montage (Canonical T. rex, Mammoth, Snow Door) */}
              {showMontage ? (
                <g transform="translate(960, 232)" data-prop="finale-memory-cloud">
                  <ellipse cx={-95} cy={132} rx={14} ry={10} fill="#F4EFE6" stroke="#2D2936" strokeWidth={3} />
                  <ellipse cx={-62} cy={104} rx={22} ry={15} fill="#F4EFE6" stroke="#2D2936" strokeWidth={3} />
                  <rect x={-285} y={-88} width={570} height={172} rx={30} fill="#F4EFE6" stroke="#2D2936" strokeWidth={4} />
                  <rect x={-275} y={-78} width={550} height={152} rx={24} fill="none" stroke="#8C333B" strokeWidth={1.6} opacity={0.45} />
                  <TRexArticulated
                    mode="full-wide-check"
                    groundX={-172}
                    groundY={64}
                    perspectiveScale={0.22}
                    facing={1}
                    descendAmt={0.2}
                    t={t}
                  />
                  <WoollyMammoth2D x={18} groundY={64} scale={0.34} facing={-1} />
                  <RedElevatorDoor x={178} groundY={64} scale={0.28} snowCover={0.58} wipeReveal={1} timerText="00:12" standalone />
                </g>
              ) : null}
            </g>
          }
          foreground={<MuseumForegroundOverlay t={t} />}
        />

        {/* Curated Macro Detail Inset pinned cleanly outside camera zoom so it never clips! */}
        {flipSnotMacro ? (
          <g transform="translate(1485, 56)" data-prop="snot-shoe-closeup">
            <rect x={0} y={0} width={375} height={225} rx={14} fill="#1A1822" stroke="#474254" strokeWidth={3.2} />
            <line x1={18} y1={3} x2={357} y2={3} stroke="#8C333B" strokeWidth={2.5} />
            <BlueSneakerProp x={188} y={118} scale={2.02} rotation={-8} snappedLace snotBlob />
            <text
              x={188}
              y={202}
              textAnchor="middle"
              fontSize={17}
              fontWeight={800}
              fill="#F4EFE6"
              direction={isAr ? 'rtl' : undefined}
              className={isAr ? 'font-ar' : ''}
            >
              {isAr ? 'رباط مقطوع · مخاط ديناصور!' : 'Snapped Lace · Dino Snot!'}
            </text>
          </g>
        ) : null}
      </g>
    );
  }

  return null;
};
