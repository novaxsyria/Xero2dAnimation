import { clamp, easeOut } from './anim';
import type { SfxCue } from '../episode/timelineData';

/**
 * Shared AmberFrame Unified Event-to-Audio/Visual Coupler.
 *
 * A single declarative `SceneEvent` defines WHEN an event occurs, its SOURCE,
 * WORLD POSITION, DURATION, and INTENSITY. Both the SVG visual renderer (VFX,
 * prop response, lighting pulse, shadow/airflow) and `AmberSoundEngine` (SFX clip,
 * stereo pan from world X, material/distance filter) derive directly from it.
 */

export type SceneEventPresetId =
  | 'timer_tick'
  | 'predator_approach_shadow'
  | 'close_sniff_airflow'
  | 'earpiece_ping'
  | 'scene_cut_ambience_shift'
  | 'grounded_footstep'
  | 'ui_screen_chime';

export interface SceneEventPreset {
  id: SceneEventPresetId;
  label: string;
  defaultClip?: string;
  defaultGain: number;
  defaultRate: number;
  /** Optional low-pass filter cutoff (Hz) to shape distance/warmth */
  defaultFilterHz?: number;
  /** Optional high-pass filter cutoff (Hz) for crisp/radio/mechanical transients */
  defaultHighpassHz?: number;
  /** Attack fraction of duration (0..1) for smooth visual envelopes */
  attackFrac: number;
  /** Decay fraction of duration (0..1) */
  decayFrac: number;
  /** Reusable design rationale for production docs */
  purpose: string;
}

export const SCENE_EVENT_PRESETS: Record<SceneEventPresetId, SceneEventPreset> = {
  timer_tick: {
    id: 'timer_tick',
    label: 'Countdown LED Tick',
    defaultClip: 'counter_tick-37ca9370.mp3',
    defaultGain: 0.36,
    defaultRate: 1.0,
    defaultHighpassHz: 420,
    attackFrac: 0.12,
    decayFrac: 0.75,
    purpose: 'Pairs a crisp dry digital tick with a brief LED pulse right when a timer decrements.',
  },
  predator_approach_shadow: {
    id: 'predator_approach_shadow',
    label: 'Approaching Weight & Shadow Telegraph',
    defaultClip: 'big_step-3a4b1795.mp3',
    defaultGain: 0.56,
    defaultRate: 0.72,
    defaultFilterHz: 420,
    attackFrac: 0.25,
    decayFrac: 0.65,
    purpose: 'Telegraphs an off-screen heavy presence with a panned low-pass thud, looming shadow, and foliage stir.',
  },
  close_sniff_airflow: {
    id: 'close_sniff_airflow',
    label: 'Close-Range Sniff & Airflow Reaction',
    defaultClip: 'xero_trex_sniff.mp3',
    defaultGain: 0.96,
    defaultRate: 1.0,
    defaultFilterHz: 1850,
    attackFrac: 0.26,
    decayFrac: 0.45,
    purpose: 'Couples a close directional inhale SFX with nostril flare, airflow streamlines, shoelace lift, and grass bend.',
  },
  earpiece_ping: {
    id: 'earpiece_ping',
    label: 'Earpiece Key-Click & Attention Switch',
    defaultClip: 'copy_click-6f20900a.mp3',
    defaultGain: 0.46,
    defaultRate: 1.28,
    defaultHighpassHz: 750,
    attackFrac: 0.15,
    decayFrac: 0.7,
    purpose: 'Triggers a crisp comms activation click, visual earpiece pulse rings, and character gaze switch.',
  },
  scene_cut_ambience_shift: {
    id: 'scene_cut_ambience_shift',
    label: 'World Cut Acoustic Shift',
    defaultGain: 0,
    defaultRate: 1.0,
    attackFrac: 0.2,
    decayFrac: 0.8,
    purpose: 'Marks a hard world/lighting/ambience transition (e.g., sunlit riverbank -> indoor museum gallery).',
  },
  grounded_footstep: {
    id: 'grounded_footstep',
    label: 'Grounded Footstep Contact',
    defaultClip: 'step-60144e17.mp3',
    defaultGain: 0.42,
    defaultRate: 1.0,
    defaultFilterHz: 1600,
    attackFrac: 0.15,
    decayFrac: 0.8,
    purpose: 'Locks a subtle footstep sound and tiny contact settle directly to walkPose foot-plant frames.',
  },
  ui_screen_chime: {
    id: 'ui_screen_chime',
    label: 'Interactive Display Highlight Chime',
    defaultClip: 'sparkle-595dbfb7.mp3',
    defaultGain: 0.34,
    defaultRate: 1.05,
    defaultFilterHz: 2600,
    attackFrac: 0.2,
    decayFrac: 0.7,
    purpose: 'Couples a clean, restrained UI glow chime with an on-screen display/badge highlight.',
  },
};

