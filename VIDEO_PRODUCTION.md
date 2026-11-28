# VIDEO_PRODUCTION.md — AmberFrame / Xero Animation Studio 2D Production Bible

This manual defines the permanent artistic, timing, audio, and QA standards for producing animated 2D stories inside AmberFrame / Xero Animation Studio 2D.

> **Scope Note**: Legacy horror voice presets (`closet-horror-entity`, `horror_sting_climax`, dark `Amber Noir` horror mixing) and single-episode music overrides belong strictly to their respective legacy episodes. Apply this standard cleanly to every new story according to its genre and tone.

---

## 1. Audio-First Timing & Bilingual Independence
1. **Probe & Map the Actual Audio First**:
   - Measure exact duration with `ffprobe` and extract speech islands with `ffmpeg -af silencedetect=noise=-32dB:d=0.14`.
   - Cut and listen directly to critical dialogue lines, comedic punches, and peak SFX moments to lock timestamps to `<= 0.10s` accuracy.
2. **Independent Timelines per Language**:
   - When producing Arabic and English versions of the same story, build completely independent shot boundaries, event anchors, action beats, dialogue lip-sync cues, subtitles, and SFX cues for each recording. Never reuse one language's timings for the other.
3. **Contiguous Zero-Gap Shot Flow**:
   - Every shot must start cleanly at the exact end of the previous shot (`shot[i].start === shot[i - 1].end`) from `0.00s` to full master duration.

---

## 2. The Hard `<= 3.0s` Active Visual Action Rule
1. **Zero Frozen Stretches (Starting at `t = 0.0`)**:
   - From the very first second (`t = 0.0`) to the final frame of the episode, a **real, visible visual event** must occur at least once every `<= 3.0 seconds`.
   - **What COUNTS**:
     - A clear character action (stepping, walking/running with `walkPose`/`runPose`, reaching, recoiling, kneeling, picking up or setting down a prop, turning head/body deliberately).
     - A clear character emotional reaction (shock, grin, wince, glance at a prop/timer, tapping earpiece, covering eyes, shrugging).
     - A concrete prop or creature interaction (splash ripple, branch bending/snapping, object dropping/flying, indicator light blinking, snow wiped off paint).
     - A purposeful visual cutaway/insert or story reveal synced to the exact spoken words.
   - **What DOES NOT COUNT**:
     - Subtle breathing or blinking alone.
     - Slow camera zoom/drift/pan alone over a still statue.
     - Changing subtitles or static text overlays alone.
2. **Renderers MUST Consume Real Action Beats**:
   - Define explicit `actionId` beats (`<= 3.0s` intervals) tied to verified audio anchors, and wire every shot renderer directly to those anchors/beats. Never generate dummy synthetic beat arrays merely to satisfy a pacing check while leaving characters frozen.
3. **Abbreviate Repeated Story Moments**:
   - When a narrative loops back to an opening hook/flash-forward, abbreviate what the audience already saw and drive swiftly into the new escalation and payoff.
4. **Land Comedy & Emotional Beats**:
   - Give punchlines and final jokes a dedicated reaction beat (e.g., puzzled expression, laugh, knowing smirk) before the episode ends.

---

## 3. Character Acting, Rigging & 3-Plane Environments
1. **Expressive Acting & Grounded Locomotion**:
   - Always drive locomotion with `walkPose` / `runPose` so feet plant and cycle cleanly without skating, and shadows remain locked to `groundY`.
   - Keep cast identities locked via `resolveStoryCast()` (`src/engine/characterIdentity.ts`) with strict trait continuity (e.g., beard-free female/child characters, consistent signature wardrobe/footwear across states).
   - Enable lip-sync (`mouthOpen`) strictly on verified `DIALOGUE_CUES` for on-screen speakers; keep off-screen narration at `mouthOpen: 0`.
2. **Three-Plane Environment Depth (Background + Midground + Foreground)**:
   - Every outdoor or architectural environment must feature layered depth: sky/horizon/distant landmarks (background), interactive ground/props/structures (midground), and subtle framing overlays rendered IN FRONT of actors (foreground reeds, ferns, snowdrifts, frames) without blocking key props or faces.
3. **Reactive World Elements**:
   - Environments must react physically to characters and weather: puddle ripples & splashes on footfalls, ferns bending as characters pass, branches tugging/snapping, footprints stamped and erased, wind-bent grass, snowdrifts accumulating and wiped clean.
4. **RTL & LTR Typography Discipline**:
   - Never combine SVG `direction="rtl"` with `text-anchor="end"` (which causes right-edge text clipping in Chromium). Use centered `textAnchor="middle"` inside generous padded containers with explicit `font-ar` styling for Arabic.
