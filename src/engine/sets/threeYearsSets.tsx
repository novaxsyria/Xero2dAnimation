import React from 'react';
import { clamp, lerp } from '../anim';
import { PROPORTIONAL_DOOR } from '../pacing';

const INK = '#111018';

/**
 * Safe RTL Arabic badge/label card in SVG (prevents text clipping outside container).
 */
export const TyLocationBadge: React.FC<{
  title: string;
  subtitle?: string;
  x?: number;
  y?: number;
  accent?: string;
}> = ({ title, subtitle, x = 84, y = 64, accent = '#E09A48' }) => {
  const maxLen = Math.max(title.length, subtitle ? Math.round(subtitle.length * 0.78) : 0);
  const w = Math.max(310, Math.min(480, maxLen * 14 + 86));
  const h = subtitle ? 86 : 58;
  return (
    <g transform={`translate(${x}, ${y})`} data-motif="ty-location-badge">
      <rect
        x={0}
        y={0}
        width={w}
        height={h}
        rx={10}
        fill="#121119"
        fillOpacity={0.88}
        stroke="#2E2C3A"
        strokeWidth={2}
      />
      <rect x={w - 8} y={10} width={4} height={h - 20} rx={2} fill={accent} />
      <text
        x={w - 24}
        y={37}
        textAnchor="start"
        direction="rtl"
        unicodeBidi="plaintext"
        fill="#F4EFE6"
        fontSize={22}
        fontWeight={700}
        fontFamily="Cairo, Noto Sans Arabic, sans-serif"
      >
        {title}
      </text>
      {subtitle ? (
        <text
          x={w - 24}
          y={66}
          textAnchor="start"
          direction="rtl"
          unicodeBidi="plaintext"
          fill="#B6AEBF"
          fontSize={16}
          fontWeight={500}
          fontFamily="Cairo, Noto Sans Arabic, sans-serif"
        >
          {subtitle}
        </text>
      ) : null}
    </g>
  );
};

/**
 * Three visually distinct keys so viewers can tell them apart at a glance:
 * - 'apartment204': Large heavy brass Yale key engraved "204"
 * - 'motherVintage': Classic ornate round-bow vintage brass house key
 * - 'roomBlueTape': Small silver key wrapped with cobalt-blue adhesive tape (#2E7CF6)
 */
export const DistinctKey: React.FC<{
  variant: 'apartment204' | 'motherVintage' | 'roomBlueTape';
  x?: number;
  y?: number;
  rot?: number;
  scale?: number;
}> = ({ variant, x = 0, y = 0, rot = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`} data-key-variant={variant}>
    {variant === 'apartment204' ? (
      <g>
        {/* Heavy hexagonal brass head */}
        <polygon
          points="-34,-18 -14,-24 4,-16 4,16 -14,24 -34,18"
          fill="#D4A44B"
          stroke={INK}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        <circle cx={-23} cy={0} r={5.5} fill="#181620" stroke={INK} strokeWidth={2.2} />
        {/* Blade */}
        <path
          d="M 4 -6 L 68 -6 L 74 0 L 68 8 L 56 8 L 52 3 L 44 8 L 36 8 L 32 4 L 22 8 L 4 8 Z"
          fill="#C2923E"
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <line x1={12} y1={-1} x2={64} y2={-1} stroke="#8C6321" strokeWidth={2} />
        <text
          x={-8}
          y={4}
          textAnchor="middle"
          fill="#3E2A0B"
          fontSize={10.5}
          fontWeight={800}
          fontFamily="monospace"
        >
          204
        </text>
      </g>
    ) : variant === 'motherVintage' ? (
      <g>
        {/* Classic ornate oval bow */}
        <ellipse cx={-20} cy={0} rx={21} ry={18} fill="#DFB567" stroke={INK} strokeWidth={3.2} />
        <ellipse cx={-20} cy={0} rx={9} ry={7.5} fill="#181620" stroke={INK} strokeWidth={2.2} />
        <circle cx={-35} cy={0} r={4} fill="#DFB567" stroke={INK} strokeWidth={2.2} />
        {/* Vintage shaft + bit */}
        <rect x={1} y={-4.5} width={60} height={9} rx={3} fill="#CE9F4E" stroke={INK} strokeWidth={2.8} />
        <path
          d="M 42 4.5 L 42 18 L 50 18 L 50 12 L 56 18 L 62 18 L 62 4.5 Z"
          fill="#CE9F4E"
          stroke={INK}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
      </g>
    ) : (
      <g>
        {/* Small silver key */}
        <circle cx={-16} cy={0} r={14} fill="#BCC6D4" stroke={INK} strokeWidth={3} />
        <circle cx={-19} cy={0} r={4.5} fill="#181620" stroke={INK} strokeWidth={2} />
        <path
          d="M -2 -4 L 46 -4 L 51 0 L 46 6 L 38 6 L 34 2 L 26 6 L 18 6 L 14 3 L -2 5 Z"
          fill="#A6B2C2"
          stroke={INK}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        {/* Matching cobalt-blue adhesive tape strip (#2E7CF6) wrapped around the head */}
        <rect
          x={-22}
          y={-15}
          width={17}
          height={30}
          rx={2.5}
          fill="#2E7CF6"
          stroke={INK}
          strokeWidth={2.4}
          data-motif="key-blue-tape"
        />
        <line x1={-16} y1={-14} x2={-16} y2={14} stroke="#78B0FF" strokeWidth={1.6} opacity={0.7} />
      </g>
    )}
  </g>
);

/**
 * Reusable ceramic mug prop (links the broken morning memory cup to the apartment shelf cup with unpeeled price sticker).
 */
export const CeramicMug: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  filled?: boolean;
  upsideDown?: boolean;
  showPriceSticker?: boolean;
}> = ({
  x,
  y,
  scale = 1,
  rot = 0,
  filled = false,
  upsideDown = false,
  showPriceSticker = false,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`} data-motif="ceramic-mug">
    {upsideDown ? (
      <g>
        {/* Tilted underside showing unpeeled price sticker */}
        <ellipse cx={0} cy={14} rx={36} ry={22} fill="#DCD3C2" stroke={INK} strokeWidth={3.5} />
        <path
          d="M -36 14 L -34 -30 C -34 -42 34 -42 34 -30 L 36 14"
          fill="#CFC5B2"
          stroke={INK}
          strokeWidth={3.5}
        />
        <path
          d="M 33 -18 C 52 -18 52 6 33 6"
          fill="none"
          stroke="#CFC5B2"
          strokeWidth={9}
          strokeLinecap="round"
        />
        <path
          d="M 33 -18 C 52 -18 52 6 33 6"
          fill="none"
          stroke={INK}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Rim of bottom base */}
        <ellipse cx={0} cy={14} rx={27} ry={15} fill="#EAE3D5" stroke="#9C9280" strokeWidth={2} />
        {showPriceSticker ? (
          <g transform="rotate(-8 0 14)" data-motif="cup-price-sticker">
            <rect
              x={-17}
              y={5}
              width={34}
              height={18}
              rx={2.5}
              fill="#F8F4E8"
              stroke="#B5493A"
              strokeWidth={1.8}
            />
            <text
              x={0}
              y={17}
              textAnchor="middle"
              fill="#B5493A"
              fontSize={10.5}
              fontWeight={800}
              fontFamily="monospace"
            >
              14 SR
            </text>
          </g>
        ) : null}
      </g>
    ) : (
      <g>
        {/* Handle */}
        <path
          d="M 21 -26 C 36 -26 36 -6 21 -6"
          fill="none"
          stroke="#D7CEBC"
          strokeWidth={7}
          strokeLinecap="round"
        />
        <path
          d="M 21 -26 C 36 -26 36 -6 21 -6"
          fill="none"
          stroke={INK}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
        {/* Cup body */}
        <rect
          x={-22}
          y={-36}
          width={44}
          height={42}
          rx={6}
          fill="#DDD5C5"
          stroke={INK}
          strokeWidth={2.8}
        />
        {/* Subtle blue-slate band motif */}
        <rect x={-21} y={-24} width={42} height={6} fill="#6F8399" opacity={0.55} />
        <ellipse cx={0} cy={-36} rx={22} ry={6} fill="#EFE9DC" stroke={INK} strokeWidth={2.5} />
        {filled ? (
          <ellipse cx={0} cy={-35.5} rx={17} ry={4} fill="#6B4226" />
        ) : (
          <ellipse cx={0} cy={-35.5} rx={17} ry={4} fill="#BFB6A4" opacity={0.65} />
        )}
      </g>
    )}
  </g>
);