export interface SceneEvent {
  id: string;
  at: number;
  duration: number;
  source: string;
  worldPos: { x: number; y: number };
  intensity: number; // 0..1
  preset: SceneEventPresetId;
  clip?: string;
  gain?: number;
  rate?: number;
  pan?: number;
  filterHz?: number;
  highpassHz?: number;
  note?: string;
}

export interface EvaluatedEventEnvelope {
  active: boolean;
  /** 0..1 linear progress through event duration */
  progress: number;
  /** 0..1 shaped visual/reaction amplitude (smooth attack -> sustain -> decay) */
  amplitude: number;
  /** Derived stereo pan (-0.75 left .. +0.75 right) from event world X */
  pan: number;
}

/** Derives stereo pan from 1920px SVG world X coordinate (kept subtle within [-0.72, +0.72]). */
export const worldXToPan = (worldX: number): number =>
  +clamp(((worldX - 960) / 960) * 0.72, -0.72, 0.72).toFixed(2);

/** Pure deterministic visual envelope for a single SceneEvent at episode time `t`. */
export const evaluateEventEnvelope = (event: SceneEvent, t: number): EvaluatedEventEnvelope => {
  const pan = event.pan ?? worldXToPan(event.worldPos.x);
  if (t < event.at || t > event.at + event.duration) {
    return { active: false, progress: 0, amplitude: 0, pan };
  }
  const preset = SCENE_EVENT_PRESETS[event.preset];
  const p = clamp((t - event.at) / Math.max(0.001, event.duration), 0, 1);
  const atk = Math.max(0.05, preset.attackFrac);
  const dec = Math.max(0.05, preset.decayFrac);
  let shape = 1;
  if (p < atk) {
    shape = easeOut(p / atk);
  } else if (p > 1 - dec) {
    shape = easeOut((1 - p) / dec);
  }
  return {
    active: true,
    progress: p,
    amplitude: clamp(shape * event.intensity, 0, 1),
    pan,
  };
};

/** Evaluates peak combined visual amplitude for all events matching a preset (or event ID prefix). */
export const evaluatePresetAmplitude = (
  events: readonly SceneEvent[],
  preset: SceneEventPresetId,
  t: number,
): number => {
  let maxAmp = 0;
  for (const ev of events) {
    if (ev.preset !== preset) continue;
    const amp = evaluateEventEnvelope(ev, t).amplitude;
    if (amp > maxAmp) maxAmp = amp;
  }
  return maxAmp;
};

/**
 * Compiles declarative `SceneEvent[]` into `SfxCue[]` consumed directly by `AmberSoundEngine`.
 * Guarantees 1:1 timestamp, stereo pan, distance filtering, and intensity lock between visuals & SFX.
 */
export const compileSceneEventsToSfxCues = (events: readonly SceneEvent[]): SfxCue[] => {
  const cues: SfxCue[] = [];
  for (const ev of events) {
    const preset = SCENE_EVENT_PRESETS[ev.preset];
    const clip = ev.clip ?? preset.defaultClip;
    if (!clip) continue;
    cues.push({
      id: ev.id,
      at: ev.at,
      clip,
      gain: +(ev.gain ?? preset.defaultGain * ev.intensity).toFixed(3),
      rate: ev.rate ?? preset.defaultRate,
      pan: ev.pan ?? worldXToPan(ev.worldPos.x),
      filterHz: ev.filterHz ?? preset.defaultFilterHz,
      highpassHz: ev.highpassHz ?? preset.defaultHighpassHz,
    });
  }
  return cues;
};