5. **Diegetic In-World Signage, Screens & Color Cohesion (Permanent Rule)**:
   - Every sign, placard, display board, or in-world screen in any new story MUST derive its colors from the physical environment and its lighting (e.g., matte architectural charcoal + warm gallery white inside a dark museum), using **neutral tones plus ONE restrained accent color by default** (e.g., muted burgundy).
   - **Semantic-Only Extra Colors**: Never add decorative multi-color pills, rainbow status dots, or neon cyan/orange borders. An additional color is permitted ONLY when it communicates an explicit, understandable narrative state (such as a warning/danger alert, live-mic active indicator, or an expired countdown timer).
   - **Focal Hierarchy & Full-Frame Check**: Unify secondary monitors/consoles with the primary exhibit signage so they belong to the same world and never compete visually with the shot's primary focal element (e.g., the Red Elevator Door). Always inspect text hierarchy (clear title -> primary metric/info -> smaller details), readability, and palette harmony inside the full Live Preview frame.

---

## 4. Voice Processing, SFX & Music Mixing
1. **Keep the Narrator 100% Clean**:
   - Never modify or overwrite original uploaded recordings.
   - When an on-screen/remote character speaks through an earpiece, radio, phone, or intercom inside a single master recording, generate a separate non-destructive voiced file (`*_voiced.mp3`) using `ffmpeg` that applies crisp filtered EQ **strictly to that character's verified time ranges** while leaving narrator segments untouched.
2. **Default Live Preview Mixer Levels**:
   - Keep default Live Preview levels at **VO `100%`**, **SFX `14%`**, **Music `14%`** (with automatic speech ducking and intentional quiet music drops during sound-listening moments).
3. **Action-Locked Custom SFX**:
   - Sync every SFX cue to the exact visual action frame (impact, splash, snap, sneeze, double-click, door slide) across both Live Preview (`SoundEngine`) and export audio manifests.

---

## 5. Mandatory Pre-Delivery Verification (Live Preview Only)
1. **Automated Regression Suite**: Run `npm test` (`npx tsx scripts/qa-regression.ts`), verifying:
   - Zero shot gaps, zero `NaN` values, zero RTL `text-anchor="end"` defects.
   - Hard `<= 3.0s` action-beat pacing AND rendered SVG actor/prop geometry mutation across every 3-second window.
   - Zero regressions across all existing episodes in the studio.
2. **TypeScript & Build Gate**: Run `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) with zero errors.
3. **Real Headless Chromium Verification**:
   - Open Live Preview, switch episodes, click **Play Live Preview**, and verify `<audio>` plays cleanly (`readyState >= 3`, advancing `currentTime`), timeline playhead & local shot frames update continuously, and forward/backward timeline scrubbing updates both audio and SVG visuals without console or network errors.
   - Capture and visually inspect keyframes across all environments and hero story beats, fixing any visual overlap, clipping, or continuity flaw before delivery.
4. **Never Auto-Export**: Do not launch video export unless explicitly instructed by the user.

---

## 6. Shared Engine Architecture Upgrades (Reusable Across Future Stories)
To eliminate flat, rigid, or off-scale 2D shots while preserving AmberFrame's crisp vector style (`#111018` outlines, fast 2D rendering), use the opt-in engine primitives introduced in:
1. **`src/engine/sceneCore.tsx` — Canonical Scale, 3-Plane Parallax, Contact Shadows & Occlusion**:
   - **`WORLD_SCALE = 206 px/m`**: Human adult (`1.72m` ≈ `354px`), elevator door (`2.25m` ≈ `465px`), sneaker (`0.29m` ≈ `60px`), T. rex skull (`1.48m` = `305px`, depth `0.72m` = `148px`, hip height `3.85m`). Never hand-scale a creature close-up independently of its wide-shot anatomy.
   - **`ParallaxStageCamera`**: Separates `far` (`0.26×` drift), `mid` (`1.00×` actors/set), and `fore` (`1.38×` framing reeds/stanchions) so every push, lean, or micro-recoil carries genuine 2D spatial parallax.
   - **`ContactShadow` & `OccludedMaskRegion`**: Ground every foot, prop, and descending overhead shadow with soft contact grounding, and clip characters naturally behind desks, doors, frames, or mud surfaces without floating overlays.
2. **`src/engine/acting.ts` — Grounded Biomechanical Acting & Decoupled Attention**:
   - **`solveGroundedReach`**: Couples hip drop, forward torso lean, rear counterbalance arm, and backward knee flexion so crouching/reaching stays rooted on the ground plane instead of pivoting rigidly from the ankles.
   - **`solveArmTowardPoint`**: 2-bone analytical arm IK ensuring elbows flex forward anatomically when reaching for props, handles, or microphones.
   - **`resolveAttentionTarget`**: Decouples character gaze, head tilt, and yaw from camera framing so characters visually track threats, props, screens, and speakers independently of where the camera pushes.
