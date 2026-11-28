# ERRORS_AND_FIXES.md — Verified Engineering & Animation Error Catalog

This file records **general, reusable** bugs diagnosed inside AmberFrame / Xero Animation Studio 2D, their true root causes, verified fixes, and automated prevention guards. Episode-specific continuity details belong in `/docs/<EPISODE>_NOTES.md`, not here.

---

## 1. "Frozen Still Frame" Feel During Live Playback (Static Openings & Sparse Anchors)
- **Symptom**: During Live Preview playback, the audio progresses normally, yet the opening shot and mid-shot stretches appear like a frozen still frame with flat backgrounds and weak character acting for 4–13 seconds at a time.
- **Diagnosed Root Cause**:
  1. Shot renderers computed `const beat = resolveStoryBeat(lt, beatsMap[shotId])` and **never read or used `beat`**.
  2. Timeline beat generators padded sparse shots with synthetic placeholder beats (`buildShotBeatsForTimeline()`) solely to pass metadata pacing checks, masking real `4.2s–13.3s` animation dead zones.
  3. Opening shots held a static pose and frozen timer text until the first late event anchor (`5.3s–5.8s`), instead of animating active character acting from `t = 0.0`.
- **Verified Fix**:
  1. Replace synthetic dummy beats with explicit `actionId` beats anchored to real `ffmpeg silencedetect` audio timestamps at `<= 3.0s` intervals.
  2. Wire every shot renderer directly to those anchors and beats so posture, head tilt, eye gaze, arms/legs (`walkPose`/`runPose`), props, and reactive set states visibly evolve on every beat starting at `t = 0.0`.
  3. Add 3-plane depth overlays (foreground/midground/background) and reactive world props (ripples, bending foliage, moving shadows, snowdrifts) so environments feel alive around the acting.
- **Automated Prevention Guard**:
  - `scripts/qa-regression.ts` audits both `<= 3.0s` beat intervals AND performs a **rendered SVG actor/prop geometry diff** across the opening shot and 3-second windows across every shot — failing if actor/prop geometry stays frozen even when camera transforms or subtitles change.

---

## 2. Stale `<audio>` Buffer or Lingering Ambient Sound on Episode Switch
- **Symptom**: Rapidly switching between two episodes in Live Preview can leave the previous episode's ambient sound running or delay loading the newly selected episode's audio metadata.
- **Diagnosed Root Cause**: Changing the `src` prop on an `<audio>` element without explicitly calling `audioRef.current.load()` and `soundRef.current?.onPause()` during `handleEpisodeSwitch`.
- **Verified Fix**: Call `soundRef.current?.onPause()` inside `handleEpisodeSwitch` and reload the `<audio>` element in a `useEffect` whenever `activeVoiceUrl` changes (`src/App.tsx`).

---

## 3. Arabic RTL Text Clipping Outside SVG Cards & Signs
- **Symptom**: Arabic headings or labels inside SVG signs/cards overflow past the right edge of their container or clip off-frame.
- **Diagnosed Root Cause**: Combining SVG `direction="rtl"` with `text-anchor="end"` causes browsers to mirror the anchor outside the right boundary of the box.
- **Verified Fix**: Never combine `direction="rtl"` with `text-anchor="end"`. Always anchor SVG Arabic text with `textAnchor="middle"` centered inside padded cards, or wrap lines cleanly inside a shared RTL-safe SVG card component.
- **Automated Prevention Guard**: `scripts/qa-regression.ts` asserts `!(svg.includes('direction="rtl"') && svg.includes('text-anchor="end"'))` across all rendered episode frames.

---

