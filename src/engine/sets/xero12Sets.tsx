import React from 'react';
import { clamp, lerp } from '../anim';
import { PROPORTIONAL_DOOR } from '../pacing';
import { Actor, basePose } from '../rig';
import { ContactShadow, metersToPx, WORLD_SCALE } from '../sceneCore';
import { XERO12_LOOKS } from '../../episode/xero12Cast';
import type { Xero12Lang } from '../../episode/xero12TimelineData';

const INK = '#111018';

// ============================================================================
// 1. SIGNATURE PROPS (RED ELEVATOR DOOR, BLUE SNEAKER, WET SOCK, EARPIECE, BEETLE)
// ============================================================================

export interface RedElevatorDoorProps {
  x: number;
  groundY: number;
  scale?: number;
  openAmt?: number; // 0 = closed, 1 = fully open
  timerText?: string;
  timerVisible?: boolean;
  lampBlink?: number; // 0..1 bright warm flash on double-click
  standalone?: boolean; // true = no wall behind it (Forest, Riverbank, Alaska)
  buttonPressed?: boolean;
  snowCover?: number; // 0..1 snow drift hiding the door in Alaska
  wipeReveal?: number; // 0..1 wiped patch revealing red paint underneath
  interiorFill?: string;
  showThresholdEarpiece?: boolean;
  earpiecePulse?: number; // 0..1 soundwave rings when Reem yells from floor
  childrenInside?: React.ReactNode;
}

export const RedElevatorDoor: React.FC<RedElevatorDoorProps> = ({
  x,
  groundY,
  scale = 1,
  openAmt = 0,
  timerText = '12:00',
  timerVisible = true,
  lampBlink = 0,
  standalone = true,
  buttonPressed = false,
  snowCover = 0,
  wipeReveal = 0,
  interiorFill = '#241F2B',
  showThresholdEarpiece = false,
  earpiecePulse = 0,
  childrenInside,
}) => {
  const H = PROPORTIONAL_DOOR.FRONT_HEIGHT; // 465px human-scale door height
  const W = 266;
  const open = clamp(openAmt, 0, 1);
  const leafW = W / 2 - 8;
  const slide = open * (leafW - 10);
  const frameT = 18;
  const clipId = `xeroDoorClip-${Math.round(x)}-${Math.round(groundY)}`;

  return (
    <g transform={`translate(${x}, ${groundY}) scale(${scale})`} data-prop="red-elevator-door">
      {/* Grounded contact shadow */}
      <ellipse cx={0} cy={4} rx={W * 0.64} ry={16} fill="#08070D" opacity={standalone ? 0.42 : 0.28} />

      {/* Standalone subtle 3D steel side-edge showing there is NO wall behind it */}
      {standalone ? (
        <g>
          <rect
            x={-W / 2 - frameT - 12}
            y={-H - 58}
            width={16}
            height={H + 58}
            rx={3}
            fill="#4B1B1A"
            stroke={INK}
            strokeWidth={3.5}
          />
          <rect
            x={W / 2 + frameT - 4}
            y={-H - 58}
            width={16}
            height={H + 58}
            rx={3}
            fill="#4B1B1A"
            stroke={INK}
            strokeWidth={3.5}
          />
        </g>
      ) : null}

      {/* Outer crimson-steel elevator casing */}
      <rect
        x={-W / 2 - frameT}
        y={-H - 58}
        width={W + frameT * 2}
        height={H + 58}
        rx={7}
        fill="#7E201D"
        stroke={INK}
        strokeWidth={4}
      />

      {/* Overhead transom housing */}
      <rect
        x={-W / 2 - 4}
        y={-H - 46}
        width={W + 8}
        height={40}
        rx={5}
        fill="#221D26"
        stroke={INK}
        strokeWidth={3}
      />

      {/* Digital LED Countdown Timer */}
      <rect
        x={-68}
        y={-H - 40}
        width={136}
        height={28}
        rx={4}
        fill="#110E15"
        stroke="#3C313E"
        strokeWidth={2}
      />
      {timerVisible ? (
        <text
          x={0}
          y={-H - 20}
          textAnchor="middle"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontSize={21}
          fontWeight={800}
          fill={timerText.startsWith('00:') ? '#FF5E4D' : '#F6B84B'}
          letterSpacing={1.5}
        >
          {timerText}
        </text>
      ) : (
        <text
          x={0}
          y={-H - 21}
          textAnchor="middle"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontSize={16}
          fontWeight={700}
          fill="#4A4154"
        >
          --:--
        </text>
      )}

      {/* Small Indicator Lamp above door (blinks TWICE with double-clicks!) */}
      <g transform={`translate(0, ${-H - 68})`} data-prop="door-indicator-lamp">
        <rect x={-18} y={-4} width={36} height={14} rx={4} fill="#352F3C" stroke={INK} strokeWidth={2.5} />
        <circle
          cx={0}
          cy={-10}
          r={11}
          fill={lampBlink > 0.15 ? '#FFE57F' : '#5E4B3B'}
          stroke={INK}
          strokeWidth={2.8}
        />
        {lampBlink > 0.15 ? (
          <g opacity={clamp(lampBlink, 0, 1)}>
            <circle cx={0} cy={-10} r={24} fill="#FFD55A" opacity={0.42} />
            <circle cx={0} cy={-10} r={42} fill="#FFB84D" opacity={0.18} />
            <circle cx={-3} cy={-13} r={3.5} fill="#FFFDF2" />
          </g>
        ) : null}
      </g>

      {/* Doorway aperture & sliding crimson leaves */}
      <defs>
        <clipPath id={clipId}>
          <rect x={-W / 2 + 4} y={-H} width={W - 8} height={H} />
        </clipPath>
      </defs>

      {/* Cabin interior visible when doors open */}
      <rect
        x={-W / 2 + 4}
        y={-H}
        width={W - 8}
        height={H}
        fill={interiorFill}
        stroke={INK}
        strokeWidth={3}
      />
      {open > 0.03 ? (
        <g clipPath={`url(#${clipId})`}>
          {/* Warm cabin back wall & handrail */}
          <rect x={-W / 2 + 12} y={-H + 10} width={W - 24} height={H - 22} fill="#382F3E" />
          <rect x={-W / 2 + 24} y={-H + 22} width={W - 48} height={18} rx={4} fill="#F5D08A" opacity={0.85} />
          <line x1={-W / 2 + 18} y1={-H * 0.45} x2={W / 2 - 18} y2={-H * 0.45} stroke="#9E94A6" strokeWidth={6} strokeLinecap="round" />
          {/* Warm floor light spill */}
          <polygon
            points={`${-W / 2 + 6},0 ${W / 2 - 6},0 ${W / 2 + 42},32 ${-W / 2 - 42},32`}
            fill="#F6D18B"
            opacity={open * 0.28}
          />
          {childrenInside}
        </g>
      ) : null}

      {/* Sliding Red Elevator Leaves */}
      <g clipPath={`url(#${clipId})`}>
        {/* Left Leaf */}
        <g transform={`translate(${-slide}, 0)`}>
          <rect
            x={-W / 2 + 4}
            y={-H}
            width={leafW + 4}
            height={H}
            fill="#C9342D"
            stroke={INK}
            strokeWidth={3.5}
          />
          <rect
            x={-W / 2 + 18}
            y={-H + 24}
            width={leafW - 24}
            height={H - 54}
            rx={3}
            fill="#B52B25"
            stroke="#871D18"
            strokeWidth={2}
          />
          <line x1={-W / 2 + 26} y1={-H + 34} x2={-W / 2 + 26} y2={-40} stroke="#E45A52" strokeWidth={3} opacity={0.45} />
        </g>

        {/* Right Leaf */}
        <g transform={`translate(${slide}, 0)`}>
          <rect
            x={0}
            y={-H}
            width={leafW + 4}
            height={H}
            fill="#C9342D"
            stroke={INK}
            strokeWidth={3.5}
          />
          <rect
            x={14}
            y={-H + 24}
            width={leafW - 24}
            height={H - 54}
            rx={3}
            fill="#B52B25"
            stroke="#871D18"
            strokeWidth={2}
          />
          <line x1={leafW - 18} y1={-H + 34} x2={leafW - 18} y2={-40} stroke="#7A1814" strokeWidth={3} opacity={0.5} />
        </g>
      </g>

      {/* Center vertical door seam line */}
      {open < 0.04 ? (
        <line x1={0} y1={-H} x2={0} y2={0} stroke={INK} strokeWidth={4} />
      ) : null}

      {/* Metallic call button panel on right frame */}
      <g transform={`translate(${W / 2 + 9}, ${-PROPORTIONAL_DOOR.HANDLE_FROM_FLOOR})`}>
        <rect x={-11} y={-24} width={22} height={48} rx={4} fill="#CFC8C0" stroke={INK} strokeWidth={2.5} />
        <circle
          cx={0}
          cy={0}
          r={7}
          fill={buttonPressed ? '#F7C95C' : '#E8E3DC'}
          stroke={INK}
          strokeWidth={2}
        />
      </g>

      {/* Metallic floor threshold strip */}
      <rect x={-W / 2 - 12} y={-7} width={W + 24} height={10} rx={2} fill="#A8A4B0" stroke={INK} strokeWidth={2.8} />

      {/* Optional snow cover burying the red door in Alaska (fades cleanly as doors slide open!) */}
      {snowCover > 0.02 && open < 0.85 ? (
        <g opacity={clamp(snowCover * (1 - open * 1.25), 0, 1)}>
          <path
            d={`M ${-W / 2 - 28} 8
                C ${-W / 2 - 34} ${-H * 0.55}, ${-W / 2 - 16} ${-H - 64}, 0 ${-H - 72}
                C ${W / 2 + 18} ${-H - 64}, ${W / 2 + 34} ${-H * 0.52}, ${W / 2 + 28} 8 Z`}
            fill="#E7EFF7"
            stroke="#B6CBE0"
            strokeWidth={3}
          />
          <path
            d={`M ${-W / 2 - 12} -8 C -40 -26, 40 -22, ${W / 2 + 12} -4 L ${W / 2 + 32} 14 L ${-W / 2 - 32} 14 Z`}
            fill="#F3F8FC"
          />
          {/* Wiped hand patch revealing bright RED paint underneath! */}
          {wipeReveal > 0.02 && open < 0.45 ? (
            <g transform="translate(8, -225)" data-prop="wiped-red-paint">
              <ellipse
                cx={0}
                cy={0}
                rx={58 * wipeReveal}
                ry={44 * wipeReveal}
                fill="#C9342D"
                stroke="#A5241E"
                strokeWidth={3}
              />
              <line
                x1={-28 * wipeReveal}
                y1={-16 * wipeReveal}
                x2={24 * wipeReveal}
                y2={14 * wipeReveal}
                stroke="#E86259"
                strokeWidth={4}
                strokeLinecap="round"
                opacity={0.55}
              />
            </g>
          ) : null}
        </g>
      ) : null}

      {/* Optional dropped earpiece lying subtly right on the elevator threshold */}
      {showThresholdEarpiece ? (
        <EarpieceProp x={-38} y={6} scale={1.08} soundPulse={earpiecePulse} />
      ) : null}
    </g>
  );
};

export interface BlueSneakerPropProps {
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  flipX?: boolean;
  wet?: boolean;
  looseLace?: boolean;
  laceLift?: number; // 0 = drooping, 1 = flicked upward into T. rex nostril!
  laceFlutter?: number; // 0..1 flutter amplitude from T. rex sniff breath
  t?: number;
  snappedLace?: boolean; // short snapped stub on one side
  snotBlob?: boolean; // dried pale-green dino snot on toe!
}