3. **`src/engine/eventCoupler.ts` & `src/audio/soundEngine.ts` — Unified Audio-Visual Event Coupling**:
   - Define single-source `SceneEvent` entries (`counterTick`, `windRustle`, `trexHeavyStep`, `trexSniff`, `footstep`, `earpieceBeep`, `micTouch`, `screenGlow`) that simultaneously drive visual envelopes (shadow shift, shoelace/grass flutter, audio pulse, glow) AND compile into spatially panned/filtered SFX (`StereoPannerNode` + `BiquadFilterNode`).
   - Separate outdoor ambience (`outdoor-riverbank`: subtle breeze bed) from indoor acoustics (`indoor-museum`: quiet gallery room tone) with smooth crossfades across scene cuts.

---

## 7. Concrete Reference Lessons Translated to 2D (`Khizanat_Al_Ghurfa`, `00:00–00:31`)
Every visual/pacing lesson adopted from the Closet reference video is translated into genre-neutral 2D craft (keeping horror aesthetics strictly out of daytime adventure/comedy):
- **`00:00–00:07` (Spatial Map -> Offscreen Threat -> Reaction -> Wide Relationship)**:
  - *Rule*: Open immediately with a clear spatial map (subject, goal prop, obstacle), then let an offscreen cue pull attention before revealing the threat's scale in relation to the subject.
  - *Elevator Application (`X01`)*: `00:00–00:05.3` establishes Hero left of the red elevator, live `00:12` timer, and blue sneaker right; `00:06.8–00:07.6` casts a heavy descending T. rex ground shadow and offscreen thud before the articulated neck + `305px` skull lowers from above.
  - *Verification*: Inspect `00:00.4`, `00:03.85`, `00:06.2`, `00:08.6` + the `Scale Ref` Wide Scale Proof in Live Preview.
- **`00:08–00:16` (Grounded Footsteps -> Contact -> Single Event Snaps Attention Away)**:
  - *Rule*: Drive audio, lighting/glow, and character attention shift from one unified event so the character snaps focus away from their prior target convincingly.
  - *Elevator Application (`X01` & `X02`)*: In `X01` (`00:09.66–00:15.20`), Hero yanks back on the spoken cue, then the `earpieceBeep` event fires a subtle amber ring + spatially panned click that pulls Hero's hand to his ear and shifts his gaze while Reem's filtered line lands. In `X02` (`00:26.5–00:30.0`), the museum screen glow + `micTouch` event smoothly pulls Reem's attention and hand onto the gooseneck mic.
  - *Verification*: Inspect `00:10.1`, `00:13.8`, `00:28.2`, `00:29.8` in Live Preview.
- **`00:17–00:23` (Socketed Props + Distinct Filtered Voice — Avoid Static Holds)**:
  - *Rule*: Distinct voice EQ (earpiece/phone) dramatically boosts story clarity, **and** improve on the reference by never holding a character frozen for `> 3.0s` while listening — layer weight shifts, gaze checks, and micro-reactions.
  - *Elevator Application*: Reem's `00:13.44–00:15.19` line uses filtered earpiece EQ while Hero visibly blinks in disbelief, drops his shoulder, and eyes the sneaker vs timer.
- **`00:24–00:31` (Silence Drop + Staged Occlusion Reveal)**:
  - *Rule*: Stage reveals in readable layers using foreground/midground occlusion (door frame, desk front, reed line) rather than popping a full flat cutout into empty space.
  - *Elevator Application*: In `X01`, the T. rex head/neck descends cleanly behind foreground reeds and casts an occluded ground shadow; in `X02`, Reem sits behind the museum desk's `OccludedMaskRegion` while foreground museum stanchions add depth parallax.

---

## 8. 2D-Applicable Production Principles (Playbook Integration)
- **Scene Staging & Staging Clarity**: Keep one unmistakable focal action per beat; push camera subtly only when motivated by attention or threat escalation (never aimless drift).
- **Scale Honesty Before Close-Ups**: Always validate large creatures, doorways, and human silhouettes together in a Wide Scale Proof before finalizing tight framing.
- **Contact Grounding First**: Every grounded foot, seated body, resting sneaker, or reaching hand must show physical contact (shadow + posture weight transfer + occlusion where appropriate).
- **Audio-Visual Economy**: Use fewer, cleaner, spatially placed SFX tied to real onscreen physics rather than noisy overlapping clips; drop music pads cleanly for quiet tension or punchline delivery.
- **Iterative Sample Sign-Off**: On major direction upgrades, deliver a tightly scoped review sample (e.g., `00:00–00:30` Live Preview with a dedicated sample toggle) and confirm artistic approval before rolling changes across the full episode.