/**
 * Exact world coordinates of the brass security chain slider knob in MotherHomeDoorSet.
 * Used by shot IK so Mother's hand makes 100% physical contact when holding or unlatching the chain.
 */
export const MOTHER_DOOR_GEOM = {
  floorY: 860,
  doorLeftX: 760,
  doorWidth: PROPORTIONAL_DOOR.FRONT_WIDTH, // 250
  doorHeight: PROPORTIONAL_DOOR.FRONT_HEIGHT, // 465
  doorTopY: 860 - PROPORTIONAL_DOOR.FRONT_HEIGHT, // 395
  doorRightEdge: 760 + PROPORTIONAL_DOOR.FRONT_WIDTH, // 1010
  frameAnchorX: 1014,
  frameAnchorY: 860 - PROPORTIONAL_DOOR.CHAIN_FROM_FLOOR, // 582
  handleY: 860 - PROPORTIONAL_DOOR.HANDLE_FROM_FLOOR, // 665
  peepholeY: 860 - PROPORTIONAL_DOOR.PEEPHOLE_FROM_FLOOR, // 518
  maxGapPx: 145,
} as const;

export const getMotherDoorChainKnob = (
  doorCrack: number,
  chainUnlatch: number,
): { x: number; y: number; gapPx: number } => {
  const gapPx = Math.round(clamp(doorCrack, 0, 1) * MOTHER_DOOR_GEOM.maxGapPx);
  const doorTrackX = MOTHER_DOOR_GEOM.doorRightEdge - gapPx - 14;
  const u = clamp(chainUnlatch, 0, 1);
  return {
    x: lerp(doorTrackX, MOTHER_DOOR_GEOM.frameAnchorX - 6, u),
    y: lerp(MOTHER_DOOR_GEOM.frameAnchorY, MOTHER_DOOR_GEOM.frameAnchorY + 96, u * u),
    gapPx,
  };
};

/**
 * Connected Environment 1: Mother's Home Front Door & Warm Interior (Human-Scale Proportional!)
 * - Door height = 465px (1.24x realistic adult height) instead of oversized gate.
 * - Matches exact geometry between cold morning hallway & golden pre-sunset return.
 * - Features lived-in corridor details, real animated brass chain, and fixed interior table with two cups.
 */