export const BlueSneakerProp: React.FC<BlueSneakerPropProps> = ({
  x,
  y,
  scale = 1,
  rotation = 0,
  flipX = false,
  wet = false,
  looseLace = true,
  laceLift = 0,
  laceFlutter = 0,
  t = 0,
  snappedLace = false,
  snotBlob = false,
}) => {
  const sx = flipX ? -scale : scale;
  const bodyColor = wet ? '#1F5EB8' : '#2B7DE9';
  const shadeColor = wet ? '#16468C' : '#1E62BD';
  const lift = clamp(laceLift, 0, 1);
  const flut = clamp(laceFlutter, 0, 1) * Math.sin(t * 24) * 14;

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${sx}, ${scale})`}
      data-prop="blue-sneaker"
    >
      {/* Contact shadow */}
      <ellipse cx={2} cy={18} rx={36} ry={8} fill="#09080E" opacity={0.34} />

      {/* Sneaker upper body */}
      <path
        d="M -34 10 L -32 -14 C -24 -12, -16 -10, -8 -16 L 8 -20 L 22 -4 C 34 -2, 42 4, 42 12 L -34 12 Z"
        fill={bodyColor}
        stroke={INK}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      {/* Heel shade */}
      <path d="M -33 10 L -32 -12 L -16 -9 L -18 10 Z" fill={shadeColor} />

      {/* Crisp white toe cap & midsole */}
      <path
        d="M 22 -2 C 34 -1, 41 4, 42 11 L 24 11 Z"
        fill="#F4F0E8"
        stroke={INK}
        strokeWidth={2.5}
      />
      <rect x={-36} y={9} width={80} height={10} rx={4} fill="#F4F0E8" stroke={INK} strokeWidth={3} />
      <line x1={-32} y1={14} x2={38} y2={14} stroke="#D4CFC6" strokeWidth={2} />

      {/* White side stripe accent */}
      <path d="M -10 -4 L 12 4" stroke="#EBF2FC" strokeWidth={4} strokeLinecap="round" />

      {/* Laces */}
      <line x1={-4} y1={-15} x2={5} y2={-13} stroke="#EEF4FF" strokeWidth={2.5} strokeLinecap="round" />
      <line x1={2} y1={-10} x2={11} y2={-8} stroke="#EEF4FF" strokeWidth={2.5} strokeLinecap="round" />

      {/* Loose animated blue shoelace (flutters in T. rex breath & flicks UP into nostril!) */}
      {looseLace && !snappedLace ? (
        <path
          d={`M 8 -14 Q ${lerp(24, 18, lift) + flut * 0.6} ${lerp(-4, -52, lift) - Math.abs(flut) * 0.5} ${lerp(38, 12, lift) + flut} ${lerp(18, -94, lift) - Math.abs(flut) * 0.8}`}
          fill="none"
          stroke="#5BA4FF"
          strokeWidth={3.2}
          strokeLinecap="round"
          data-prop="loose-shoelace"
        />
      ) : null}

      {/* Short snapped shoelace stub (Museum finale!) */}
      {snappedLace ? (
        <path
          d="M 8 -14 Q 15 -18 19 -11"
          fill="none"
          stroke="#5BA4FF"
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeDasharray="6 2"
          data-prop="snapped-shoelace"
        />
      ) : null}

      {/* Wet droplets */}
      {wet ? (
        <g fill="#7EC2F2" opacity={0.8}>
          <circle cx={-16} cy={22} r={3} />
          <circle cx={14} cy={24} r={2.4} />
        </g>
      ) : null}

      {/* Comical dried dinosaur snot patch on toe (Museum finale!) */}
      {snotBlob ? (
        <g data-prop="dino-snot">
          <path
            d="M 22 -3 C 30 -8, 41 -4, 43 4 C 44 10, 36 12, 29 9 C 24 7, 19 2, 22 -3 Z"
            fill="#97C95B"
            stroke="#4F702A"
            strokeWidth={2}
          />
          <circle cx={32} cy={1} r={3} fill="#C6E896" opacity={0.85} />
          <path d="M 38 7 Q 41 14 37 17" fill="none" stroke="#85B84B" strokeWidth={2.6} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

export const WetSockProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  dripping?: boolean;
  wrung?: boolean;
  t?: number;
}> = ({ x, y, scale = 1, rotation = 0, dripping = false, wrung = false, t = 0 }) => {
  const twist = wrung ? Math.sin(t * 14) * 3.5 : 0;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      data-prop="wet-sock"
      data-wrung={wrung ? 'true' : 'false'}
      data-sock-x={x.toFixed(1)}
      data-sock-y={y.toFixed(1)}
    >
      <g transform={`rotate(${rotation})`}>
        {wrung ? (
          <>
            {/* Twisted horizontal wet sock stretched cleanly between both gripping palms */}
            <path
              d={`M -34 -9 L -18 -10 Q -4 ${-3 + twist} 6 -7 Q 18 -11 30 -9 C 37 -7, 38 7, 30 10 C 20 13, 12 8, 4 ${5 - twist} Q -6 2 -18 10 L -34 9 Z`}
              fill="#7A8699"
              stroke={INK}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* Ribbed cuff band on left grip end */}
            <line x1={-28} y1={-8} x2={-28} y2={8} stroke="#B8C4D4" strokeWidth={3} strokeLinecap="round" />
            {/* Wringing spiral pinch creases in the center */}
            <path
              d={`M -6 ${-5 + twist * 0.4} Q 0 ${1 - twist * 0.4} 5 ${7 - twist * 0.4}`}
              fill="none"
              stroke="#4E5B6E"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <path
              d={`M 2 ${-6 + twist * 0.4} Q 7 0 11 ${6 - twist * 0.4}`}
              fill="none"
              stroke="#4E5B6E"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d="M -14 -24 L 6 -24 L 10 2 C 20 6, 26 12, 22 20 C 16 26, 2 22, -10 14 L -14 -24 Z"
              fill="#7A8699"
              stroke={INK}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <line x1={-12} y1={-18} x2={5} y2={-18} stroke="#B8C4D4" strokeWidth={3} />
          </>
        )}
      </g>
      {dripping ? (
        <g fill="#7FC5F0">
          {[0, 1, 2].map((i) => {
            const drop = ((t * 2.4 + i * 0.33) % 1) * 44;
            return (
              <ellipse
                key={i}
                cx={-8 + i * 8}
                cy={(wrung ? 14 : 24) + drop}
                rx={2.5}
                ry={4.5}
                opacity={1 - drop / 46}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

export const EarpieceProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  soundPulse?: number;
}> = ({ x, y, scale = 1, soundPulse = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} data-prop="earpiece">
    <ellipse cx={0} cy={7} rx={12} ry={4} fill="#08070D" opacity={0.35} />
    <path
      d="M -9 -2 C -9 -10, 4 -12, 9 -5 C 12 0, 8 7, 1 6 L -5 4 C -9 3, -9 1, -9 -2 Z"
      fill="#262A36"
      stroke={INK}
      strokeWidth={2.5}
    />
    {/* Tiny camera lens & cyan status dot */}
    <circle cx={3} cy={-3} r={3.2} fill="#141822" stroke="#53B8E8" strokeWidth={1.4} />
    <circle cx={-4} cy={0} r={1.8} fill="#6CE6FF" />
    {soundPulse > 0.05 ? (
      <g fill="none" stroke="#FFD66E" strokeWidth={2.6} strokeLinecap="round" opacity={clamp(soundPulse, 0, 1)}>
        <path d="M -16 -10 Q -24 -18 -14 -26" />
        <path d="M 14 -12 Q 24 -20 14 -30" />
        <path d="M -22 -18 Q -32 -28 -18 -38" opacity={0.65} />
        <path d="M 20 -20 Q 32 -30 18 -42" opacity={0.65} />
      </g>
    ) : null}
  </g>
);

export const BeetleProp: React.FC<{ x: number; y: number; scale?: number; t?: number }> = ({
  x,
  y,
  scale = 1,
  t = 0,
}) => {
  const wiggle = Math.sin(t * 28) * 5;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} data-prop="beetle">
      {[-12, 0, 12].map((lx, idx) => (
        <g key={lx} stroke={INK} strokeWidth={2.4} strokeLinecap="round">
          <line x1={lx} y1={-4} x2={lx - 8} y2={-16 + (idx % 2 ? wiggle : -wiggle) * 0.4} />
          <line x1={lx} y1={6} x2={lx + 8} y2={18 + (idx % 2 ? -wiggle : wiggle) * 0.4} />
        </g>
      ))}
      <ellipse cx={0} cy={0} rx={18} ry={12} fill="#362219" stroke={INK} strokeWidth={3} />
      <ellipse cx={-4} cy={-4} rx={8} ry={3.5} fill="#6D4935" opacity={0.65} />
      <circle cx={19} cy={0} r={7} fill="#251712" stroke={INK} strokeWidth={2.5} />
    </g>
  );
};

// ============================================================================
// 2. SHARED PREHISTORIC CREATURES (ARTHROPLEURA, TRICERATOPS, T. REX, MAMMOTHS)
// ============================================================================

export const GiantMillipede: React.FC<{
  x: number;
  groundY: number;
  scale?: number;
  facing?: 1 | -1;
  walkAmt?: number; // 0 = looks like a still mossy log; 1 = rows of undulating tiny legs moving!
  t?: number;
  carryingShoe?: boolean;
}> = ({ x, groundY, scale = 1, facing = 1, walkAmt = 0, t = 0, carryingShoe = false }) => {
  const segCount = 13;
  const segSpacing = 32;
  const liftY = walkAmt * 22;

  return (
    <g
      transform={`translate(${x}, ${groundY}) scale(${facing * scale}, ${scale})`}
      data-creature="giant-millipede"
    >
      {/* Grounded contact shadow */}
      <ellipse cx={0} cy={4} rx={235} ry={16} fill="#080B09" opacity={0.42} />

      {/* Rows of tiny legs moving in hypnotic waves! */}
      {walkAmt > 0.02 ? (
        <g data-prop="millipede-legs" opacity={clamp(walkAmt * 1.4, 0, 1)}>
          {Array.from({ length: 24 }, (_, i) => {
            const lx = -196 + i * 17;
            const wave = Math.sin(t * 14 - i * 0.58);
            const footY = -2 - Math.max(0, wave) * 14 * walkAmt;
            const kneeX = lx + Math.cos(t * 14 - i * 0.58) * 6 * walkAmt;
            return (
              <g key={i}>
                <path
                  d={`M ${lx} ${-liftY - 8} L ${kneeX} ${-liftY * 0.4} L ${lx + wave * 5} ${footY}`}
                  fill="none"
                  stroke="#362218"
                  strokeWidth={4.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={lx + wave * 5} cy={footY} r={2.2} fill={INK} />
              </g>
            );
          })}
        </g>
      ) : null}

      {/* Segmented chestnut-brown armored body (reads cleanly as a mossy log when still!) */}
      <g transform={`translate(0, ${-liftY})`}>
        {Array.from({ length: segCount }, (_, i) => {
          const sx = -192 + i * segSpacing;
          const waveY = walkAmt > 0.05 ? Math.sin(t * 9 - i * 0.45) * 3.5 * walkAmt : 0;
          const isEnd = i === 0 || i === segCount - 1;
          const h = isEnd ? 48 : 62;
          return (
            <g key={i} transform={`translate(${sx}, ${waveY})`}>
              <rect
                x={-22}
                y={-h}
                width={44}
                height={h}
                rx={18}
                fill={i % 2 === 0 ? '#6C4730' : '#5E3D28'}
                stroke={INK}
                strokeWidth={3.5}
              />
              {/* Bark / chitin highlight ridge */}
              <path
                d={`M -12 ${-h + 10} Q 0 ${-h + 4} 12 ${-h + 10}`}
                fill="none"
                stroke="#8E6346"
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={0.7}
              />
              {/* Subtle moss flecks so it genuinely sells as a forest log before moving */}
              {i % 3 === 1 ? (
                <ellipse cx={-4} cy={-h + 14} rx={9} ry={4} fill="#4D7344" opacity={0.75} />
              ) : null}
            </g>
          );
        })}

        {/* Antennae emerge only once it starts walking */}
        {walkAmt > 0.15 ? (
          <g stroke="#2F1D14" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={clamp(walkAmt, 0, 1)}>
            <path d="M 212 -36 Q 238 -52 252 -42" />
            <path d="M 212 -24 Q 238 -28 248 -14" />
          </g>
        ) : null}

        {/* Blue sneaker riding on its back during the chase! */}
        {carryingShoe ? (
          <BlueSneakerProp x={34} y={-74} scale={0.95} rotation={-8 + Math.sin(t * 10) * 4} wet looseLace />
        ) : null}
      </g>
    </g>
  );
};

export const Triceratops2D: React.FC<{
  x: number;
  groundY: number;
  scale?: number;
  facing?: 1 | -1;
  blinkAmt?: number; // 0 = open, 1 = closed blink
  headNod?: number; // degrees
  startled?: boolean;
  hornSnagged?: boolean;
  branchSnapProgress?: number; // 0 = intact taut branch; >0 = visibly cracks & snaps apart!
  dropletProgress?: number; // 0..1 water drop falling toward eye
}> = ({
  x,
  groundY,
  scale = 1,
  facing = -1,
  blinkAmt = 0,
  headNod = 0,
  startled = false,
  hornSnagged = false,
  branchSnapProgress = 0,
  dropletProgress = -1,
}) => {
  const b = clamp(blinkAmt, 0, 1);
  const snp = clamp(branchSnapProgress, 0, 1);
  return (
    <g
      transform={`translate(${x}, ${groundY}) scale(${facing * scale}, ${scale})`}
      data-creature="triceratops"
    >
      <ellipse cx={0} cy={6} rx={190} ry={22} fill="#0A100D" opacity={0.35} />

      {/* Far legs */}
      <rect x={-110} y={-105} width={46} height={105} rx={16} fill="#4A5D41" stroke={INK} strokeWidth={4} />
      <rect x={42} y={-100} width={44} height={100} rx={16} fill="#4A5D41" stroke={INK} strokeWidth={4} />

      {/* Tail */}
      <path
        d="M -140 -142 Q -225 -132 -268 -95 Q -218 -88 -136 -104 Z"
        fill="#5D7450"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />

      {/* Rounded herbivore body */}
      <ellipse cx={-18} cy={-148} rx={145} ry={82} fill="#6A825B" stroke={INK} strokeWidth={4.5} />
      <path
        d="M -132 -124 Q -20 -90 95 -126"
        fill="none"
        stroke="#526846"
        strokeWidth={14}
        strokeLinecap="round"
        opacity={0.5}
      />

      {/* Near legs */}
      <rect x={-90} y={-102} width={50} height={102} rx={16} fill="#627954" stroke={INK} strokeWidth={4} />
      <rect x={54} y={-98} width={48} height={98} rx={16} fill="#627954" stroke={INK} strokeWidth={4} />

      {/* Head, Frill & 3 Horns */}
      <g transform={`translate(116, -158) rotate(${headNod + (startled ? -20 : 0)})`}>
        {/* Scalloped bony frill */}
        <path
          d="M -28 -78 C -46 -40, -40 16, -8 42 L 22 22 L 12 -64 Z"
          fill="#5B714E"
          stroke={INK}
          strokeWidth={4.5}
        />
        <path
          d="M -26 -64 C -36 -32, -32 8, -10 30"
          fill="none"
          stroke="#9BB08A"
          strokeWidth={5}
          strokeDasharray="10 10"
          strokeLinecap="round"
        />

        {/* Head & Beak */}
        <path
          d="M -10 -42 C 36 -54, 92 -30, 114 4 C 118 18, 102 34, 72 34 L 4 28 Z"
          fill="#6A825B"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />

        {/* Three Cream Horns */}
        <path d="M 8 -40 L 82 -106 L 34 -24 Z" fill="#EDE4CE" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M -2 -34 L 58 -92 L 20 -20 Z" fill="#DCD2BA" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M 88 -12 L 116 -36 L 102 0 Z" fill="#EDE4CE" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />

        {/* Expressive Eye with Blink & Water Splash */}
        <g transform="translate(46, -10)">
          <circle cx={0} cy={0} r={11} fill="#F8F4EA" stroke={INK} strokeWidth={3} />
          <circle cx={3} cy={0} r={5.5} fill={INK} />
          <circle cx={4.5} cy={-2} r={2} fill="#FFFFFF" />
          {/* Blinking eyelid */}
          {b > 0.05 ? (
            <path
              d={`M -12 ${-12 + b * 12} Q 0 ${-12 + b * 24} 12 ${-12 + b * 12} L 12 -13 L -12 -13 Z`}
              fill="#5D7450"
              stroke={INK}
              strokeWidth={2.6}
            />
          ) : null}
          {/* Water droplet hitting eye + mini impact splash! */}
          {dropletProgress >= 0 && dropletProgress <= 1 ? (
            <g>
              <ellipse
                cx={0}
                cy={lerp(-78, -2, dropletProgress)}
                rx={4.5}
                ry={7}
                fill="#8AD4F8"
                stroke="#2D6E96"
                strokeWidth={1.8}
              />
              {dropletProgress > 0.85 ? (
                <g stroke="#B8E9FF" strokeWidth={2.4} strokeLinecap="round">
                  <line x1={-6} y1={-4} x2={-15} y2={-12} />
                  <line x1={6} y1={-4} x2={15} y2={-12} />
                  <line x1={0} y1={-7} x2={0} y2={-16} />
                </g>
              ) : null}
            </g>
          ) : null}
        </g>

        {/* Snagged branch that bends taut then VISIBLY SNAPS IN TWO! */}
        {hornSnagged ? (
          <g transform="translate(66, -86) rotate(14)" data-prop="snagged-branch">
            {snp < 0.08 ? (
              <g>
                <path d="M -42 12 Q 12 -18 68 -24" fill="none" stroke="#5B3D26" strokeWidth={9} strokeLinecap="round" />
                <ellipse cx={48} cy={-20} rx={20} ry={10} fill="#3E7241" stroke={INK} strokeWidth={2.5} />
              </g>
            ) : (
              <g>
                {/* Left half remaining on horn */}
                <path
                  d={`M -42 12 L ${-4 - snp * 8} ${-4 - snp * 10}`}
                  stroke="#5B3D26"
                  strokeWidth={9}
                  strokeLinecap="round"
                />
                {/* Right half flying off cleanly after snap! */}
                <g transform={`translate(${14 + snp * 65}, ${-10 - snp * 26}) rotate(${snp * 42})`}>
                  <line x1={0} y1={0} x2={52} y2={-14} stroke="#5B3D26" strokeWidth={9} strokeLinecap="round" />
                  <ellipse cx={36} cy={-12} rx={18} ry={9} fill="#3E7241" stroke={INK} strokeWidth={2.5} />
                </g>
                {/* Flying wood splinters */}
                <g stroke="#D9B684" strokeWidth={3.5} strokeLinecap="round" opacity={1 - snp * 0.7}>
                  <line x1={0} y1={-8} x2={-12 - snp * 30} y2={-28 - snp * 28} />
                  <line x1={8} y1={-12} x2={24 + snp * 38} y2={-34 - snp * 20} />
                  <line x1={4} y1={4} x2={16 + snp * 28} y2={22 + snp * 22} />
                </g>
              </g>
            )}
          </g>
        ) : null}
      </g>
    </g>
  );
};

export const TRex2D: React.FC<{
  x: number;
  groundY: number;
  scale?: number;
  facing?: 1 | -1;
  headRaise?: number; // 0 = low log-like resting pose across bank; 1 = towering alert T. rex!
  stridePhase?: number;
  headTurn?: number; // degrees
  inWater?: boolean;
}> = ({
  x,
  groundY,
  scale = 1,
  facing = -1,
  headRaise = 1,
  stridePhase = 0,
  headTurn = 0,
  inWater = false,
}) => {
  const hr = clamp(headRaise, 0, 1);
  const s = Math.sin(stridePhase);
  return (
    <g
      transform={`translate(${x}, ${groundY}) scale(${facing * scale}, ${scale})`}
      data-creature="trex-full"
    >
      <ellipse cx={0} cy={6} rx={165} ry={22} fill="#080B0D" opacity={0.34} />

      {/* Powerful Legs */}
      <g transform={`rotate(${s * 14}, -16, -155)`}>
        <path d="M -38 -170 L -64 -82 L -20 -82 L -10 -170 Z" fill="#414A3D" stroke={INK} strokeWidth={4.5} />
        <path d="M -52 -84 L -56 0 L -8 0 L -24 -84 Z" fill="#414A3D" stroke={INK} strokeWidth={4.5} />
      </g>
      <g transform={`rotate(${-s * 14}, 24, -155)`}>
        <path d="M 4 -170 L -14 -82 L 32 -82 L 42 -170 Z" fill="#515D4B" stroke={INK} strokeWidth={4.5} />
        <path d="M -2 -84 L -4 0 L 44 0 L 28 -84 Z" fill="#515D4B" stroke={INK} strokeWidth={4.5} />
      </g>

      {/* Heavy Counterbalance Tail & Torso */}
      <g transform={`rotate(${lerp(24, 0, hr)}, 0, -175)`}>
        <path
          d="M -68 -206 C -168 -194, -278 -164, -342 -140 C -268 -118, -162 -128, -56 -142 Z"
          fill="#55614F"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <ellipse cx={-6} cy={-188} rx={96} ry={62} fill="#5C6855" stroke={INK} strokeWidth={4.5} />
        {/* Tiny signature T. rex arms */}
        <path d="M 64 -172 L 92 -156 L 84 -144" fill="none" stroke="#424D3D" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />

        {/* Neck & Massive Jawed Head */}
        <g transform={`translate(76, -228) rotate(${lerp(32, headTurn, hr)})`}>
          <path
            d="M -26 24 C -10 -36, 26 -72, 74 -72 L 154 -56 C 162 -40, 152 -20, 128 -18 L 62 -18 L 128 -2 C 122 14, 96 22, 54 18 L 12 34 Z"
            fill="#5C6855"
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Teeth silhouette */}
          <path d="M 88 -18 L 95 -8 L 103 -18 L 111 -9 L 119 -18 L 127 -10 L 135 -18" fill="#F2EBD9" stroke={INK} strokeWidth={2} />
          {/* Piercing amber predator eye */}
          <circle cx={68} cy={-48} r={9} fill="#F2B83D" stroke={INK} strokeWidth={2.8} />
          <circle cx={70} cy={-48} r={4} fill={INK} />
          {/* Nostril */}
          <ellipse cx={136} cy={-44} rx={6} ry={4} fill="#1A1E18" />
        </g>
      </g>

      {/* Dynamic water splash arcs & expanding ripples around wading feet! */}
      {inWater ? (
        <g data-prop="trex-wade-ripples">
          <g fill="none" stroke="#D9F2FA" strokeWidth={4} opacity={0.85}>
            <ellipse cx={-28} cy={0} rx={56 + Math.abs(s) * 34} ry={13 + Math.abs(s) * 5} />
            <ellipse cx={22} cy={4} rx={62 + Math.abs(s) * 30} ry={14 + Math.abs(s) * 5} />
            <ellipse cx={-4} cy={6} rx={98 + Math.abs(s) * 42} ry={20} opacity={0.45} strokeWidth={3} />
          </g>
          {/* Active splash spray droplets */}
          <g fill="#E3F8FF" opacity={0.9}>
            <ellipse cx={-66 - Math.abs(s) * 18} cy={-18 - Math.abs(s) * 24} rx={7} ry={4} />
            <ellipse cx={64 + Math.abs(s) * 20} cy={-22 - Math.abs(s) * 20} rx={6} ry={3.5} />
            <circle cx={-12} cy={-30 - Math.abs(s) * 18} r={5} />
            <circle cx={38} cy={-26 - Math.abs(s) * 22} r={4.5} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

/**
 * Iconic Overhead T. rex Snout Close-Up (used in X01 Thumbnail Cold Open & X09 Shoelace/SNEEZE Climax!).
 * Descends cleanly from the top of the frame right over the blue sneaker & Hero's crouched head.
 */
export const TRexSnoutCU: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  inhaleAmt?: number; // 0..1 nostril flare
  sneezeAmt?: number; // 0..1 explosive comedic sneeze blast!
}> = ({ x, y, scale = 1, rotation = 0, inhaleAmt = 0, sneezeAmt = 0 }) => {
  const inh = clamp(inhaleAmt, 0, 1);
  const snz = clamp(sneezeAmt, 0, 1);

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation - snz * 16}) scale(${scale})`}
      data-creature="trex-snout-cu"
    >
      {/* Massive dark-olive snout descending from top-right */}
      <path
        d="M 480 -380
           C 340 -260, 160 -195, -60 -145
           C -175 -118, -245 -56, -240 24
           C -236 86, -172 122, -74 114
           L 120 88
           C 260 66, 390 12, 520 -68 Z"
        fill="#576550"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Upper ridge highlight & scaly creases */}
      <path
        d="M 380 -290 C 210 -205, 45 -158, -110 -120 C -170 -105, -210 -70, -216 -24"
        fill="none"
        stroke="#74846B"
        strokeWidth={16}
        strokeLinecap="round"
        opacity={0.65}
      />
      <path d="M 40 -95 Q 25 -45 45 -5" fill="none" stroke="#3D4838" strokeWidth={5} strokeLinecap="round" />
      <path d="M 120 -115 Q 108 -60 128 -16" fill="none" stroke="#3D4838" strokeWidth={5} strokeLinecap="round" />

      {/* Lower jaw & jagged cream teeth peek */}
      <path
        d="M -182 96 L -162 134 L -140 94 L -116 138 L -90 92 L -64 134 L -38 88 L -10 126 L 18 82"
        fill="#F4EEDB"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />

      {/* Big Flaring Nostril (exact target for the loose blue shoelace!) */}
      <g transform={`translate(-162, 16) scale(${1 + inh * 0.28 + snz * 0.35})`} data-prop="trex-nostril">
        <ellipse cx={0} cy={0} rx={26} ry={17} fill="#394435" stroke={INK} strokeWidth={4} />
        <ellipse cx={-3} cy={2} rx={18} ry={11} fill="#161A15" />
      </g>

      {/* Predator Amber Eye peeking higher up the snout */}
      <g transform="translate(154, -92)">
        <ellipse cx={0} cy={0} rx={36} ry={snz > 0.1 ? 8 : 26} fill="#F2B83D" stroke={INK} strokeWidth={4.5} />
        {snz <= 0.1 ? <ellipse cx={-8} cy={2} rx={11} ry={16} fill={INK} /> : null}
        {/* Scrunched brow during inhale/sneeze */}
        <path
          d={`M -44 ${-26 + inh * 10 + snz * 16} Q 0 ${-40 + snz * 26} 44 ${-22 + inh * 8}`}
          fill="none"
          stroke={INK}
          strokeWidth={7}
          strokeLinecap="round"
        />
      </g>

      {/* Warm breath / inhale air-suction lines into nostril (visibly ruffles shoelace!) */}
      {inh > 0.12 && snz < 0.1 ? (
        <g data-prop="trex-breath-waves">
          <g stroke="#EBF6FF" strokeWidth={4.5} strokeLinecap="round" opacity={inh * 0.82}>
            <path d="M -230 92 Q -204 58 -176 30" fill="none" />
            <path d="M -195 122 Q -178 82 -164 36" fill="none" />
            <path d="M -268 48 Q -224 36 -188 22" fill="none" />
          </g>
          {/* Soft breath mist puff hovering toward blue sneaker */}
          <ellipse cx={-205} cy={78} rx={38 * inh} ry={16 * inh} fill="#E6F4FA" opacity={inh * 0.32} />
          <ellipse cx={-232} cy={112} rx={26 * inh} ry={12 * inh} fill="#E6F4FA" opacity={inh * 0.24} />
        </g>
      ) : null}

      {/* Explosive SNEEZE blast waves & green-white mist! */}
      {snz > 0.05 ? (
        <g transform="translate(-172, 26)" opacity={clamp(snz * 1.2, 0, 1)} data-prop="sneeze-blast">
          <path
            d={`M 0 0 L ${-260 * snz} ${160 * snz} L ${-140 * snz} ${260 * snz} Z`}
            fill="#E3F2C8"
            opacity={0.62}
          />
          <g stroke="#F7FCEB" strokeWidth={7} strokeLinecap="round">
            <line x1={-20} y1={18} x2={-280 * snz} y2={130 * snz} />
            <line x1={-12} y1={34} x2={-240 * snz} y2={220 * snz} />
            <line x1={-30} y1={6} x2={-300 * snz} y2={62 * snz} />
          </g>
          {/* Flying snot droplets */}
          <circle cx={-120 * snz} cy={95 * snz} r={10} fill="#97C95B" stroke="#4F702A" strokeWidth={2} />
          <circle cx={-195 * snz} cy={145 * snz} r={7} fill="#97C95B" stroke="#4F702A" strokeWidth={2} />
          <circle cx={-95 * snz} cy={165 * snz} r={6} fill="#B8E07E" />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Canonical World-Scale Articulated T. rex (`WORLD_SCALE`: 206 px/m).
 *
 * Calibrated directly against `RedElevatorDoor` (2.25m = 465px) and adult `Actor` (1.75m = 360px):
 * - Skull length: 1.48m (~305px) | Skull depth: 0.72m (~148px)
 * - Hip height: 3.85m (~793px)  | Neck thickness: 0.64m (~132px)
 *
 * Shares the EXACT same skull geometry across `head-neck-descend` (close medium framing)
 * and `full-wide-check` (wide scale proof framing) so creature proportions never jump between shots.
 */
export const TREX_CANONICAL_SKULL_PX = Math.round(metersToPx(WORLD_SCALE.CANONICAL_M.trexSkullLength)); // 305px
export const TREX_CANONICAL_SKULL_DEPTH_PX = Math.round(metersToPx(WORLD_SCALE.CANONICAL_M.trexSkullDepth)); // 148px

const TRexCanonicalSkull: React.FC<{
  inhaleAmt: number;
  jawOpen?: number;
  eyeFocusY?: number;
  sneezeAmt?: number;
}> = ({ inhaleAmt, jawOpen = 0, eyeFocusY = 3, sneezeAmt = 0 }) => {
  const inh = clamp(inhaleAmt, 0, 1);
  const snz = clamp(sneezeAmt, 0, 1);
  const jaw = clamp(Math.max(jawOpen, snz * 0.85), 0, 1);
  const nostrilScale = 1 + inh * 0.24 + snz * 0.34;

  return (
    <g
      data-prop="trex-canonical-skull"
      data-skull-px={TREX_CANONICAL_SKULL_PX}
      data-skull-depth-px={TREX_CANONICAL_SKULL_DEPTH_PX}
    >
      {/* Lower jaw (pivots cleanly around rear hinge (-18, 22)) */}
      <g transform={`rotate(${-jaw * 16}, -18, 22)`}>
        <path
          d="M 12 24
             L -26 56
             C -88 70, -172 68, -242 52
             C -264 46, -270 32, -254 24
             L -62 18 Z"
          fill="#4A5744"
          stroke={INK}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        {/* Lower teeth subtle hints */}
        <path
          d="M -230 26 L -222 16 L -212 25 L -198 16 L -186 24 L -172 17 L -160 23"
          fill="#EFE7D2"
          stroke={INK}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </g>

      {/* Main Upper Cranium & Snout: x from +22 (occiput) to -283 (snout tip) = 305px (1.48m) */}
      <path
        d="M 22 -46
           C -8 -74, -56 -78, -98 -64
           C -142 -58, -206 -52, -256 -32
           C -280 -22, -288 4, -274 22
           C -262 34, -214 38, -148 34
           L -56 30
           C -10 30, 18 16, 26 -14 Z"
        fill="#596752"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />

      {/* Top sunlit ridge & anatomical brow crest */}
      <path
        d="M 6 -52 C -34 -68, -76 -66, -112 -55 C -160 -48, -216 -42, -254 -24"
        fill="none"
        stroke="#77886E"
        strokeWidth={9}
        strokeLinecap="round"
        opacity={0.72}
      />
      {/* Snout scale creases & cheek musculature */}
      <path d="M -132 -42 Q -140 -14 -128 14" fill="none" stroke="#3F4B3A" strokeWidth={3.2} strokeLinecap="round" opacity={0.78} />
      <path d="M -182 -34 Q -188 -10 -178 14" fill="none" stroke="#3F4B3A" strokeWidth={3} strokeLinecap="round" opacity={0.72} />
      <path d="M -42 -12 C -26 6, -4 14, 14 8" fill="none" stroke="#3B4636" strokeWidth={3.4} strokeLinecap="round" opacity={0.75} />

      {/* Upper Teeth along mouth seam */}
      <path
        d="M -258 26 L -249 42 L -238 28 L -226 45 L -214 29 L -200 44 L -188 29 L -173 43 L -160 28 L -145 41 L -132 27 L -118 37 L -106 27"
        fill="#F4EEDB"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />

      {/* Proportional Amber Predator Eye (rx=14, ry=11) with vertical slit pupil */}
      <g transform="translate(-58, -32)" data-prop="trex-eye">
        <path
          d="M -20 -13 Q -2 -22 18 -11"
          fill="none"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <ellipse cx={0} cy={0} rx={14} ry={11} fill="#F2B83D" stroke={INK} strokeWidth={3.2} />
        <ellipse cx={-3} cy={eyeFocusY * 0.4} rx={4.2} ry={8.8} fill={INK} />
        <circle cx={-6} cy={-3.5} r={2.2} fill="#FFF9E6" />
      </g>

      {/* Proportional Nostril (rx=11.5, ry=6.8) that flares smoothly during sniff */}
      <g transform={`translate(-242, -10) scale(${nostrilScale})`} data-prop="trex-nostril">
        <ellipse cx={0} cy={0} rx={11.5} ry={6.8} fill="#394435" stroke={INK} strokeWidth={2.8} />
        <ellipse cx={-1.5} cy={0.8} rx={7.4} ry={4.2} fill="#141813" />
      </g>

      {/* Directional Close-Range Sniff Airflow Streamlines (pulled right into the nostril!) */}
      {inh > 0.08 ? (
        <g data-prop="trex-breath-waves" opacity={clamp(inh * 1.05, 0, 0.92)}>
          <g fill="none" stroke="#E8F6FF" strokeWidth={3.2} strokeLinecap="round">
            <path d={`M ${-296 - inh * 14} 58 Q -270 28 -248 -2`} />
            <path d={`M ${-266 - inh * 8} 82 Q -254 44 -244 2`} />
            <path d={`M ${-324 - inh * 16} 24 Q -286 14 -254 -5`} opacity={0.78} />
          </g>
          <ellipse cx={-278} cy={38} rx={22 * inh} ry={10 * inh} fill="#E4F4FA" opacity={inh * 0.28} />
        </g>
      ) : null}
      {/* Explosive Sneeze Blast Plume & Green Dino Mist (X09 Climax!) */}
      {snz > 0.05 ? (
        <g data-prop="sneeze-blast" opacity={clamp(snz * 1.25, 0, 1)}>
          <path
            d={`M -252 -4 L ${-435 - snz * 210} ${-38 - snz * 24} Q ${-475 - snz * 230} ${35 + snz * 48} ${-430 - snz * 210} ${116 + snz * 74} Z`}
            fill="#DDF2CC"
            opacity={0.34 * (1 - snz * 0.28)}
          />
          <g fill="none" stroke="#D9F5BE" strokeWidth={5.5} strokeLinecap="round">
            <path d={`M -252 -4 Q ${-330 - snz * 140} ${12 + snz * 32} ${-410 - snz * 220} ${42 + snz * 78}`} />
            <path d={`M -258 4 Q ${-340 - snz * 165} ${38 + snz * 56} ${-435 - snz * 245} ${88 + snz * 96}`} stroke="#FFFFFF" strokeWidth={6.5} />
            <path d={`M -248 -12 Q ${-325 - snz * 125} ${-26 - snz * 16} ${-395 - snz * 190} ${-14 + snz * 26}`} />
          </g>
          <ellipse
            cx={-345 - snz * 95}
            cy={38 + snz * 34}
            rx={44 + snz * 74}
            ry={24 + snz * 38}
            fill="#A6D96B"
            opacity={0.44 * (1 - snz * 0.35)}
          />
          <circle cx={-320 - snz * 110} cy={62 + snz * 42} r={8.5} fill="#97C95B" stroke="#4F702A" strokeWidth={2} />
          <circle cx={-385 - snz * 145} cy={95 + snz * 55} r={6.5} fill="#97C95B" stroke="#4F702A" strokeWidth={1.8} />
          <circle cx={-295 - snz * 85} cy={92 + snz * 48} r={5.5} fill="#C6EB8F" />
        </g>
      ) : null}
    </g>
  );
};

export interface TRexArticulatedProps {
  /** 'head-neck-descend' = close-medium framing for X01; 'full-wide-check' = complete grounded body for Scale Proof / Wading */
  mode?: 'head-neck-descend' | 'full-wide-check';
  /** Grounded hip X anchor (world coordinate, standing right of the door) */
  groundX: number;
  /** Shared ground plane Y (e.g. 895 on riverbank) */
  groundY: number;
  /** 0 = head poised high/alert; 1 = head lowered down right over blue sneaker */
  descendAmt?: number;
  /** 0..1 close-range sniff inhale envelope (drives nostril flare + airflow streamlines) */
  inhaleAmt?: number;
  /** 0..1 explosive comedic sneeze blast (X09 climax) */
  sneezeAmt?: number;
  /** Subtle breathing/bobbing time in seconds */
  t?: number;
  /** Perspective scale modifier from plane depth (default 1.0 = canonical 206 px/m) */
  perspectiveScale?: number;
  /** Optional facing direction: -1 faces left (default), +1 faces right */
  facing?: 1 | -1;
  /** Optional walking stride phase in radians (drives hind legs in X07 river crossing) */
  stridePhase?: number;
  /** Optional wading river splash rings & spray around 3-toed feet */
  inWater?: boolean;
  /** Optional extra head pitch/turn degrees (e.g. watching horn in X08 or whipping head in X09) */
  headPitchOffset?: number;
  /** Optional world-space target X/Y to guide head descent smoothly */
  targetPos?: { x: number; y: number };
}

export const TRexArticulated: React.FC<TRexArticulatedProps> = ({
  mode = 'head-neck-descend',
  groundX,
  groundY,
  descendAmt = 1,
  inhaleAmt = 0,
  sneezeAmt = 0,
  t = 0,
  perspectiveScale = 1,
  facing = -1,
  stridePhase = 0,
  inWater = false,
  headPitchOffset = 0,
  targetPos = { x: 1230, y: 874 },
}) => {
  const d = clamp(descendAmt, 0, 1);
  const inh = clamp(inhaleAmt, 0, 1);
  const snz = clamp(sneezeAmt, 0, 1);
  const s = perspectiveScale;
  const breathY = Math.sin(t * 2.8) * 5 * s;
  const strideOsc = stridePhase !== 0 ? Math.sin(stridePhase) : 0;

  // Canonical theropod anatomy at 206 px/m:
  // When a T. rex leans down to sniff a shoe on the ground, its entire heavy torso & tail
  // pitch forward ~28° around the massive hip socket so its thick muscular short S-neck
  // lowers the canonical 305px (1.48m) skull smoothly over the blue sneaker (never a long sauropod pipe!).
  const hipWorldX = groundX;
  const hipWorldY = groundY - metersToPx(WORLD_SCALE.CANONICAL_M.trexHipHeight * 0.62, s); // crouched feeding hip (~492px above ground)

  // Torso pitches forward/downward around hip (facing LEFT => negative angle pitches front downward!)
  const torsoPitchDeg = lerp(5, -21, d);
  const pitchRad = (torsoPitchDeg * Math.PI) / 180;
  // Exact world coordinates of front chest/neck root (-218*s, -8*s in torso space) after torso pitch
  const chestLocalX = -218 * s;
  const chestLocalY = -8 * s;
  const shoulderX = hipWorldX + (chestLocalX * Math.cos(pitchRad) - chestLocalY * Math.sin(pitchRad));
  const shoulderY = hipWorldY + (chestLocalX * Math.sin(pitchRad) + chestLocalY * Math.cos(pitchRad)) + breathY * 0.6;

  // World position for iconic tiny 2-clawed T. rex forelimb on lower front chest
  const armLocalX = -195 * s;
  const armLocalY = 58 * s;
  const armRootX = hipWorldX + (armLocalX * Math.cos(pitchRad) - armLocalY * Math.sin(pitchRad));
  const armRootY = hipWorldY + (armLocalX * Math.sin(pitchRad) + armLocalY * Math.cos(pitchRad)) + breathY * 0.6;

  // Head pivot descends smoothly from upper-right down to hover right above the blue sneaker target
  const highHeadX = shoulderX - 90 * s;
  const highHeadY = shoulderY - 250 * s;
  const lowHeadX = targetPos.x + 258 * s; // snout tip (-283 * s) aligns directly over targetPos.x!
  const lowHeadY = targetPos.y - 98 * s + breathY - inh * 6 * s - snz * 26 * s;

  const headX = lerp(highHeadX, lowHeadX, d);
  const headY = lerp(highHeadY, lowHeadY, d);
  const headRot = lerp(-4, -19, d) + Math.sin(t * 2.2) * 1.4 - inh * 3.5 + snz * 18 + headPitchOffset;

  // Short, thick, tapered muscular T. rex neck connecting pitched chest seamlessly into skull occiput (no pinch!)
  const neckTopCtrlX = lerp(shoulderX, headX, 0.48) - 48 * s;
  const neckTopCtrlY = lerp(shoulderY, headY, 0.45) - 36 * s;
  const neckBotCtrlX = lerp(shoulderX, headX, 0.55) + 46 * s;
  const neckBotCtrlY = lerp(shoulderY, headY, 0.55) + 28 * s;

  const flipTransform =
    facing === 1 ? `translate(${groundX}, 0) scale(-1, 1) translate(${-groundX}, 0)` : undefined;

  return (
    <g
      transform={flipTransform}
      data-creature="trex-articulated"
      data-trex-mode={mode}
      data-scale-px-per-m={WORLD_SCALE.PX_PER_METER}
      data-skull-px={Math.round(TREX_CANONICAL_SKULL_PX * s)}
    >
      {/* Grounded contact & looming cast shadow under T. rex head/body */}
      {d > 0.08 ? (
        <ContactShadow
          x={lerp(groundX - 120 * s, targetPos.x + 80 * s, d)}
          groundY={groundY + 2}
          rx={lerp(130 * s, 210 * s, d)}
          ry={20 * s}
          lightDirX={-0.45}
          castLength={72 * s * d}
          opacity={0.28 * d}
          fill="#0C130F"
        />
      ) : null}

      {/* Full grounded theropod body rendered consistently in BOTH medium X01 & Wide Scale Proof (never a floating torso edge!) */}
      <g
        data-prop={mode === 'full-wide-check' ? 'trex-full-body' : 'trex-shoulder-edge'}
        opacity={mode === 'full-wide-check' ? 1 : clamp(d * 1.45, 0, 1)}
      >
        {/* Heavy ground contact shadow beneath 3-toed hind feet */}
        <ContactShadow x={hipWorldX + 8 * s} groundY={groundY + 4} rx={220 * s} ry={24 * s} opacity={0.38} />

        {/* Far Hind Leg — muscular angled theropod thigh -> backward knee -> shin -> 3-toed foot */}
        <g
          transform={strideOsc !== 0 ? `rotate(${strideOsc * 11}, ${hipWorldX - 24 * s}, ${hipWorldY})` : undefined}
          fill="#414C3D"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        >
          <path
            d={`M ${hipWorldX - 42 * s} ${hipWorldY - 12 * s}
                C ${hipWorldX - 110 * s} ${hipWorldY + 55 * s}, ${hipWorldX - 122 * s} ${groundY - 210 * s}, ${hipWorldX - 82 * s} ${groundY - 190 * s}
                L ${hipWorldX - 24 * s} ${groundY - 208 * s}
                C ${hipWorldX + 6 * s} ${hipWorldY + 60 * s}, ${hipWorldX + 26 * s} ${hipWorldY + 12 * s}, ${hipWorldX + 18 * s} ${hipWorldY - 18 * s} Z`}
          />
          <path
            d={`M ${hipWorldX - 88 * s} ${groundY - 196 * s}
                L ${hipWorldX - 38 * s} ${groundY - 94 * s}
                L ${hipWorldX - 84 * s} ${groundY - 8 * s}
                L ${hipWorldX - 122 * s} ${groundY}
                L ${hipWorldX - 32 * s} ${groundY}
                L ${hipWorldX + 2 * s} ${groundY - 94 * s}
                L ${hipWorldX - 30 * s} ${groundY - 204 * s} Z`}
          />
        </g>

        {/* Pitched Heavy Counterbalance Tail & Muscular Theropod Torso */}
        <g transform={`rotate(${torsoPitchDeg}, ${hipWorldX}, ${hipWorldY})`}>
          {/* Muscular tapering counterbalance tail */}
          <path
            d={`M ${hipWorldX + 60 * s} ${hipWorldY - 86 * s}
                C ${hipWorldX + 240 * s} ${hipWorldY - 94 * s}, ${hipWorldX + 465 * s} ${hipWorldY - 52 * s}, ${hipWorldX + 665 * s} ${hipWorldY - 20 * s}
                C ${hipWorldX + 470 * s} ${hipWorldY + 20 * s}, ${hipWorldX + 245 * s} ${hipWorldY + 34 * s}, ${hipWorldX + 48 * s} ${hipWorldY + 42 * s} Z`}
            fill="#525F4C"
            stroke={INK}
            strokeWidth={4.8}
            strokeLinejoin="round"
          />
          {/* Deep muscular T. rex ribcage & dorsal spine arch */}
          <path
            d={`M ${hipWorldX + 78 * s} ${hipWorldY - 82 * s}
                C ${hipWorldX - 10 * s} ${hipWorldY - 128 * s}, ${hipWorldX - 155 * s} ${hipWorldY - 124 * s}, ${hipWorldX - 242 * s} ${hipWorldY - 64 * s}
                C ${hipWorldX - 292 * s} ${hipWorldY - 20 * s}, ${hipWorldX - 282 * s} ${hipWorldY + 72 * s}, ${hipWorldX - 185 * s} ${hipWorldY + 96 * s}
                C ${hipWorldX - 88 * s} ${hipWorldY + 116 * s}, ${hipWorldX + 35 * s} ${hipWorldY + 86 * s}, ${hipWorldX + 78 * s} ${hipWorldY + 36 * s} Z`}
            fill="#586651"
            stroke={INK}
            strokeWidth={4.8}
            strokeLinejoin="round"
          />
          {/* Dorsal sunlit highlight & belly shadow */}
          <path
            d={`M ${hipWorldX + 52 * s} ${hipWorldY - 78 * s} Q ${hipWorldX - 95 * s} ${hipWorldY - 116 * s} ${hipWorldX - 218 * s} ${hipWorldY - 58 * s}`}
            fill="none"
            stroke="#75866C"
            strokeWidth={14 * s}
            strokeLinecap="round"
            opacity={0.56}
          />
          <path
            d={`M ${hipWorldX - 210 * s} ${hipWorldY + 72 * s} Q ${hipWorldX - 75 * s} ${hipWorldY + 104 * s} ${hipWorldX + 48 * s} ${hipWorldY + 46 * s}`}
            fill="none"
            stroke="#414C3D"
            strokeWidth={20 * s}
            strokeLinecap="round"
            opacity={0.62}
          />
        </g>

        {/* Near Hind Leg — massive muscular drumstick thigh + angled ankle + 3-toed clawed foot */}
        <g
          transform={strideOsc !== 0 ? `rotate(${-strideOsc * 11}, ${hipWorldX + 16 * s}, ${hipWorldY})` : undefined}
        >
          <g fill="#53604D" stroke={INK} strokeWidth={4.8} strokeLinejoin="round">
            <path
              d={`M ${hipWorldX - 10 * s} ${hipWorldY - 26 * s}
                  C ${hipWorldX - 72 * s} ${hipWorldY + 48 * s}, ${hipWorldX - 78 * s} ${groundY - 210 * s}, ${hipWorldX - 32 * s} ${groundY - 190 * s}
                  L ${hipWorldX + 32 * s} ${groundY - 208 * s}
                  C ${hipWorldX + 70 * s} ${hipWorldY + 56 * s}, ${hipWorldX + 74 * s} ${hipWorldY + 6 * s}, ${hipWorldX + 54 * s} ${hipWorldY - 26 * s} Z`}
            />
            <path
              d={`M ${hipWorldX - 36 * s} ${groundY - 196 * s}
                  L ${hipWorldX + 20 * s} ${groundY - 92 * s}
                  L ${hipWorldX - 24 * s} ${groundY - 8 * s}
                  L ${hipWorldX - 68 * s} ${groundY}
                  L ${hipWorldX + 36 * s} ${groundY}
                  L ${hipWorldX + 64 * s} ${groundY - 94 * s}
                  L ${hipWorldX + 26 * s} ${groundY - 204 * s} Z`}
            />
          </g>
          {/* Three pale claws on near foot */}
          <path
            d={`M ${hipWorldX - 66 * s} ${groundY - 4 * s} L ${hipWorldX - 82 * s} ${groundY + 1 * s}
                M ${hipWorldX - 46 * s} ${groundY - 2 * s} L ${hipWorldX - 60 * s} ${groundY + 3 * s}
                M ${hipWorldX - 22 * s} ${groundY - 2 * s} L ${hipWorldX - 34 * s} ${groundY + 3 * s}`}
            stroke="#EDE6D3"
            strokeWidth={5 * s}
            strokeLinecap="round"
          />
        </g>

        {/* Active river wading splash arcs & expanding ripples when crossing shallow water (X07)! */}
        {inWater ? (
          <g data-prop="trex-wade-ripples" transform={`translate(${hipWorldX - 24 * s}, ${groundY})`}>
            <g fill="none" stroke="#DFF5FC" strokeWidth={4 * s} opacity={0.88}>
              <ellipse cx={-32 * s} cy={0} rx={(72 + Math.abs(strideOsc) * 42) * s} ry={(16 + Math.abs(strideOsc) * 6) * s} />
              <ellipse cx={28 * s} cy={5 * s} rx={(78 + Math.abs(strideOsc) * 36) * s} ry={(17 + Math.abs(strideOsc) * 6) * s} />
              <ellipse cx={0} cy={8 * s} rx={(132 + Math.abs(strideOsc) * 55) * s} ry={24 * s} opacity={0.48} strokeWidth={3 * s} />
            </g>
            <g fill="#E8FAFF" opacity={0.92}>
              <ellipse cx={(-84 - Math.abs(strideOsc) * 24) * s} cy={(-24 - Math.abs(strideOsc) * 32) * s} rx={9 * s} ry={5 * s} />
              <ellipse cx={(78 + Math.abs(strideOsc) * 26) * s} cy={(-28 - Math.abs(strideOsc) * 28) * s} rx={8 * s} ry={4.5 * s} />
              <circle cx={-16 * s} cy={(-38 - Math.abs(strideOsc) * 24) * s} r={6.5 * s} />
              <circle cx={46 * s} cy={(-34 - Math.abs(strideOsc) * 28) * s} r={5.5 * s} />
            </g>
          </g>
        ) : null}
      </g>

      {/* Short, Thick, Tapered Muscular S-Curved T. rex Neck (seamlessly joins pitched chest into skull without pinch!) */}
      <g data-prop="trex-neck">
        {/* Seamless fill body (no dividing stroke across the chest junction) */}
        <path
          d={`M ${shoulderX - 18 * s} ${shoulderY - 82 * s}
              Q ${neckTopCtrlX} ${neckTopCtrlY} ${headX - 24 * s} ${headY - 46 * s}
              L ${headX + 12 * s} ${headY + 42 * s}
              Q ${neckBotCtrlX} ${neckBotCtrlY} ${shoulderX + 74 * s} ${shoulderY + 56 * s} Z`}
          fill="#586651"
        />
        {/* Crisp outer ink contours along dorsal & throat edges only (blends cleanly into chest!) */}
        <path
          d={`M ${shoulderX - 18 * s} ${shoulderY - 82 * s} Q ${neckTopCtrlX} ${neckTopCtrlY} ${headX - 14 * s} ${headY - 46 * s}`}
          fill="none"
          stroke={INK}
          strokeWidth={4.8}
          strokeLinecap="round"
        />
        <path
          d={`M ${headX + 18 * s} ${headY + 38 * s} Q ${neckBotCtrlX} ${neckBotCtrlY} ${shoulderX + 74 * s} ${shoulderY + 56 * s}`}
          fill="none"
          stroke={INK}
          strokeWidth={4.8}
          strokeLinecap="round"
        />
        {/* Upper dorsal neck highlight & throat shadow crease */}
        <path
          d={`M ${shoulderX + 2 * s} ${shoulderY - 58 * s} Q ${neckTopCtrlX + 10 * s} ${neckTopCtrlY + 18 * s} ${headX + 2 * s} ${headY - 30 * s}`}
          fill="none"
          stroke="#72836A"
          strokeWidth={13 * s}
          strokeLinecap="round"
          opacity={0.58}
        />
        <path
          d={`M ${shoulderX + 52 * s} ${shoulderY + 40 * s} Q ${neckBotCtrlX - 6 * s} ${neckBotCtrlY - 10 * s} ${headX + 20 * s} ${headY + 22 * s}`}
          fill="none"
          stroke="#3E4939"
          strokeWidth={14 * s}
          strokeLinecap="round"
          opacity={0.6}
        />
      </g>

      {/* Iconic Tiny 2-Clawed T. rex Forelimbs rendered ON TOP of chest/neck root so they read unmistakably! */}
      <g
        data-prop="trex-forelimbs"
        transform={`translate(${armRootX}, ${armRootY})`}
        opacity={clamp(d * 1.4, 0, 1)}
      >
        {/* Far tiny arm slightly ahead */}
        <g transform={`translate(${-24 * s}, ${-10 * s})`} opacity={0.82}>
          <path
            d={`M 0 0 L ${-22 * s} ${38 * s} L ${-50 * s} ${32 * s}`}
            fill="none"
            stroke={INK}
            strokeWidth={22 * s}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 0 0 L ${-22 * s} ${38 * s} L ${-50 * s} ${32 * s}`}
            fill="none"
            stroke="#424E3E"
            strokeWidth={14 * s}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M ${-50 * s} ${28 * s} L ${-65 * s} ${22 * s} M ${-48 * s} ${36 * s} L ${-64 * s} ${41 * s}`}
            stroke="#EDE6D3"
            strokeWidth={4.2 * s}
            strokeLinecap="round"
          />
        </g>
        {/* Near tiny T. rex arm with bold outline + 2 pale claws */}
        <path
          d={`M 0 0 L ${-24 * s} ${46 * s} L ${-56 * s} ${40 * s}`}
          fill="none"
          stroke={INK}
          strokeWidth={24 * s}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M 0 0 L ${-24 * s} ${46 * s} L ${-56 * s} ${40 * s}`}
          fill="none"
          stroke="#55624E"
          strokeWidth={15 * s}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${-56 * s} ${36 * s} L ${-74 * s} ${29 * s} M ${-54 * s} ${44 * s} L ${-72 * s} ${51 * s}`}
          stroke="#F0E9D6"
          strokeWidth={4.6 * s}
          strokeLinecap="round"
        />
      </g>

      {/* Canonical World-Scale T. rex Skull (EXACT SAME geometry across X01, X07, X08, X09 & Wide Scale Proof!) */}
      <g transform={`translate(${headX}, ${headY}) rotate(${headRot}) scale(${s})`}>
        <TRexCanonicalSkull inhaleAmt={inh} jawOpen={inh * 0.16} sneezeAmt={snz} eyeFocusY={d > 0.5 ? 4 : 1} />
      </g>
    </g>
  );
};

