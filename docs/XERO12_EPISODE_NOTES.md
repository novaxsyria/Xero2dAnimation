# Xero 12 Minutes — Episode Production Notes (`Xero12MinutesAR` & `Xero12MinutesEN`)

This document records episode-specific creative locks, audio asset pipelines, and verified timestamps for the bilingual episodes **«تقدر تصمد ١٢ دقيقة» (`Xero12MinutesAR`)** and **«Could You Survive 12 Minutes» (`Xero12MinutesEN`)**.

## 1. Cast & Visual Continuity Locks
- **Hero (`xero12_hero`)**: Signature Xero Orange Hoodie (`#E07A28`), dark trousers, bright Blue Sneakers (`#2B7DE9`), progressing visually across states (`hero` -> `heroMuddy` -> `heroWetSock` -> `heroBareFoot`) while keeping facial identity locked.
- **Reem (`xero12_reem`)**: Strictly beard-free (`facialHair: 'none'`), teal-slate jacket with coral accent; operates the museum control console, screen, and gooseneck mic.
- **Standalone Red Elevator Door**: Built into the museum wall (`standalone={false}`) in `X02` & `X15`; completely freestanding with visible steel side edges and empty space behind it (`standalone={true}`) in Forest (`X03–X06`), Riverbank (`X07–X09`), and Alaska (`X11–X14`).
- **Abbreviated `X09` Reprise**: Because `X01` already showed the reach and T. rex snout descent in full, `X09` opens with the snout already hovering beside the blue sneaker and moves swiftly into the macro nostril inhale -> shoelace tickle -> explosive sneeze -> Triceratops branch snap -> red door escape.

## 2. Non-Destructive Voiced Audio (Reem Earpiece EQ)
- Built via `node scripts/build-xero12-voiced-audio.mjs` from the untouched original recordings:
  - AR Output: `/public/assets/aistudio/xero12_ar_voiced.mp3` (`357.55s`)
  - EN Output: `/public/assets/aistudio/xero12_en_voiced.mp3` (`415.24s`)
- Narrator segments remain 100% clean; Reem's `viaEarpiece` segments receive radio-earpiece bandpass EQ (`420–2800Hz`), and her `X14` threshold shout receives tiny distant floor-earpiece EQ (`650–2600Hz`, reduced level).
- Default Live Preview mixer remains **VO `100%` / SFX `14%` / Music `14%`**, with intentional music pad drops during the Forest & Alaska double-click listening windows.

## 3. Verified Master Timestamps

### `Xero12MinutesAR` (`357.55s` — 15 Shots)
- **Intro (`X01`, `00:00.00–00:15.40`)**:
  - `00:00.00` Live ticking `00:12` countdown & Hero glances up
  - `00:02.70` Shifts crouch & peeks past door edge at blue sneaker
  - `00:05.50` Leans & reaches hand toward blue sneaker
  - `00:07.05` Massive T. rex snout descends right over Hero's head; breath ruffles shoelace
  - `00:09.65` Hero yanks hand back & recoils
  - `00:13.44–00:15.22` Reem earpiece quip (`viaEarpiece`) & Hero disbelief reaction
- **Sneeze & Branch Snap (`X09`, `03:06.70–03:35.65`)**:
  - `03:15.80` (`lt=9.10s`) Deep T. rex inhale
  - `03:17.20` (`lt=10.50s`) Loose blue shoelace lifts into flaring nostril
  - `03:19.60` (`lt=12.90s`) **EXPLOSIVE SNEEZE** (`xero_trex_sneeze.mp3`)
  - `03:20.40` (`lt=13.70s`) Sneaker rockets & smacks red door
  - `03:27.80` (`lt=21.10s`) Snagged branch visibly cracks & snaps in half (`xero_branch_snap.mp3`)
  - `03:29.70` (`lt=23.00s`) T. rex whips head away; `03:31.50` double-click; `03:33.20` door opens
- **Earpiece Drop (`X11`) & Floor Voice (`X14`)**:
  - `03:53.40` (`X11 lt=2.95s`) **Clear Earpiece Drop** popping from Hero's ear onto red door threshold
  - `05:19.23–05:20.60` (`X14 lt=3.28s`) **Tiny furious floor voice** (`«ادخل يا حمار!!»`) beside Hero's bare foot
- **Finale (`X15`, `05:26.55–05:57.55`)**:
  - `05:54.35` Bench-legs punchline -> `05:56.45–05:57.55` Dedicated comedy reaction beat (boy puzzled `?`, Reem laughing, Hero smug grin)

