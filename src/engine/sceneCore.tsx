import React from 'react';
import { camT, clamp } from './anim';
import { PROPORTIONAL_DOOR } from './pacing';

/**
 * Shared AmberFrame Scene Core — Unified World Scale, 3-Plane Parallax Camera,
 * Directional Contact Shadows & Declarative Occlusion Layering.
 *
 * Opt-in per shot: legacy episodes continue rendering untouched unless a shot
 * explicitly composes these shared primitives.
 */

export const WORLD_SCALE = {
  /**
   * Canonical AmberFrame world scale calibrated to existing 1920x1080 proportions:
   * - Adult rig at scale=0.96 is ~360px tall (~1.75 m -> 206 px/m).
   * - Proportional front/elevator door opening is 465px tall (~2.25 m).
   */
  PX_PER_METER: 206,
  DOOR_OPENING_PX: PROPORTIONAL_DOOR.FRONT_HEIGHT, // 465px (2.25m)
  CANONICAL_M: {
    adultHumanHeight: 1.75, // ~360px
    doorOpeningHeight: 2.25, // ~465px
    doorWidth: 1.29, // ~266px
    sneakerLength: 0.33, // ~68px
    trexHipHeight: 3.85, // ~793px
    trexSkullLength: 1.48, // ~305px
    trexSkullDepth: 0.72, // ~148px
    trexNeckThickness: 0.64, // ~132px
  },
} as const;

/** Converts real-world meters into AmberFrame SVG pixels at a given depth perspective scale. */
export const metersToPx = (meters: number, perspectiveScale = 1): number =>
  meters * WORLD_SCALE.PX_PER_METER * perspectiveScale;

/**
 * Simple pinhole-like 2D perspective scale helper from normalized plane depth:
 * - depth = 0 -> midground (scale 1.0)
 * - depth > 0 -> closer to camera (e.g. +0.12 -> ~1.12x)
 * - depth < 0 -> farther from camera (e.g. -0.35 -> ~0.74x)
 */
export const perspectiveScaleFromDepth = (depth: number): number =>
  clamp(1 / Math.max(0.35, 1 - depth), 0.35, 2.2);

export interface ParallaxCameraConfig {
  /** World-space focus point X (1920x1080 coordinate system) */
  cx: number;
  /** World-space focus point Y */
  cy: number;
  /** Camera zoom factor (1.0 = full 1920x1080 frame) */
  zoom: number;
  /** Optional subtle camera roll (degrees) */
  rotDeg?: number;
  /** Optional transient shake offset in px */
  shakeX?: number;
  shakeY?: number;
  /** Parallax multipliers relative to midground (1.0) */
  bgParallax?: number;
  fgParallax?: number;
}

export interface ParallaxStageCameraProps {
  camera: ParallaxCameraConfig;
  background?: React.ReactNode;
  midground: React.ReactNode;
  foreground?: React.ReactNode;
}

/**
 * Shared 3-plane parallax camera stage.
 * Moves background slightly slower (`bgParallax = 0.78`) and foreground slightly faster
 * (`fgParallax = 1.16`) around the 960x540 optical center while keeping the horizon
 * and midground contact planes locked cleanly.
 */
export const ParallaxStageCamera: React.FC<ParallaxStageCameraProps> = ({
  camera,
  background,
  midground,
  foreground,
}) => {
  const {
    cx,
    cy,
    zoom,
    rotDeg = 0,
    shakeX = 0,
    shakeY = 0,
    bgParallax = 0.78,
    fgParallax = 1.16,
  } = camera;

  const dx = cx - 960;
  const dy = cy - 540;

  const bgCx = 960 + dx * bgParallax + shakeX * 0.65;
  const bgCy = 540 + dy * bgParallax + shakeY * 0.65;
  const bgZoom = 1 + (zoom - 1) * bgParallax;

  const midCx = cx + shakeX;
  const midCy = cy + shakeY;

  const fgCx = 960 + dx * fgParallax + shakeX * 1.15;
  const fgCy = 540 + dy * fgParallax + shakeY * 1.15;
  const fgZoom = 1 + (zoom - 1) * fgParallax;

  return (
    <g
      data-engine-camera="parallax-3plane"
      data-cam-cx={midCx.toFixed(1)}
      data-cam-cy={midCy.toFixed(1)}
      data-cam-zoom={zoom.toFixed(3)}
    >
      {background ? (
        <g data-plane="background" transform={camT(bgCx, bgCy, bgZoom, rotDeg * 0.6)}>
          {background}
        </g>
      ) : null}
      <g data-plane="midground" transform={camT(midCx, midCy, zoom, rotDeg)}>
        {midground}
      </g>
      {foreground ? (
        <g data-plane="foreground" transform={camT(fgCx, fgCy, fgZoom, rotDeg * 1.1)}>
          {foreground}
        </g>
      ) : null}
    </g>
  );
};

export interface ContactShadowProps {
  x: number;
  groundY: number;
  rx: number;
  ry?: number;
  /** Light direction X (+1 = light from left casting shadow right, -1 = light from right) */
  lightDirX?: number;
  /** Extra cast shadow stretch length in px */
  castLength?: number;
  opacity?: number;
  fill?: string;
}

/**
 * Ground-locked contact shadow + directional projected shadow.
 * Anchors props, doors, and creatures to the ground plane with consistent lighting.
 */
export const ContactShadow: React.FC<ContactShadowProps> = ({
  x,
  groundY,
  rx,
  ry = Math.max(6, rx * 0.16),
  lightDirX = 0.5,
  castLength = 0,
  opacity = 0.36,
  fill = '#080B0A',
}) => {
  const dirShift = lightDirX * castLength;
  return (
    <g data-engine-prop="contact-shadow" pointerEvents="none">
      {castLength > 2 ? (
        <ellipse
          cx={x + dirShift * 0.55}
          cy={groundY + 3}
          rx={rx + Math.abs(dirShift) * 0.5}
          ry={ry * 1.15}
          fill={fill}
          opacity={opacity * 0.58}
        />
      ) : null}
      <ellipse cx={x} cy={groundY + 2} rx={rx} ry={ry} fill={fill} opacity={opacity} />
    </g>
  );
};

export interface OcclusionItem {
  key: string;
  /** Lower plane renders behind; higher plane renders in front (e.g., 10 = behind door, 20 = door, 30 = in front) */
  plane: number;
  /** Secondary ground-Y tie-breaker */
  y?: number;
  node: React.ReactNode;
}

/** Deterministically sorts midground items across occlusion planes and ground Y. */
export const sortOcclusionItems = (items: readonly OcclusionItem[]): OcclusionItem[] =>
  [...items].sort((a, b) => (a.plane !== b.plane ? a.plane - b.plane : (a.y ?? 0) - (b.y ?? 0)));

/**
 * Declarative occlusion mask wrapper: clips children inside an arbitrary SVG clip region
 * (reusable for characters ducking behind door edges, trees, walls, or sinking into mud/water).
 */
export const OccludedMaskRegion: React.FC<{
  id: string;
  clipRect: { x: number; y: number; width: number; height: number };
  children: React.ReactNode;
}> = ({ id, clipRect, children }) => (
  <g data-engine-occlusion={id}>
    <defs>
      <clipPath id={`afOcc-${id}`}>
        <rect
          x={clipRect.x}
          y={clipRect.y}
          width={clipRect.width}
          height={clipRect.height}
        />
      </clipPath>
    </defs>
    <g clipPath={`url(#afOcc-${id})`}>{children}</g>
  </g>
);