export const WoollyMammoth2D: React.FC<{
  x: number;
  groundY: number;
  scale?: number;
  facing?: 1 | -1;
  isCalf?: boolean;
  t?: number;
  walking?: boolean;
  grazing?: boolean; // scrapes snow & pokes trunk down into dry grass patch!
}> = ({ x, groundY, scale = 1, facing = 1, isCalf = false, t = 0, walking = false, grazing = false }) => {
  const s = isCalf ? scale * 0.56 : scale;
  const stride = walking ? Math.sin(t * 4.2 + x * 0.01) * 14 : grazing ? Math.sin(t * 3.1 + x * 0.02) * 8 : 0;
  const trunkSwing = grazing ? 18 + Math.sin(t * 3.6 + x * 0.02) * 14 : Math.sin(t * 2.4 + x * 0.02) * 12;

  return (
    <g
      transform={`translate(${x}, ${groundY}) scale(${facing * s}, ${s})`}
      data-creature={isCalf ? 'mammoth-calf' : 'woolly-mammoth'}
    >
      <ellipse cx={0} cy={6} rx={170} ry={22} fill="#1E2B3B" opacity={0.28} />
      {grazing ? (
        <g data-prop="mammoth-scraped-patch">
          <ellipse cx={165} cy={4} rx={54} ry={12} fill="#7B6B54" opacity={0.75} />
          <line x1={152} y1={4} x2={146} y2={-18} stroke="#B89B5E" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={165} y1={4} x2={166} y2={-22} stroke="#B89B5E" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={178} y1={4} x2={186} y2={-16} stroke="#B89B5E" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      ) : null}

      {/* Back shaggy legs */}
      <g transform={`rotate(${stride * 0.7}, -80, -120)`}>
        <rect x={-108} y={-130} width={54} height={130} rx={18} fill="#4B3427" stroke={INK} strokeWidth={4.5} />
      </g>
      <g transform={`rotate(${-stride * 0.7}, 58, -120)`}>
        <rect x={36} y={-130} width={54} height={130} rx={18} fill="#4B3427" stroke={INK} strokeWidth={4.5} />
      </g>

      {/* Shaggy high-shouldered body */}
      <path
        d="M -155 -130
           C -162 -238, -80 -298, 22 -306
           C 95 -312, 138 -275, 148 -208
           C 155 -158, 128 -118, 72 -114
           L -125 -114 Z"
        fill="#6A4834"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {/* Shaggy fur skirt */}
      <path
        d="M -142 -120 L -120 -96 L -95 -118 L -66 -94 L -38 -116 L -8 -94 L 22 -116 L 54 -96 L 82 -116"
        fill="#593B2A"
        stroke={INK}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {/* Snow dusting on back */}
      <path
        d="M -112 -248 C -55 -292, 18 -304, 88 -286"
        fill="none"
        stroke="#EEF5FC"
        strokeWidth={14}
        strokeLinecap="round"
        opacity={0.85}
      />

      {/* Near legs */}
      <g transform={`rotate(${-stride}, -70, -120)`}>
        <rect x={-94} y={-126} width={56} height={126} rx={18} fill="#624230" stroke={INK} strokeWidth={4.5} />
      </g>
      <g transform={`rotate(${stride}, 70, -120)`}>
        <rect x={50} y={-126} width={56} height={126} rx={18} fill="#624230" stroke={INK} strokeWidth={4.5} />
      </g>

      {/* Domed Head, Sweeping Tusks & Trunk */}
      <g transform="translate(132, -238)">
        {/* Domed woolly crown */}
        <path
          d="M -42 -40 C -36 -108, 34 -116, 62 -64 C 82 -26, 76 32, 34 54 L -34 42 Z"
          fill="#6A4834"
          stroke={INK}
          strokeWidth={5}
        />
        {/* Ear */}
        <ellipse cx={-18} cy={-16} rx={18} ry={26} fill="#563827" stroke={INK} strokeWidth={3.5} />
        {/* Warm gentle eye */}
        <circle cx={26} cy={-24} r={7} fill={INK} />
        <circle cx={28} cy={-26} r={2.4} fill="#FFFFFF" />

        {/* Swinging Woolly Trunk */}
        <path
          d={`M 54 4 C 78 58, ${72 + trunkSwing} 135, ${44 + trunkSwing * 1.4} 182
              C ${34 + trunkSwing * 1.4} 194, ${16 + trunkSwing * 1.4} 188, ${24 + trunkSwing * 1.4} 170
              C ${44 + trunkSwing * 0.7} 126, 46 66, 26 26 Z`}
          fill="#624230"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />

        {/* Curved Ivory Tusks (shorter cute buds for calf) */}
        {!isCalf ? (
          <path
            d="M 46 28 C 118 82, 186 58, 198 -22 C 176 34, 118 46, 54 6 Z"
            fill="#F3ECE0"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M 44 22 C 68 38, 86 32, 92 14 C 80 22, 64 22, 48 10 Z"
            fill="#F3ECE0"
            stroke={INK}
            strokeWidth={3.2}
          />
        )}
      </g>
    </g>
  );
};