### `Xero12MinutesEN` (`415.24s` — 15 Shots)
- **Intro (`X01`, `00:00.00–00:17.75`)**:
  - `00:00.00` Live ticking `00:12` countdown & Hero glances up
  - `00:02.50` Shifts crouch & peeks past door edge at blue sneaker
  - `00:06.20` Leans & reaches hand toward blue sneaker
  - `00:07.27` Massive T. rex snout descends right over Hero's head; breath ruffles shoelace
  - `00:11.16` Hero yanks hand back & recoils
  - `00:15.04–00:17.51` Reem earpiece quip (`viaEarpiece`) & Hero disbelief reaction
- **Sneeze & Branch Snap (`X09`, `03:41.25–04:12.50`)**:
  - `03:52.85` (`lt=11.60s`) Deep T. rex inhale
  - `03:54.15` (`lt=12.90s`) Loose blue shoelace lifts into flaring nostril
  - `03:56.98` (`lt=15.73s`) **EXPLOSIVE SNEEZE** (`xero_trex_sneeze.mp3`)
  - `03:58.15` (`lt=16.90s`) Sneaker rockets & smacks red door
  - `04:05.10` (`lt=23.85s`) Snagged branch visibly cracks & snaps in half (`xero_branch_snap.mp3`)
  - `04:07.85` (`lt=26.60s`) T. rex whips head away; `04:09.85` double-click; `04:11.25` door opens
- **Earpiece Drop (`X11`) & Floor Voice (`X14`)**:
  - `04:33.80` (`X11 lt=2.95s`) **Clear Earpiece Drop** popping from Hero's ear onto red door threshold
  - `06:06.73–06:08.06` (`X14 lt=5.38s`) **Tiny furious floor voice** (`"Get IN, you idiot!!"`) beside Hero's bare foot
- **Finale (`X15`, `06:16.50–06:55.24`)**:
  - `06:51.30` Bench-legs punchline -> `06:53.70–06:55.24` Dedicated comedy reaction beat (boy puzzled `?`, Reem laughing, Hero smug grin)

---

## 4. `Xero12MinutesAR` Artistic Review Sample (`00:00.000–00:30.000` — Live Preview Scope)
- **Active Arabic Master Audio**: `/public/assets/aistudio/xero12_ar_voiced.mp3` (built non-destructively from `Could_You_Survive_12_Minutes_in_Each_of_These_ar_cfb233cf.mp3`; narrator 100% clean, Reem earpiece filtered at `13.44–15.19s`).
- **Live Preview Controls**: `0–30s Sample` | `Full` toggle (defaults to `0–30s Sample` on `Xero12MinutesAR`, stops cleanly at `30.0s`) and `Scale Ref` toggle on `X01` showing the canonical `WORLD_SCALE` (`206 px/m`) Wide Scale Proof (`1.72m` Hero, `2.25m` Door, `1.48m` T. rex skull / `3.85m` hip height).
- **Verified `00:00–00:30` Speech Islands, Visual Actions & Spatial SFX Justification**:
  | Time (`s`) | Arabic Audio Island | Visual Action & Engine Feature | Spatial SFX / Ambience |
  |---|---|---|---|
  | `00:00.0–02.5` | «باقي اثنعشر ثانية ويفتح باب المصعد.» | Hero checks live `00:12` countdown, shifts crouch weight; `ParallaxStageCamera` subtle push; outdoor wind grass sway | `outdoor-riverbank` breeze + `counter_tick` (`pan: 0.0`) |
  | `00:02.7–05.3` | «أنت على يسار الباب، وفردتك الزرقا على يمينه.» | Grounded lean (`solveGroundedReach`), eyes lock on blue sneaker (`resolveAttentionTarget`) | `step` gravel weight shift (`pan: -0.22`) |
  | `00:05.4–06.8` | «تنحني عشان تاخذها،» | Deep grounded crouch + 2-bone IK arm reach (`solveArmTowardPoint`) across door base toward sneaker | `step` crouch (`pan: -0.18`) |
  | `00:06.8–09.4` | «وينزل خشم تي ريكس من فوق راسك ويشمها قبلك.» | Heavy offscreen thud + descending ground shadow -> canonical `TRexArticulated` (`305px` skull + curved neck) lowers from top-right; warm sniff airflow ruffles shoelace & reeds | `big_step` low-passed (`pan: +0.55`, `filterHz: 420`) + custom `xero_trex_sniff.mp3` (`pan: +0.38`) |
  | `00:09.6–13.2` | «تسحب يدك. من السماعة تسمع أختك ريم تقول لك بكل جدية:» | Fast hand-yank recoil + rear counterbalance; `earpieceBeep` amber ring draws hand to ear & snaps gaze | `step` recoil (`pan: -0.32`) + `copy_click` high-passed (`pan: -0.30`) |
  | `00:13.4–15.2` | Reem (earpiece EQ): «إذا تبي رأيي، اللون ما يستاهل.» | Hero disbelief blink & shoulder drop while T. rex nostril puffs calmly; cut at `15.40s` | Filtered Reem VO + second soft `xero_trex_sniff.mp3` |
  | `00:15.4–18.4` | «قبل هالموقف بحوالي نص ساعة، كنت أنت وريم في متحف.» | Cut to warm indoor museum (`indoor-museum` room tone); Hero & Reem step into gallery behind foreground stanchions | `step` museum marble (`pan: -0.15`, `-0.04`) |
  | `00:18.6–21.5` | «شفتوا باب مصعد أحمر، قدامه شاشة مكتوب عليها:» | Both stop & lean toward red elevator + glowing kiosk; `ParallaxStageCamera` focuses kiosk & door | `sparkle` screen hum pulse (`pan: +0.18`) |
  | `00:21.7–25.3` | «ثلاث جولات في ماضي الأرض. تقدر تصمد اثنعشر دقيقة في كل جولة؟» | Screen pulse highlights localized Arabic challenge copy; Hero leans closer while Reem crosses arms warily | `counter_tick` soft UI pulse (`pan: +0.18`) |
  | `00:25.5–29.6` | «وفيه مكانين: واحد يدخل، والثاني يجلس عند الشاشة ويكلمه من المايك.» | Hero gestures to door while Reem walks smoothly behind console (`OccludedMaskRegion`) to chair | `step` Reem walk (`pan: +0.34`) |
  | `00:29.7–30.0` | «ريم اختارت الكرسي.» | Reem settles decisively into chair & touches gooseneck mic (`micTouch` glow + highlight) | `copy_click` mic touch (`pan: +0.44`) |