## 4. Dialogue Lip-Sync & Voice-Effect Timestamp Drift
- **Symptom**: Character radio/phone/earpiece voice filters bleed into narrator words, or character mouths move during off-screen narration.
- **Diagnosed Root Cause**: Estimating sentence boundaries visually from script length instead of measuring actual speech islands with `ffmpeg silencedetect` and auditing sliced clips by ear.
- **Verified Fix**:
  - Probe real durations and `silencedetect` islands for every language independently.
  - Generate non-destructive `*_voiced.mp3` tracks via FFmpeg applying character EQ strictly to verified dialogue slices with short crossfades inside silent gaps while copying narrator slices untouched.
  - Gate `mouthOpen` strictly on verified on-screen `DIALOGUE_CUES`.

---

## 5. Character Rigging, Hair Layering & Prop Continuity Defects
- **Symptom**: Hair tufts intersecting hoodie collars, characters sliding/skating during walks, unexpected facial hair on female/child roles, or props floating detached from hands.
- **Diagnosed Root Cause**: Hand-keyed limb angles drifting out of phase, missing `facialHair: 'none'` identity locks, or positioning carried props independently instead of using hand sockets.
- **Verified Fix**:
  - Always resolve casts through `resolveStoryCast()` with explicit `facialHair: 'none'` on beard-free characters and stable `id` across outfit/mud/barefoot variants.
  - Always drive walking/running via `walkPose`/`runPose` so feet plant cleanly and contact shadows stay locked to `groundY`.
  - Keep `Actor` painter's order (`far-leg -> near-leg -> far-arm -> torso -> near-arm -> head`) and clamp hair geometry to scalp bounds (`HEAD.r = 62`).

---

## 6. Cloud/Local Rendering & Export Performance Bottlenecks
- **Symptom**: Extremely slow frame rendering or disk I/O stalls during video export when heavy SVG filters (`feTurbulence`, `feDropShadow`, oversized masks) or uncompressed frame files hit disk.
- **Verified Fix**:
  - Avoid expensive procedural SVG turbulence/drop-shadow filters on characters and large sets; use clean dark ink outlines (`#111018`) and lightweight gradients/shapes.
  - Stream rendered frames directly in memory with backpressure instead of writing gigabytes of raw frame files to disk.
  - Keep Live Preview interactive and never auto-trigger video exports during normal editing or preview sessions.

---

## 7. Creature Scale Mismatch Across Shots (2.5× Oversized Floating Snout vs Under-Scaled Wide Body)
- **Symptom**: In `Xero12MinutesAR` `X01`, the T. rex head (`TRexSnoutCU`) filled nearly half the frame (`760px × 490px`, ~3.7m skull — ~2.5× real adult T. rex skull size) as a severed wedge with no neck/body connection, while in `X08` the wide T. rex (`TRex2D`) had a ~155px skull and hip height shorter than the 2.25m red elevator door (`465px`).
- **Diagnosed Root Cause**:
  1. Each shot component drew creatures in ad-hoc local pixel coordinates instead of referencing a shared metric world scale (`px/m`).
  2. Close-up creature geometry was authored as an unrelated SVG silhouette rather than reusing the same canonical head/jaw/neck proportions shown in wide shots.
- **Verified Fix**:
  1. Defined `WORLD_SCALE` (`206 px/m`, adult `1.72m`, door `2.25m = 465px`, T. rex skull `1.48m = 305px`, depth `0.72m = 148px`, hip height `3.85m`) in `src/engine/sceneCore.tsx`.
  2. Built `TRexArticulated` in `src/engine/sets/xero12Sets.tsx` using a single shared `TRexCanonicalSkull` (`305px × 148px`) plus curved muscular neck for `head-neck-descend` AND full grounded body/legs/tail for `full-wide-check` (`Wide Scale Proof`), plus an interactive `Scale Ref` toggle in Live Preview.
- **Automated Prevention Guard**:
  - `scripts/qa-regression.ts` (Test 17) asserts `TREX_CANONICAL_SKULL_PX` matches `metersToPx(WORLD_SCALE.trexSkullLengthM)`, verifies the skull-to-door ratio stays within `[0.55, 0.78]` (~`0.66`), and verifies Wide Scale Proof renders both `data-trex-mode="full-wide-check"` and `data-prop="world-scale-ruler"`.