// ============================================================================
// 3. SHARED 2D ENVIRONMENTS (MUSEUM, FOREST, RIVERBANK, ALASKA SNOW)
// ============================================================================

export const MuseumHallSet: React.FC<{
  lang: Xero12Lang;
  showControlDesk?: boolean;
  reemAtDesk?: boolean;
  reemTalking?: boolean;
  reemLaughing?: boolean;
  showShoeInSlot?: boolean;
  t?: number;
  /** Opt-in 3-plane parallax layer split ('full' preserves exact legacy rendering) */
  layerMode?: 'full' | 'bg-only' | 'mid-only';
  /** Opt-in soft feathered spotlight gradients & subtle ambient bounce light */
  featheredLighting?: boolean;
  /** Opt-in 0..1 warm spotlight emphasis on operator chair/station */
  chairHighlight?: number;
  /** Opt-in 0..1 gooseneck mic pull/tilt toward Reem */
  micTouchAmt?: number;
  /** Opt-in cohesive diegetic museum signage palette ('museum-curated' derives colors from gallery charcoal/lighting + 1 muted burgundy accent) */
  signStyle?: 'legacy' | 'museum-curated';
}> = ({
  lang,
  showControlDesk = true,
  reemAtDesk = false,
  reemTalking = false,
  reemLaughing = false,
  showShoeInSlot = false,
  t = 0,
  layerMode = 'full',
  featheredLighting = false,
  chairHighlight = 0,
  micTouchAmt = 0,
  signStyle = 'legacy',
}) => {
  const isAr = lang === 'ar';
  const showBg = layerMode === 'full' || layerMode === 'bg-only';
  const showMid = layerMode === 'full' || layerMode === 'mid-only';
  const chairGlow = clamp(chairHighlight, 0, 1);
  const micPull = clamp(micTouchAmt, 0, 1);
  const curated = signStyle === 'museum-curated';

  return (
    <g data-set="museum-hall" data-layer-mode={layerMode} data-sign-style={signStyle}>
      {featheredLighting && showBg ? (
        <defs>
          <linearGradient id="museumSpotGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBE6AD" stopOpacity="0.24" />
            <stop offset="58%" stopColor="#F8DD9A" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#F8DD9A" stopOpacity="0.0" />
          </linearGradient>
          <radialGradient id="museumFloorPool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F9E3A6" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#F9E3A6" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#F9E3A6" stopOpacity="0" />
          </radialGradient>
        </defs>
      ) : null}

      {showBg ? (
        <g data-sublayer="museum-bg">
          {/* Warm architectural gallery wall & polished floor (extended overscan for camera pans) */}
          <rect x={-600} y={-300} width={3120} height={1130} fill="#252230" />
          <rect x={-600} y={830} width={3120} height={600} fill="#363142" />
          <line x1={-600} y1={830} x2={2520} y2={830} stroke={INK} strokeWidth={4} />

          {/* Subtle architectural wall panels & gallery floor tiles */}
          {[240, 620, 1280, 1660].map((px) => (
            <line key={px} x1={px} y1={0} x2={px} y2={830} stroke="#1B1824" strokeWidth={3} opacity={0.55} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <line
              key={i}
              x1={i * 220 - 60}
              y1={830}
              x2={i * 280 - 320}
              y2={1080}
              stroke="#2A2635"
              strokeWidth={2.5}
              opacity={0.55}
            />
          ))}

          {/* Soft overhead museum gallery spotlights */}
          {[420, 960, 1500].map((sx) => (
            <g key={sx}>
              <rect x={sx - 36} y={0} width={72} height={18} rx={4} fill="#14121B" />
              <polygon
                points={`${sx - 28},18 ${sx + 28},18 ${sx + 210},830 ${sx - 210},830`}
                fill={featheredLighting ? 'url(#museumSpotGrad)' : '#F9DF9F'}
                opacity={featheredLighting ? 0.92 : 0.075}
              />
              {featheredLighting ? (
                <ellipse cx={sx} cy={836} rx={175} ry={24} fill="url(#museumFloorPool)" />
              ) : null}
            </g>
          ))}

          {/* Decorative framed prehistoric gallery plaques on left & right walls */}
          <g transform="translate(88, 178)">
            <rect x={0} y={0} width={220} height={154} rx={8} fill="#1B1825" stroke="#5E536E" strokeWidth={4} />
            <rect x={12} y={12} width={196} height={130} rx={4} fill="#242032" />
            {/* Stylized Ammonite / Fossil spiral */}
            <path
              d="M 60 108 Q 92 48 152 64 Q 178 74 166 102 Q 138 114 114 96 Q 106 80 124 76"
              fill="none"
              stroke="#D6C19F"
              strokeWidth={6}
              strokeLinecap="round"
            />
            <circle cx={148} cy={82} r={7} fill="#1C1925" stroke="#D6C19F" strokeWidth={3} />
            <rect x={44} y={122} width={132} height={10} rx={3} fill="#463E57" />
          </g>
          <g transform="translate(1590, 172)">
            <rect x={0} y={0} width={230} height={158} rx={8} fill="#1B1825" stroke="#5E536E" strokeWidth={4} />
            <rect x={12} y={12} width={206} height={134} rx={4} fill="#242032" />
            {/* Stylized Mammoth Tusk & T. rex skull silhouette */}
            <path d="M 48 94 C 78 44, 134 40, 174 72 C 154 88, 132 94, 96 86 Z" fill="#C9B79B" opacity={0.85} />
            <path d="M 118 82 C 150 112, 184 96, 192 56" fill="none" stroke="#EFE6D5" strokeWidth={6} strokeLinecap="round" />
            <rect x={48} y={122} width={134} height={10} rx={3} fill="#463E57" />
          </g>

          {/* Subtle floating warm museum dust motes when featheredLighting is active */}
          {featheredLighting ? (
            <g fill="#FBEAC0" opacity={0.34}>
              {[380, 520, 910, 1040, 1430, 1550].map((mx, i) => (
                <circle
                  key={mx}
                  cx={mx + Math.sin(t * 0.7 + i * 1.4) * 18}
                  cy={240 + (i % 3) * 155 + Math.cos(t * 0.6 + i) * 12}
                  r={2.2 + (i % 2)}
                />
              ))}
            </g>
          ) : null}
        </g>
      ) : null}

      {showMid ? (
        <g data-sublayer="museum-mid">
          {/* Subtle velvet rope & brass museum stanchion posts behind foreground zone */}
          <g data-prop="museum-stanchions">
            {[120, 310, 1750].map((sx) => (
              <g key={sx} transform={`translate(${sx}, 834)`}>
                <ellipse cx={0} cy={4} rx={24} ry={6} fill="#12101A" opacity={0.45} />
                <rect x={-16} y={-8} width={32} height={10} rx={4} fill="#D4A64A" stroke={INK} strokeWidth={2.5} />
                <rect x={-5} y={-118} width={10} height={112} fill="#C6963C" stroke={INK} strokeWidth={2.5} />
                <circle cx={0} cy={-122} r={10} fill="#E4B85B" stroke={INK} strokeWidth={2.5} />
              </g>
            ))}
            <path d="M 124 720 Q 215 765 306 720" fill="none" stroke="#A6292E" strokeWidth={8} strokeLinecap="round" />
          </g>

          {/* Localized Upright Museum Exhibit Sign / Placard */}
          {curated ? (
            /* Curated diegetic museum placard: gallery charcoal + warm off-white + 1 muted burgundy accent so Red Elevator Door stays hero! */
            <g transform="translate(360, 378)" data-prop="museum-sign" data-palette="curated-charcoal-burgundy">
              {/* Grounded pedestal & matte charcoal gallery frame */}
              <ellipse cx={160} cy={456} rx={78} ry={10} fill="#12101A" opacity={0.42} />
              <rect x={148} y={338} width={24} height={114} fill="#1C1A24" stroke={INK} strokeWidth={3.5} />
              <rect x={96} y={442} width={128} height={14} rx={4} fill="#282532" stroke={INK} strokeWidth={3} />
              <rect x={0} y={0} width={320} height={344} rx={10} fill="#1A1822" stroke="#474254" strokeWidth={4} />
              <rect x={12} y={12} width={296} height={320} rx={6} fill="#23202D" stroke="#343040" strokeWidth={1.8} />
              {/* Quiet top muted-burgundy architectural header bar */}
              <rect x={12} y={12} width={296} height={6} rx={2} fill="#8C333B" />

              {isAr ? (
                <g className="font-ar" textAnchor="middle">
                  {/* 1. Clear Museum Title */}
                  <text x={160} y={58} fontSize={21.5} fontWeight={800} fill="#F4EFE6" direction="rtl">
                    تجربة السفر عبر الزمن
                  </text>
                  <line x1={62} y1={74} x2={258} y2={74} stroke="#8C333B" strokeWidth={2.5} strokeLinecap="round" />

                  {/* 2. Prominent «١٢ دقيقة» Key Info Card (RTL right-edge accent bar) */}
                  <rect x={28} y={92} width={264} height={106} rx={8} fill="#1A1822" stroke="#3A3646" strokeWidth={2} />
                  <rect x={286} y={92} width={6} height={106} rx={2} fill="#8C333B" />
                  <text x={160} y={136} fontSize={31} fontWeight={800} fill="#F7F2E9" direction="rtl">
                    ١٢ دقيقة
                  </text>
                  <text x={160} y={165} fontSize={16.5} fontWeight={700} fill="#D9D1C5" direction="rtl">
                    تقدر تصمد في كل جولة؟
                  </text>
                  <text x={160} y={187} fontSize={14} fontWeight={600} fill="#B0A89E" direction="rtl">
                    ثلاث جولات في ماضي الأرض
                  </text>

                  {/* 3. Smaller Calm Details */}
                  <text x={160} y={232} fontSize={15} fontWeight={700} fill="#E4DDD2" direction="rtl">
                    يفتح بعد ١٢ دقيقة · ويبقى ١٠ ثوانٍ فقط
                  </text>
                  <line x1={52} y1={254} x2={268} y2={254} stroke="#363242" strokeWidth={1.6} />
                  <text x={160} y={282} fontSize={14.5} fontWeight={600} fill="#C2BAB0" direction="rtl">
                    شخص بالداخل · شخص عند الشاشة والمايك
                  </text>
                  <text x={160} y={310} fontSize={12.5} fontWeight={600} fill="#938C9A" direction="rtl">
                    قاعة المعرض التفاعلي · بوابة ٠١
                  </text>
                </g>
              ) : (
                <g textAnchor="middle">
                  <text x={160} y={56} fontSize={19} fontWeight={800} fill="#F4EFE6">
                    TIME ELEVATOR EXHIBIT
                  </text>
                  <line x1={62} y1={72} x2={258} y2={72} stroke="#8C333B" strokeWidth={2.5} strokeLinecap="round" />
                  <rect x={28} y={90} width={264} height={106} rx={8} fill="#1A1822" stroke="#3A3646" strokeWidth={2} />
                  <rect x={28} y={90} width={6} height={106} rx={2} fill="#8C333B" />
                  <text x={160} y={134} fontSize={30} fontWeight={800} fill="#F7F2E9">
                    12 MINUTES
                  </text>
                  <text x={160} y={163} fontSize={16} fontWeight={700} fill="#D9D1C5">
                    Can you last each trip?
                  </text>
                  <text x={160} y={185} fontSize={13.5} fontWeight={600} fill="#A79F95">
                    Three trips into Earth&apos;s past
                  </text>
                  <text x={160} y={232} fontSize={14.5} fontWeight={700} fill="#E4DDD2">
                    Opens at 12:00 · Stays open 10s
                  </text>
                  <line x1={52} y1={254} x2={268} y2={254} stroke="#363242" strokeWidth={1.6} />
                  <text x={160} y={282} fontSize={14} fontWeight={600} fill="#B6AEA3">
                    1 Inside · 1 at Screen &amp; Mic
                  </text>
                  <text x={160} y={310} fontSize={11.5} fontWeight={600} fill="#7E7784">
                    INTERACTIVE GALLERY · GATE 01
                  </text>
                </g>
              )}
            </g>
          ) : (
            <g transform="translate(360, 378)" data-prop="museum-sign">
              <rect x={148} y={338} width={24} height={118} fill="#1D1A26" stroke={INK} strokeWidth={3.5} />
              <rect x={95} y={442} width={130} height={14} rx={5} fill="#2A2636" stroke={INK} strokeWidth={3} />
              <rect x={0} y={0} width={320} height={346} rx={14} fill="#171923" stroke="#E07A28" strokeWidth={5} />
              <rect x={14} y={14} width={292} height={318} rx={8} fill="#1E2332" />
              {/* Top accent bar */}
              <rect x={32} y={28} width={256} height={34} rx={6} fill="#C9342D" />
              <text
                x={160}
                y={51}
                textAnchor="middle"
                fontSize={isAr ? 20 : 18}
                fontWeight={800}
                fill="#FFF7EA"
                className={isAr ? 'font-ar' : ''}
              >
                {isAr ? 'تجربة السفر عبر الزمن' : 'TIME ELEVATOR EXHIBIT'}
              </text>
              {isAr ? (
                <g className="font-ar" fill="#F5EFE4" textAnchor="middle" fontWeight={700}>
                  <text x={160} y={106} fontSize={20} direction="rtl">
                    ثلاث جولات في ماضي الأرض
                  </text>
                  <text x={160} y={146} fontSize={18.5} fill="#F4C56A" direction="rtl">
                    تقدر تصمد ١٢ دقيقة في كل جولة؟
                  </text>
                  {/* Visual 12:00 -> 10s rule badge */}
                  <rect x={38} y={168} width={244} height={58} rx={8} fill="#141824" stroke="#3E4C66" strokeWidth={2.5} />
                  <text x={160} y={193} fontSize={18} fill="#7EE0FF" direction="rtl">
                    يفتح بعد ١٢:٠٠ دقيقة
                  </text>
                  <text x={160} y={217} fontSize={17} fill="#FF8C69" direction="rtl">
                    ويبقى مفتوحًا ١٠ ثوانٍ فقط!
                  </text>
                  <text x={160} y={266} fontSize={16} fill="#A9B7D0" direction="rtl">
                    شخص بالداخل · شخص عند الشاشة والمايك
                  </text>
                </g>
              ) : (
                <g fill="#F5EFE4" textAnchor="middle" fontWeight={700}>
                  <text x={160} y={102} fontSize={21}>
                    Three trips into Earth&apos;s past.
                  </text>
                  <text x={160} y={142} fontSize={20} fill="#F4C56A">
                    Can you last 12 minutes each?
                  </text>
                  {/* Visual 12:00 -> 10s rule badge */}
                  <rect x={36} y={164} width={248} height={60} rx={8} fill="#141824" stroke="#3E4C66" strokeWidth={2.5} />
                  <text x={160} y={190} fontSize={18} fill="#7EE0FF">
                    OPENS AT 12:00
                  </text>
                  <text x={160} y={215} fontSize={16} fill="#FF8C69">
                    STAYS OPEN 10 SECONDS!
                  </text>
                  <text x={160} y={268} fontSize={16} fill="#A9B7D0">
                    1 Inside · 1 at Screen &amp; Mic
                  </text>
                </g>
              )}
              {/* Glowing animated live-bar footer */}
              <rect x={54} y={294} width={212} height={14} rx={7} fill="#11141E" />
              <rect x={58} y={297} width={84 + Math.sin(t * 2.5) * 42} height={8} rx={4} fill="#53B8E8" />
            </g>
          )}

          {/* Operator Control Station (Screen, Chair, Mic & Under-Screen Drop Slot) */}
          {showControlDesk ? (
            <g transform="translate(1310, 560)" data-prop="control-desk">
              {/* Optional warm chair highlight ring when the second station is introduced */}
              {chairGlow > 0.04 ? (
                <ellipse
                  cx={165}
                  cy={270}
                  rx={125}
                  ry={22}
                  fill="#F6D07A"
                  opacity={chairGlow * 0.24}
                  data-prop="chair-station-glow"
                />
              ) : null}

              {/* Swivel chair positioned cleanly beside monitor on right side of console so Reem's face is 100% visible! */}
              <g transform="translate(262, 118)">
                <rect x={-48} y={-84} width={96} height={90} rx={16} fill="#363245" stroke={INK} strokeWidth={4} />
                <rect x={-36} y={-72} width={72} height={54} rx={10} fill={chairGlow > 0.2 ? '#595070' : '#464159'} />
                <rect x={-10} y={6} width={20} height={140} fill="#1E1C28" stroke={INK} strokeWidth={3} />
                <line x1={-54} y1={146} x2={54} y2={146} stroke={INK} strokeWidth={8} strokeLinecap="round" />
                <circle cx={-50} cy={150} r={6} fill="#14121B" />
                <circle cx={50} cy={150} r={6} fill="#14121B" />
              </g>

              {/* Optional Reem seated in swivel chair behind console right side (face & smug grin 100% unobstructed!) */}
              {reemAtDesk ? (
                <Actor
                  look={XERO12_LOOKS.reem}
                  pose={{
                    ...basePose,
                    x: 262,
                    y: 132,
                    scale: 0.9,
                    facing: -1,
                    yaw: -0.52,
                    tilt: reemTalking ? -6 + Math.sin(t * 5) * 2 : -4 * micPull,
                    expr: reemLaughing ? 'happy' : 'smug',
                    mouthOpen: reemTalking ? 0.45 + Math.abs(Math.sin(t * 14)) * 0.4 : reemLaughing ? 0.65 : 0,
                    armL: { a: 22, b: 44 },
                    armR: reemTalking
                      ? { a: 48 + Math.sin(t * 7) * 6, b: 56 }
                      : { a: lerp(30, 56, micPull), b: lerp(40, 58, micPull) },
                    legL: { a: 62, b: -68 },
                    legR: { a: 54, b: -64 },
                    groundY: 270,
                  }}
                />
              ) : null}

              {/* Control console body (occludes Reem's lower torso/legs naturally behind desk front!) */}
              <rect x={0} y={96} width={356} height={175} rx={10} fill="#2A2736" stroke={INK} strokeWidth={4.5} />
              <rect x={16} y={114} width={324} height={24} rx={4} fill="#393547" />
              {/* Console status indicators: curated mode uses quiet neutral + 1 semantic live-mic burgundy dot! */}
              {curated ? (
                <g>
                  <circle cx={38} cy={126} r={4.5} fill="#666074" />
                  <circle cx={56} cy={126} r={4.5} fill="#504B5E" />
                  <circle cx={74} cy={126} r={4.5} fill={reemTalking || micPull > 0.3 ? '#B44B54' : '#504B5E'} />
                </g>
              ) : (
                <g>
                  <circle cx={38} cy={126} r={5} fill="#4ADE80" />
                  <circle cx={58} cy={126} r={5} fill="#F6C35A" />
                  <circle cx={78} cy={126} r={5} fill={reemTalking || micPull > 0.3 ? '#6CE6FF' : '#4C566A'} />
                </g>
              )}

              {/* Under-screen return slot (where blue sneaker drops after Stop 2!) */}
              <rect x={88} y={176} width={170} height={62} rx={8} fill="#12101A" stroke="#5A536C" strokeWidth={3.5} />
              <line x1={102} y1={190} x2={244} y2={190} stroke="#2B2638" strokeWidth={4} strokeLinecap="round" />
              {showShoeInSlot ? <BlueSneakerProp x={173} y={208} scale={0.78} snappedLace snotBlob /> : null}

              {/* Live Operator Monitor positioned on left half of console (unified with exhibit placard palette in curated mode!) */}
              <rect
                x={12}
                y={-24}
                width={186}
                height={122}
                rx={9}
                fill={curated ? '#1A1822' : '#141822'}
                stroke={curated ? '#474254' : INK}
                strokeWidth={4}
              />
              <rect
                x={22}
                y={-14}
                width={166}
                height={102}
                rx={4}
                fill={curated ? '#23202D' : '#1C2E3F'}
              />
              {curated ? <rect x={22} y={-14} width={166} height={4} rx={1.5} fill="#8C333B" /> : null}
              <text
                x={105}
                y={16}
                textAnchor="middle"
                fontSize={13}
                fontWeight={700}
                fill={curated ? '#D2C9BC' : '#88E0FF'}
                className={isAr ? 'font-ar' : ''}
              >
                {isAr ? 'كاميرا السماعة · ١٠ ثوانٍ' : 'EARPIECE CAM · 10s'}
              </text>
              <text
                x={105}
                y={48}
                textAnchor="middle"
                fontFamily="monospace"
                fontSize={22}
                fontWeight={800}
                fill={curated ? '#F4EFE6' : '#F6C35A'}
              >
                12:00
              </text>
              {curated ? (
                <line x1={62} y1={56} x2={148} y2={56} stroke="#8C333B" strokeWidth={1.8} opacity={0.85} />
              ) : null}
              {/* Live audio equalizer bars (unified neutral warm-stone + muted burgundy active in curated mode) */}
              {Array.from({ length: 10 }, (_, i) => {
                const activeEq = reemTalking || micPull > 0.2;
                const h = activeEq ? 6 + Math.abs(Math.sin(t * 14 + i * 0.9)) * 15 : 4;
                const barFill = curated
                  ? activeEq
                    ? i % 3 === 1
                      ? '#B44B54'
                      : '#E5DDD0'
                    : '#5A5568'
                  : activeEq
                    ? '#6CE6FF'
                    : '#4A6984';
                return (
                  <rect
                    key={i}
                    x={46 + i * 12}
                    y={74 - h / 2}
                    width={7}
                    height={h}
                    rx={2}
                    fill={barFill}
                  />
                );
              })}

              {/* Gooseneck Microphone curving right in front of Reem's chair (tilts toward her on micTouch!) */}
              <g transform={`rotate(${micPull * 12}, 212, 96)`}>
                <path d="M 212 96 Q 204 42 230 22" fill="none" stroke="#14131C" strokeWidth={6} strokeLinecap="round" />
                <ellipse cx={236} cy={20} rx={13} ry={9} fill="#464A5A" stroke={INK} strokeWidth={3} />
                {reemTalking || micPull > 0.35 ? (
                  <circle
                    cx={236}
                    cy={20}
                    r={18 + Math.sin(t * 14) * 3}
                    fill="none"
                    stroke={curated ? '#C9666F' : '#6CE6FF'}
                    strokeWidth={2.5}
                    opacity={0.72}
                  />
                ) : null}
              </g>
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

/** Foreground gallery frame edges (subtle velvet rope & brass silhouette) for 3-plane parallax depth in Museum shots */
export const MuseumForegroundOverlay: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g data-layer="museum-foreground" pointerEvents="none">
    <g transform={`translate(24, 1086) rotate(${Math.sin(t * 0.8) * 0.4})`} opacity={0.86}>
      <rect x={-38} y={-230} width={36} height={240} rx={6} fill="#14111C" stroke={INK} strokeWidth={3} />
      <circle cx={-20} cy={-236} r={18} fill="#8C6B2E" stroke={INK} strokeWidth={3} />
      <path d="M -8 -210 Q 92 -135 210 -150" fill="none" stroke="#5E161C" strokeWidth={14} strokeLinecap="round" />
    </g>
    <g transform={`translate(1896, 1086) rotate(${-Math.sin(t * 0.8) * 0.4})`} opacity={0.86}>
      <rect x={4} y={-215} width={36} height={225} rx={6} fill="#14111C" stroke={INK} strokeWidth={3} />
      <circle cx={22} cy={-222} r={18} fill="#8C6B2E" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

export const AncientForestSet: React.FC<{
  showMudPuddle?: boolean;
  mudRipple?: number; // 0..1 active expanding ripple & splash in puddle
  denseIdenticalTrees?: boolean;
  chaseBendX?: number; // optional moving x coord making nearby ferns visibly sway/bend!
  t?: number;
  /** Opt-in 3-plane parallax layer split ('full' preserves exact legacy rendering) */
  layerMode?: 'full' | 'bg-only' | 'mid-only';
}> = ({
  showMudPuddle = true,
  mudRipple = 0,
  denseIdenticalTrees = false,
  chaseBendX = -999,
  t = 0,
  layerMode = 'full',
}) => {
  const showBg = layerMode === 'full' || layerMode === 'bg-only';
  const showMid = layerMode === 'full' || layerMode === 'mid-only';

  return (
    <g data-set="ancient-forest" data-layer-mode={layerMode}>
      {showBg ? (
        <g data-sublayer="forest-bg">
          {/* Misty Carboniferous blue-green sky (extended overscan) */}
          <rect x={-600} y={-300} width={3120} height={1160} fill="#1B302A" />
          <rect x={-600} y={-300} width={3120} height={720} fill="#2A4B40" opacity={0.68} />

          {/* Soft angled sunbeams through prehistoric canopy */}
          {[300, 840, 1420].map((bx, i) => (
            <polygon
              key={bx}
              points={`${bx + Math.sin(t * 0.5 + i) * 14},0 ${bx + 165},0 ${bx - 55},860 ${bx - 250},860`}
              fill="#A9DFB9"
              opacity={0.075}
            />
          ))}

          {/* Distant misty trunks & atmospheric haze band */}
          {[90, 270, 500, 720, 1120, 1360, 1600, 1810].map((tx, idx) => (
            <rect
              key={tx}
              x={tx}
              y={0}
              width={denseIdenticalTrees ? 78 : 46 + (idx % 3) * 18}
              height={860}
              fill={idx % 2 === 0 ? '#172923' : '#1E362E'}
            />
          ))}
          <rect x={-600} y={540} width={3120} height={290} fill="#6CA38B" opacity={0.09} />

          {/* Hanging prehistoric vines swaying gently across upper canopy */}
          {[340, 760, 1210, 1540].map((vx, i) => {
            const sway = Math.sin(t * 1.4 + i * 1.3) * 14;
            return (
              <path
                key={vx}
                d={`M ${vx} -10 Q ${vx + sway} 155 ${vx - sway * 0.6} ${260 + (i % 2) * 85}`}
                fill="none"
                stroke="#2A5838"
                strokeWidth={6}
                strokeLinecap="round"
                opacity={0.75}
              />
            );
          })}
        </g>
      ) : null}

      {showMid ? (
        <g data-sublayer="forest-mid">
          {/* Midground towering ancient lycopod trunks with textured roots & overhanging fronds */}
          {(denseIdenticalTrees
            ? [50, 255, 465, 680, 910, 1145, 1365, 1580, 1790]
            : [36, 235, 530, 1340, 1610, 1800]
          ).map((tx, idx) => {
            const frondSway = Math.sin(t * 1.6 + idx) * 3.5;
            return (
              <g key={tx}>
                <rect x={tx} y={-20} width={denseIdenticalTrees ? 88 : 84} height={890} fill="#2F2620" stroke={INK} strokeWidth={4} />
                <line x1={tx + 22} y1={0} x2={tx + 22} y2={870} stroke="#473A30" strokeWidth={6} opacity={0.5} />
                <line x1={tx + 54} y1={40} x2={tx + 54} y2={850} stroke="#201914" strokeWidth={4} opacity={0.45} />
                {/* Root flare at base */}
                <path
                  d={`M ${tx} 810 Q ${tx - 24} 848 ${tx - 42} 864 L ${tx + 124} 864 Q ${tx + 106} 846 ${tx + 84} 810 Z`}
                  fill="#2B231D"
                  stroke={INK}
                  strokeWidth={3.5}
                />
                {/* Prehistoric fern clusters */}
                <g transform={`rotate(${frondSway}, ${tx + 40}, ${130 + (idx % 3) * 55})`}>
                  <path
                    d={`M ${tx + 40} ${120 + (idx % 3) * 60} Q ${tx - 58} ${68 + (idx % 3) * 55} ${tx - 102} ${135 + (idx % 3) * 55}`}
                    fill="none"
                    stroke="#2E613D"
                    strokeWidth={18}
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${tx + 44} ${140 + (idx % 3) * 55} Q ${tx + 140} ${88 + (idx % 3) * 55} ${tx + 182} ${156 + (idx % 3) * 55}`}
                    fill="none"
                    stroke="#3B764B"
                    strokeWidth={18}
                    strokeLinecap="round"
                  />
                </g>
              </g>
            );
          })}

          {/* Lush layered forest floor with mossy stones (extended overscan) */}
          <rect x={-600} y={825} width={3120} height={600} fill="#283C28" />
          <path d="M -600 825 Q 480 806 960 828 Q 1440 848 2520 820 L 2520 872 L -600 872 Z" fill="#344E33" />
          <line x1={-600} y1={826} x2={2520} y2={826} stroke={INK} strokeWidth={3.5} opacity={0.6} />

          {/* Reactive midground mossy fern tufts (bend dramatically when chase passes nearby!) */}
          {[140, 420, 740, 1080, 1480, 1740].map((fx, i) => {
            const dist = Math.abs(fx - chaseBendX);
            const bend = dist < 210 ? ((210 - dist) / 210) * 26 * (fx >= chaseBendX ? 1 : -1) : 0;
            const sway = Math.sin(t * 1.6 + i) * 2.5 + bend;
            return (
              <g key={fx} transform={`translate(${fx}, 868) rotate(${sway})`}>
                <path d="M 0 0 Q -48 -48 -94 -24" fill="none" stroke="#2D623B" strokeWidth={12} strokeLinecap="round" />
                <path d="M 0 0 Q 12 -68 58 -56" fill="none" stroke="#3E804F" strokeWidth={12} strokeLinecap="round" />
                <path d="M 0 0 Q 54 -34 98 -14" fill="none" stroke="#2D623B" strokeWidth={11} strokeLinecap="round" />
              </g>
            );
          })}

          {/* Glossy mud pit right in front of the red door + dynamic impact ripples */}
          {showMudPuddle ? (
            <g transform="translate(860, 896)" data-prop="mud-puddle">
              <ellipse cx={0} cy={0} rx={265} ry={48} fill="#3A271B" stroke={INK} strokeWidth={3.5} />
              <ellipse cx={-28} cy={-5} rx={172} ry={26} fill="#4D3525" />
              <ellipse cx={45} cy={8} rx={92} ry={12} fill="#725642" opacity={0.48} />
              {mudRipple > 0.02 ? (
                <g fill="none" stroke="#9D7D64" strokeWidth={3.5} opacity={clamp(1 - mudRipple * 0.65, 0.2, 0.9)}>
                  <ellipse cx={-12} cy={-4} rx={34 + mudRipple * 135} ry={9 + mudRipple * 24} />
                  <ellipse cx={-12} cy={-4} rx={18 + mudRipple * 86} ry={5 + mudRipple * 15} stroke="#C2A388" strokeWidth={2.5} />
                </g>
              ) : null}
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

/**
 * Reusable foreground mud occlusion collar, dynamic splash droplets, and sticky suction strands.
 * Rendered IN FRONT OF an `<OccludedMaskRegion />`-clipped character so the mud surface
 * cleanly hides the submerged shoe & lower shin below the knee and shows real mud resistance on pull-out!
 */
export const MudOcclusionSurface: React.FC<{
  x: number;
  surfaceY: number;
  sinkDepthPx: number;
  stretchAmt?: number; // 0..1 sticky dark mud strands pulling upward against resistance
  splashAmt?: number; // 0..1 impact splash droplets (ankle & knee plunge)
  releasePopAmt?: number; // 0..1 suction pop burst when muddy foot breaks free
}> = ({ x, surfaceY, sinkDepthPx, stretchAmt = 0, splashAmt = 0, releasePopAmt = 0 }) => {
  const sunk = clamp(sinkDepthPx / 76, 0, 1);
  const str = clamp(stretchAmt, 0, 1);
  const spl = clamp(splashAmt, 0, 1);
  const pop = clamp(releasePopAmt, 0, 1);
  if (sunk <= 0.02 && str <= 0.02 && spl <= 0.02 && pop <= 0.02) return null;

  const collarW = lerp(34, 62, sunk);

  return (
    <g transform={`translate(${x}, ${surfaceY})`} data-prop="mud-occlusion-surface" pointerEvents="none">
      {/* Front overlapping mud lip hiding the horizontal clip edge seamlessly */}
      <path
        d={`M ${-collarW - 14} 10 Q 0 -6 ${collarW + 14} 10 Q 0 28 ${-collarW - 14} 10 Z`}
        fill="#3B281C"
        stroke={INK}
        strokeWidth={2.8}
      />
      <path
        d={`M ${-collarW} 4 Q 0 -5 ${collarW} 4`}
        fill="none"
        stroke="#7E5F47"
        strokeWidth={4.2}
        strokeLinecap="round"
        opacity={0.75}
      />
      {/* Glossy mud suction collar clinging directly around shin / knee */}
      {sunk > 0.18 ? (
        <ellipse
          cx={0}
          cy={2}
          rx={lerp(24, 38, sunk)}
          ry={lerp(6, 10, sunk)}
          fill="none"
          stroke="#9E7E63"
          strokeWidth={3}
          opacity={0.78}
        />
      ) : null}

      {/* Visceral sticky dark mud strands stretching upward while Hero fights mud suction! */}
      {str > 0.04 ? (
        <g data-prop="mud-suction-strands" opacity={clamp(str * 1.2, 0, 0.95)}>
          <path
            d={`M -20 4 Q -14 ${-18 * str} -10 ${-48 * str} L -2 ${-48 * str} Q -6 ${-18 * str} -6 4 Z`}
            fill="#3D291C"
            stroke={INK}
            strokeWidth={2}
          />
          <path
            d={`M 6 4 Q 10 ${-22 * str} 14 ${-54 * str} L 20 ${-54 * str} Q 18 ${-20 * str} 18 4 Z`}
            fill="#473021"
            stroke={INK}
            strokeWidth={2}
          />
          <path
            d={`M -2 2 Q 2 ${-14 * str} 4 ${-38 * str}`}
            fill="none"
            stroke="#2B1C13"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          {/* Small clinging mud beads dripping off strands */}
          <circle cx={-12} cy={-24 * str} r={3.5} fill="#5C3F2C" />
          <circle cx={16} cy={-30 * str} r={3.8} fill="#4D3424" />
        </g>
      ) : null}

      {/* Impact mud splash droplets (on ankle hit AND knee-deep plunge) */}
      {spl > 0.04 ? (
        <g data-prop="mud-splash-droplets" fill="#4E3524" stroke={INK} strokeWidth={2.2} opacity={clamp(spl * 1.25, 0, 1)}>
          <ellipse cx={-34 - spl * 24} cy={-16 - spl * 36} rx={7} ry={4.5} />
          <ellipse cx={36 + spl * 26} cy={-18 - spl * 38} rx={7.5} ry={4.5} />
          <circle cx={-18 - spl * 12} cy={-30 - spl * 44} r={5} />
          <circle cx={20 + spl * 14} cy={-26 - spl * 48} r={5.5} />
          <circle cx={0} cy={-38 - spl * 34} r={4} fill="#6F513B" />
        </g>
      ) : null}

      {/* Suction pop burst right as the wet muddy sock breaks free! */}
      {pop > 0.04 ? (
        <g data-prop="mud-suction-pop" opacity={pop}>
          <g fill="none" stroke="#B69476" strokeWidth={3.5} strokeLinecap="round">
            <line x1={-24} y1={-12} x2={-48 - pop * 22} y2={-34 - pop * 24} />
            <line x1={24} y1={-12} x2={48 + pop * 22} y2={-34 - pop * 24} />
            <line x1={0} y1={-18} x2={0} y2={-48 - pop * 20} />
          </g>
          <circle cx={-40 - pop * 18} cy={-28 - pop * 22} r={5.5} fill="#4A3222" stroke={INK} strokeWidth={1.8} />
          <circle cx={42 + pop * 18} cy={-26 - pop * 20} r={5} fill="#4A3222" stroke={INK} strokeWidth={1.8} />
        </g>
      ) : null}
    </g>
  );
};

/** Foreground framing ferns & roots rendered IN FRONT of actors for real 3-plane camera depth! */
export const ForestForegroundOverlay: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g data-layer="forest-foreground" pointerEvents="none">
    <g transform={`translate(-20, 1085) rotate(${Math.sin(t * 1.4) * 2.5})`} opacity={0.9}>
      <path d="M 0 0 Q 95 -140 240 -90" fill="none" stroke="#13291A" strokeWidth={28} strokeLinecap="round" />
      <path d="M 0 0 Q 140 -95 310 -30" fill="none" stroke="#1A3A24" strokeWidth={24} strokeLinecap="round" />
      <path d="M 10 0 Q 45 -180 120 -205" fill="none" stroke="#13291A" strokeWidth={22} strokeLinecap="round" />
    </g>
    <g transform={`translate(1940, 1085) rotate(${-Math.sin(t * 1.3 + 1) * 2.5})`} opacity={0.9}>
      <path d="M 0 0 Q -110 -145 -260 -85" fill="none" stroke="#13291A" strokeWidth={28} strokeLinecap="round" />
      <path d="M 0 0 Q -150 -85 -320 -20" fill="none" stroke="#1A3A24" strokeWidth={24} strokeLinecap="round" />
      <path d="M -15 0 Q -55 -175 -135 -195" fill="none" stroke="#13291A" strokeWidth={22} strokeLinecap="round" />
    </g>
  </g>
);

export const RiverbankSet: React.FC<{
  t?: number;
  showKickRock?: boolean;
  rockShift?: number;
  bushTug?: number; // 0..1 branch bend when Triceratops tugs leaves
  /** Opt-in 3-plane parallax layer split ('full' preserves exact legacy rendering) */
  layerMode?: 'full' | 'bg-only' | 'mid-only';
  /** Opt-in 0..1 creeping predator approach shadow from upper-right across riverbank */
  approachShadowAmt?: number;
  /** Opt-in 0..1 close-range sniff airflow bending riverbank grass blades toward sneaker */
  sniffAirflowAmt?: number;
  /** Opt-in 0..1 gentle outdoor wind rustle */
  windRustleAmt?: number;
}> = ({
  t = 0,
  showKickRock = true,
  rockShift = 0,
  bushTug = 0,
  layerMode = 'full',
  approachShadowAmt = 0,
  sniffAirflowAmt = 0,
  windRustleAmt = 0,
}) => {
  const showBg = layerMode === 'full' || layerMode === 'bg-only';
  const showMid = layerMode === 'full' || layerMode === 'mid-only';
  const shAmt = clamp(approachShadowAmt, 0, 1);
  const airAmt = clamp(sniffAirflowAmt, 0, 1);
  const wind = clamp(windRustleAmt, 0, 1);

  return (
    <g data-set="riverbank" data-layer-mode={layerMode}>
      {showBg ? (
        <g data-sublayer="riverbank-bg">
          {/* Warm bright Cretaceous sky with soft drifting prehistoric clouds (wide overscan for 0.56x scale proof) */}
          <rect x={-1200} y={-800} width={4800} height={1420} fill="#83BAD3" />
          <rect x={-1200} y={240} width={4800} height={380} fill="#C6E0DC" opacity={0.78} />
          {[220, 860, 1480].map((cx, i) => {
            const drift = ((t * 8 + i * 240) % 2100) - 180;
            return (
              <g key={cx} transform={`translate(${(cx + drift) % 2050}, ${115 + (i % 2) * 58})`} opacity={0.55}>
                <ellipse cx={0} cy={0} rx={95} ry={28} fill="#F4FAFC" />
                <ellipse cx={58} cy={6} rx={65} ry={22} fill="#F4FAFC" />
              </g>
            );
          })}

          {/* Distant prehistoric hills & opposite-bank conifers/palms */}
          <path d="M -1200 540 L 0 540 Q 340 420 740 500 Q 1220 390 1920 495 L 3600 475 L 3600 620 L -1200 620 Z" fill="#5D8468" />
          <path d="M -1200 585 L 0 585 Q 520 515 1040 565 Q 1520 510 1920 565 L 3600 550 L 3600 650 L -1200 650 Z" fill="#476D52" />
          {/* Opposite-bank conifer trees giving genuine river depth */}
          {[140, 320, 620, 910, 1280, 1520, 1740, 2120, 2460].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, ${565 + (i % 2) * 16})`}>
              <rect x={-6} y={-24} width={12} height={42} fill="#364A3B" />
              <polygon points="0,-95 -36,-22 36,-22" fill="#32593E" />
              <polygon points="0,-128 -26,-62 26,-62" fill="#3D6B4A" />
            </g>
          ))}

          {/* Shallow sparkling turquoise river across mid-frame */}
          <rect x={-1200} y={620} width={4800} height={195} fill="#4B9CB2" />
          <rect x={-1200} y={620} width={4800} height={38} fill="#3A8398" />
          {/* Layered directional flowing water currents & sunlit glints */}
          {[120, 420, 740, 1080, 1420, 1740, 2180].map((wx, i) => {
            const drift = ((t * 36 + i * 95) % 280) - 140;
            return (
              <g key={wx}>
                <line
                  x1={wx + drift}
                  y1={662 + (i % 3) * 40}
                  x2={wx + drift + 125}
                  y2={662 + (i % 3) * 40}
                  stroke="#BCECF6"
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={0.68}
                />
                <line
                  x1={wx - drift * 0.5 + 30}
                  y1={686 + ((i + 1) % 3) * 36}
                  x2={wx - drift * 0.5 + 88}
                  y2={686 + ((i + 1) % 3) * 36}
                  stroke="#E5FAFF"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  opacity={0.5}
                />
              </g>
            );
          })}
        </g>
      ) : null}

      {showMid ? (
        <g data-sublayer="riverbank-mid">
          {/* Muddy riverbank shoreline with exposed roots & wet river pebbles (wide overscan) */}
          <path d="M -1200 790 L 0 790 Q 480 765 980 792 Q 1480 818 1920 785 L 3600 790 L 3600 1850 L -1200 1850 Z" fill="#5A7D47" stroke={INK} strokeWidth={4} />
          <path d="M -1200 798 L 0 798 Q 480 778 980 806 Q 1480 830 1920 798 L 3600 802 L 3600 832 L -1200 832 Z" fill="#6F5943" opacity={0.72} />
          <path d="M -1200 855 L 0 855 Q 640 830 1280 860 Q 1640 878 1920 850 L 3600 855 L 3600 1850 L -1200 1850 Z" fill="#466537" />
          {/* Bank rocks, pebbles & root details */}
          {[240, 580, 1110, 1460, 1690].map((px, i) => (
            <ellipse
              key={px}
              cx={px}
              cy={822 + (i % 2) * 18}
              rx={18 + (i % 3) * 7}
              ry={7 + (i % 2) * 3}
              fill={i % 2 === 0 ? '#787E84' : '#656A6F'}
              stroke={INK}
              strokeWidth={2.4}
            />
          ))}

          {/* Opt-in creeping predator shadow across right riverbank ground before snout descends */}
          {shAmt > 0.02 ? (
            <ellipse
              cx={lerp(1860, 1340, shAmt)}
              cy={888}
              rx={lerp(140, 340, shAmt)}
              ry={lerp(24, 52, shAmt)}
              fill="#0B130E"
              opacity={shAmt * 0.34}
              data-prop="predator-approach-shadow"
            />
          ) : null}

          {/* Reactive riverbank grass blades near the blue sneaker (rustle in breeze & pull toward nostril on sniff!) */}
          {(wind > 0.02 || airAmt > 0.02) ? (
            <g data-prop="reactive-river-grass" stroke="#31562D" strokeWidth={3.6} strokeLinecap="round">
              {[1140, 1176, 1214, 1266, 1304, 1352].map((gx, i) => {
                const sway = Math.sin(t * (2.6 + airAmt * 11) + i) * (2 + wind * 4 + airAmt * 8);
                const pullX = airAmt * (1235 - gx) * 0.14;
                return (
                  <g key={gx} transform={`translate(${gx}, ${892 + (i % 2) * 10})`}>
                    <line x1={0} y1={0} x2={-6 + sway + pullX} y2={-26 - airAmt * 6} />
                    <line x1={6} y1={2} x2={8 + sway * 1.1 + pullX} y2={-34 - airAmt * 8} />
                  </g>
                );
              })}
            </g>
          ) : null}

          {/* Dripping leafy Cretaceous bush on left-mid bank (visibly sways when Triceratops tugs or wind rustles!) */}
          <g transform={`translate(410, 785) rotate(${bushTug * 5.5 + Math.sin(t * 2.1) * wind * 1.8})`} data-prop="river-bush">
            <ellipse cx={-60} cy={-48} rx={95} ry={66} fill="#356638" stroke={INK} strokeWidth={4} />
            <ellipse cx={35} cy={-64} rx={105} ry={74} fill="#3E7640" stroke={INK} strokeWidth={4} />
            <ellipse cx={115} cy={-38} rx={82} ry={58} fill="#2F5A32" stroke={INK} strokeWidth={4} />
            {/* Overhanging wet branch */}
            <path
              d={`M 90 -82 Q ${158 + bushTug * 18} ${-110 + bushTug * 22} ${212 + bushTug * 20} ${-84 + bushTug * 28}`}
              fill="none"
              stroke="#4D3624"
              strokeWidth={8}
              strokeLinecap="round"
            />
            <ellipse cx={196 + bushTug * 18} cy={-86 + bushTug * 26} rx={24} ry={12} fill="#4D8A4E" stroke={INK} strokeWidth={2.5} />
          </g>

          {/* Kickable solid grey riverbank rock */}
          {showKickRock ? (
            <g transform={`translate(${710 + rockShift}, 868)`} data-prop="river-rock">
              <ellipse cx={0} cy={12} rx={68} ry={14} fill="#141F13" opacity={0.35} />
              <path
                d="M -64 12 L -56 -32 L -16 -54 L 38 -46 L 64 -8 L 54 14 Z"
                fill="#8A8E94"
                stroke={INK}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              <path d="M -38 -28 L -10 -42 L 26 -36" fill="none" stroke="#B5BAC0" strokeWidth={5} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

/** Foreground riverbank reeds & leaves framing camera edges cleanly without blocking hand/sneaker/snout! */
export const RiverbankForegroundOverlay: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g data-layer="riverbank-foreground" pointerEvents="none">
    <g transform={`translate(28, 1085) rotate(${Math.sin(t * 1.9) * 3})`}>
      <path d="M 0 0 Q 25 -155 68 -210" fill="none" stroke="#244726" strokeWidth={15} strokeLinecap="round" />
      <path d="M 38 0 Q 74 -120 148 -140" fill="none" stroke="#2D572F" strokeWidth={13} strokeLinecap="round" />
      <path d="M -18 0 Q -6 -110 22 -168" fill="none" stroke="#1E3B20" strokeWidth={14} strokeLinecap="round" />
    </g>
    <g transform={`translate(1892, 1085) rotate(${-Math.sin(t * 1.7 + 0.8) * 3})`}>
      <path d="M 0 0 Q -26 -150 -74 -205" fill="none" stroke="#244726" strokeWidth={15} strokeLinecap="round" />
      <path d="M -42 0 Q -80 -110 -158 -130" fill="none" stroke="#2D572F" strokeWidth={13} strokeLinecap="round" />
    </g>
  </g>
);

export const AlaskaSnowSet: React.FC<{
  t?: number;
  blizzard?: number; // 0 = crisp sunlit wide establishing; 1 = blinding whiteout!
  showSunlitRock?: boolean;
  showFootprints?: number; // 1 = visible footprints between door & rock; 0 = erased by mammoths!
  herdTracks?: number; // 0..1 deep mammoth hoof tracks stamping across the corridor!
  /** Opt-in 3-plane parallax layer split ('full' preserves exact legacy rendering) */
  layerMode?: 'full' | 'bg-only' | 'mid-only';
}> = ({
  t = 0,
  blizzard = 0,
  showSunlitRock = true,
  showFootprints = 1,
  herdTracks = 0,
  layerMode = 'full',
}) => {
  const bliz = clamp(blizzard, 0, 1);
  const hTracks = clamp(herdTracks, 0, 1);
  const showBg = layerMode === 'full' || layerMode === 'bg-only';
  const showMid = layerMode === 'full' || layerMode === 'mid-only';

  return (
    <g data-set="alaska-snow" data-layer-mode={layerMode}>
      {showBg ? (
        <g data-sublayer="alaska-bg">
          {/* Crisp pale Ice Age winter sky (extended overscan) */}
          <rect x={-600} y={-300} width={3120} height={960} fill="#96B5CF" />
          <rect x={-600} y={320} width={3120} height={340} fill="#CFE0EC" />

          {/* Low golden winter sun (shining on the dry rock before blizzard hits!) */}
          <g opacity={1 - bliz * 0.88}>
            <circle cx={1540} cy={205} r={62} fill="#FFF2CC" />
            <circle cx={1540} cy={205} r={122} fill="#FFE9AD" opacity={0.28} />
            {/* Warm golden sunbeam onto sunlit dry rock */}
            <polygon points="1540,205 1300,885 1620,885" fill="#FFEAB5" opacity={0.16} />
          </g>

          {/* Distant snow-capped Alaskan mountain range */}
          <path
            d="M -600 540 L 0 580 L 240 410 L 490 520 L 790 365 L 1110 515 L 1430 385 L 1720 495 L 1920 430 L 2520 520 L 2520 680 L -600 680 Z"
            fill="#7390A8"
          />
          <path
            d="M 240 410 L 315 462 L 195 470 Z M 790 365 L 885 435 L 725 438 Z M 1430 385 L 1515 445 L 1365 450 Z"
            fill="#EEF5FB"
          />
        </g>
      ) : null}

      {showMid ? (
        <g data-sublayer="alaska-mid">
          {/* Wide snowy Alaskan plain with layered snowdrifts (extended overscan) */}
          <path d="M -600 640 L 0 640 Q 520 618 980 642 Q 1480 662 1920 634 L 2520 640 L 2520 1480 L -600 1480 Z" fill="#DCE7F1" />
          <path d="M -600 760 L 0 760 Q 640 738 1280 765 Q 1620 780 1920 755 L 2520 760 L 2520 1480 L -600 1480 Z" fill="#EBF3F9" />

          {/* Dry golden grass tufts poking through the snow (bending in wind as blizzard rises!) */}
          {[180, 390, 660, 940, 1180, 1590, 1790].map((gx, i) => {
            const windLean = -bliz * 18 + Math.sin(t * (2.5 + bliz * 10) + i) * (2 + bliz * 5);
            return (
              <g key={gx} transform={`translate(${gx}, ${768 + (i % 3) * 28})`} stroke="#A88E56" strokeWidth={3.6} strokeLinecap="round">
                <line x1={0} y1={0} x2={-10 + windLean} y2={-28} />
                <line x1={4} y1={0} x2={4 + windLean} y2={-36} />
                <line x1={8} y1={0} x2={18 + windLean} y2={-25} />
              </g>
            );
          })}

          {/* Hero's footprints between Red Door (x~520) and Sunlit Dry Rock (x~1360) */}
          {showFootprints > 0.05 ? (
            <g opacity={clamp(showFootprints, 0, 1) * 0.68} fill="#95AEBE" data-prop="snow-footprints">
              {[610, 695, 780, 865, 950, 1035, 1120, 1205].map((fx, i) => (
                <ellipse key={fx} cx={fx} cy={888 + (i % 2) * 14} rx={16} ry={6} />
              ))}
            </g>
          ) : null}

          {/* Heavy Mammoth Herd Hoof Tracks trampling & erasing Hero's footprints! */}
          {hTracks > 0.05 ? (
            <g opacity={hTracks * 0.72} fill="#8199AE" data-prop="mammoth-tracks">
              {[580, 690, 800, 910, 1020, 1130, 1240].map((mx, i) => (
                <ellipse key={mx} cx={mx} cy={894 + (i % 2) * 22} rx={36} ry={13} />
              ))}
            </g>
          ) : null}

          {/* Sunlit Dry Rock a few steps from the Red Elevator Door */}
          {showSunlitRock ? (
            <g transform="translate(1390, 895)" data-prop="sunlit-dry-rock">
              <ellipse cx={0} cy={14} rx={126} ry={22} fill="#7B93AB" opacity={0.38} />
              <path
                d="M -116 14 L -102 -56 L -38 -88 L 48 -84 L 108 -44 L 114 14 Z"
                fill="#8D8276"
                stroke={INK}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              {/* Warm sunlit top surface */}
              <path
                d="M -86 -54 L -36 -82 L 46 -78 L 88 -48 L 28 -36 L -52 -38 Z"
                fill="#C7B293"
                opacity={1 - bliz * 0.7}
              />
            </g>
          ) : null}

          {/* Dynamic Blizzard Powder Snow & Whiteout Haze */}
          {bliz > 0.02 ? (
            <g data-prop="alaska-blizzard">
              <rect x={-600} y={-300} width={3120} height={1780} fill="#EEF5FC" opacity={bliz * 0.68} />
              {Array.from({ length: 46 }, (_, i) => {
                const sx = ((i * 197 - t * (360 + (i % 5) * 95)) % 2080 + 2080) % 2080 - 80;
                const sy = ((i * 131 + t * (95 + (i % 4) * 35)) % 1160) - 40;
                return (
                  <g key={i} opacity={clamp(bliz * 1.15, 0.25, 0.92)}>
                    <ellipse cx={sx} cy={sy} rx={6 + (i % 3) * 4} ry={3 + (i % 2) * 2} fill="#FFFFFF" />
                    {i % 2 === 0 ? (
                      <line
                        x1={sx}
                        y1={sy}
                        x2={sx + 74 * bliz}
                        y2={sy - 16 * bliz}
                        stroke="#FFFFFF"
                        strokeWidth={3.2}
                        strokeLinecap="round"
                        opacity={0.58}
                      />
                    ) : null}
                  </g>
                );
              })}
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

/** Foreground blowing snowdrifts & snow streaks in front of actors in Alaska! */
export const AlaskaForegroundOverlay: React.FC<{ t?: number; blizzard?: number }> = ({ t = 0, blizzard = 0 }) => {
  const bliz = clamp(blizzard, 0, 1);
  return (
    <g data-layer="alaska-foreground" pointerEvents="none">
      {/* Bottom snowdrift banks framing lens */}
      <path d="M -80 1085 Q 240 1005 560 1085 Z" fill="#F2F8FC" opacity={0.82} />
      <path d="M 1420 1085 Q 1700 1012 2000 1085 Z" fill="#F2F8FC" opacity={0.82} />
      {bliz > 0.1 ? (
        <g opacity={bliz * 0.72}>
          {Array.from({ length: 18 }, (_, i) => {
            const sx = ((i * 263 - t * (520 + (i % 4) * 120)) % 2100 + 2100) % 2100 - 100;
            const sy = (i * 173 + t * 140) % 1080;
            return (
              <line
                key={i}
                x1={sx}
                y1={sy}
                x2={sx + 110 * bliz}
                y2={sy - 20 * bliz}
                stroke="#FFFFFF"
                strokeWidth={4.5}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

// ============================================================================
// 4. REEM EARPIECE PICTURE-IN-PICTURE CUTAWAY (FOR MUSEUM MIC LINES & LAUGHS)
// ============================================================================

export const ReemEarpieceInset: React.FC<{
  lang: Xero12Lang;
  t: number;
  x?: number;
  y?: number;
  talking?: boolean;
  laughing?: boolean;
  holdingLeaflet?: boolean;
  leaningIn?: boolean;
}> = ({
  lang,
  t,
  x = 1485,
  y = 58,
  talking = false,
  laughing = false,
  holdingLeaflet = false,
  leaningIn = false,
}) => {
  const isAr = lang === 'ar';
  return (
    <g transform={`translate(${x}, ${y})`} data-prop="reem-earpiece-inset">
      <defs>
        <clipPath id="reemInsetClip">
          <rect x={0} y={0} width={375} height={240} rx={14} />
        </clipPath>
      </defs>
      <rect x={-4} y={-4} width={383} height={248} rx={14} fill="#1A1822" stroke="#474254" strokeWidth={3.5} />
      <g clipPath="url(#reemInsetClip)">
        <rect x={0} y={0} width={375} height={240} fill="#23202D" />
        {/* Quiet top muted-burgundy architectural hairline unified with curated museum signage */}
        <rect x={0} y={0} width={375} height={5} fill="#8C333B" />
        {/* Warm desk lamp glow */}
        <circle cx={80} cy={40} r={120} fill="#F4C77B" opacity={0.12} />
        {/* Reem sitting at mic */}
        <Actor
          look={XERO12_LOOKS.reem}
          pose={{
            ...basePose,
            x: 185,
            y: 300,
            scale: 1.08,
            facing: -1,
            yaw: leaningIn ? -0.25 : -0.38,
            tilt: laughing ? Math.sin(t * 14) * 5 - 6 : leaningIn ? -9 : 0,
            expr: laughing ? 'happy' : leaningIn ? 'worried' : 'smug',
            mouthOpen: talking ? 0.45 + Math.abs(Math.sin(t * 15)) * 0.4 : laughing ? 0.72 : 0,
            armL: holdingLeaflet ? { a: 44, b: 62 } : { a: 20, b: 42 },
            armR: { a: 16, b: 32 },
            groundY: 420,
          }}
        />
        {/* Leaflet flipped to Museum Café ad */}
        {holdingLeaflet ? (
          <g transform="translate(88, 128) rotate(-10)">
            <rect x={0} y={0} width={96} height={74} rx={4} fill="#F4EFE3" stroke={INK} strokeWidth={3} />
            <text
              x={48}
              y={32}
              textAnchor="middle"
              fontSize={13}
              fontWeight={800}
              fill="#8C333B"
              className={isAr ? 'font-ar' : ''}
            >
              {isAr ? 'مطعم المتحف' : 'MUSEUM CAFÉ'}
            </text>
            <text
              x={48}
              y={54}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill="#3E3947"
              className={isAr ? 'font-ar' : ''}
            >
              {isAr ? 'شوربة ساخنة!' : 'Fresh Soup!'}
            </text>
          </g>
        ) : null}
        {/* Gooseneck Mic foreground */}
        <path d="M 48 245 Q 64 172 118 164" fill="none" stroke="#111018" strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={124} cy={163} rx={14} ry={10} fill="#464A5A" stroke={INK} strokeWidth={3} />
        {/* Top-left subtle live indicator badge (curated charcoal + warm off-white + 1 semantic burgundy active dot) */}
        <rect x={14} y={14} width={isAr ? 132 : 126} height={28} rx={6} fill="#1A1822" stroke="#3A3646" strokeWidth={1.6} opacity={0.94} />
        <circle cx={30} cy={28} r={4.8} fill={talking || laughing ? '#B44B54' : '#666074'} />
        <text
          x={isAr ? 86 : 82}
          y={33}
          textAnchor="middle"
          fontSize={14}
          fontWeight={700}
          fill="#F4EFE6"
          className={isAr ? 'font-ar' : ''}
        >
          {isAr ? 'ريم · السماعة' : 'REEM · MIC'}
        </text>
      </g>
    </g>
  );
};

// ============================================================================
// 5. DOUBLE-CLICK AUDIO VISUAL RINGS (FOREST & ALASKA SOUND NAVIGATION)
// ============================================================================

export const DoubleClickWaveRings: React.FC<{
  x: number;
  y: number;
  pulse: number; // 0..1 active ring expansion
  label?: string;
}> = ({ x, y, pulse, label }) => {
  if (pulse <= 0.02) return null;
  return (
    <g transform={`translate(${x}, ${y})`} data-prop="double-click-rings">
      <circle
        cx={0}
        cy={0}
        r={24 + pulse * 95}
        fill="none"
        stroke="#FFE07D"
        strokeWidth={4}
        opacity={(1 - pulse) * 0.85}
      />
      <circle
        cx={0}
        cy={0}
        r={12 + Math.max(0, pulse - 0.18) * 85}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={3}
        opacity={Math.max(0, 1 - pulse) * 0.75}
      />
      {label ? (
        <text
          x={0}
          y={-36 - pulse * 18}
          textAnchor="middle"
          fontSize={22}
          fontWeight={800}
          fill="#FFF3C4"
          stroke={INK}
          strokeWidth={4}
          paintOrder="stroke"
          opacity={clamp(1.2 - pulse, 0, 1)}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};