export const MotherHomeDoorSet: React.FC<{
  mode: 'morningCold' | 'sunsetWarm';
  doorCrack?: number; // 0 = shut, 0.45..0.65 = cracked behind chain
  chainUnlatch?: number; // 0 = latched tight across gap, 1 = slid free & hanging down
  showTwoCups?: boolean;
  interiorContent?: React.ReactNode;
}> = ({
  mode,
  doorCrack = 0.55,
  chainUnlatch = 0,
  showTwoCups = false,
  interiorContent,
}) => {
  const isWarm = mode === 'sunsetWarm';
  const wallBg = isWarm ? '#2B221D' : '#1A1F28';
  const wallLower = isWarm ? '#211A16' : '#141821';
  const floorColor = isWarm ? '#1A1411' : '#10141C';
  const interiorLight = isWarm ? '#3D2B1F' : '#2C241E';

  const {
    floorY,
    doorLeftX,
    doorWidth,
    doorHeight,
    doorTopY,
    doorRightEdge,
    frameAnchorX,
    frameAnchorY,
    handleY,
    peepholeY,
  } = MOTHER_DOOR_GEOM;
  const knob = getMotherDoorChainKnob(doorCrack, chainUnlatch);
  const doorShiftX = -knob.gapPx;
  const unlatched = clamp(chainUnlatch, 0, 1);
  const chainMidX = (frameAnchorX + knob.x) / 2;
  const chainMidY = lerp(frameAnchorY + 12 + (1 - doorCrack) * 20, frameAnchorY + 54, unlatched);

  return (
    <g data-set="mother-home-door" data-mode={mode} data-door-height={doorHeight}>
      {/* Hallway wall */}
      <rect x={-320} y={-80} width={2560} height={1240} fill={wallBg} />
      {/* Wainscoting & architectural molding */}
      <rect x={-320} y={640} width={2560} height={220} fill={wallLower} />
      <line x1={-320} y1={640} x2={2240} y2={640} stroke="#2E3240" strokeWidth={3} />
      <line x1={-320} y1={644} x2={2240} y2={644} stroke={INK} strokeWidth={2.5} />
      {/* Baseboard trim */}
      <rect x={-320} y={842} width={2560} height={18} fill="#1C181B" stroke={INK} strokeWidth={2} />
      {/* Hallway tiled floor */}
      <rect x={-320} y={floorY} width={2560} height={300} fill={floorColor} />
      <line x1={-320} y1={floorY} x2={2240} y2={floorY} stroke={INK} strokeWidth={4} />

      {/* Corridor details: wall sconce on left, apartment plaque, light switch & doormat */}
      <g>
        {/* Warm/cool hallway wall sconce */}
        <rect x={545} y={428} width={28} height={54} rx={6} fill="#313644" stroke={INK} strokeWidth={2.6} />
        <rect x={551} y={436} width={16} height={32} rx={3} fill={isWarm ? '#F5C478' : '#B9CEE6'} opacity={0.85} />
        <ellipse
          cx={559}
          cy={452}
          rx={140}
          ry={120}
          fill={isWarm ? '#F0AC52' : '#7EA2C8'}
          opacity={isWarm ? 0.24 : 0.16}
        />
        {/* Corridor light switch plate on right wall */}
        <rect x={1088} y={600} width={26} height={38} rx={4} fill="#3A3F4C" stroke={INK} strokeWidth={2.2} />
        <rect x={1097} y={612} width={8} height={14} rx={1.5} fill="#C6C0B4" stroke={INK} strokeWidth={1.4} />
        {/* Brass door number plaque above jamb */}
        <rect x={856} y={340} width={58} height={26} rx={4} fill="#B89049" stroke={INK} strokeWidth={2.4} />
        <text x={885} y={358} textAnchor="middle" fill="#2A1D0A" fontSize={14} fontWeight={800} fontFamily="monospace">
          14
        </text>
        {/* Woven welcome doormat */}
        <polygon points="755,862 1020,862 1044,894 732,894" fill="#463529" stroke={INK} strokeWidth={2.8} />
        <polygon points="768,868 1007,868 1024,888 752,888" fill="#594333" />
      </g>

      {/* Ambient light wash (cold morning corridor vs golden pre-sunset window spill from left) */}
      {isWarm ? (
        <g opacity={0.32}>
          <polygon points="-100,-40 940,-40 1280,1080 -100,1080" fill="#E89A46" />
          <ellipse cx={920} cy={520} rx={560} ry={380} fill="#F2B15C" opacity={0.32} />
        </g>
      ) : (
        <g opacity={0.2}>
          <ellipse cx={910} cy={380} rx={480} ry={300} fill="#7DA0C4" />
        </g>
      )}

      {/* Recessed proportional door frame cavity */}
      <rect x={doorLeftX} y={doorTopY} width={doorWidth + 6} height={doorHeight} fill={interiorLight} stroke={INK} strokeWidth={4} />

      {/* Warm interior glow & FIXED wooden table inside Mother's house (same position in morning & sunset) */}
      <g clipPath="url(#tyDoorGapClip)">
        <defs>
          <clipPath id="tyDoorGapClip">
            <rect x={doorLeftX} y={doorTopY} width={doorWidth + 6} height={doorHeight} />
          </clipPath>
        </defs>
        {/* Warm interior wall + hanging wall frame */}
        <rect x={doorLeftX} y={doorTopY} width={doorWidth + 6} height={doorHeight} fill={isWarm ? '#4B3423' : '#372B22'} />
        <ellipse
          cx={930}
          cy={540}
          rx={190}
          ry={220}
          fill={isWarm ? '#F2B466' : '#E0AA68'}
          opacity={isWarm ? 0.34 : 0.22}
        />
        <rect
          x={908}
          y={442}
          width={82}
          height={58}
          rx={3}
          fill="#2D221A"
          stroke="#8A6842"
          strokeWidth={2.5}
        />

        {/* Fixed wooden table visible behind Mother inside the doorway crack (waist height y=714) */}
        <g data-motif="mother-fixed-table">
          <rect x={855} y={714} width={160} height={18} rx={3} fill="#5C3D26" stroke={INK} strokeWidth={2.8} />
          <rect x={868} y={732} width={12} height={128} fill="#462E1C" stroke={INK} strokeWidth={2.2} />
          <rect x={990} y={732} width={12} height={128} fill="#462E1C" stroke={INK} strokeWidth={2.2} />
          {showTwoCups ? (
            <g data-motif="mother-two-cups">
              {/* Mother's filled warm tea cup */}
              <CeramicMug x={964} y={714} scale={0.42} filled={true} />
              <path d="M 962 690 Q 960 682 965 676" fill="none" stroke="#F4DEC0" strokeWidth={1.7} opacity={0.55} strokeLinecap="round" />
              {/* Hamad's cup at his seat — clearly empty waiting for him right beside hers */}
              <CeramicMug x={994} y={714} scale={0.42} filled={false} />
            </g>
          ) : (
            <CeramicMug x={972} y={714} scale={0.44} filled={true} />
          )}
        </g>

        {/* Interior actor (Mother standing naturally on floor behind doorway!) */}
        {interiorContent}
      </g>

      {/* Solid Wooden Front Door Leaf (human-scale 250x465 sliding cleanly inside door frame clip — zero wall mask artifacts!) */}
      <g clipPath="url(#tyDoorGapClip)">
        <g transform={`translate(${doorShiftX}, 0)`}>
          <rect
            x={doorLeftX}
            y={doorTopY}
            width={doorWidth}
            height={doorHeight}
            fill={isWarm ? '#4B3222' : '#3B2C24'}
            stroke={INK}
            strokeWidth={4.5}
          />
          {/* Upper & lower carved door panels */}
          <rect
            x={doorLeftX + 26}
            y={doorTopY + 32}
            width={doorWidth - 52}
            height={155}
            rx={3}
            fill={isWarm ? '#3E281B' : '#31231C'}
            stroke={INK}
            strokeWidth={3}
          />
          <rect
            x={doorLeftX + 26}
            y={doorTopY + 218}
            width={doorWidth - 52}
            height={210}
            rx={3}
            fill={isWarm ? '#3E281B' : '#31231C'}
            stroke={INK}
            strokeWidth={3}
          />
          {/* Brass peephole at realistic eye height (y=518) */}
          <circle cx={doorLeftX + doorWidth / 2} cy={peepholeY} r={7} fill="#B89049" stroke={INK} strokeWidth={2.2} />
          {/* Brass handle at realistic hip/hand height (y=665) */}
          <rect
            x={doorRightEdge - 36}
            y={handleY - 26}
            width={18}
            height={56}
            rx={4}
            fill="#C59C51"
            stroke={INK}
            strokeWidth={2.4}
          />
          <circle cx={doorRightEdge - 27} cy={handleY - 6} r={6.5} fill="#E0B96B" stroke={INK} strokeWidth={2} />

          {/* Brass Chain Slide Track mounted on door leaf at y=582 */}
          <rect
            x={doorRightEdge - 72}
            y={frameAnchorY - 9}
            width={64}
            height={18}
            rx={4}
            fill="#CFA452"
            stroke={INK}
            strokeWidth={2.4}
          />
          <rect x={doorRightEdge - 64} y={frameAnchorY - 3} width={48} height={6} rx={2.5} fill="#362712" />
        </g>
      </g>

      {/* Outer Door Jamb framing cleanly around the recessed doorway */}
      <rect x={doorLeftX - 18} y={doorTopY - 18} width={20} height={doorHeight + 18} fill="#2A201B" stroke={INK} strokeWidth={3.5} />
      <rect x={doorLeftX - 18} y={doorTopY - 18} width={doorWidth + 44} height={20} fill="#2A201B" stroke={INK} strokeWidth={3.5} />
      <rect x={doorRightEdge + 2} y={doorTopY - 18} width={22} height={doorHeight + 18} fill="#2A201B" stroke={INK} strokeWidth={3.5} />

      {/* BRASS SECURITY CHAIN (tactile, human-scale, pixel-synced with getMotherDoorChainKnob!) */}
      <g data-motif="door-brass-chain">
        <rect
          x={frameAnchorX - 4}
          y={frameAnchorY - 12}
          width={16}
          height={24}
          rx={3}
          fill="#CFA452"
          stroke={INK}
          strokeWidth={2.4}
        />
        <path
          d={`M ${frameAnchorX + 2} ${frameAnchorY} Q ${chainMidX} ${chainMidY} ${knob.x} ${knob.y}`}
          fill="none"
          stroke={INK}
          strokeWidth={9}
          strokeLinecap="round"
        />
        <path
          d={`M ${frameAnchorX + 2} ${frameAnchorY} Q ${chainMidX} ${chainMidY} ${knob.x} ${knob.y}`}
          fill="none"
          stroke="#E4BD6C"
          strokeWidth={4.8}
          strokeDasharray="9 5"
          strokeLinecap="round"
        />
        <circle cx={knob.x} cy={knob.y} r={6.5} fill="#E4BD6C" stroke={INK} strokeWidth={2.2} />
      </g>
    </g>
  );
};

/**
 * Connected Environment 2: Apartment Building Stairwell & Handrail with Cobalt-Blue Tape
 */
export const StairwellSet: React.FC<{ highlightTape?: number }> = ({ highlightTape = 0 }) => (
  <g data-set="stairwell">
    <rect x={-160} y={-80} width={2240} height={1240} fill="#181D27" />
    {/* Cool concrete wall texture bands */}
    <rect x={-160} y={580} width={2240} height={520} fill="#131720" />
    <line x1={-160} y1={580} x2={2080} y2={580} stroke={INK} strokeWidth={3} />

    {/* Overhead stair landing sconce */}
    <rect x={875} y={110} width={170} height={26} rx={6} fill="#363D4D" stroke={INK} strokeWidth={3} />
    <rect x={895} y={132} width={130} height={10} rx={3} fill="#D8E2F0" />
    <polygon points="880,142 1040,142 1380,960 540,960" fill="#8FB0D4" opacity={0.11} />

    {/* Descending stair steps from upper-left (340, 560) down to lower landing (1120, 860) */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const sx = 240 + i * 112;
      const sy = 560 + i * 44;
      return (
        <g key={i}>
          <rect x={sx} y={sy} width={118} height={46} fill="#252B38" stroke={INK} strokeWidth={3} />
          <line x1={sx} y1={sy} x2={sx + 118} y2={sy} stroke="#3D465A" strokeWidth={3} />
        </g>
      );
    })}
    {/* Bottom landing slab */}
    <rect x={1020} y={856} width={1020} height={240} fill="#202531" stroke={INK} strokeWidth={4} />
    {/* Upper landing slab */}
    <rect x={-160} y={560} width={405} height={540} fill="#202531" stroke={INK} strokeWidth={4} />

    {/* Metal & wood handrail (balustrade) */}
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const px = 310 + i * 135;
        const py = 415 + i * 52;
        return (
          <line
            key={i}
            x1={px}
            y1={py}
            x2={px}
            y2={py + 175}
            stroke="#3A4254"
            strokeWidth={7}
            strokeLinecap="round"
          />
        );
      })}
      {/* Angled top rail descending down to landing */}
      <path
        d="M 180 390 L 310 415 L 1060 708 L 1380 708"
        fill="none"
        stroke={INK}
        strokeWidth={18}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 180 390 L 310 415 L 1060 708 L 1380 708"
        fill="none"
        stroke="#635140"
        strokeWidth={11}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* End post */}
      <rect x={1366} y={700} width={16} height={162} fill="#363E50" stroke={INK} strokeWidth={3} />

      {/* COBALT-BLUE ADHESIVE TAPE STRIP at bottom of handrail (reused motif!) */}
      <g transform="translate(1062, 708)" data-motif="stair-blue-tape">
        {highlightTape > 0.05 ? (
          <ellipse cx={28} cy={0} rx={52} ry={26} fill="#3B82F6" opacity={0.28 * highlightTape} />
        ) : null}
        <rect
          x={0}
          y={-9}
          width={56}
          height={18}
          rx={2.5}
          fill="#2E7CF6"
          stroke={INK}
          strokeWidth={2.8}
        />
        <line x1={12} y1={-8} x2={12} y2={8} stroke="#82B6FF" strokeWidth={2} opacity={0.75} />
        <line x1={38} y1={-8} x2={38} y2={8} stroke="#1B4EA8" strokeWidth={2} opacity={0.75} />
      </g>
    </g>
  </g>
);

