# AGENTS.md — Mandatory Startup Rules for AmberFrame / Xero Animation Studio 2D

**STOP AND READ BEFORE WRITING CODE OR PRODUCING ANY STORY.**

Every new session working in this repository MUST read the following two root production manuals first:
1. [`/VIDEO_PRODUCTION.md`](./VIDEO_PRODUCTION.md) — Permanent production standards for audio-first timing, the hard `<= 3.0s` real-action rule, 3-plane reactive environments, character acting, voice/SFX mixing, and Live Preview verification.
2. [`/ERRORS_AND_FIXES.md`](./ERRORS_AND_FIXES.md) — Verified root causes, architectural fixes, and regression prevention rules for playback, animation stasis, audio switching, RTL typography, character rigging, and rendering.

## Additional References
- [`/docs/PRODUCTION_SKILL.md`](./docs/PRODUCTION_SKILL.md) — Shared engine rig, `WORLD_SCALE` & 3-plane parallax (`sceneCore.tsx`), grounded biomechanical acting (`acting.ts`), unified audio-visual `eventCoupler.ts`, silhouette diversity, held-prop sockets, and local Windows RTX 3060 export guidelines.
- [`/docs/XERO12_EPISODE_NOTES.md`](./docs/XERO12_EPISODE_NOTES.md) — Episode-specific notes, verified `00:00–00:30` AR sample beat/SFX table, active audio file locks, and deferred shot direction (including `X03` knee-deep mud sinking).

## Non-Negotiable Core Rules
- **Startup Triage Before Coding**: At the start of every story or revision, read `/VIDEO_PRODUCTION.md` and `/ERRORS_AND_FIXES.md`, probe actual audio files (`ffprobe` + `silencedetect`), and review any visual/video references (extracting applicable 2D rules and skipping genre-mismatched rules like horror tone in outdoor daytime comedy).
- **Live Preview First — Never Auto-Export**: Never trigger automatic or background video exports unless explicitly requested by the user.
- **Audio-First & Bilingual Independence**: Measure real audio durations and `ffmpeg silencedetect` pause maps before timing any shot; never stretch or copy one language's timestamps onto another language's recording.
- **Canonical Real-World Scale (`WORLD_SCALE = 206 px/m`)**: Every human, prop, door, and creature must be sized from one shared metric ratio (e.g., adult `1.72m`, door `2.25m`, T. rex skull `1.48m` = `305px`). Verify scale in a Wide Scale Proof frame whenever introducing large creatures or structures.
- **Diegetic Signage & Screen Color Cohesion ([`VIDEO_PRODUCTION.md §3.5`](./VIDEO_PRODUCTION.md#3-character-acting-rigging--3-plane-environments))**: Every in-world sign, board, or screen in any new story must derive its colors from the environment and its lighting using neutral tones + **one restrained accent color** by default (extra color ONLY for an explicit semantic state such as a warning or expired countdown), keeping primary hero props visually dominant and verified inside the full Live Preview frame.
- **No Static / Frozen Frames**: At least every `<= 3.0s` from `t = 0.0` through the final frame, render a genuine story-driven visual action, reaction, prop interaction, or reveal — breathing, blinking alone, camera drift/zoom alone, or subtitle updates DO NOT count.
- **Verify in a Real Browser**: Run `npm test`, `npm run lint`, `npm run build`, and visually inspect Live Preview playback, timeline scrubbing, audio progression, Wide Scale Proof (when applicable), and rendered contact/action keyframes in headless Chromium before finishing.
