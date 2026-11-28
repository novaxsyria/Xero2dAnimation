import { clamp } from './anim';

/**
 * AmberFrame Global Story-Beat Pacing & Architectural Scale Standard
 * ------------------------------------------------------------------
 * Applied permanently to all AmberFrame episodes so viewers never sit on a static
 * frame longer than 3 seconds and every environment keeps realistic human-to-door proportions.
 */

/** Maximum allowed duration (seconds) before a story-driven visual beat changes framing, prop focus, or scene action. */
export const STORY_BEAT_MAX_SEC = 3.0;

/**
 * Realistic human-scale architectural door constants for AmberFrame's 1920x1080 stage
 * (Adult rig height at scale=1.0 is ~375px -> realistic 1.24x residential door = 465px).
 */
export const PROPORTIONAL_DOOR = {
  /** Standard residential front door leaf height in world px */
  FRONT_HEIGHT: 465,
  /** Standard residential front door leaf width in world px */
  FRONT_WIDTH: 250,
  /** Interior apartment/room door leaf height in world px */
  INTERIOR_HEIGHT: 455,
  /** Interior apartment/room door leaf width in world px */
  INTERIOR_WIDTH: 215,
  /** Distance from floor line up to door handle center */
  HANDLE_FROM_FLOOR: 195,
  /** Distance from floor line up to security brass chain track */
  CHAIN_FROM_FLOOR: 278,
  /** Distance from floor line up to peephole (eye level) */
  PEEPHOLE_FROM_FLOOR: 342,
} as const;

export type StoryBeatKind =
  | 'establish'
  | 'action'
  | 'reaction'
  | 'macro'
  | 'ots'
  | 'insert'
  | 'memory'
  | 'reveal';

export interface StoryBeatSpec {
  /** Local beat start offset inside the shot (seconds) */
  start: number;
  /** Local beat end offset inside the shot (seconds) */
  end: number;
  /** Visual grammar role (strictly story-driven, never random) */
  kind: StoryBeatKind;
  /** Concise story beat description */
  label: string;
}

export interface ResolvedStoryBeat {
  index: number;
  beat: StoryBeatSpec;
  /** Visual grammar role of the active beat */
  kind: StoryBeatKind;
  /** Local elapsed seconds inside this beat */
  bt: number;
  /** Alias for bt (local elapsed seconds inside this beat) */
  localT: number;
  /** Normalized 0..1 progress inside this beat */
  bp: number;
  /** Alias for bp (normalized 0..1 progress inside this beat) */
  progress: number;
}

/**
 * Resolves the active story-driven visual beat at shot-local time `lt`.
 */
export const resolveStoryBeat = (
  lt: number,
  beats: readonly StoryBeatSpec[],
): ResolvedStoryBeat => {
  if (beats.length === 0) {
    const fallback: StoryBeatSpec = { start: 0, end: 3, kind: 'establish', label: 'default' };
    const bt = Math.max(0, lt);
    return {
      index: 0,
      beat: fallback,
      kind: fallback.kind,
      bt,
      localT: bt,
      bp: 0,
      progress: 0,
    };
  }
  const safeLt = Math.max(0, lt);
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (safeLt < b.end || i === beats.length - 1) {
      const dur = Math.max(0.001, b.end - b.start);
      const bt = Math.max(0, safeLt - b.start);
      const bp = clamp(bt / dur, 0, 1);
      return {
        index: i,
        beat: b,
        kind: b.kind,
        bt,
        localT: bt,
        bp,
        progress: bp,
      };
    }
  }
  const last = beats[beats.length - 1];
  const bt = Math.max(0, safeLt - last.start);
  return {
    index: beats.length - 1,
    beat: last,
    kind: last.kind,
    bt,
    localT: bt,
    bp: 1,
    progress: 1,
  };
};

export interface PacingAuditViolation {
  shotId: string;
  reason: string;
}

/**
 * Permanent QA engine validator: verifies every shot in an episode has contiguous
 * story-driven beats with NO visual interval exceeding `maxBeatSec` (default 3.0s).
 */
export const auditEpisodeBeatPacing = (
  shots: readonly { id: string; start: number; end: number }[],
  beatsByShot: Readonly<Record<string, readonly StoryBeatSpec[]>>,
  maxBeatSec: number = STORY_BEAT_MAX_SEC,
): PacingAuditViolation[] => {
  const violations: PacingAuditViolation[] = [];
  for (const shot of shots) {
    const dur = +(shot.end - shot.start).toFixed(3);
    const beats = beatsByShot[shot.id];
    if (!beats || beats.length === 0) {
      if (dur > maxBeatSec + 0.05) {
        violations.push({
          shotId: shot.id,
          reason: `Shot duration ${dur}s exceeds ${maxBeatSec}s without declared story beats`,
        });
      }
      continue;
    }
    if (Math.abs(beats[0].start) > 0.05) {
      violations.push({ shotId: shot.id, reason: `First beat starts at ${beats[0].start}s instead of 0` });
    }
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      const bDur = +(b.end - b.start).toFixed(3);
      if (bDur <= 0) {
        violations.push({ shotId: shot.id, reason: `Beat #${i} has non-positive duration ${bDur}s` });
      }
      if (bDur > maxBeatSec + 0.05) {
        violations.push({
          shotId: shot.id,
          reason: `Beat #${i} ("${b.label}") duration ${bDur}s exceeds ${maxBeatSec}s pacing cap`,
        });
      }
      if (i > 0 && Math.abs(b.start - beats[i - 1].end) > 0.05) {
        violations.push({
          shotId: shot.id,
          reason: `Gap/overlap between beat #${i - 1} (${beats[i - 1].end}) and #${i} (${b.start})`,
        });
      }
    }
    const lastEnd = beats[beats.length - 1].end;
    if (Math.abs(lastEnd - dur) > 0.08) {
      violations.push({
        shotId: shot.id,
        reason: `Final beat ends at ${lastEnd}s vs shot duration ${dur}s`,
      });
    }
  }
  return violations;
};