/**
 * Connected Environment 3: Hamad's Apartment (Bedroom Morning Prep, Hallway w/ Human-Scale Doors, Kitchen, Flashback Kitchen)
 */
export const HamadApartmentSet: React.FC<{
  area: 'bedroom' | 'hallway' | 'kitchen' | 'flashbackKitchen';
  endDoorOpen?: number;
  drawerOpen?: number;
  alarmTime?: string;
}> = ({ area, endDoorOpen = 0, drawerOpen = 0, alarmTime = '08:57' }) => {
  const isFlashback = area === 'flashbackKitchen';
  const isBedroom = area === 'bedroom';
  const wallBg = isFlashback ? '#2C231A' : isBedroom ? '#1C222D' : '#1A1E26';
  const floorBg = isFlashback ? '#1E1711' : isBedroom ? '#141821' : '#12161E';
  const intW = PROPORTIONAL_DOOR.INTERIOR_WIDTH; // 215
  const intH = PROPORTIONAL_DOOR.INTERIOR_HEIGHT; // 455
  const doorTopY = 850 - intH; // 395

  return (
    <g data-set="hamad-apartment" data-area={area} data-door-height={intH}>
      <rect x={-320} y={-80} width={2560} height={1240} fill={wallBg} />
      <rect x={-320} y={850} width={2560} height={260} fill={floorBg} />
      <line x1={-320} y1={850} x2={2240} y2={850} stroke={INK} strokeWidth={4} />

      {area === 'bedroom' ? (
        <g data-motif="hamad-bedroom">
          {/* Morning sunlight filtering through slatted bedroom window */}
          <ellipse cx={640} cy={430} rx={520} ry={340} fill="#93B2D4" opacity={0.14} />
          <g transform="translate(220, 210)">
            <rect x={0} y={0} width={290} height={260} rx={4} fill="#394B63" stroke={INK} strokeWidth={4.5} />
            {/* Slatted window blinds */}
            {[28, 62, 96, 130, 164, 198, 232].map((by) => (
              <line key={by} x1={6} y1={by} x2={284} y2={by} stroke="#222C3A" strokeWidth={5} />
            ))}
            <line x1={145} y1={0} x2={145} y2={260} stroke={INK} strokeWidth={4} />
          </g>

          {/* Soft woven bedroom rug */}
          <polygon points="320,860 1160,860 1200,900 280,900" fill="#252C3B" stroke={INK} strokeWidth={2.5} />

          {/* Wooden Bed with unmade navy duvet & pillow */}
          <g transform="translate(250, 610)" data-motif="bedroom-bed">
            {/* Headboard */}
            <rect x={0} y={-50} width={26} height={290} rx={4} fill="#4A3525" stroke={INK} strokeWidth={4} />
            {/* Footboard */}
            <rect x={420} y={85} width={22} height={155} rx={4} fill="#4A3525" stroke={INK} strokeWidth={4} />
            {/* Mattress & sheet */}
            <rect x={26} y={96} width={394} height={82} rx={6} fill="#D9D4C8" stroke={INK} strokeWidth={3.5} />
            {/* Pillow */}
            <rect x={34} y={66} width={96} height={36} rx={14} fill="#ECE7DC" stroke={INK} strokeWidth={3} />
            {/* Folded/rumpled navy-slate morning blanket */}
            <path
              d="M 145 96 L 420 96 L 420 184 L 138 184 Q 158 140 145 96 Z"
              fill="#2E3D52"
              stroke={INK}
              strokeWidth={3.5}
            />
            {/* Bed frame rail */}
            <rect x={22} y={176} width={402} height={28} fill="#3E2B1E" stroke={INK} strokeWidth={3.5} />
          </g>

          {/* Bedside Nightstand + Glowing Digital Alarm Clock (08:57 — before alarm rings!) */}
          <g transform="translate(725, 675)" data-motif="bedroom-alarm-clock">
            <rect x={0} y={0} width={150} height={175} rx={4} fill="#433124" stroke={INK} strokeWidth={3.8} />
            <rect x={16} y={20} width={118} height={58} rx={3} fill="#36271C" stroke={INK} strokeWidth={2.4} />
            <circle cx={75} cy={49} r={5.5} fill="#C69D52" stroke={INK} strokeWidth={1.8} />
            {/* Small bedroom lamp */}
            <rect x={22} y={-28} width={12} height={28} fill="#2A2F3A" stroke={INK} strokeWidth={2} />
            <polygon points="8,-62 48,-62 56,-28 0,-28" fill="#D5C7AE" stroke={INK} strokeWidth={2.5} />
            {/* Digital bedside alarm clock showing 08:57 */}
            <rect x={68} y={-34} width={74} height={34} rx={5} fill="#141822" stroke={INK} strokeWidth={2.6} />
            <text x={105} y={-11} textAnchor="middle" fill="#68B5F8" fontSize={18} fontWeight={800} fontFamily="monospace">
              {alarmTime}
            </text>
          </g>

          {/* Wooden Wardrobe + Tall Bedroom Dressing Mirror on Right */}
          <g transform="translate(1150, 385)" data-motif="bedroom-mirror">
            {/* Tall mirror frame */}
            <rect x={0} y={18} width={175} height={345} rx={6} fill="#4A3525" stroke={INK} strokeWidth={4} />
            <rect x={14} y={32} width={147} height={317} rx={3} fill="#2D394A" stroke={INK} strokeWidth={2.5} />
            {/* Subtle diagonal glass specular sheen */}
            <polygon points="24,42 74,42 24,142" fill="#8FB0D4" opacity={0.18} />
            <polygon points="150,210 150,275 88,340 42,340" fill="#8FB0D4" opacity={0.12} />
            {/* Wardrobe closet beside mirror */}
            <rect x={210} y={0} width={250} height={465} rx={4} fill="#3A2B21" stroke={INK} strokeWidth={4} />
            <line x1={335} y1={0} x2={335} y2={465} stroke={INK} strokeWidth={3.5} />
            {/* Hanging shirt & jacket visible inside slightly cracked closet */}
            <rect x={224} y={24} width={96} height={416} fill="#2D221A" stroke={INK} strokeWidth={2.5} />
            <circle cx={312} cy={245} r={6} fill="#C69D52" stroke={INK} strokeWidth={2} />
            <circle cx={358} cy={245} r={6} fill="#C69D52" stroke={INK} strokeWidth={2} />
            {/* Dresser tray under mirror with watch & wallet */}
            <rect x={-12} y={372} width={200} height={93} rx={3} fill="#3F2E22" stroke={INK} strokeWidth={3.5} />
            <rect x={24} y={358} width={36} height={14} rx={3} fill="#241E1C" stroke={INK} strokeWidth={2} />
            <circle cx={108} cy={365} r={8} fill="#B8C2CE" stroke={INK} strokeWidth={2} />
          </g>
        </g>
      ) : area === 'hallway' ? (
        <g>
          {/* Cool apartment corridor perspective with baseboard & lived-in details */}
          <rect x={-320} y={640} width={2560} height={210} fill="#151922" />
          <line x1={-320} y1={640} x2={2240} y2={640} stroke={INK} strokeWidth={3} />
          <rect x={-320} y={834} width={2560} height={16} fill="#1B1F29" stroke={INK} strokeWidth={2} />
          {/* Ceiling lamp */}
          <ellipse cx={960} cy={200} rx={460} ry={260} fill="#7B93B2" opacity={0.14} />
          <rect x={900} y={140} width={120} height={16} rx={5} fill="#B8C8DC" stroke={INK} strokeWidth={2.5} />

          {/* Framed wall photo & wall coat rack */}
          <rect x={540} y={425} width={130} height={92} rx={3} fill="#222733" stroke="#5C4A3A" strokeWidth={4} />
          <rect x={556} y={440} width={98} height={62} fill="#323B4D" />
          <rect x={770} y={480} width={140} height={16} rx={3} fill="#46372C" stroke={INK} strokeWidth={2.5} />
          {[795, 840, 885].map((hx) => (
            <circle key={hx} cx={hx} cy={488} r={4} fill="#C69D52" stroke={INK} strokeWidth={1.6} />
          ))}

          {/* Left side: Human-Scale Front Entry Door (204) — 215x455! */}
          <g transform={`translate(210, ${doorTopY})`}>
            <rect x={-14} y={-14} width={intW + 28} height={intH + 14} fill="#251F1C" stroke={INK} strokeWidth={3.5} />
            <rect x={0} y={0} width={intW} height={intH} fill="#362A24" stroke={INK} strokeWidth={4} />
            <rect x={24} y={28} width={intW - 48} height={165} fill="#2B211C" stroke={INK} strokeWidth={2.8} />
            <rect x={24} y={216} width={intW - 48} height={206} fill="#2B211C" stroke={INK} strokeWidth={2.8} />
            {/* Engraved apartment number 204 */}
            <rect x={intW / 2 - 26} y={102} width={52} height={24} rx={3} fill="#C89E4F" stroke={INK} strokeWidth={2.2} />
            <text x={intW / 2} y={119} textAnchor="middle" fill="#2A1D08" fontSize={14} fontWeight={800} fontFamily="monospace">
              204
            </text>
            <circle cx={intW - 24} cy={intH - PROPORTIONAL_DOOR.HANDLE_FROM_FLOOR} r={7} fill="#C89E4F" stroke={INK} strokeWidth={2.2} />
          </g>

          {/* Small hallway console table with key bowl & shoe mat */}
          <rect x={515} y={668} width={220} height={16} rx={3} fill="#46372C" stroke={INK} strokeWidth={3} />
          <rect x={530} y={684} width={12} height={166} fill="#352920" stroke={INK} strokeWidth={2.4} />
          <rect x={708} y={684} width={12} height={166} fill="#352920" stroke={INK} strokeWidth={2.4} />
          <ellipse cx={625} cy={664} rx={24} ry={6} fill="#70665A" stroke={INK} strokeWidth={2} />

          {/* Right side (End of Corridor): Human-Scale MYSTERIOUS SECOND DOOR (215x455) */}
          <g transform={`translate(1375, ${doorTopY})`} data-motif="end-corridor-door">
            <rect x={-14} y={-14} width={intW + 28} height={intH + 14} fill="#21252F" stroke={INK} strokeWidth={3.5} />
            <rect x={0} y={0} width={intW} height={intH} fill="#1E242E" stroke={INK} strokeWidth={4} />
            {endDoorOpen > 0.05 ? (
              <g opacity={clamp(endDoorOpen, 0, 1)}>
                <rect x={6} y={6} width={intW - 12} height={intH - 12} fill="#252C38" />
                <ellipse cx={intW / 2} cy={230} rx={95} ry={175} fill="#D5A667" opacity={0.28} />
                <rect x={46} y={248} width={96} height={62} rx={4} fill="#17202D" stroke={INK} strokeWidth={2.8} />
                <rect x={53} y={255} width={82} height={48} fill="#5C87B2" opacity={0.75} />
                <rect x={22} y={322} width={166} height={14} fill="#4B392C" stroke={INK} strokeWidth={2.4} />
              </g>
            ) : null}

            {/* Door leaf swinging open horizontally */}
            <g transform={`scale(${1 - clamp(endDoorOpen, 0, 0.85)}, 1)`}>
              <rect x={0} y={0} width={intW} height={intH} fill="#2D313B" stroke={INK} strokeWidth={4} />
              <rect x={24} y={30} width={intW - 48} height={165} fill="#242832" stroke={INK} strokeWidth={2.8} />
              <rect x={24} y={218} width={intW - 48} height={204} fill="#242832" stroke={INK} strokeWidth={2.8} />
              {/* Small silver keyhole lock at realistic handle height */}
              <rect x={16} y={intH - PROPORTIONAL_DOOR.HANDLE_FROM_FLOOR - 22} width={16} height={44} rx={4} fill="#9BA6B5" stroke={INK} strokeWidth={2.2} />
              <circle cx={24} cy={intH - PROPORTIONAL_DOOR.HANDLE_FROM_FLOOR - 4} r={4} fill="#141720" />
            </g>
          </g>
        </g>
      ) : (
        <g>
          {/* Apartment Kitchen (cold present vs warm amber memory flashback) */}
          {isFlashback ? (
            <ellipse cx={960} cy={380} rx={820} ry={520} fill="#EFA84E" opacity={0.22} />
          ) : (
            <ellipse cx={960} cy={260} rx={640} ry={340} fill="#88A4C4" opacity={0.14} />
          )}

          {/* Subtle kitchen wall tiles */}
          <g opacity={0.16}>
            {[420, 465, 510].map((ty) => (
              <line key={ty} x1={680} y1={ty} x2={1640} y2={ty} stroke="#94A3B8" strokeWidth={1.5} />
            ))}
          </g>

          {/* Kitchen window with morning slats */}
          <rect
            x={190}
            y={170}
            width={340}
            height={300}
            rx={4}
            fill={isFlashback ? '#D99E57' : '#3C4B60'}
            stroke={INK}
            strokeWidth={5}
          />
          <line x1={360} y1={170} x2={360} y2={470} stroke={INK} strokeWidth={5} />
          <line x1={190} y1={320} x2={530} y2={320} stroke={INK} strokeWidth={5} />

          {/* Upper wooden shelf with canisters */}
          <rect x={760} y={320} width={520} height={20} rx={3} fill="#5C4432" stroke={INK} strokeWidth={3.5} />
          <rect x={810} y={268} width={60} height={52} rx={4} fill="#465160" stroke={INK} strokeWidth={2.5} />
          <rect x={1150} y={278} width={44} height={42} rx={4} fill="#706253" stroke={INK} strokeWidth={2.5} />

          {/* Kitchen counter, kettle, & pull-out utility drawer */}
          <rect x={680} y={560} width={960} height={24} rx={3} fill="#464E5B" stroke={INK} strokeWidth={4} />
          {/* Electric kettle silhouette on right end of counter */}
          <path d="M 1495 560 L 1502 505 L 1546 505 L 1554 560 Z" fill="#3B4250" stroke={INK} strokeWidth={2.6} />
          <path d="M 1548 516 C 1566 516 1566 548 1552 548" fill="none" stroke={INK} strokeWidth={3.2} />
          <rect x={700} y={584} width={920} height={266} fill="#2A303B" stroke={INK} strokeWidth={4} />
          <rect x={720} y={606} width={280} height={224} fill="#232833" stroke={INK} strokeWidth={3} />
          <g transform={`translate(${drawerOpen * -26}, ${drawerOpen * 16})`}>
            <rect x={1020} y={606} width={310} height={92} fill="#343B48" stroke={INK} strokeWidth={3.2} />
            <rect x={1135} y={644} width={80} height={14} rx={4} fill="#B89B64" stroke={INK} strokeWidth={2.4} />
          </g>
          <rect x={1020} y={712} width={310} height={118} fill="#232833" stroke={INK} strokeWidth={3} />
          <rect x={1350} y={606} width={250} height={224} fill="#232833" stroke={INK} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

/**
 * Connected Environment 4: The Secret Small Office Behind the End Door
 * - Lived-in feel: desk lamp, stacked notes, thermos, cooling tower fan, webcam, chair, monitor, ink-stained notebook.
 */
export const SecretOfficeSet: React.FC<{
  fanAngle?: number;
  screenMode?: 'paused' | 'playing' | 'alarm' | 'stopped';
  restoreStatus?: 'active' | 'stopped';
  screenContent?: React.ReactNode;
}> = ({
  fanAngle = 0,
  screenMode = 'paused',
  restoreStatus = 'active',
  screenContent,
}) => (
  <g data-set="secret-office" data-restore-status={restoreStatus}>
    {/* Neutral small room walls (oversized horizontally to prevent camera pan edge leaks) */}
    <rect x={-360} y={-80} width={2760} height={1240} fill="#1B1F26" />
    <rect x={-360} y={850} width={2760} height={260} fill="#13161C" />
    <line x1={-360} y1={850} x2={2400} y2={850} stroke={INK} strokeWidth={4} />

    {/* Human-scale Doorway on right wall (215x455 — matches corridor end door!) */}
    <g transform={`translate(1545, ${850 - PROPORTIONAL_DOOR.INTERIOR_HEIGHT})`}>
      <rect x={0} y={0} width={PROPORTIONAL_DOOR.INTERIOR_WIDTH} height={PROPORTIONAL_DOOR.INTERIOR_HEIGHT} fill="#12151B" stroke={INK} strokeWidth={4.5} />
      <rect x={-14} y={-14} width={PROPORTIONAL_DOOR.INTERIOR_WIDTH + 28} height={18} fill="#2B303B" stroke={INK} strokeWidth={3} />
      <rect x={-14} y={0} width={16} height={PROPORTIONAL_DOOR.INTERIOR_HEIGHT} fill="#2B303B" stroke={INK} strokeWidth={3} />
      <rect x={PROPORTIONAL_DOOR.INTERIOR_WIDTH - 2} y={0} width={16} height={PROPORTIONAL_DOOR.INTERIOR_HEIGHT} fill="#2B303B" stroke={INK} strokeWidth={3} />
    </g>

    {/* Corkboard / pinned technical notes showing Father worked here for days/years */}
    <g transform="translate(180, 175)">
      <rect x={0} y={0} width={330} height={220} rx={4} fill="#3B3129" stroke={INK} strokeWidth={4} />
      <rect x={22} y={24} width={88} height={64} fill="#DFD5C0" stroke={INK} strokeWidth={2} />
      <rect x={128} y={32} width={96} height={74} fill="#D1C7B2" stroke={INK} strokeWidth={2} />
      <rect x={242} y={22} width={66} height={82} fill="#E6DEC9" stroke={INK} strokeWidth={2} />
      <rect x={44} y={114} width={114} height={78} fill="#CBC2AE" stroke={INK} strokeWidth={2} />
      {/* Small blue tape holding a note on the wall */}
      <rect x={156} y={24} width={34} height={11} fill="#2E7CF6" stroke={INK} strokeWidth={1.6} />
    </g>

    {/* Local desk lamp glow pool */}
    <ellipse cx={760} cy={520} rx={520} ry={340} fill="#E5B26B" opacity={0.18} />

    {/* Wooden work desk */}
    <g transform="translate(260, 560)">
      <rect x={0} y={0} width={980} height={26} rx={4} fill="#543D2C" stroke={INK} strokeWidth={4} />
      <rect x={24} y={26} width={22} height={264} fill="#3B2A1E" stroke={INK} strokeWidth={3.5} />
      <rect x={934} y={26} width={22} height={264} fill="#3B2A1E" stroke={INK} strokeWidth={3.5} />
      {/* Desk drawer unit */}
      <rect x={680} y={26} width={250} height={240} fill="#423023" stroke={INK} strokeWidth={3.5} />
      <line x1={680} y1={106} x2={930} y2={106} stroke={INK} strokeWidth={3} />
      <line x1={680} y1={186} x2={930} y2={186} stroke={INK} strokeWidth={3} />

      {/* Articulated desk lamp on left */}
      <path d="M 80 0 L 58 -135 L 142 -185" fill="none" stroke="#2D333E" strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={80} cy={-4} rx={36} ry={10} fill="#2A303A" stroke={INK} strokeWidth={3} />
      <path d="M 118 -195 L 178 -175 L 164 -146 L 114 -166 Z" fill="#3B4352" stroke={INK} strokeWidth={3} />
      <ellipse cx={148} cy={-162} rx={16} ry={7} fill="#F5D394" />

      {/* Father's thermos & old childhood notebook with visible ink stain on desk */}
      <rect x={165} y={-68} width={28} height={68} rx={6} fill="#505A66" stroke={INK} strokeWidth={2.8} />
      <rect x={169} y={-78} width={20} height={12} rx={2} fill="#252A33" stroke={INK} strokeWidth={2.2} />
      <g>
        <rect x={210} y={-14} width={84} height={14} rx={2} fill="#5C4430" stroke={INK} strokeWidth={2.2} />
        <rect x={216} y={-10} width={72} height={6} fill="#E4D9C2" />
        <ellipse cx={268} cy={-14} rx={8} ry={3} fill="#141828" />
      </g>

      {/* Cooling Tower Machine + Spinning Fan (slows down when restore stops!) */}
      <g transform="translate(760, -158)" data-motif="restore-machine">
        <rect x={0} y={0} width={164} height={158} rx={8} fill="#262C36" stroke={INK} strokeWidth={4} />
        {/* Status LED */}
        <circle
          cx={28}
          cy={26}
          r={6.5}
          fill={restoreStatus === 'stopped' ? '#E5A94C' : '#3B82F6'}
          stroke={INK}
          strokeWidth={2}
        />
        <rect x={46} y={20} width={92} height={12} rx={3} fill="#181C24" />
        {/* Cooling fan circular grill */}
        <circle cx={82} cy={96} r={44} fill="#141820" stroke="#3F4859" strokeWidth={3} />
        <g transform={`translate(82, 96) rotate(${fanAngle})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={a}
              d="M 0 0 Q 14 -16 34 -10 Q 32 8 6 8 Z"
              transform={`rotate(${a})`}
              fill="#4E586B"
              stroke={INK}
              strokeWidth={1.8}
            />
          ))}
          <circle cx={0} cy={0} r={9} fill="#2C3340" stroke={INK} strokeWidth={2} />
        </g>
      </g>

      {/* Small Monitor + Mounted Webcam on top */}
      <g transform="translate(360, -218)" data-motif="office-monitor">
        {/* Stand */}
        <rect x={128} y={178} width={34} height={38} fill="#262C36" stroke={INK} strokeWidth={3} />
        <rect x={92} y={210} width={106} height={10} rx={3} fill="#313846" stroke={INK} strokeWidth={2.8} />
        {/* Monitor bezel */}
        <rect x={0} y={0} width={290} height={184} rx={8} fill="#1D222C" stroke={INK} strokeWidth={4} />
        <rect x={12} y={12} width={266} height={160} rx={4} fill="#101824" stroke={INK} strokeWidth={2.5} />

        {/* Screen contents */}
        <g clipPath="url(#tyMonitorClip)">
          <defs>
            <clipPath id="tyMonitorClip">
              <rect x={12} y={12} width={266} height={160} rx={4} />
            </clipPath>
          </defs>
          {screenContent ? (
            screenContent
          ) : (
            <g>
              <rect x={12} y={12} width={266} height={160} fill="#141D2B" />
              <text
                x={145}
                y={84}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill="#E8EEF7"
                fontSize={22}
                fontWeight={700}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                حمد
              </text>
              <text
                x={145}
                y={116}
                textAnchor="middle"
                direction="rtl"
                unicodeBidi="plaintext"
                fill={screenMode === 'stopped' ? '#E8B05C' : '#6AA3E8'}
                fontSize={13}
                fontWeight={600}
                fontFamily="Cairo, Noto Sans Arabic, sans-serif"
              >
                {screenMode === 'stopped' ? 'الاستعادة: موقوفة' : 'ملف الذاكرة — نشط'}
              </text>
            </g>
          )}
        </g>

        {/* Mounted Webcam perched on top edge of monitor */}
        <g transform="translate(145, -14)" data-motif="office-webcam">
          <rect x={-22} y={-8} width={44} height={20} rx={6} fill="#2A303C" stroke={INK} strokeWidth={2.8} />
          <circle cx={0} cy={2} r={6.5} fill="#141B26" stroke="#62728A" strokeWidth={2} />
          <circle cx={14} cy={2} r={2.5} fill={screenMode === 'playing' ? '#EF4444' : '#4B5563'} />
        </g>
      </g>
    </g>
  </g>
);

/**
 * High-legibility Phone UI Screen for Close-Ups / Macros:
 * - 'grave': Grave photo with full name «حمد» + Mother's thumb sliding off to reveal «قبل ٣ أعوام» (2023)
 * - 'alarm0912': Crisp 09:12 alarm with «لا تتصل بأحد. افتح التسجيلات»
 * - 'voiceMemo': Single recording from yesterday with animated waveform
 * - 'dadCalling': Incoming call «أبوي» with subtle vibration indicator
 */
export const PhoneScreenVisual: React.FC<{
  mode: 'grave' | 'alarm0912' | 'voiceMemo' | 'dadCalling' | 'momCalling';
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  fingerSlide?: number; // 0 = covering year, 1 = slid aside exposing death date
  waveTime?: number;
  ringing?: boolean;
  showMotherHand?: boolean;
}> = ({
  mode,
  x,
  y,
  scale = 1,
  rot = 0,
  fingerSlide = 0,
  waveTime = 0,
  ringing = false,
  showMotherHand = false,
}) => {
  const fSlide = clamp(fingerSlide, 0, 1);
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`} data-phone-mode={mode}>
      {/* Cohesive Mother's hand holding the phone naturally from bottom-right (behind phone + fingers gripping outer bezel) */}
      {showMotherHand ? (
        <g data-motif="mother-phone-hand">
          {/* Modest sleeve entering cleanly from bottom-right below phone */}
          <path
            d="M 105 270 L 290 540 L 155 585 L 20 290 Z"
            fill="#3F3640"
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Palm & wrist cupping lower-right back of phone */}
          <path
            d="M 10 218 C 35 280 95 292 135 256 C 160 232 162 150 148 75 L 118 75 L 118 210 Z"
            fill="#E8C5A8"
            stroke={INK}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {/* Phone chassis */}
      <rect x={-130} y={-230} width={260} height={460} rx={28} fill="#171922" stroke={INK} strokeWidth={6} />
      <rect x={-114} y={-204} width={228} height={408} rx={16} fill="#0F131C" stroke="#2D3344" strokeWidth={2.5} />
      {/* Speaker notch */}
      <rect x={-32} y={-218} width={64} height={7} rx={3.5} fill="#2C3140" />

      {mode === 'grave' ? (
        <g data-motif="phone-grave-photo">
          <rect x={-112} y={-202} width={224} height={404} rx={14} fill="#272420" />
          <rect x={-112} y={-202} width={224} height={190} fill="#463E36" />
          <rect x={-112} y={-12} width={224} height={214} fill="#362F28" />
          <path
            d="M -86 150 L -86 -88 C -86 -140 86 -140 86 -88 L 86 150 Z"
            fill="#9E978B"
            stroke={INK}
            strokeWidth={4}
          />
          <path
            d="M -74 144 L -74 -84 C -74 -124 74 -124 74 -84 L 74 144 Z"
            fill="#ADA69A"
            stroke="#756E63"
            strokeWidth={2}
          />
          <text
            x={0}
            y={-52}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#1B1917"
            fontSize={34}
            fontWeight={800}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            حمد
          </text>
          <line x1={-46} y1={-32} x2={46} y2={-32} stroke="#524C44" strokeWidth={2} />
          <text
            x={0}
            y={-4}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#2E2A25"
            fontSize={16}
            fontWeight={700}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            تاريخ الوفاة
          </text>
          <text
            x={0}
            y={32}
            textAnchor="middle"
            fill="#1B1917"
            fontSize={16.5}
            fontWeight={800}
            fontFamily="monospace"
          >
            14 / 03 / 2023
          </text>
          <text
            x={0}
            y={66}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#632620"
            fontSize={16}
            fontWeight={700}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
            opacity={clamp((fSlide - 0.35) / 0.45, 0, 1)}
          >
            قبل ٣ أعوام
          </text>
        </g>
      ) : mode === 'alarm0912' ? (
        <g data-motif="phone-alarm-0912">
          <rect x={-112} y={-202} width={224} height={404} rx={14} fill="#101520" />
          {ringing ? (
            <circle cx={0} cy={-86} r={76} fill="#3B82F6" opacity={0.18 + Math.sin(waveTime * 10) * 0.08} />
          ) : null}
          <text
            x={0}
            y={-144}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#7AA8E8"
            fontSize={16}
            fontWeight={700}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            {ringing ? 'المنبّه يعمل الآن' : 'منبّه قادم — أقل من دقيقة'}
          </text>
          <text
            x={0}
            y={-70}
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize={58}
            fontWeight={800}
            fontFamily="monospace"
          >
            09:12
          </text>
          <rect
            x={-96}
            y={-18}
            width={192}
            height={98}
            rx={12}
            fill="#1B2436"
            stroke="#3B82F6"
            strokeWidth={2.4}
          />
          <text
            x={0}
            y={20}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#F4EFE6"
            fontSize={21}
            fontWeight={800}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            لا تتصل بأحد.
          </text>
          <text
            x={0}
            y={56}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#93C5FD"
            fontSize={21}
            fontWeight={800}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            افتح التسجيلات
          </text>
          <rect x={-72} y={118} width={144} height={42} rx={21} fill="#2E7CF6" stroke={INK} strokeWidth={2.5} />
          <text
            x={0}
            y={145}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#FFFFFF"
            fontSize={16}
            fontWeight={700}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            فتح التسجيلات
          </text>
        </g>
      ) : mode === 'voiceMemo' ? (
        <g data-motif="phone-voice-memo">
          <rect x={-112} y={-202} width={224} height={404} rx={14} fill="#111622" />
          <text
            x={0}
            y={-150}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#94A3B8"
            fontSize={15}
            fontWeight={700}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            التسجيلات الصوتية (1)
          </text>
          <rect x={-94} y={-124} width={188} height={68} rx={10} fill="#1B2333" stroke="#334155" strokeWidth={2} />
          <text
            x={78}
            y={-94}
            textAnchor="start"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#F4EFE6"
            fontSize={18}
            fontWeight={700}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            تسجيل أمس
          </text>
          <text x={78} y={-70} textAnchor="end" fill="#64748B" fontSize={13} fontFamily="monospace">
            00:54 · 09:12
          </text>
          <g transform="translate(0, 18)">
            {Array.from({ length: 19 }).map((_, i) => {
              const bx = -82 + i * 9;
              const h = 14 + Math.abs(Math.sin(waveTime * 5.2 + i * 0.7)) * 46;
              return (
                <rect
                  key={i}
                  x={bx}
                  y={-h / 2}
                  width={5}
                  height={h}
                  rx={2.5}
                  fill={i < 11 ? '#3B82F6' : '#475569'}
                />
              );
            })}
          </g>
          <circle cx={0} cy={126} r={28} fill="#2E7CF6" stroke={INK} strokeWidth={2.5} />
          <rect x={-9} y={114} width={6} height={24} rx={2} fill="#FFFFFF" />
          <rect x={3} y={114} width={6} height={24} rx={2} fill="#FFFFFF" />
        </g>
      ) : (
        <g data-motif={mode === 'momCalling' ? 'phone-mom-calling' : 'phone-dad-calling'}>
          <rect x={-112} y={-202} width={224} height={404} rx={14} fill={mode === 'momCalling' ? '#1E1712' : '#12141E'} />
          <circle cx={0} cy={-86} r={54} fill={mode === 'momCalling' ? '#4A3625' : '#262D3D'} stroke={mode === 'momCalling' ? '#D49A54' : '#4A5568'} strokeWidth={2.5} />
          <text
            x={0}
            y={-74}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill="#E2E8F0"
            fontSize={28}
            fontWeight={800}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            {mode === 'momCalling' ? 'أمي' : 'أبوي'}
          </text>
          <text
            x={0}
            y={4}
            textAnchor="middle"
            direction="rtl"
            unicodeBidi="plaintext"
            fill={mode === 'momCalling' ? '#E8BA7A' : '#94A3B8'}
            fontSize={17}
            fontWeight={600}
            fontFamily="Cairo, Noto Sans Arabic, sans-serif"
          >
            مكالمة واردة...
          </text>
          <circle cx={-56} cy={126} r={28} fill="#DC2626" stroke={INK} strokeWidth={2.8} />
          <circle cx={56} cy={126} r={28} fill="#16A34A" stroke={INK} strokeWidth={2.8} />
        </g>
      )}

      {/* Foreground curled fingers gripping outer left bezel + connected thumb sliding naturally off right edge */}
      {showMotherHand ? (
        <g>
          {/* Three natural fingertips wrapping cleanly around OUTER LEFT bezel (zero overlap with screen!) */}
          <rect x={-144} y={24} width={26} height={24} rx={11} fill="#E8C5A8" stroke={INK} strokeWidth={3.4} />
          <rect x={-146} y={56} width={28} height={24} rx={11} fill="#E8C5A8" stroke={INK} strokeWidth={3.4} />
          <rect x={-144} y={88} width={26} height={24} rx={11} fill="#E8C5A8" stroke={INK} strokeWidth={3.4} />

          {/* Anatomically connected thumb anchored smoothly to right palm, bending over date then sliding right! */}
          <g transform={`rotate(${lerp(0, 26, fSlide)} 136 92)`}>
            <path
              d={`M 142 108 C 148 64 134 26 ${lerp(24, 112, fSlide)} ${lerp(20, 44, fSlide)} C ${lerp(-2, 92, fSlide)} ${lerp(22, 54, fSlide)} ${lerp(-2, 92, fSlide)} ${lerp(56, 78, fSlide)} ${lerp(28, 114, fSlide)} ${lerp(56, 80, fSlide)} C 90 58 118 82 122 126 Z`}
              fill="#E8C5A8"
              stroke={INK}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
            {/* Soft thumbnail highlight */}
            <ellipse
              cx={lerp(18, 108, fSlide)}
              cy={lerp(36, 62, fSlide)}
              rx={10}
              ry={7.5}
              fill="#F3D9C4"
              stroke="#B68B6B"
              strokeWidth={1.6}
            />
          </g>
        </g>
      ) : null}
    </g>
  );
};

/**
 * Childhood Notebook with distinct dark ink stain on cover & unseen last two pages.
 */
export const InkNotebookVisual: React.FC<{
  mode: 'closedCover' | 'openPages';
  x: number;
  y: number;
  scale?: number;
  fatherFingersSteady?: boolean;
}> = ({ mode, x, y, scale = 1, fatherFingersSteady = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} data-motif="ink-notebook">
    {mode === 'closedCover' ? (
      <g>
        <rect x={-150} y={-190} width={300} height={380} rx={12} fill="#5C4430" stroke={INK} strokeWidth={5} />
        <rect x={-150} y={-190} width={34} height={380} rx={6} fill="#3F2D1F" stroke={INK} strokeWidth={4} />
        {/* Worn cover label */}
        <rect x={-75} y={-120} width={166} height={66} rx={4} fill="#E4D9C2" stroke={INK} strokeWidth={2.8} />
        <text
          x={8}
          y={-80}
          textAnchor="middle"
          direction="rtl"
          unicodeBidi="plaintext"
          fill="#261D15"
          fontSize={24}
          fontWeight={800}
          fontFamily="Cairo, Noto Sans Arabic, sans-serif"
        >
          دفتر حمد
        </text>
        {/* Recognizable dark ink blotch on cover! */}
        <path
          d="M 38 42 C 62 24 94 38 90 68 C 102 82 88 112 62 104 C 46 118 16 106 24 82 C 10 66 20 44 38 42 Z"
          fill="#141828"
          opacity={0.92}
          data-motif="notebook-ink-stain"
        />
        <circle cx={104} cy={46} r={6} fill="#141828" />
        <circle cx={22} cy={118} r={4.5} fill="#141828" />
      </g>
    ) : (
      <g>
        {/* Open two-page notebook spread */}
        <rect x={-360} y={-230} width={720} height={460} rx={10} fill="#463324" stroke={INK} strokeWidth={5} />
        {/* Left & Right cream pages */}
        <rect x={-344} y={-214} width={340} height={428} rx={4} fill="#EDE3CE" stroke={INK} strokeWidth={3} />
        <rect x={4} y={-214} width={340} height={428} rx={4} fill="#F3EAD7" stroke={INK} strokeWidth={3} />
        <line x1={0} y1={-214} x2={0} y2={214} stroke="#8D7E66" strokeWidth={4} />
        {/* Ruled lines */}
        {[-140, -92, -44, 4, 52, 100, 148].map((ly) => (
          <g key={ly} opacity={0.35}>
            <line x1={-322} y1={ly} x2={-20} y2={ly} stroke="#8D99AE" strokeWidth={1.6} />
            <line x1={22} y1={ly} x2={324} y2={ly} stroke="#8D99AE" strokeWidth={1.6} />
          </g>
        ))}

        {/* Right page: faded childhood sketch (house + sun) + corner ink smudge */}
        <g opacity={0.68}>
          <path d="M 110 30 L 110 -50 L 175 -98 L 240 -50 L 240 30 Z" fill="none" stroke="#4A4238" strokeWidth={4} strokeLinejoin="round" />
          <rect x={158} y={-18} width={34} height={48} fill="none" stroke="#4A4238" strokeWidth={3} />
          <circle cx={272} cy={-136} r={22} fill="none" stroke="#B67834" strokeWidth={3.5} />
          <circle cx={312} cy={176} r={14} fill="#161C30" opacity={0.65} />
        </g>

        {/* Left page: Hamad's unseen adult handwritten lines (RTL textAnchor="start" keeps right edge cleanly at x=-26 inside left page!) */}
        <text
          x={-26}
          y={-122}
          textAnchor="start"
          direction="rtl"
          unicodeBidi="plaintext"
          fill="#1B2236"
          fontSize={20}
          fontWeight={700}
          fontFamily="Cairo, Noto Sans Arabic, sans-serif"
        >
          إذا تذكّرت أمي من قبل الحادث
        </text>
        <text
          x={-26}
          y={-76}
          textAnchor="start"
          direction="rtl"
          unicodeBidi="plaintext"
          fill="#1B2236"
          fontSize={20}
          fontWeight={700}
          fontFamily="Cairo, Noto Sans Arabic, sans-serif"
        >
          يتهيّأ لي إنها بتفرح فيني،
        </text>
        <text
          x={-26}
          y={-22}
          textAnchor="start"
          direction="rtl"
          unicodeBidi="plaintext"
          fill="#1B2236"
          fontSize={20}
          fontWeight={700}
          fontFamily="Cairo, Noto Sans Arabic, sans-serif"
        >
          وإذا تذكّرتها اليوم
        </text>
        <text
          x={-26}
          y={24}
          textAnchor="start"
          direction="rtl"
          unicodeBidi="plaintext"
          fill="#1B2236"
          fontSize={20}
          fontWeight={700}
          fontFamily="Cairo, Noto Sans Arabic, sans-serif"
        >
          أتذكر إني خوّفتها.
        </text>
        {/* Final smaller underlined line */}
        <text
          x={-26}
          y={114}
          textAnchor="start"
          direction="rtl"
          unicodeBidi="plaintext"
          fill="#161B2E"
          fontSize={23}
          fontWeight={800}
          fontFamily="Cairo, Noto Sans Arabic, sans-serif"
        >
          أبي أقدر أتذكر الثنتين.
        </text>
        <line x1={-258} y1={128} x2={-26} y2={128} stroke="#2E5699" strokeWidth={2.6} opacity={0.7} />

        {/* Father's fingers steadying the paper edge in the confrontation agreement beat */}
        {fatherFingersSteady ? (
          <g transform="translate(-344, 68)" data-motif="father-steady-fingers">
            <rect x={-32} y={-22} width={56} height={22} rx={11} fill="#DFB99B" stroke={INK} strokeWidth={3} />
            <rect x={-26} y={2} width={52} height={22} rx={11} fill="#DFB99B" stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
      </g>
    )}
  </g>
);