---

## 5. Full Bilingual Rollout Status (COMPLETED — Live Preview Ready)
- **Approved `00:00–00:30` AR Opening Locked**: Kept intact (`X01` + `<30s` `X02`, including the curated museum sign and harmonized side monitor) while defaulting Live Preview playback to **`Full`** (`05:57.55` AR / `06:55.24` EN), with `?episode=Xero12MinutesAR` and `?episode=Xero12MinutesEN` direct deep-linking and `Scale Ref` available on `X01` for BOTH languages.
- **`X03` Mud Progression (Implemented in BOTH `Xero12MinutesAR` & `Xero12MinutesEN`)**:
  - Driven by shared `solveMudSinkAndPull` (`src/engine/acting.ts`), `<OccludedMaskRegion id="x03-mud-surface-clip" />`, and `<MudOcclusionSurface />`:
    - **AR (`X03` starts `38.30s`)**: Ankle plunge `00:42.0s` -> Knee-deep occluded sink `00:43.05–00:44.0s` (shoe & shin hidden beneath mud surface) -> Straining lean-back pull with stretching sticky mud strands `00:44.15–00:44.9s` -> Suction pop release `00:44.9s+`.
    - **EN (`X03` starts `42.75s`)**: Ankle plunge `00:46.45s` -> Knee-deep occluded sink `00:47.5–00:48.5s` -> Straining pull with sticky mud strands `00:49.4–00:50.1s` -> Suction pop release `00:50.1s+`.
- **Unified Engine Rollout (`X01–X15` AR & EN)**:
  - Every shot (`X01–X15`) in BOTH languages now runs on 3-plane `ParallaxStageCamera`, grounded `ContactShadow`s, canonical `TRexArticulated` (`X01`, `X07` wading with water splashes, `X08`, `X09` sneeze & head-whip, `X15` montage), curated diegetic signage/insets (`MuseumHallSet signStyle="museum-curated"`, `ReemEarpieceInset`, `X14` threshold speech bubble, `X15` snot-shoe macro), independent EN opening `XERO12_EN_OPENING_EVENTS`, and multi-biome `ambienceProfile` synthesis (`outdoor-riverbank`, `indoor-museum`, `ancient-forest`, `elevator-cabin`, `alaska-snow`, `alaska-blizzard`).


