import { StoryBeatKind, StoryBeatSpec } from '../engine/pacing';
import { compileSceneEventsToSfxCues, SceneEvent } from '../engine/eventCoupler';
import {
  FULL_SUBTITLE_POLICY,
  resolveSubtitleAt,
  SubtitleCue,
  SubtitlePolicy,
} from '../engine/subtitles';
import type { SfxCue, ShotSize } from './timelineData';

export type Xero12Lang = 'ar' | 'en';
export type Xero12SpeakerId = 'hero' | 'reem' | 'kid';

export interface ActBand {
  id: string;
  label: string;
  start: number;
  color: string;
}

export interface ShotSpec {
  id: string;
  start: number;
  end: number;
  size: ShotSize;
  loopLabel: string;
  title: string;
  note: string;
}

export interface Xero12DialogueCue {
  speaker: Xero12SpeakerId;
  start: number;
  end: number;
  viaEarpiece?: boolean;
}

export interface Xero12Bookmark {
  label: string;
  time: number;
}

export interface Xero12ActionBeat extends StoryBeatSpec {
  /** Concrete visual acting cue consumed directly by xero12ShotsPart1/Part2 renderers. */
  actionId: string;
}

/** Exact verified durations probed directly from the two master MP3 recordings. */
export const XERO12_AR_DURATION = 357.55; // 05:57.55
export const XERO12_EN_DURATION = 415.24; // 06:55.24

/**
 * Non-destructive voiced tracks: narrator remains 100% clean, while Reem's
 * `viaEarpiece` lines (and her tiny floor shout in X14) carry crisp radio-earpiece EQ.
 */
export const XERO12_AR_VOICEOVER_URL = '/assets/aistudio/xero12_ar_voiced.mp3';
export const XERO12_EN_VOICEOVER_URL = '/assets/aistudio/xero12_en_voiced.mp3';

export const XERO12_DEFAULT_SUBTITLE_POLICY: SubtitlePolicy = FULL_SUBTITLE_POLICY;

/**
 * Exact shot-local event offsets (seconds inside each shot), verified directly against
 * ffmpeg silencedetect islands & full listening of BOTH master recordings.
 */
export interface Xero12ShotTimingAnchors {
  X01: { peekShoe: number; reach: number; snoutDrop: number; pullBack: number; reemLine: number };
  X02: { signFocus: number; layoutSplit: number; reemWalk: number; reemChair: number; putEarpiece: number; stepIn: number };
  X03: { stepOut: number; mudSink: number; lookSock: number; turnBack: number; noWall: number; pushButton: number; reemRule: number; heroAsk: number; leaflet: number };
  X04: { lookAround: number; spotLog: number; sitLog: number; wringSock: number; benchQuote: number; logMoves: number; legsReveal: number };
  X05: { shoeLands: number; chaseStart: number; reemLaughs: number; heroYells: number; reemCam: number; twigSnag: number; putBackOn: number };
  X06: { lookLost: number; callReem: number; reemQuiet: number; click1: number; turnLeft: number; turnRight: number; lampBlink: number; sitWait: number; stepIn: number };
  X07: { kickRock: number; trikeEat: number; eyeBlink1: number; eyeBlink2: number; towelThought: number; reemDrink: number; reemRight: number; trexRise: number; riverCross: number };
  X08: { hideDoor: number; hornBob: number; trexWatch: number; toeItch: number; shakeShoe: number; beetleOut: number; shoeSlips: number };
  X09: { repriseSnout: number; reemEcho: number; inhale: number; laceUpNose: number; sneeze: number; shoeSmack: number; hornSnag: number; branchSnap: number; trexTurns: number; doorClicks: number; doorOpens: number };
  X10: { grabLace: number; doorSnap: number; lookSock: number; askWarm: number; reemLaugh: number; snowBlast: number };
  X11: { wideEstablish: number; earpieceDrop: number; mammothsGraze: number; shiverSock: number; walkToRock: number; sitRock: number; wringSock: number; tuckFoot: number; watchTimer: number; readyStand: number };
  X12: { babyMammoth: number; motherBehind: number; herdLine: number; count123: number; windSnow: number; passLast: number; tracksGone: number; doorHidden: number };
  X13: { callReem: number; earEmpty: number; kneelFeel: number; pocketSock: number; whiteoutLook: number; clicksSnow: number; turnHead: number; doubleBack: number; redPaint: number };
  X14: { doorOpen: number; tinyVoice: number; spotEarpiece: number; scoopZip: number };
  X15: { reemHoldsShoe: number; slotExplain: number; flipSnot: number; sellJoke: number; kidAsks: number; montageThink: number; benchJoke: number; reactionHold: number };
}

export const XERO12_AR_ANCHORS: Xero12ShotTimingAnchors = {
  // X01: 0.00 -> 15.40 (exact speech map: 0.19 timer, 2.71 left/sneaker, 5.40 lean/reach, 6.85 T. rex drop, 8.35 sniff, 9.66 pull back, 10.64 earpiece, 13.44 Reem)
  X01: { peekShoe: 2.71, reach: 5.4, snoutDrop: 6.85, pullBack: 9.66, reemLine: 13.35 },
  // X02: 15.40 -> 38.30 (dur 22.90 — exact speech map: 18.62 red door & screen (lt 3.22), 21.70 3 trips (lt 6.30), 25.49 two spots (lt 10.09), 27.36 chair/mic (lt 11.96), 29.81 Reem chose chair (lt 14.41))
  X02: { signFocus: 3.22, layoutSplit: 10.09, reemWalk: 11.96, reemChair: 14.3, putEarpiece: 20.1, stepIn: 21.4 },
  // X03: 38.30 -> 68.90 (dur 30.60)
  X03: { stepOut: 0.8, mudSink: 3.7, lookSock: 6.4, turnBack: 11.7, noWall: 14.5, pushButton: 16.7, reemRule: 20.4, heroAsk: 23.9, leaflet: 26.2 },
  // X04: 68.90 -> 91.90 (dur 23.00)
  X04: { lookAround: 0.4, spotLog: 4.8, sitLog: 7.6, wringSock: 9.8, benchQuote: 12.0, logMoves: 15.2, legsReveal: 17.0 },
  // X05: 91.90 -> 113.70 (dur 21.80)
  X05: { shoeLands: 1.8, chaseStart: 5.6, reemLaughs: 8.2, heroYells: 10.7, reemCam: 14.2, twigSnag: 16.8, putBackOn: 19.0 },
  // X06: 113.70 -> 135.90 (dur 22.20)
  X06: { lookLost: 0.3, callReem: 2.5, reemQuiet: 4.6, click1: 9.2, turnLeft: 12.4, turnRight: 13.8, lampBlink: 15.6, sitWait: 17.6, stepIn: 19.6 },
  // X07: 135.90 -> 167.20 (dur 31.30)
  X07: { kickRock: 2.6, trikeEat: 6.7, eyeBlink1: 9.6, eyeBlink2: 12.2, towelThought: 15.0, reemDrink: 19.0, reemRight: 21.9, trexRise: 24.4, riverCross: 27.6 },
  // X08: 167.20 -> 186.70 (dur 19.50)
  X08: { hideDoor: 0.4, hornBob: 3.4, trexWatch: 6.8, toeItch: 9.5, shakeShoe: 11.8, beetleOut: 14.0, shoeSlips: 16.2 },
  // X09: 186.70 -> 215.65 (dur 28.95) — EXACT AR SNEEZE at 199.6s (lt=12.9s), BRANCH SNAP at 207.8s (lt=21.1s)!
  X09: { repriseSnout: 0.4, reemEcho: 4.4, inhale: 9.1, laceUpNose: 10.5, sneeze: 12.9, shoeSmack: 13.7, hornSnag: 15.6, branchSnap: 21.1, trexTurns: 23.0, doorClicks: 24.8, doorOpens: 26.5 },
  // X10: 215.65 -> 230.45 (dur 14.80)
  X10: { grabLace: 0.3, doorSnap: 2.4, lookSock: 5.2, askWarm: 7.6, reemLaugh: 11.1, snowBlast: 12.9 },
  // X11: 230.45 -> 260.55 (dur 30.10) — EXACT AR EARPIECE DROP at 233.4s (lt=2.95s)!
  X11: { wideEstablish: 0.2, earpieceDrop: 2.95, mammothsGraze: 6.0, shiverSock: 12.3, walkToRock: 15.2, sitRock: 18.2, wringSock: 20.8, tuckFoot: 22.8, watchTimer: 25.0, readyStand: 27.8 },
  // X12: 260.55 -> 285.35 (dur 24.80)
  X12: { babyMammoth: 0.3, motherBehind: 3.0, herdLine: 5.4, count123: 8.6, windSnow: 12.2, passLast: 18.4, tracksGone: 20.6, doorHidden: 22.4 },
  // X13: 285.35 -> 315.95 (dur 30.60)
  X13: { callReem: 0.3, earEmpty: 3.4, kneelFeel: 6.2, pocketSock: 11.4, whiteoutLook: 14.6, clicksSnow: 16.6, turnHead: 19.1, doubleBack: 24.4, redPaint: 27.6 },
  // X14: 315.95 -> 326.55 (dur 10.60) — EXACT AR TINY VOICE at 319.23s (lt=3.28s)!
  X14: { doorOpen: 0.2, tinyVoice: 3.25, spotEarpiece: 5.0, scoopZip: 8.2 },
  // X15: 326.55 -> 357.55 (dur 31.00)
  X15: { reemHoldsShoe: 1.4, slotExplain: 4.1, flipSnot: 7.6, sellJoke: 13.3, kidAsks: 17.5, montageThink: 21.4, benchJoke: 27.8, reactionHold: 29.9 },
};

export const XERO12_EN_ANCHORS: Xero12ShotTimingAnchors = {
  // X01: 0.00 -> 17.75 (Reach 6.20s, Snout 7.27s, Pull Back 11.16s, Reem 15.04s)
  X01: { peekShoe: 2.5, reach: 6.2, snoutDrop: 7.27, pullBack: 11.16, reemLine: 14.8 },
  // X02: 17.75 -> 42.75 (dur 25.00)
  X02: { signFocus: 3.2, layoutSplit: 10.0, reemWalk: 12.8, reemChair: 15.5, putEarpiece: 21.1, stepIn: 22.6 },
  // X03: 42.75 -> 80.05 (dur 37.30)
  X03: { stepOut: 0.8, mudSink: 3.7, lookSock: 7.2, turnBack: 13.1, noWall: 16.8, pushButton: 21.8, reemRule: 27.1, heroAsk: 30.6, leaflet: 32.8 },
  // X04: 80.05 -> 106.55 (dur 26.50)
  X04: { lookAround: 0.4, spotLog: 6.4, sitLog: 8.8, wringSock: 10.8, benchQuote: 12.9, logMoves: 15.6, legsReveal: 17.8 },
  // X05: 106.55 -> 129.65 (dur 23.10)
  X05: { shoeLands: 1.8, chaseStart: 5.2, reemLaughs: 8.6, heroYells: 11.7, reemCam: 14.0, twigSnag: 18.2, putBackOn: 20.4 },
  // X06: 129.65 -> 157.50 (dur 27.85)
  X06: { lookLost: 0.3, callReem: 2.4, reemQuiet: 4.6, click1: 9.4, turnLeft: 11.4, turnRight: 13.2, lampBlink: 15.6, sitWait: 20.6, stepIn: 23.4 },
  // X07: 157.50 -> 197.70 (dur 40.20)
  X07: { kickRock: 2.3, trikeEat: 6.0, eyeBlink1: 10.4, eyeBlink2: 14.0, towelThought: 17.8, reemDrink: 24.3, reemRight: 28.4, trexRise: 30.6, riverCross: 34.6 },
  // X08: 197.70 -> 221.25 (dur 23.55)
  X08: { hideDoor: 0.4, hornBob: 3.4, trexWatch: 7.2, toeItch: 10.6, shakeShoe: 13.6, beetleOut: 15.6, shoeSlips: 18.2 },
  // X09: 221.25 -> 252.50 (dur 31.25) — EXACT EN SNEEZE at 236.98s (lt=15.73s), BRANCH SNAP at 245.1s (lt=23.85s)!
  X09: { repriseSnout: 0.4, reemEcho: 4.9, inhale: 11.6, laceUpNose: 12.9, sneeze: 15.73, shoeSmack: 16.9, hornSnag: 18.9, branchSnap: 23.85, trexTurns: 26.6, doorClicks: 28.6, doorOpens: 30.0 },
  // X10: 252.50 -> 270.85 (dur 18.35)
  X10: { grabLace: 0.3, doorSnap: 2.4, lookSock: 7.3, askWarm: 9.2, reemLaugh: 12.8, snowBlast: 15.1 },
  // X11: 270.85 -> 302.60 (dur 31.75) — EXACT EN EARPIECE DROP at 273.8s (lt=2.95s)!
  X11: { wideEstablish: 0.2, earpieceDrop: 2.95, mammothsGraze: 6.0, shiverSock: 12.7, walkToRock: 16.4, sitRock: 19.6, wringSock: 21.4, tuckFoot: 23.2, watchTimer: 26.8, readyStand: 29.4 },
  // X12: 302.60 -> 329.30 (dur 26.70)
  X12: { babyMammoth: 0.3, motherBehind: 3.2, herdLine: 5.8, count123: 8.8, windSnow: 12.2, passLast: 17.8, tracksGone: 20.6, doorHidden: 23.8 },
  // X13: 329.30 -> 361.35 (dur 32.05)
  X13: { callReem: 0.3, earEmpty: 3.3, kneelFeel: 6.3, pocketSock: 11.8, whiteoutLook: 14.5, clicksSnow: 17.0, turnHead: 19.4, doubleBack: 24.4, redPaint: 27.8 },
  // X14: 361.35 -> 376.50 (dur 15.15) — EXACT EN TINY VOICE at 366.73s (lt=5.38s)!
  X14: { doorOpen: 0.2, tinyVoice: 5.38, spotEarpiece: 7.4, scoopZip: 11.2 },
  // X15: 376.50 -> 415.24 (dur 38.74)
  X15: { reemHoldsShoe: 1.8, slotExplain: 4.6, flipSnot: 8.7, sellJoke: 13.8, kidAsks: 19.2, montageThink: 24.2, benchJoke: 34.8, reactionHold: 37.2 },
};

// ============================================================================
// ACTS (6 Story Acts per Language)
// ============================================================================

export const XERO12_AR_ACTS: ActBand[] = [
  { id: 'cold-open', label: 'الافتتاحية والمتحف', start: 0, color: '#E07A28' },
  { id: 'stop1-forest', label: 'المحطة ١: الغابة', start: 38.3, color: '#3E8A5C' },
  { id: 'stop2-river', label: 'المحطة ٢: النهر', start: 135.9, color: '#2B7DE9' },
  { id: 'sneeze-escape', label: 'عطسة التي ريكس', start: 186.7, color: '#D94A38' },
  { id: 'stop3-alaska', label: 'المحطة ٣: ألاسكا', start: 230.45, color: '#78B4DC' },
  { id: 'museum-finale', label: 'العودة والنكتة', start: 326.55, color: '#F0B44A' },
];

export const XERO12_EN_ACTS: ActBand[] = [
  { id: 'cold-open', label: 'Cold Open & Museum', start: 0, color: '#E07A28' },
  { id: 'stop1-forest', label: 'Stop 1: Ancient Forest', start: 42.75, color: '#3E8A5C' },
  { id: 'stop2-river', label: 'Stop 2: Riverbank', start: 157.5, color: '#2B7DE9' },
  { id: 'sneeze-escape', label: 'T. rex Sneeze & Escape', start: 221.25, color: '#D94A38' },
  { id: 'stop3-alaska', label: 'Stop 3: Ice Age Alaska', start: 270.85, color: '#78B4DC' },
  { id: 'museum-finale', label: 'Museum Finale', start: 376.5, color: '#F0B44A' },
];

// ============================================================================
// CONTIGUOUS 15-SHOT MASTER TIMELINES (INDEPENDENTLY TIMED PER LANGUAGE!)
// ============================================================================

export const XERO12_AR_SHOTS: ShotSpec[] = [
  { id: 'X01', start: 0.0, end: 15.4, size: 'Medium', loopLabel: 'الافتتاحية', title: 'Thumbnail Cold Open — T. rex Snout & Blue Sneaker', note: 'Active from t=0: ticking countdown, glance -> peek -> reach -> T. rex snout descends -> yank back -> Reem quip.' },
  { id: 'X02', start: 15.4, end: 38.3, size: 'Wide', loopLabel: 'المتحف', title: 'Half an Hour Earlier — Museum Red Elevator', note: 'Rich gallery, localized exhibit screen, Reem walking to chair & mic, Hero putting on earpiece & entering.' },
  { id: 'X03', start: 38.3, end: 68.9, size: 'Medium', loopLabel: 'المحطة ١ — الغابة', title: 'Mud Squelch & Standalone Red Door', note: 'Ankle-deep mud splash, wet sock shock, standalone door no-wall reveal, 12:00 timer & 10s rule + café leaflet.' },
  { id: 'X04', start: 68.9, end: 91.9, size: 'Close-Up', loopLabel: 'المحطة ١ — الغابة', title: 'The Walking Bench — Giant Millipede', note: 'Wrings sock on mossy brown log; log starts moving revealing undulating rows of Arthropleura legs.' },
  { id: 'X05', start: 91.9, end: 113.7, size: 'Wide', loopLabel: 'المحطة ١ — الغابة', title: 'Sneaker Chase & Reem Laughing', note: 'Sneaker flies onto millipede back; bending ferns chase; Reem laughs at screen; twig snags shoelace.' },
  { id: 'X06', start: 113.7, end: 135.9, size: 'Medium', loopLabel: 'المحطة ١ — الغابة', title: 'Lost in Trees — Two Clicks & Blinking Lamp', note: 'Identical trunks; Hero listens, turns left/right, follows double clicks to small blinking lamp.' },
  { id: 'X07', start: 135.9, end: 167.2, size: 'Wide', loopLabel: 'المحطة ٢ — النهر', title: 'Riverbank, Blinking Triceratops & T. rex Crossing', note: 'Kicks rock; Triceratops tugs dripping branch & blinks; T. rex rises & wades splashing shallow river.' },
  { id: 'X08', start: 167.2, end: 186.7, size: 'Medium', loopLabel: 'المحطة ٢ — النهر', title: 'Hiding Behind Door, Beetle & Slipped Sneaker', note: 'Bobbing horn over bush; beetle drops from shaken wet sneaker; shoe skids right under T. rex.' },
  { id: 'X09', start: 186.7, end: 215.65, size: 'Close-Up', loopLabel: 'المحطة ٢ — النهر', title: 'Shoelace Up Nostril, SNEEZE & Branch Snap', note: 'Abbreviated reprise -> loose lace flicks up nostril -> SNEEZE -> branch snaps -> 2 clicks -> dive inside!' },
  { id: 'X10', start: 215.65, end: 230.45, size: 'Medium', loopLabel: 'المصعد', title: 'Snapped Blue Lace & Sudden Snow Blast', note: 'Door snaps lace leaving 2 inches of blue string + wet sock; Reem laughs as snow blasts Hero.' },
  { id: 'X11', start: 230.45, end: 260.55, size: 'Wide', loopLabel: 'المحطة ٣ — ألاسكا', title: 'Alaska Wide Establishing, Earpiece Drop & Sunlit Rock', note: 'Wide layout with sunlit dry rock, red door & mammoth path; clear earpiece drop at threshold; wrings sock.' },
  { id: 'X12', start: 260.55, end: 285.35, size: 'Wide', loopLabel: 'المحطة ٣ — ألاسكا', title: 'Mammoth Herd & Whiteout Blizzard', note: 'Baby mammoth, mother & herd pass; wind intensifies burying footprints and hiding the red door.' },
  { id: 'X13', start: 285.35, end: 315.95, size: 'Medium', loopLabel: 'المحطة ٣ — ألاسكا', title: 'Earpiece Gone — Two Clicks in Snow -> Red Paint', note: 'Empty ear shock; kneeling search for sock; same 2 clicks head-turn -> fingertips wipe snow revealing RED!' },
  { id: 'X14', start: 315.95, end: 326.55, size: 'Close-Up', loopLabel: 'المحطة ٣ — ألاسكا', title: 'Door Opens & Tiny Furious Voice by Bare Foot', note: 'Earpiece on threshold yells "ادخل يا حمار!"; Hero scoops earpiece and zips securely in pocket.' },
  { id: 'X15', start: 326.55, end: XERO12_AR_DURATION, size: 'Medium', loopLabel: 'المتحف — النهاية', title: 'Snotty Sneaker, Museum Kid & Bench-Legs Joke', note: 'Reem holds snotty short-lace sneaker; kid asks if scary; bench-legs advice + comic reaction beat!' },
];

export const XERO12_EN_SHOTS: ShotSpec[] = [
  { id: 'X01', start: 0.0, end: 17.75, size: 'Medium', loopLabel: 'Cold Open', title: 'Thumbnail Cold Open — T. rex Snout & Blue Sneaker', note: 'Active from t=0: ticking countdown, glance -> peek -> reach -> T. rex snout descends -> yank back -> Reem quip.' },
  { id: 'X02', start: 17.75, end: 42.75, size: 'Wide', loopLabel: 'Museum', title: 'Half an Hour Earlier — Museum Red Elevator', note: 'Rich gallery, localized exhibit screen, Reem walking to chair & mic, Hero putting on earpiece & entering.' },
  { id: 'X03', start: 42.75, end: 80.05, size: 'Medium', loopLabel: 'Stop 1 — Forest', title: 'Mud Squelch & Standalone Red Door', note: 'Ankle-deep mud splash, wet sock shock, standalone door no-wall reveal, 12:00 timer & 10s rule + café leaflet.' },
  { id: 'X04', start: 80.05, end: 106.55, size: 'Close-Up', loopLabel: 'Stop 1 — Forest', title: 'The Walking Bench — Giant Millipede', note: 'Wrings sock on mossy brown log; bench starts walking revealing undulating rows of tiny legs.' },
  { id: 'X05', start: 106.55, end: 129.65, size: 'Wide', loopLabel: 'Stop 1 — Forest', title: 'Sneaker Chase & Reem Laughing', note: 'Sneaker flies onto millipede back; bending ferns chase; Reem laughs at screen; twig snags shoelace.' },
  { id: 'X06', start: 129.65, end: 157.5, size: 'Medium', loopLabel: 'Stop 1 — Forest', title: 'Lost in Trees — Two Clicks & Blinking Lamp', note: 'Identical trunks; Hero listens, turns left/right, follows double clicks to small blinking lamp.' },
  { id: 'X07', start: 157.5, end: 197.7, size: 'Wide', loopLabel: 'Stop 2 — Riverbank', title: 'Riverbank, Blinking Triceratops & T. rex Crossing', note: 'Kicks rock; Triceratops tugs dripping branch & blinks; T. rex rises & wades splashing shallow river.' },
  { id: 'X08', start: 197.7, end: 221.25, size: 'Medium', loopLabel: 'Stop 2 — Riverbank', title: 'Hiding Behind Door, Beetle & Slipped Sneaker', note: 'Bobbing horn over bush; beetle drops from shaken wet sneaker; shoe skids right under T. rex.' },
  { id: 'X09', start: 221.25, end: 252.5, size: 'Close-Up', loopLabel: 'Stop 2 — Riverbank', title: 'Shoelace Up Nostril, SNEEZE & Branch Snap', note: 'Abbreviated reprise -> loose lace flicks up nostril -> SNEEZE -> branch snaps -> 2 clicks -> dive inside!' },
  { id: 'X10', start: 252.5, end: 270.85, size: 'Medium', loopLabel: 'Elevator', title: 'Snapped Blue Lace & Sudden Snow Blast', note: 'Door snaps lace leaving 2 inches of blue string + wet sock; Reem laughs as snow blasts Hero.' },
  { id: 'X11', start: 270.85, end: 302.6, size: 'Wide', loopLabel: 'Stop 3 — Alaska', title: 'Alaska Wide Establishing, Earpiece Drop & Sunlit Rock', note: 'Wide layout with sunlit dry rock, red door & mammoth path; clear earpiece drop at threshold; wrings sock.' },
  { id: 'X12', start: 302.6, end: 329.3, size: 'Wide', loopLabel: 'Stop 3 — Alaska', title: 'Mammoth Herd & Whiteout Blizzard', note: 'Baby mammoth, mother & herd pass; wind intensifies burying footprints and hiding the red door.' },
  { id: 'X13', start: 329.3, end: 361.35, size: 'Medium', loopLabel: 'Stop 3 — Alaska', title: 'Earpiece Gone — Two Clicks in Snow -> Red Paint', note: 'Empty ear shock; kneeling search for sock; same 2 clicks head-turn -> fingertips wipe snow revealing RED!' },
  { id: 'X14', start: 361.35, end: 376.5, size: 'Close-Up', loopLabel: 'Stop 3 — Alaska', title: 'Door Opens & Tiny Furious Voice by Bare Foot', note: 'Earpiece on threshold yells "Get IN, you idiot!"; Hero scoops earpiece and zips securely in pocket.' },
  { id: 'X15', start: 376.5, end: XERO12_EN_DURATION, size: 'Medium', loopLabel: 'Museum Finale', title: 'Snotty Sneaker, Museum Kid & Bench-Legs Joke', note: 'Reem holds snotty short-lace sneaker; kid asks if scary; bench-legs advice + comic reaction beat!' },
];

// ============================================================================
// REAL <= 3.0s ACTION-BEAT TIMELINES (DIRECTLY WIRED INTO SCENE RENDERERS!)
// Every beat below represents a concrete visual action, character reaction,
// prop interaction, or creature reveal — NEVER dummy padding!
// ============================================================================

const makeBeats = (
  dur: number,
  defs: Array<{ at: number; actionId: string; kind: StoryBeatKind; label: string }>,
): Xero12ActionBeat[] => {
  const sorted = [...defs].sort((a, b) => a.at - b.at);
  const out: Xero12ActionBeat[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = i === 0 ? 0 : +sorted[i].at.toFixed(3);
    const end = i === sorted.length - 1 ? +dur.toFixed(3) : +sorted[i + 1].at.toFixed(3);
    if (end <= start) continue;
    // Guarantee hard <= 2.95s cap by splitting only if a beat spans > 2.90s into explicit continuation action
    if (end - start > 2.9) {
      const chunks = Math.ceil((end - start) / 2.75);
      for (let c = 0; c < chunks; c++) {
        const cs = +(start + ((end - start) * c) / chunks).toFixed(3);
        const ce = c === chunks - 1 ? end : +(start + ((end - start) * (c + 1)) / chunks).toFixed(3);
        out.push({
          start: cs,
          end: ce,
          kind: sorted[i].kind,
          actionId: c === 0 ? sorted[i].actionId : `${sorted[i].actionId}_cont_${c}`,
          label: sorted[i].label,
        });
      }
    } else {
      out.push({
        start,
        end,
        kind: sorted[i].kind,
        actionId: sorted[i].actionId,
        label: sorted[i].label,
      });
    }
  }
  return out;
};

const buildRealActionBeats = (
  shots: readonly ShotSpec[],
  a: Xero12ShotTimingAnchors,
): Record<string, Xero12ActionBeat[]> => {
  const durOf = (id: string) => {
    const s = shots.find((x) => x.id === id);
    return s ? +(s.end - s.start).toFixed(3) : 10;
  };
  return {
    X01: makeBeats(durOf('X01'), [
      { at: 0.0, actionId: 'glance_timer', kind: 'action', label: 'Hero glances up at ticking 00:12 LED countdown' },
      { at: a.X01.peekShoe * 0.85, actionId: 'crouch_peek', kind: 'action', label: 'Hero shifts crouch & peeks past red door edge at blue sneaker' },
      { at: a.X01.reach - 1.1, actionId: 'brace_step', kind: 'action', label: 'Hero plants front foot and eyes blue sneaker' },
      { at: a.X01.reach, actionId: 'lean_reach', kind: 'action', label: 'Hero leans forward & extends hand toward blue sneaker' },
      { at: a.X01.snoutDrop, actionId: 'snout_descend', kind: 'reveal', label: 'Massive T. rex snout drops from overhead right onto shoe' },
      { at: a.X01.snoutDrop + 1.5, actionId: 'sniff_flutter', kind: 'macro', label: 'T. rex inhales loudly, fluttering loose blue shoelace' },
      { at: a.X01.pullBack, actionId: 'yank_recoil', kind: 'reaction', label: 'Hero yanks hand back & recoils clutching chest' },
      { at: a.X01.pullBack + 1.8, actionId: 'touch_earpiece', kind: 'action', label: 'Hero raises hand to pulsing earpiece as Reem keys mic' },
      { at: a.X01.reemLine, actionId: 'reem_quip_react', kind: 'insert', label: 'Reem deadpan earpiece line; Hero stares in disbelief' },
    ]),
    X02: makeBeats(durOf('X02'), [
      { at: 0.0, actionId: 'museum_arrive', kind: 'establish', label: 'Hero & Reem step into museum gallery before red elevator' },
      { at: 2.4, actionId: 'point_door', kind: 'action', label: 'Hero points curiously at bright red elevator alcove' },
      { at: a.X02.signFocus, actionId: 'read_sign', kind: 'insert', label: 'Push to localized screen: 3 trips, 12 minutes, 10s open' },
      { at: a.X02.signFocus + 2.5, actionId: 'screen_diagram', kind: 'reveal', label: 'Sign highlights 12:00 timer + 10s window graphic' },
      { at: a.X02.signFocus + 5.0, actionId: 'reem_smug_look', kind: 'reaction', label: 'Reem eyes the operator chair with a mischievous smirk' },
      { at: a.X02.layoutSplit, actionId: 'split_roles', kind: 'action', label: 'Hero gestures between elevator and mic desk' },
      { at: a.X02.reemWalk, actionId: 'reem_striding', kind: 'action', label: 'Reem struts happily across floor toward control chair' },
      { at: a.X02.reemChair, actionId: 'reem_sits_mic', kind: 'action', label: 'Reem plops into swivel chair and pulls gooseneck mic close' },
      { at: a.X02.reemChair + 2.4, actionId: 'reem_waves_go', kind: 'reaction', label: 'Reem leans back grinning and waves Hero toward door' },
      { at: a.X02.putEarpiece, actionId: 'clip_earpiece', kind: 'action', label: 'Hero clips camera-earpiece onto ear as red doors open' },
      { at: a.X02.stepIn, actionId: 'step_inside_close', kind: 'action', label: 'Hero walks confidently into elevator; crimson doors close' },
    ]),
    X03: makeBeats(durOf('X03'), [
      { at: 0.0, actionId: 'doors_open_trees', kind: 'reveal', label: 'Red doors slide open onto misty prehistoric forest' },
      { at: a.X03.stepOut + 1.4, actionId: 'step_out_tile', kind: 'action', label: 'Hero steps out casually expecting museum floor tiles' },
      { at: a.X03.mudSink, actionId: 'mud_splash_sink', kind: 'macro', label: 'Blue sneaker plunges ankle-deep into mud with big splash!' },
      { at: a.X03.lookSock, actionId: 'shock_wet_sock', kind: 'reaction', label: 'Hero lifts dripping muddy foot staring at soaked sock' },
      { at: a.X03.lookSock + 2.6, actionId: 'shrug_budget', kind: 'reaction', label: 'Hero looks around trees incredulously (budget or mistake?)' },
      { at: a.X03.turnBack, actionId: 'turn_standalone', kind: 'reveal', label: 'Hero spins back: red door stands shut alone among trunks' },
      { at: a.X03.noWall, actionId: 'reach_empty_air', kind: 'action', label: 'Hero reaches arm completely behind door frame — empty air!' },
      { at: a.X03.pushButton, actionId: 'press_call_btn', kind: 'macro', label: 'Hero pushes call button; 12:00 LED timer ignites above' },
      { at: a.X03.pushButton + 2.0, actionId: 'glance_up_timer', kind: 'reaction', label: 'Hero tilts head up reading 12:00 display' },
      { at: a.X03.reemRule, actionId: 'reem_reads_rule', kind: 'insert', label: 'Reem screen inset displays 12:00 / 10s rule as she speaks' },
      { at: a.X03.heroAsk, actionId: 'hero_asks_miss', kind: 'reaction', label: 'Hero gestures nervously asking what happens if he misses it' },
      { at: a.X03.leaflet, actionId: 'reem_flips_leaflet', kind: 'insert', label: 'Reem flips paper leaflet revealing Museum Café soup ad' },
      { at: durOf('X03') - 2.2, actionId: 'nervous_nod', kind: 'reaction', label: 'Hero swallows hard and nods: let us not test that!' },
    ]),
    X04: makeBeats(durOf('X04'), [
      { at: 0.0, actionId: 'forest_relief', kind: 'establish', label: 'Hero exhales relieved — zero dinosaurs in 300M-year forest' },
      { at: 2.5, actionId: 'check_perimeter', kind: 'action', label: 'Hero checks mossy ground near red door for a dry spot' },
      { at: a.X04.spotLog, actionId: 'walk_to_log', kind: 'action', label: 'Hero spots long mossy brown log and walks over' },
      { at: a.X04.sitLog, actionId: 'sit_pull_shoe', kind: 'action', label: 'Hero sits on log and tugs off muddy blue sneaker' },
      { at: a.X04.wringSock, actionId: 'wring_dripping_sock', kind: 'macro', label: 'Hero twists wet sock sending water droplets splashing down' },
      { at: a.X04.benchQuote, actionId: 'pat_bench_joke', kind: 'reaction', label: 'Hero pats log grinning and jokes to Reem about the bench' },
      { at: a.X04.logMoves, actionId: 'log_jolts_forward', kind: 'reveal', label: 'The brown log jolts forward — Hero grabs on in shock!' },
      { at: a.X04.legsReveal, actionId: 'snap_legs_up', kind: 'reaction', label: 'Hero snaps both legs high as tiny undulating legs emerge!' },
      { at: a.X04.legsReveal + 2.4, actionId: 'millipede_full_reveal', kind: 'macro', label: 'Close-up: wave after wave of Arthropleura legs + antennae!' },
    ]),
    X05: makeBeats(durOf('X05'), [
      { at: 0.0, actionId: 'jump_off_arc', kind: 'action', label: 'Hero leaps off as blue sneaker launches spinning through air!' },
      { at: a.X05.shoeLands, actionId: 'shoe_lands_back', kind: 'reveal', label: 'Blue sneaker lands neatly right on millipede armored back!' },
      { at: a.X05.shoeLands + 2.2, actionId: 'milli_bolting', kind: 'action', label: 'Millipede scurries into ferns carrying shoe; ferns whip aside' },
      { at: a.X05.chaseStart, actionId: 'hop_chase_1', kind: 'action', label: 'Hero chases limping & hopping on one shoe and wet sock' },
      { at: a.X05.reemLaughs, actionId: 'reem_cracks_up', kind: 'insert', label: 'Reem doubles over laughing uncontrollably at her monitor' },
      { at: a.X05.heroYells, actionId: 'hero_stumbles_yells', kind: 'reaction', label: 'Hero waves arms yelling for directions while dodging ferns' },
      { at: a.X05.reemCam, actionId: 'reem_points_pov', kind: 'insert', label: 'Reem taps camera earpiece monitor mocking Hero feet view' },
      { at: a.X05.twigSnag, actionId: 'twig_snags_lace', kind: 'macro', label: 'Low branch twig catches blue shoelace & pulls shoe free!' },
      { at: a.X05.putBackOn, actionId: 'shove_shoe_turn', kind: 'action', label: 'Hero snatches sneaker, jams foot back in & spins around' },
    ]),
    X06: makeBeats(durOf('X06'), [
      { at: 0.0, actionId: 'spin_lost_trees', kind: 'establish', label: 'Hero spins around bewildered among identical giant trunks' },
      { at: a.X06.callReem, actionId: 'call_out_reem', kind: 'action', label: 'Hero taps earpiece calling out to Reem for help' },
      { at: a.X06.reemQuiet, actionId: 'reem_leans_listen', kind: 'insert', label: 'Reem stops laughing instantly and leans close to headphones' },
      { at: a.X06.reemQuiet + 2.4, actionId: 'hero_freezes_hush', kind: 'action', label: 'Hero stops dead in his tracks, cupping ear as forest hushes' },
      { at: a.X06.click1, actionId: 'hear_two_clicks', kind: 'reveal', label: 'Two crisp metallic clicks echo through the misty ferns' },
      { at: a.X06.turnLeft, actionId: 'turn_head_left', kind: 'action', label: 'Hero pivots head left — faint distant click' },
      { at: a.X06.turnRight, actionId: 'turn_head_right', kind: 'action', label: 'Hero pivots head right — stronger double-click rings!' },
      { at: a.X06.lampBlink, actionId: 'spot_blinking_lamp', kind: 'reveal', label: 'Hero parts ferns and spots double-blinking lamp above red door' },
      { at: a.X06.sitWait, actionId: 'sit_relieved_door', kind: 'action', label: 'Hero collapses relieved beneath door watching lamp blink' },
      { at: a.X06.stepIn, actionId: 'enter_deduct_star', kind: 'reaction', label: 'Doors open; Hero steps inside joking about deducting a star' },
    ]),
    X07: makeBeats(durOf('X07'), [
      { at: 0.0, actionId: 'river_doors_open', kind: 'establish', label: 'Doors open onto sunlit Cretaceous riverbank & sparkling water' },
      { at: a.X07.kickRock, actionId: 'kick_boulder_test', kind: 'action', label: 'Hero kicks grey boulder hard to confirm it will not walk off' },
      { at: a.X07.kickRock + 2.2, actionId: 'lean_satisfied', kind: 'reaction', label: 'Hero nods satisfied and leans shoulder against real rock' },
      { at: a.X07.trikeEat, actionId: 'trike_tugs_branch', kind: 'reveal', label: 'Triceratops visibly tugs wet leafy branch across clearing' },
      { at: a.X07.eyeBlink1, actionId: 'drip_blink_1', kind: 'macro', label: 'Water droplet splashes into Triceratops eye — adorable blink!' },
      { at: a.X07.eyeBlink2, actionId: 'drip_blink_2', kind: 'macro', label: 'Second branch tug shakes water drop -> blinks again!' },
      { at: a.X07.towelThought, actionId: 'hero_smiles_towel', kind: 'reaction', label: 'Hero grins warmly miming handing over a tissue/towel' },
      { at: a.X07.towelThought + 2.4, actionId: 'museum_bones_nod', kind: 'reaction', label: 'Hero shakes head amused watching live dinosaur munching' },
      { at: a.X07.reemDrink, actionId: 'reem_asks_drink', kind: 'insert', label: 'Reem earpiece pings; Hero points happily at Triceratops' },
      { at: a.X07.reemRight, actionId: 'reem_look_right', kind: 'insert', label: 'Reem urgent warning: look to your RIGHT!' },
      { at: a.X07.trexRise, actionId: 'trex_raises_head', kind: 'reveal', label: 'Far-bank "log" rears massive head — T. rex!' },
      { at: a.X07.trexRise + 2.0, actionId: 'hero_freezes_pale', kind: 'reaction', label: 'Hero freezes wide-eyed as predator locks on' },
      { at: a.X07.riverCross, actionId: 'trex_wades_splash', kind: 'action', label: 'T. rex steps into shallow river sending wide splashes & ripples!' },
      { at: durOf('X07') - 2.2, actionId: 'hero_backs_away', kind: 'action', label: 'Hero backs away slowly realizing the river is ankle-shallow' },
    ]),
    X08: makeBeats(durOf('X08'), [
      { at: 0.0, actionId: 'slip_behind_door', kind: 'action', label: 'Hero ducks tight behind freestanding red elevator door' },
      { at: a.X08.hornBob, actionId: 'horn_bobs_bush', kind: 'reveal', label: 'Triceratops horn tip bobs up and down above green bush' },
      { at: a.X08.trexWatch, actionId: 'trex_locks_horn', kind: 'reaction', label: 'Towering T. rex cranes head watching the bobbing horn' },
      { at: a.X08.toeItch, actionId: 'tickle_toe_twitch', kind: 'reaction', label: 'Hero winces & twitches foot — something crawls on toes!' },
      { at: a.X08.shakeShoe, actionId: 'yank_shake_shoe', kind: 'action', label: 'Hero silently yanks off wet blue sneaker and shakes it hard' },
      { at: a.X08.beetleOut, actionId: 'beetle_tumbles', kind: 'macro', label: 'Thumb-sized dark beetle tumbles out and scurries off!' },
      { at: a.X08.shoeSlips, actionId: 'shoe_skids_trex', kind: 'reveal', label: 'Wet sneaker slips out of grip and skids right under T. rex!' },
    ]),
    X09: makeBeats(durOf('X09'), [
      // Abbreviated reprise -> swift drive into nostril close-up & SNEEZE!
      { at: 0.0, actionId: 'quick_reprise', kind: 'establish', label: 'Quick 00:12 reprise: T. rex snout already hovering over shoe' },
      { at: 2.2, actionId: 'hero_recoil_brief', kind: 'reaction', label: 'Hero pulls fingers back as snout settles inches away' },
      { at: a.X09.reemEcho, actionId: 'reem_color_echo', kind: 'reaction', label: 'Hero suppresses nervous laugh inches from giant nostril' },
      { at: a.X09.reemEcho + 2.5, actionId: 'nostril_zoom_tension', kind: 'macro', label: 'Camera punches tight onto flaring nostril & loose blue lace' },
      { at: a.X09.inhale, actionId: 'deep_inhale_suck', kind: 'macro', label: 'T. rex draws huge breath — air lines pull toward nostril' },
      { at: a.X09.laceUpNose, actionId: 'lace_tickles_nose', kind: 'macro', label: 'Loose blue shoelace visibly lifts & flicks right into nostril!' },
      { at: a.X09.sneeze, actionId: 'explosive_sneeze', kind: 'reveal', label: 'EXPLOSIVE SNEEZE! Shockwave, wind lines & green mist!' },
      { at: a.X09.shoeSmack, actionId: 'shoe_smacks_door', kind: 'action', label: 'Blue sneaker rockets across frame & smacks against red door!' },
      { at: a.X09.hornSnag, actionId: 'trike_startle_snag', kind: 'reaction', label: 'Startled Triceratops bolts from bush — horn snags branch!' },
      { at: a.X09.hornSnag + 2.6, actionId: 'branch_strains', kind: 'action', label: 'Triceratops shakes head violently bending thick branch taut' },
      { at: a.X09.branchSnap, actionId: 'branch_snaps_loud', kind: 'macro', label: 'CRACK! Branch snaps cleanly in half with flying splinters!' },
      { at: a.X09.trexTurns, actionId: 'trex_whips_head', kind: 'action', label: 'T. rex whips its massive head sharply toward Triceratops!' },
      { at: a.X09.doorClicks, actionId: 'escape_clicks', kind: 'reveal', label: 'Behind Hero: two crisp clicks + warm double-blink!' },
      { at: a.X09.doorOpens, actionId: 'dive_inside_door', kind: 'action', label: 'Red doors slide open — Hero dives straight inside!' },
    ]),
    X10: makeBeats(durOf('X10'), [
      { at: 0.0, actionId: 'grab_lace_edge', kind: 'action', label: 'Hero lunges from cabin grabbing trailing blue shoelace' },
      { at: a.X10.doorSnap, actionId: 'doors_pinch_snap', kind: 'macro', label: 'Red doors slam shut — SNAP! Two inches of blue string remain' },
      { at: a.X10.lookSock, actionId: 'stare_wet_sock', kind: 'reaction', label: 'Hero stares mournfully at 2-inch string & lone wet sock' },
      { at: a.X10.askWarm, actionId: 'plead_warm_stop', kind: 'reaction', label: 'Hero clasps hands pleading with Reem for a warm final stop' },
      { at: a.X10.reemLaugh, actionId: 'reem_stifles_laugh', kind: 'insert', label: 'Reem bites lip & breaks into mischievous laugh on screen' },
      { at: a.X10.snowBlast, actionId: 'snow_blasts_face', kind: 'reveal', label: 'Elevator doors slide open — freezing snow blasts Hero face!' },
    ]),
    X11: makeBeats(durOf('X11'), [
      { at: 0.0, actionId: 'alaska_wide_open', kind: 'establish', label: 'Wide establishing: sunlit dry rock, red door & mammoth plain' },
      { at: a.X11.earpieceDrop, actionId: 'earpiece_drops_clear', kind: 'macro', label: 'As Hero steps out, earpiece pops off ear onto door threshold!' },
      { at: a.X11.mammothsGraze, actionId: 'mammoths_scrape', kind: 'reveal', label: 'Woolly mammoths scrape snow for dry grass; calves dip trunks' },
      { at: a.X11.mammothsGraze + 2.8, actionId: 'calf_trunk_poke', kind: 'action', label: 'Baby mammoth pokes trunk eagerly into cleared grass patch' },
      { at: a.X11.shiverSock, actionId: 'shiver_look_sock', kind: 'reaction', label: 'Hero shivers lifting freezing wet sock out of snow' },
      { at: a.X11.walkToRock, actionId: 'walk_dry_rock', kind: 'action', label: 'Hero trudges across snow leaving clear footprints to sunlit rock' },
      { at: a.X11.sitRock, actionId: 'sit_peel_sock', kind: 'action', label: 'Hero climbs onto sunlit dry rock and peels off wet sock' },
      { at: a.X11.wringSock, actionId: 'wring_icy_sock', kind: 'macro', label: 'Hero wrings icy water from sock onto stone' },
      { at: a.X11.tuckFoot, actionId: 'tuck_bare_foot', kind: 'action', label: 'Hero tucks bare foot snugly under orange hoodie, grinning' },
      { at: a.X11.watchTimer, actionId: 'read_red_timer', kind: 'establish', label: 'Hero watches red countdown clearly across open snow plain' },
      { at: a.X11.readyStand, actionId: 'lower_foot_shadow', kind: 'reveal', label: 'Timer hits 01:58 — Hero lowers bare foot as huge shadow falls' },
    ]),
    X12: makeBeats(durOf('X12'), [
      { at: 0.0, actionId: 'baby_blocks_path', kind: 'reveal', label: 'Cute woolly mammoth calf steps right between rock and door' },
      { at: a.X12.motherBehind, actionId: 'mother_steps_in', kind: 'reveal', label: 'Towering mother mammoth strides directly behind calf' },
      { at: a.X12.herdLine, actionId: 'herd_single_file', kind: 'action', label: 'Entire woolly mammoth herd marches past stamping deep tracks' },
      { at: a.X12.count123, actionId: 'hero_counts_123', kind: 'reaction', label: 'Hero freezes on rock counting 1, 2, 3 on his fingers' },
      { at: a.X12.windSnow, actionId: 'wind_kicks_powder', kind: 'action', label: 'Fierce wind whips loose powder snow across Hero face' },
      { at: a.X12.windSnow + 2.8, actionId: 'blizzard_shields_face', kind: 'reaction', label: 'Hero raises arm shielding eyes as blizzard thickens' },
      { at: a.X12.passLast, actionId: 'step_off_rock', kind: 'action', label: 'Last mammoth passes — Hero hops down off rock into snow' },
      { at: a.X12.tracksGone, actionId: 'tracks_erased', kind: 'reveal', label: 'Mammoth tracks & blowing snow completely erase Hero footprints' },
      { at: a.X12.doorHidden, actionId: 'door_vanishes_white', kind: 'reveal', label: 'Drifting snow buries red door paint until whiteout hides it' },
    ]),
    X13: makeBeats(durOf('X13'), [
      { at: 0.0, actionId: 'step_call_reem', kind: 'action', label: 'Hero pushes into whiteout cupping mouth calling for Reem' },
      { at: a.X13.earEmpty, actionId: 'touch_empty_ear', kind: 'reaction', label: 'Hero grabs empty ear in panic — earpiece is GONE!' },
      { at: a.X13.kneelFeel, actionId: 'kneel_sweep_snow', kind: 'action', label: 'Hero drops to knees sweeping frantically through cold powder' },
      { at: a.X13.kneelFeel + 2.6, actionId: 'feel_stone_grass', kind: 'macro', label: 'Hands brush cold stone and frozen grass tufts in snow' },
      { at: a.X13.pocketSock, actionId: 'find_pocket_sock', kind: 'action', label: 'Fingers grab forgotten damp sock and shove it in hoodie pocket' },
      { at: a.X13.whiteoutLook, actionId: 'stare_blank_white', kind: 'reaction', label: 'Hero stands trapped in blinding white horizon' },
      { at: a.X13.clicksSnow, actionId: 'hear_clicks_snow', kind: 'reveal', label: 'Through howling snow: CLICK, CLICK!' },
      { at: a.X13.turnHead, actionId: 'close_eyes_turn_lr', kind: 'action', label: 'Hero closes eyes and turns head left/right just like forest!' },
      { at: a.X13.turnHead + 2.6, actionId: 'two_steps_behind', kind: 'action', label: 'Two steps forward — clicks ring behind him; Hero pauses!' },
      { at: a.X13.doubleBack, actionId: 'double_back_reach', kind: 'action', label: 'Hero doubles back around rock reaching fingertips blindly' },
      { at: a.X13.redPaint, actionId: 'wipe_snow_red_paint', kind: 'macro', label: 'Hand brushes cold metal & wipes snow away -> BRIGHT RED PAINT!' },
    ]),
    X14: makeBeats(durOf('X14'), [
      { at: 0.0, actionId: 'snow_doors_open', kind: 'reveal', label: 'Snow-dusted red doors slide open spilling warm light' },
      { at: a.X14.tinyVoice * 0.55, actionId: 'hero_steps_threshold', kind: 'action', label: 'Hero steps eagerly toward warm open doorway' },
      { at: a.X14.tinyVoice, actionId: 'tiny_floor_yell', kind: 'macro', label: 'Tiny furious Reem voice blasts from earpiece by bare foot!' },
      { at: a.X14.spotEarpiece, actionId: 'laugh_spot_floor', kind: 'reaction', label: 'Hero looks down bursting out laughing at threshold earpiece' },
      { at: a.X14.scoopZip, actionId: 'scoop_zip_pocket', kind: 'action', label: 'Hero scoops earpiece, jumps inside & zips pocket shut!' },
    ]),
    X15: makeBeats(durOf('X15'), [
      { at: 0.0, actionId: 'museum_return_open', kind: 'establish', label: 'Museum elevator opens into warm gallery — Reem stands waiting!' },
      { at: a.X15.reemHoldsShoe, actionId: 'reem_shows_sneaker', kind: 'reveal', label: 'Reem dangles Hero blue sneaker with a triumphant grin' },
      { at: a.X15.slotExplain, actionId: 'point_drop_slot', kind: 'action', label: 'Reem points thumb back at under-screen return slot' },
      { at: a.X15.flipSnot, actionId: 'take_flip_shoe', kind: 'action', label: 'Hero grabs sneaker happily and flips it over to inspect' },
      { at: a.X15.flipSnot + 2.4, actionId: 'snot_lace_closeup', kind: 'macro', label: 'Close-up: snapped short shoelace & dried green dino snot!' },
      { at: a.X15.sellJoke, actionId: 'brag_sell_shoe', kind: 'reaction', label: 'Hero holds sneaker up proudly bragging he could sell it' },
      { at: a.X15.kidAsks - 2.0, actionId: 'family_steps_up', kind: 'establish', label: 'Waiting family & curious little boy step forward' },
      { at: a.X15.kidAsks, actionId: 'boy_asks_scary', kind: 'reaction', label: 'Little boy looks up wide-eyed asking if it is scary' },
      { at: a.X15.montageThink, actionId: 'flash_memories', kind: 'memory', label: 'Thought cloud pops: T. rex, mammoth herd & snowy red door' },
      { at: a.X15.montageThink + 2.8, actionId: 'glance_reem_kneel', kind: 'action', label: 'Hero shares knowing smirk with Reem and kneels to kid' },
      { at: a.X15.benchJoke, actionId: 'deliver_bench_joke', kind: 'reveal', label: 'Hero points solemnly: count the forest bench legs first!' },
      { at: a.X15.reactionHold, actionId: 'comedy_reaction_beat', kind: 'reaction', label: 'Reaction beat: boy blinks puzzled while Reem cracks up!' },
    ]),
  };
};

export const XERO12_AR_BEATS: Record<string, Xero12ActionBeat[]> = buildRealActionBeats(
  XERO12_AR_SHOTS,
  XERO12_AR_ANCHORS,
);
export const XERO12_EN_BEATS: Record<string, Xero12ActionBeat[]> = buildRealActionBeats(
  XERO12_EN_SHOTS,
  XERO12_EN_ANCHORS,
);

// ============================================================================
// DIALOGUE CUES (EXACT LIP-SYNC + REEM EARPIECE INDICATOR)
// ============================================================================

export const XERO12_AR_DIALOGUE: Xero12DialogueCue[] = [
  { speaker: 'reem', start: 13.44, end: 15.22, viaEarpiece: true },
  { speaker: 'reem', start: 58.83, end: 61.91, viaEarpiece: true },
  { speaker: 'hero', start: 62.21, end: 63.55 },
  { speaker: 'reem', start: 65.75, end: 68.74, viaEarpiece: true },
  { speaker: 'hero', start: 80.96, end: 83.90 },
  { speaker: 'hero', start: 102.59, end: 105.78 },
  { speaker: 'reem', start: 106.35, end: 108.42, viaEarpiece: true },
  { speaker: 'reem', start: 120.20, end: 122.26, viaEarpiece: true },
  { speaker: 'hero', start: 132.40, end: 135.77 },
  { speaker: 'reem', start: 155.20, end: 156.13, viaEarpiece: true },
  { speaker: 'hero', start: 156.35, end: 157.55 },
  { speaker: 'reem', start: 158.15, end: 159.15, viaEarpiece: true },
  { speaker: 'hero', start: 223.19, end: 226.43 },
  { speaker: 'hero', start: 286.60, end: 288.78 },
  { speaker: 'reem', start: 319.23, end: 320.60, viaEarpiece: true },
  { speaker: 'hero', start: 339.87, end: 343.18 },
  { speaker: 'kid', start: 345.33, end: 347.46 },
  { speaker: 'hero', start: 354.57, end: 357.55 },
];

export const XERO12_EN_DIALOGUE: Xero12DialogueCue[] = [
  { speaker: 'reem', start: 15.04, end: 17.51, viaEarpiece: true },
  { speaker: 'reem', start: 69.86, end: 72.99, viaEarpiece: true },
  { speaker: 'hero', start: 73.43, end: 74.27 },
  { speaker: 'reem', start: 76.61, end: 79.76, viaEarpiece: true },
  { speaker: 'hero', start: 92.93, end: 95.18 },
  { speaker: 'hero', start: 118.33, end: 120.22 },
  { speaker: 'reem', start: 120.59, end: 124.38, viaEarpiece: true },
  { speaker: 'reem', start: 134.49, end: 135.95, viaEarpiece: true },
  { speaker: 'hero', start: 152.39, end: 157.25 },
  { speaker: 'reem', start: 181.81, end: 183.84, viaEarpiece: true },
  { speaker: 'hero', start: 184.20, end: 185.59 },
  { speaker: 'reem', start: 185.97, end: 186.68, viaEarpiece: true },
  { speaker: 'hero', start: 261.72, end: 264.79 },
  { speaker: 'hero', start: 329.52, end: 331.05 },
  { speaker: 'reem', start: 366.73, end: 368.06, viaEarpiece: true },
  { speaker: 'hero', start: 390.32, end: 394.79 },
  { speaker: 'kid', start: 398.84, end: 399.58 },
  { speaker: 'hero', start: 411.46, end: 415.24 },
];

export const isXero12SpeakerTalking = (
  lang: Xero12Lang,
  speaker: Xero12SpeakerId,
  t: number,
): boolean => {
  const list = lang === 'ar' ? XERO12_AR_DIALOGUE : XERO12_EN_DIALOGUE;
  return list.some((c) => c.speaker === speaker && t >= c.start && t <= c.end);
};

export const isReemEarpieceActive = (lang: Xero12Lang, t: number): boolean => {
  const list = lang === 'ar' ? XERO12_AR_DIALOGUE : XERO12_EN_DIALOGUE;
  return list.some((c) => c.viaEarpiece && t >= c.start && t <= c.end);
};

// ============================================================================
// SUBTITLES (EXACTLY SYNCED TO SPEECH ISLANDS & APPROVED SCRIPTS)
// ============================================================================

export const XERO12_AR_SUBTITLES: SubtitleCue[] = [
  { start: 0.15, end: 2.55, text: 'باقي اثنعشر ثانية ويفتح باب المصعد.' },
  { start: 2.68, end: 5.32, text: 'أنت على يسار الباب، وفردتك الزرقا على يمينه.' },
  { start: 5.38, end: 9.48, text: 'تنحني عشان تاخذها، وينزل خشم تي ريكس من فوق راسك ويشمها قبلك.' },
  { start: 9.62, end: 13.25, text: 'تسحب يدك… ومن السماعة تسمع أختك ريم تقول لك بكل جدية:' },
  { start: 13.38, end: 15.28, text: '«إذا تبي رأيي، اللون ما يستاهل».' },
  { start: 15.48, end: 18.42, text: 'قبل هالموقف بحوالي نص ساعة، كنت أنت وريم في متحف.' },
  { start: 18.58, end: 21.52, text: 'شفتوا باب مصعد أحمر، قدامه شاشة مكتوب عليها:' },
  { start: 21.66, end: 25.35, text: '«ثلاث جولات في ماضي الأرض. تقدر تصمد ١٢ دقيقة في كل جولة؟»' },
  { start: 25.46, end: 29.68, text: 'وفيه مكانين: واحد يدخل، والثاني يجلس عند الشاشة ويكلمه من المايك.' },
  { start: 29.78, end: 35.55, text: 'ريم اختارت الكرسي… تقول جا الوقت اللي تتفرج فيه عليك وأنت تتعب.' },
  { start: 35.65, end: 38.25, text: 'لبست السماعة ودخلت. حسبتها لعبة.' },
  { start: 38.4, end: 41.9, text: 'أول ما فتح الباب شفت شجر، ومديت رجلك تدور على البلاط.' },
  { start: 42.0, end: 46.1, text: 'غاصت رجلك في الطين لين الكاحل… حتى الشراب تبلل.' },
  { start: 46.2, end: 49.9, text: 'يا إنهم صارفين على هاللعبة، يا إنك تورطت.' },
  { start: 50.0, end: 54.9, text: 'تلف عشان ترجع، إلا الباب الأحمر مقفل لحاله وسط الشجر بلا جدار!' },
  { start: 55.0, end: 58.65, text: 'تضغط الزر ويطلع فوقه عداد، وتقرأ لك ريم من شاشتها:' },
  { start: 58.75, end: 62.05, text: '«يفتح بعد ١٢ دقيقة، ويجلس مفتوح ١٠ ثواني».' },
  { start: 62.15, end: 65.55, text: '«وإذا فاتني؟» — تسمعها تقلب الورقة اللي جنبها…' },
  { start: 65.65, end: 68.85, text: '«من ورا بس فيه إعلان عن مطعم المتحف. خلنا ما نجرب».' },
  { start: 68.95, end: 73.5, text: 'أنت الحين في غابة قبل أكثر من ٣٠٠ مليون عام. الديناصورات باقي ما ظهرت!' },
  { start: 73.6, end: 80.8, text: 'فيه جذع بني طويل جنبك، تجلس عليه وتبدأ تعصر الشراب.' },
  { start: 80.9, end: 84.0, text: '«أحسن لعبة، حتى الكرسي جايبينه لي».' },
  { start: 84.08, end: 85.15, text: 'يتحرك الكرسي!' },
  { start: 85.25, end: 91.85, text: 'ترفع رجولك… تحتك صفوف من الأرجل الصغيرة تمشي كلها مع بعض، أطول منك!' },
  { start: 91.95, end: 97.65, text: 'تقوم بسرعة، وتطير فردتك من يدك وتطيح فوق ظهره ويمشي فيها بين الشجر.' },
  { start: 97.75, end: 102.45, text: 'تجري وراه على رجل وتعرج على الثانية، وريم ميتة ضحك.' },
  { start: 102.55, end: 105.9, text: '«بدال ما تضحكين شوفي وين راح!»' },
  { start: 106.0, end: 108.55, text: '«الكاميرا في سماعتك. إذا بتطالع رجلك أنا بعد بطالع رجلك».' },
  { start: 108.65, end: 113.65, text: 'أخيرًا تعلق الفردة بغصن وتطيح. تاخذها وتلبسها وتلتفت.' },
  { start: 113.8, end: 117.55, text: 'وين الباب الأحمر؟ كل الشجر حولك يشبه بعض.' },
  { start: 117.65, end: 122.35, text: 'تنادي ريم… هالمرة سكتت: «وقف شوي. وش أسمع معك؟»' },
  { start: 122.45, end: 126.1, text: 'بين صوت الموية وحفيف الشجر تسمع صوت خفيف: طقّتين ورا بعض.' },
  { start: 126.2, end: 130.0, text: 'يسار يخف، يمين يقوى… تلقى لمبة صغيرة فوق الباب تومض مع كل طقّتين.' },
  { start: 130.1, end: 135.85, text: '«ترى من حقي أخصم من التقييم. الكرسي انحاش».' },
  { start: 136.0, end: 142.45, text: 'المحطة الثانية: طرف نهر. هالمرة تتأكد إنها صخرة صدق قبل تسند ظهرك.' },
  { start: 142.55, end: 148.7, text: 'قدامك ديناصور بثلاث قرون ياكل ورق… تنزل عليه موية ويرمش بعينه.' },
  { start: 148.8, end: 154.75, text: 'طول عمرك تشوف عظامه في المتاحف، والحين ودك تمد له منديل ينشف وجهه!' },
  { start: 154.85, end: 159.25, text: 'ريم: «شايف اللي يشرب عند النهر؟» — «إيه أبو قرون» — «أقصد اللي على اليمين».' },
  { start: 159.4, end: 163.35, text: 'اللي حسبته جذع على الضفة الثانية رفع راسه… تي ريكس!' },
  { start: 163.45, end: 167.15, text: 'والمصيبة إن النهر ضحل… تشوف الموية حول رجوله وهو يعبر لجهتك.' },
  { start: 167.25, end: 175.5, text: 'تنسحب ورا الباب الأحمر. طرف قرن أبو قرون يطلع من الشجيرة والتي ريكس عينه عليه.' },
  { start: 175.6, end: 178.9, text: 'خطة ممتازة… لين تحس بشي يمشي على أصابع رجلك!' },
  { start: 179.0, end: 183.25, text: 'تفسخ فردتك المبلولة وتنفضها… تطلع منها خنفساء قد حبة التمر.' },
  { start: 183.35, end: 186.65, text: 'وتفلت الفردة وتطيح على يمين الباب، قدام التي ريكس بالضبط!' },
  { start: 186.8, end: 193.15, text: 'باقي ١٢ ثانية. ينزل الخشم الكبير ويشم الفردة… وتعطيك ريم رأيها في اللون.' },
  { start: 193.25, end: 199.4, text: 'يسحب نَفَس… ويطير رباط الجزمة ويدخل طرفه في فتحة خشمه.' },
  { start: 199.5, end: 200.2, text: 'يعطس!' },
  { start: 200.25, end: 206.5, text: 'تطير الفردة وترتطم بالباب، وأبو قرون يفزع وينشب قرنه في غصن.' },
  { start: 206.6, end: 211.35, text: 'يهز راسه لين ينكسر الغصن بطقّة تسمعها حتى ريم… ويلتفت التي ريكس!' },
  { start: 211.45, end: 215.55, text: 'وراك تسمع طقّتين، وينفتح الباب وتدخل على طول.' },
  { start: 215.7, end: 223.0, text: 'تمد يدك تسحب الفردة… الباب يقفل على طرف الرباط وينقطع بيدك!' },
  { start: 223.1, end: 226.55, text: '«يا ريم، أمانة شوفي لي المحطة الأخيرة مكان دافي؟»' },
  { start: 226.65, end: 230.35, text: 'تسكت شوي… تسمعها تضحك… ويفتح الباب وينفخ في وجهك ثلج!' },
  { start: 230.5, end: 236.0, text: 'هذي ألاسكا، قبل حوالي ٢٠ ألف عام. سهل عشب يابس يطلع من بين الثلج.' },
  { start: 236.1, end: 242.55, text: 'وقطيع ماموث يحك الأرض للعشب، والصغار يمدون خراطيمهم في الحفر.' },
  { start: 242.65, end: 246.7, text: 'أنت اللي شاغلك شي ثاني: وشلون بتوقف ١٢ دقيقة بشراب مبلول؟' },
  { start: 246.8, end: 254.3, text: 'تلقى صخرة ناشفة فوقها شمس، تعصر الشراب وتضم رجلك تحت الجاكيت.' },
  { start: 254.4, end: 260.45, text: 'تراقب العداد الأحمر لين يبقى أقل من دقيقتين وتنزل رجلك وتستعد.' },
  { start: 260.6, end: 267.4, text: 'إلا ماموث صغير بينك وبين الباب… وراه أمه، ووراها باقي القطيع كله في صف!' },
  { start: 267.5, end: 278.85, text: 'تخليهم يعدّون: واحد، اثنين، ثلاثة… والريح تنفخ الثلج الخفيف عليك.' },
  { start: 278.95, end: 285.25, text: 'آثار القطيع مسحت خطواتك، والثلج المتطاير غطّى حتى لون الباب!' },
  { start: 285.4, end: 291.4, text: '«ريم، كم باقي؟» — ما تسمع رد. تتحسس أذنك… السماعة طاحت!' },
  { start: 291.5, end: 299.75, text: 'تنزل على ركبك تدور: حجر، عشب، شرابك اللي نسيته… تحطه في جيبك.' },
  { start: 299.85, end: 304.25, text: 'قدامك بياض بس… وبعدين، من مكان قريب، تسمع طقّتين!' },
  { start: 304.35, end: 309.7, text: 'تغمض عينك وتلف راسك مثل الشجر… خطوتين لقدام، الصوت وراك.' },
  { start: 309.8, end: 315.85, text: 'تلف حول الصخرة… حديد بارد، تمسح الثلج: أحمر! وصلت!' },
  { start: 316.05, end: 319.1, text: 'يفتح الباب… وعند رجلك تسمع صوت صغير يقول:' },
  { start: 319.15, end: 320.7, text: '«ادخل يا حمار!»' },
  { start: 320.8, end: 326.45, text: 'هذي ريم! السماعة طايحة عند العتبة من أول ما طلعت. تاخذها وتقفل جيبك عدل.' },
  { start: 326.6, end: 333.8, text: 'يفتح المصعد في المتحف. ريم قدامك وفي يدها فردتك الزرقا من فتحة تحت الشاشة!' },
  { start: 333.9, end: 339.7, text: 'تاخذها مبسوط وتقلبها: على جنبها أثر مخاط، وطرف الرباط ناقص.' },
  { start: 339.8, end: 343.3, text: '«أبيعها… أول جزمة في التاريخ عطس فيها ديناصور».' },
  { start: 343.4, end: 347.55, text: 'وراكم عيلة وولد صغير يسألك: «عمو، صدق تخوف؟»' },
  { start: 347.7, end: 354.4, text: 'تطالع ريم وتفكر بالتي ريكس والماموث والثلج… وتعطيه النصيحة الأهم:' },
  { start: 354.5, end: 357.55, text: '«إذا لقيت كرسي في الغابة، عد رجوله قبل تجلس».' },
];

export const XERO12_EN_SUBTITLES: SubtitleCue[] = [
  { start: 0.0, end: 2.35, text: 'Twelve seconds until the elevator opens.' },
  { start: 2.45, end: 5.95, text: "You're on the left side of the door. Your blue sneaker is on the right." },
  { start: 6.1, end: 10.9, text: 'You reach for it. A T. rex lowers its head over yours and gives the shoe a sniff.' },
  { start: 11.05, end: 14.85, text: 'You pull your hand back. In your earpiece, your sister Reem says:' },
  { start: 14.95, end: 17.65, text: '“Honestly? I never liked that color on you anyway.”' },
  { start: 17.95, end: 20.8, text: 'Half an hour ago, you and Reem were at a museum.' },
  { start: 20.9, end: 27.55, text: 'A red elevator with a sign: “Three trips into Earth’s past. Can you last twelve minutes in each?”' },
  { start: 27.7, end: 31.55, text: 'One person gets in. The other sits at a screen with a microphone.' },
  { start: 31.7, end: 38.7, text: 'Reem takes the chair — ready to sit down and watch you get tired for a change.' },
  { start: 38.9, end: 42.65, text: 'You put on the earpiece and step inside. You figure it’s a ride.' },
  { start: 42.9, end: 46.25, text: 'The doors open onto a forest. You reach a foot out for the tile…' },
  { start: 46.3, end: 51.5, text: '…and sink ankle-deep in mud. It squishes right through your sock.' },
  { start: 51.65, end: 55.6, text: 'Either this museum has a ridiculous budget or you’ve made a mistake.' },
  { start: 55.8, end: 64.25, text: 'You turn back. The red door is shut — no elevator behind it, just a door standing in the woods.' },
  { start: 64.45, end: 69.65, text: 'You push the button. A timer lights up overhead. Reem reads off her screen:' },
  { start: 69.75, end: 73.2, text: '“Opens in twelve minutes. Stays open for ten seconds.”' },
  { start: 73.35, end: 76.4, text: '“And if I miss it?” — You hear her flip the leaflet over.' },
  { start: 76.5, end: 79.95, text: '“Well, the museum café does soup. Let’s try to catch it.”' },
  { start: 80.2, end: 87.2, text: 'More than 300 million years ago. Dinosaurs haven’t shown up yet — best news all day.' },
  { start: 87.35, end: 92.65, text: 'You spot a long brown log by the door, sit down, and wring out your sock.' },
  { start: 92.85, end: 95.35, text: '“They even put a bench out here,” you tell Reem.' },
  { start: 95.55, end: 97.3, text: 'The bench starts walking.' },
  { start: 97.45, end: 106.45, text: 'Rows of little legs move in waves underneath you — a giant millipede longer than you are tall!' },
  { start: 106.7, end: 111.5, text: 'You jump off. Your blue shoe lands on its back and heads through the woods.' },
  { start: 111.6, end: 118.1, text: 'You chase it on one shoe and a wet sock — Reem laughs so hard she can barely breathe.' },
  { start: 118.25, end: 120.35, text: '“A little help? Which way did it go?”' },
  { start: 120.5, end: 124.55, text: '“The camera’s on your earpiece. If you stare at your feet, I get to watch your feet.”' },
  { start: 124.7, end: 129.55, text: 'A twig catches the lace and pulls your sneaker off. You put it back on and turn around.' },
  { start: 129.8, end: 132.8, text: 'Where’s the red door? Every tree looks the same.' },
  { start: 133.0, end: 136.15, text: 'Reem goes quiet. “Hang on. What’s that sound?”' },
  { start: 136.35, end: 144.25, text: 'Two little clicks. Turn left — softer. Right — louder.' },
  { start: 144.35, end: 152.15, text: 'You follow them to a little light above the door, blinking twice with every pair of clicks.' },
  { start: 152.3, end: 157.35, text: '“I’m taking a star off my review. The bench walked off.”' },
  { start: 157.65, end: 163.1, text: 'Stop two: a riverbank. You give the rock beside you a good kick before leaning on it.' },
  { start: 163.3, end: 173.75, text: 'A Triceratops strips leaves off a bush — water drips in its eye and it blinks every time.' },
  { start: 173.85, end: 181.55, text: 'You’ve seen its skull behind glass a dozen times; never thought you’d want to hand it a towel.' },
  { start: 181.7, end: 186.85, text: '“See the one getting a drink?” — “Yeah, three horns.” — “Look to your right.”' },
  { start: 187.05, end: 191.9, text: 'Across the river, what you thought was a log raises its head. T. rex.' },
  { start: 192.05, end: 197.6, text: 'One foot in the water, then the other… you were really hoping that river was deeper.' },
  { start: 197.8, end: 208.0, text: 'You slip behind the red door. Over the bush, a horn bobs — the T. rex is watching it too.' },
  { start: 208.2, end: 212.95, text: 'All you have to do is stay still. Then something crawls between your toes.' },
  { start: 213.1, end: 221.15, text: 'A thumb-sized beetle drops out — and your sneaker slips right under the T. rex!' },
  { start: 221.4, end: 228.25, text: 'Twelve seconds left. Down comes that snout — Reem shares her opinion on the color.' },
  { start: 228.4, end: 236.75, text: 'It takes a breath… and the loose end of your shoelace flicks up its nose.' },
  { start: 236.9, end: 237.95, text: 'It sneezes!' },
  { start: 238.1, end: 243.55, text: 'Your sneaker smacks the door. The Triceratops jerks up and catches a horn in the bush.' },
  { start: 243.7, end: 249.1, text: 'One good shake and the branch snaps so loudly even Reem hears it! The T. rex turns.' },
  { start: 249.25, end: 252.4, text: 'Behind you: two clicks. The doors slide open.' },
  { start: 252.6, end: 259.65, text: 'You dive inside and grab the lace — the doors close on it and snap off two inches of blue string.' },
  { start: 259.8, end: 265.0, text: '“Reem. Please tell me the last stop is somewhere warm.”' },
  { start: 265.2, end: 270.65, text: 'A pause. A little laugh. The doors open and snow blows into your face.' },
  { start: 271.05, end: 279.95, text: 'Alaska, about 20,000 years ago. Woolly mammoths scrape at snow for dry grass.' },
  { start: 280.1, end: 287.95, text: 'The calves stick their trunks in — meanwhile you have 12 minutes in one wet sock.' },
  { start: 288.1, end: 295.1, text: 'You sit on a sunlit dry rock, wring out the sock, and tuck your bare foot under your jacket.' },
  { start: 295.15, end: 302.5, text: 'At last, a seat that stays put. At two minutes left, you lower your foot.' },
  { start: 302.7, end: 310.5, text: 'A baby mammoth stands between you and the door — then its mother, then the entire herd!' },
  { start: 310.7, end: 319.55, text: 'One, two, three… the wind picks up, kicking powder snow right into your face.' },
  { start: 319.7, end: 329.2, text: 'Their tracks wipe out your footprints — now you can’t even see the red door.' },
  { start: 329.4, end: 335.3, text: '“Reem? How long have I got?” — Silence. You touch your ear. The earpiece is gone.' },
  { start: 335.5, end: 346.1, text: 'Down on your knees: stone, grass, your forgotten sock — shove it in your pocket.' },
  { start: 346.3, end: 347.45, text: 'Click, click.' },
  { start: 347.7, end: 356.35, text: 'You close your eyes and turn your head, just like in the forest. Double back around the rock.' },
  { start: 356.55, end: 361.25, text: 'Fingertips brush cold metal. Wipe away the snow. Red paint!' },
  { start: 361.45, end: 366.55, text: 'The doors open. Near your bare foot comes a tiny, furious voice:' },
  { start: 366.65, end: 368.25, text: '“Get IN, you idiot!”' },
  { start: 368.4, end: 376.4, text: 'Reem! The earpiece sat on the threshold the whole time. Scoop it up and zip it in your pocket.' },
  { start: 376.65, end: 384.95, text: 'The museum elevator opens. Reem is holding your blue sneaker from a slot under her screen.' },
  { start: 385.1, end: 390.05, text: 'You turn it over: short lace on one side, dried snot on the toe.' },
  { start: 390.2, end: 394.95, text: '“I could sell this. How many people own a shoe a dinosaur sneezed in?”' },
  { start: 395.1, end: 399.75, text: 'A waiting family’s little boy looks up at you: “Is it scary?”' },
  { start: 399.9, end: 411.2, text: 'You think of the T. rex, the mammoths, the red door in snow… and give one piece of advice:' },
  { start: 411.35, end: 415.24, text: '“If you find a bench in the woods, count its legs before you sit down.”' },
];

// ============================================================================
// SCENE-DRIVEN SFX CUES (SYNCED TO EXACT ACTION FRAMES!)
// ============================================================================

/**
 * Unified Audio-Visual Coupled Scene Events for the Xero12MinutesAR 00:00..00:30 Sample.
 * Single source of truth driving BOTH `AmberSoundEngine` spatial SFX cues AND `xero12ShotsPart1`
 * visual reactions (timer pulse, approaching shadow, sniff airflow/grass, earpiece ping, UI glow).
 */
export const XERO12_AR_SAMPLE30_EVENTS: SceneEvent[] = [
  {
    id: 'xar30-tick-1',
    at: 0.22,
    duration: 0.45,
    source: 'elevator-timer',
    worldPos: { x: 960, y: 405 },
    intensity: 0.95,
    preset: 'timer_tick',
    gain: 0.42,
    note: 'Opening 00:13 -> 00:12 countdown LED flip right on «باقي اثنعشر ثانية».',
  },
  {
    id: 'xar30-scramble-step',
    at: 0.45,
    duration: 0.36,
    source: 'hero-scramble-cover',
    worldPos: { x: 645, y: 895 },
    intensity: 0.82,
    preset: 'grounded_footstep',
    gain: 0.42,
    rate: 1.08,
    filterHz: 1350,
    note: 'Hero scrambles across riverbank grass and braces palm against red elevator door frame.',
  },
  {
    id: 'xar30-distant-rumble',
    at: 1.92,
    duration: 1.05,
    source: 'trex-distant-thud',
    worldPos: { x: 1680, y: 860 },
    intensity: 0.72,
    preset: 'predator_approach_shadow',
    gain: 0.44,
    rate: 0.64,
    filterHz: 340,
    note: 'First distant heavy predator tremor rippling the riverbank water & snapping Hero gaze right.',
  },
  {
    id: 'xar30-tick-2',
    at: 2.58,
    duration: 0.45,
    source: 'elevator-timer',
    worldPos: { x: 960, y: 405 },
    intensity: 0.88,
    preset: 'timer_tick',
    gain: 0.36,
    note: 'Second LED decrement tick (00:12 -> 00:11) cleanly inside 2.44-2.71s pause.',
  },
  {
    id: 'xar30-approach-thud',
    at: 3.85,
    duration: 2.8,
    source: 'trex-offscreen-right',
    worldPos: { x: 1760, y: 890 },
    intensity: 0.82,
    preset: 'predator_approach_shadow',
    gain: 0.48,
    rate: 0.68,
    filterHz: 390,
    note: 'Distant right-panned predator weight thud + creeping ground shadow telegraph before reveal.',
  },
  {
    id: 'xar30-foot-plant',
    at: 5.45,
    duration: 0.4,
    source: 'hero-rear-foot',
    worldPos: { x: 725, y: 895 },
    intensity: 0.75,
    preset: 'grounded_footstep',
    gain: 0.34,
    rate: 0.96,
    filterHz: 1150,
    note: 'Hero plants weight on riverbank earth while leaning forward to reach blue sneaker.',
  },
  {
    id: 'xar30-trex-settle',
    at: 6.9,
    duration: 1.35,
    source: 'trex-neck-descend',
    worldPos: { x: 1580, y: 690 },
    intensity: 0.9,
    preset: 'predator_approach_shadow',
    gain: 0.54,
    rate: 0.74,
    filterHz: 480,
    note: 'Heavy low shift as T. rex lowers canonical neck & skull over the sneaker.',
  },
  {
    id: 'xar30-trex-sniff',
    at: 8.28,
    duration: 1.45,
    source: 'trex-nostril',
    worldPos: { x: 1248, y: 830 },
    intensity: 1.0,
    preset: 'close_sniff_airflow',
    clip: 'xero_trex_sniff.mp3',
    gain: 0.98,
    rate: 1.0,
    filterHz: 1950,
    note: 'Close-range nasal sniff synced to «ويشمها قبلك» + nostril flare, airflow streamlines, shoelace lift & grass pull.',
  },
  {
    id: 'xar30-recoil-step',
    at: 9.7,
    duration: 0.42,
    source: 'hero-recoil',
    worldPos: { x: 680, y: 895 },
    intensity: 0.8,
    preset: 'grounded_footstep',
    gain: 0.38,
    rate: 1.12,
    filterHz: 1350,
    note: 'Hero yanks hand back and shifts heel behind red door edge on «تسحب يدك».',
  },
  {
    id: 'xar30-earpiece-ping',
    at: 11.15,
    duration: 0.95,
    source: 'hero-earpiece',
    worldPos: { x: 705, y: 670 },
    intensity: 0.95,
    preset: 'earpiece_ping',
    gain: 0.46,
    rate: 1.32,
    note: 'Crisp comms key-click triggering earpiece pulse & snapping Hero gaze away from T. rex to ear.',
  },
  {
    id: 'xar30-museum-cut',
    at: 15.4,
    duration: 0.65,
    source: 'world-cut',
    worldPos: { x: 960, y: 540 },
    intensity: 1.0,
    preset: 'scene_cut_ambience_shift',
    note: 'Hard cut from sunlit riverbank breeze to warm indoor museum gallery acoustics.',
  },
  {
    id: 'xar30-mus-step-1',
    at: 15.95,
    duration: 0.35,
    source: 'hero-museum-step',
    worldPos: { x: 745, y: 836 },
    intensity: 0.72,
    preset: 'grounded_footstep',
    gain: 0.34,
    rate: 1.06,
    filterHz: 1850,
    note: 'Hero stepping onto polished museum gallery floor.',
  },
  {
    id: 'xar30-mus-step-2',
    at: 16.65,
    duration: 0.35,
    source: 'reem-museum-step',
    worldPos: { x: 1140, y: 834 },
    intensity: 0.68,
    preset: 'grounded_footstep',
    gain: 0.31,
    rate: 1.14,
    filterHz: 1950,
    note: 'Reem arriving beside Hero in gallery.',
  },
  {
    id: 'xar30-sign-chime',
    at: 21.75,
    duration: 1.85,
    source: 'museum-exhibit-screen',
    worldPos: { x: 520, y: 540 },
    intensity: 0.88,
    preset: 'ui_screen_chime',
    gain: 0.28,
    rate: 1.05,
    note: 'Subtle left-panned exhibit screen highlight chime synced to «ثلاث جولات في ماضي الأرض».',
  },
  {
    id: 'xar30-reem-step-1',
    at: 27.65,
    duration: 0.38,
    source: 'reem-walk-chair',
    worldPos: { x: 1225, y: 834 },
    intensity: 0.75,
    preset: 'grounded_footstep',
    gain: 0.34,
    rate: 1.16,
    filterHz: 1950,
    note: 'Reem striding toward operator station during «والثاني يجلس عند الشاشة».',
  },
  {
    id: 'xar30-reem-step-2',
    at: 28.45,
    duration: 0.38,
    source: 'reem-walk-chair',
    worldPos: { x: 1350, y: 834 },
    intensity: 0.75,
    preset: 'grounded_footstep',
    gain: 0.34,
    rate: 1.18,
    filterHz: 1950,
    note: 'Second grounded stride as Reem reaches swivel chair.',
  },
  {
    id: 'xar30-reem-mic-click',
    at: 29.72,
    duration: 0.35,
    source: 'control-desk-mic',
    worldPos: { x: 1545, y: 566 },
    intensity: 0.85,
    preset: 'earpiece_ping',
    gain: 0.36,
    rate: 1.06,
    note: 'Crisp desk mic activation click right as Reem claims the chair («ريم اختارت الكرسي»).',
  },
];

export const XERO12_EN_OPENING_EVENTS: SceneEvent[] = [
  {
    id: 'xen-tick-1',
    at: 0.16,
    duration: 0.45,
    source: 'elevator-timer',
    worldPos: { x: 960, y: 405 },
    intensity: 0.95,
    preset: 'timer_tick',
    gain: 0.42,
    note: 'Opening 00:13 -> 00:12 countdown LED flip synced to EN opening.',
  },
  {
    id: 'xen-scramble-step',
    at: 0.48,
    duration: 0.36,
    source: 'hero-scramble-cover',
    worldPos: { x: 645, y: 895 },
    intensity: 0.82,
    preset: 'grounded_footstep',
    gain: 0.42,
    rate: 1.08,
    filterHz: 1350,
    note: 'Hero scrambles across riverbank grass and braces palm against red elevator door frame.',
  },
  {
    id: 'xen-distant-rumble',
    at: 2.02,
    duration: 1.05,
    source: 'trex-distant-thud',
    worldPos: { x: 1680, y: 860 },
    intensity: 0.72,
    preset: 'predator_approach_shadow',
    gain: 0.44,
    rate: 0.64,
    filterHz: 340,
    note: 'Distant predator tremor rippling river water & snapping Hero gaze right.',
  },
  {
    id: 'xen-tick-2',
    at: 2.65,
    duration: 0.45,
    source: 'elevator-timer',
    worldPos: { x: 960, y: 405 },
    intensity: 0.88,
    preset: 'timer_tick',
    gain: 0.36,
    note: 'Second LED decrement tick (00:12 -> 00:11) right as sneaker enters focus.',
  },
  {
    id: 'xen-approach-thud',
    at: 4.35,
    duration: 2.8,
    source: 'trex-offscreen-right',
    worldPos: { x: 1760, y: 890 },
    intensity: 0.82,
    preset: 'predator_approach_shadow',
    gain: 0.48,
    rate: 0.68,
    filterHz: 390,
    note: 'Right-panned heavy predator approach thud & shadow telegraph before descent.',
  },
  {
    id: 'xen-foot-plant',
    at: 6.18,
    duration: 0.4,
    source: 'hero-rear-foot',
    worldPos: { x: 725, y: 895 },
    intensity: 0.75,
    preset: 'grounded_footstep',
    gain: 0.34,
    rate: 0.96,
    filterHz: 1150,
    note: 'Hero plants weight on riverbank earth while reaching toward blue sneaker.',
  },
  {
    id: 'xen-trex-settle',
    at: 7.27,
    duration: 1.35,
    source: 'trex-neck-descend',
    worldPos: { x: 1580, y: 690 },
    intensity: 0.9,
    preset: 'predator_approach_shadow',
    gain: 0.54,
    rate: 0.74,
    filterHz: 480,
    note: 'Heavy low shift as canonical T. rex lowers skull over blue sneaker.',
  },
  {
    id: 'xen-trex-sniff',
    at: 9.2,
    duration: 1.55,
    source: 'trex-nostril',
    worldPos: { x: 1248, y: 830 },
    intensity: 1.0,
    preset: 'close_sniff_airflow',
    clip: 'xero_trex_sniff.mp3',
    gain: 0.98,
    rate: 1.0,
    filterHz: 1950,
    note: 'Close-range nasal sniff synced to EN snout inspection + nostril flare & lace lift.',
  },
  {
    id: 'xen-recoil-step',
    at: 11.18,
    duration: 0.42,
    source: 'hero-recoil',
    worldPos: { x: 680, y: 895 },
    intensity: 0.8,
    preset: 'grounded_footstep',
    gain: 0.38,
    rate: 1.12,
    filterHz: 1350,
    note: 'Hero yanks hand back behind red door frame on EN pull-back line.',
  },
  {
    id: 'xen-earpiece-ping',
    at: 13.1,
    duration: 0.95,
    source: 'hero-earpiece',
    worldPos: { x: 705, y: 670 },
    intensity: 0.95,
    preset: 'earpiece_ping',
    gain: 0.46,
    rate: 1.32,
    note: 'Crisp comms key-click triggering earpiece pulse before Reem EN quip.',
  },
  {
    id: 'xen-museum-cut',
    at: 17.75,
    duration: 0.65,
    source: 'world-cut',
    worldPos: { x: 960, y: 540 },
    intensity: 1.0,
    preset: 'scene_cut_ambience_shift',
    note: 'Hard cut from sunlit riverbank breeze to warm indoor museum gallery acoustics.',
  },
  {
    id: 'xen-mus-step-1',
    at: 18.25,
    duration: 0.35,
    source: 'hero-museum-step',
    worldPos: { x: 745, y: 836 },
    intensity: 0.72,
    preset: 'grounded_footstep',
    gain: 0.34,
    rate: 1.06,
    filterHz: 1850,
    note: 'Hero stepping onto museum gallery floor.',
  },
  {
    id: 'xen-mus-step-2',
    at: 18.95,
    duration: 0.35,
    source: 'reem-museum-step',
    worldPos: { x: 1140, y: 834 },
    intensity: 0.68,
    preset: 'grounded_footstep',
    gain: 0.31,
    rate: 1.14,
    filterHz: 1950,
    note: 'Reem arriving beside Hero in gallery.',
  },
  {
    id: 'xen-sign-chime',
    at: 21.1,
    duration: 1.85,
    source: 'museum-exhibit-screen',
    worldPos: { x: 520, y: 540 },
    intensity: 0.88,
    preset: 'ui_screen_chime',
    gain: 0.28,
    rate: 1.05,
    note: 'Subtle left-panned exhibit screen highlight chime on EN sign read.',
  },
  {
    id: 'xen-reem-step-1',
    at: 30.8,
    duration: 0.38,
    source: 'reem-walk-chair',
    worldPos: { x: 1225, y: 834 },
    intensity: 0.75,
    preset: 'grounded_footstep',
    gain: 0.34,
    rate: 1.16,
    filterHz: 1950,
    note: 'Reem striding toward control chair in EN X02.',
  },
  {
    id: 'xen-reem-step-2',
    at: 31.65,
    duration: 0.38,
    source: 'reem-walk-chair',
    worldPos: { x: 1350, y: 834 },
    intensity: 0.75,
    preset: 'grounded_footstep',
    gain: 0.34,
    rate: 1.18,
    filterHz: 1950,
    note: 'Second grounded stride reaching swivel chair.',
  },
  {
    id: 'xen-reem-mic-click',
    at: 33.2,
    duration: 0.35,
    source: 'control-desk-mic',
    worldPos: { x: 1545, y: 566 },
    intensity: 0.85,
    preset: 'earpiece_ping',
    gain: 0.36,
    rate: 1.06,
    note: 'Desk mic activation click as Reem claims the chair in EN X02.',
  },
];

export const XERO12_AR_SFX_CUES: SfxCue[] = [
  ...compileSceneEventsToSfxCues(XERO12_AR_SAMPLE30_EVENTS),
  { id: 'xar-open-chime', at: 36.4, clip: 'xero_elevator_open.mp3', gain: 0.88 },
  // X03 two-stage mud plunge: ankle splash (42.0) -> knee-deep weight sink (43.35) -> sticky suction pull pop (45.2)
  { id: 'xar-mud-1', at: 42.0, clip: 'xero_mud_squelch.mp3', gain: 1.05, pan: -0.08 },
  { id: 'xar-mud-knee', at: 43.35, clip: 'xero_mud_squelch.mp3', gain: 0.92, rate: 0.78, filterHz: 950, pan: -0.05 },
  { id: 'xar-mud-pull-pop', at: 45.2, clip: 'pop-99ba70e6.mp3', gain: 0.82, rate: 0.72, pan: -0.08 },
  { id: 'xar-door-btn', at: 55.0, clip: 'copy_click-6f20900a.mp3', gain: 0.78, pan: 0.14 },
  { id: 'xar-leaflet', at: 63.8, clip: 'paper_land-e0d75d32.mp3', gain: 0.72, pan: 0.42 },
  { id: 'xar-millipede-1', at: 84.1, clip: 'xero_millipede_legs.mp3', gain: 0.96 },
  { id: 'xar-millipede-2', at: 87.3, clip: 'xero_millipede_legs.mp3', gain: 0.9 },
  { id: 'xar-chase-squelch-1', at: 97.6, clip: 'xero_mud_squelch.mp3', gain: 0.72, rate: 1.15, pan: -0.18 },
  { id: 'xar-chase-squelch-2', at: 100.8, clip: 'step-60144e17.mp3', gain: 0.65, rate: 1.1, pan: 0.12 },
  { id: 'xar-twig-pop', at: 108.7, clip: 'pop-99ba70e6.mp3', gain: 0.78, pan: 0.28 },
  // Forest signature double-click motif!
  { id: 'xar-forest-click-1', at: 122.9, clip: 'xero_double_click.mp3', gain: 1.18, pan: 0.34 },
  { id: 'xar-forest-click-2', at: 125.7, clip: 'xero_double_click.mp3', gain: 1.22, pan: 0.24 },
  { id: 'xar-forest-click-3', at: 128.5, clip: 'xero_double_click.mp3', gain: 1.26, pan: 0.12 },
  { id: 'xar-forest-open', at: 132.2, clip: 'xero_elevator_open.mp3', gain: 0.85 },
  // Riverbank
  { id: 'xar-kick-rock', at: 138.5, clip: 'land-c5089052.mp3', gain: 0.76, pan: -0.22 },
  { id: 'xar-drip-1', at: 146.1, clip: 'pop-99ba70e6.mp3', gain: 0.45, rate: 1.4, pan: -0.35 },
  { id: 'xar-splash-1', at: 163.5, clip: 'xero_water_splash.mp3', gain: 0.95, pan: 0.35 },
  { id: 'xar-splash-2', at: 165.4, clip: 'xero_water_splash.mp3', gain: 0.92, rate: 0.92, pan: 0.22 },
  { id: 'xar-shoe-drop', at: 183.4, clip: 'land-c5089052.mp3', gain: 0.8, pan: 0.25 },
  // T. rex Inhale Sniff + SNEEZE + Branch Snap + Double Click Escape!
  { id: 'xar-x09-sniff', at: 196.1, clip: 'xero_trex_sniff.mp3', gain: 0.92, rate: 0.92, pan: 0.22 },
  { id: 'xar-trex-sneeze', at: 199.55, clip: 'xero_trex_sneeze.mp3', gain: 1.28, pan: 0.12 },
  { id: 'xar-shoe-smack', at: 200.45, clip: 'land-c5089052.mp3', gain: 0.98, rate: 1.08, pan: -0.22 },
  { id: 'xar-branch-snap', at: 207.8, clip: 'xero_branch_snap.mp3', gain: 1.28, pan: -0.42 },
  { id: 'xar-river-click', at: 211.55, clip: 'xero_double_click.mp3', gain: 1.22, pan: -0.18 },
  { id: 'xar-river-open', at: 213.2, clip: 'xero_elevator_open.mp3', gain: 0.95 },
  { id: 'xar-lace-snap', at: 218.05, clip: 'crack-3cbd3c57.mp3', gain: 0.92 },
  // Alaska Snow Blast, Earpiece Drop Clink, Mammoths & Blizzard Double Click!
  { id: 'xar-snow-blast', at: 228.55, clip: 'xero_snow_gust.mp3', gain: 1.18 },
  { id: 'xar-earpiece-drop', at: 233.4, clip: 'clink-169430e3.mp3', gain: 0.55, rate: 1.3, pan: -0.32 },
  { id: 'xar-mammoth-1', at: 261.2, clip: 'xero_mammoth_step.mp3', gain: 0.88, pan: -0.24 },
  { id: 'xar-mammoth-2', at: 265.2, clip: 'xero_mammoth_step.mp3', gain: 0.92, rate: 0.92, pan: 0.0 },
  { id: 'xar-mammoth-3', at: 269.4, clip: 'xero_mammoth_step.mp3', gain: 0.95, rate: 0.88, pan: 0.24 },
  { id: 'xar-blizzard-1', at: 272.8, clip: 'xero_snow_gust.mp3', gain: 0.98 },
  { id: 'xar-blizzard-2', at: 280.2, clip: 'xero_snow_gust.mp3', gain: 0.9, rate: 0.95 },
  { id: 'xar-snow-click-1', at: 302.0, clip: 'xero_double_click.mp3', gain: 1.25, pan: -0.35 },
  { id: 'xar-snow-click-2', at: 305.4, clip: 'xero_double_click.mp3', gain: 1.2, pan: -0.2 },
  { id: 'xar-snow-open', at: 316.1, clip: 'xero_elevator_open.mp3', gain: 0.95 },
  { id: 'xar-museum-open', at: 326.65, clip: 'xero_elevator_open.mp3', gain: 0.9 },
];

export const XERO12_EN_SFX_CUES: SfxCue[] = [
  ...compileSceneEventsToSfxCues(XERO12_EN_OPENING_EVENTS),
  { id: 'xen-open-chime', at: 40.8, clip: 'xero_elevator_open.mp3', gain: 0.88 },
  // X03 two-stage mud plunge: ankle splash (46.45) -> knee-deep weight sink (47.95) -> sticky suction pull pop (50.1)
  { id: 'xen-mud-1', at: 46.45, clip: 'xero_mud_squelch.mp3', gain: 1.05, pan: -0.08 },
  { id: 'xen-mud-knee', at: 47.95, clip: 'xero_mud_squelch.mp3', gain: 0.92, rate: 0.78, filterHz: 950, pan: -0.05 },
  { id: 'xen-mud-pull-pop', at: 50.1, clip: 'pop-99ba70e6.mp3', gain: 0.82, rate: 0.72, pan: -0.08 },
  { id: 'xen-door-btn', at: 64.55, clip: 'copy_click-6f20900a.mp3', gain: 0.78, pan: 0.14 },
  { id: 'xen-leaflet', at: 75.2, clip: 'paper_land-e0d75d32.mp3', gain: 0.72, pan: 0.42 },
  { id: 'xen-millipede-1', at: 95.65, clip: 'xero_millipede_legs.mp3', gain: 0.96 },
  { id: 'xen-millipede-2', at: 99.2, clip: 'xero_millipede_legs.mp3', gain: 0.9 },
  { id: 'xen-chase-squelch-1', at: 111.8, clip: 'xero_mud_squelch.mp3', gain: 0.72, rate: 1.15, pan: -0.18 },
  { id: 'xen-chase-squelch-2', at: 115.2, clip: 'step-60144e17.mp3', gain: 0.65, rate: 1.1, pan: 0.12 },
  { id: 'xen-twig-pop', at: 124.8, clip: 'pop-99ba70e6.mp3', gain: 0.78, pan: 0.28 },
  // Forest signature double-click motif!
  { id: 'xen-forest-click-1', at: 139.0, clip: 'xero_double_click.mp3', gain: 1.18, pan: 0.34 },
  { id: 'xen-forest-click-2', at: 142.2, clip: 'xero_double_click.mp3', gain: 1.22, pan: 0.24 },
  { id: 'xen-forest-click-3', at: 145.4, clip: 'xero_double_click.mp3', gain: 1.26, pan: 0.12 },
  { id: 'xen-forest-open', at: 151.6, clip: 'xero_elevator_open.mp3', gain: 0.85 },
  // Riverbank
  { id: 'xen-kick-rock', at: 159.8, clip: 'land-c5089052.mp3', gain: 0.76, pan: -0.22 },
  { id: 'xen-drip-1', at: 168.5, clip: 'pop-99ba70e6.mp3', gain: 0.45, rate: 1.4, pan: -0.35 },
  { id: 'xen-splash-1', at: 192.15, clip: 'xero_water_splash.mp3', gain: 0.95, pan: 0.35 },
  { id: 'xen-splash-2', at: 194.2, clip: 'xero_water_splash.mp3', gain: 0.92, rate: 0.92, pan: 0.22 },
  { id: 'xen-shoe-drop', at: 215.9, clip: 'land-c5089052.mp3', gain: 0.8, pan: 0.25 },
  // T. rex Inhale Sniff + SNEEZE + Branch Snap + Double Click Escape!
  { id: 'xen-x09-sniff', at: 233.2, clip: 'xero_trex_sniff.mp3', gain: 0.92, rate: 0.92, pan: 0.22 },
  { id: 'xen-trex-sneeze', at: 236.98, clip: 'xero_trex_sneeze.mp3', gain: 1.28, pan: 0.12 },
  { id: 'xen-shoe-smack', at: 238.2, clip: 'land-c5089052.mp3', gain: 0.98, rate: 1.08, pan: -0.22 },
  { id: 'xen-branch-snap', at: 245.1, clip: 'xero_branch_snap.mp3', gain: 1.28, pan: -0.42 },
  { id: 'xen-river-click', at: 250.0, clip: 'xero_double_click.mp3', gain: 1.22, pan: -0.18 },
  { id: 'xen-river-open', at: 251.25, clip: 'xero_elevator_open.mp3', gain: 0.95 },
  { id: 'xen-lace-snap', at: 254.9, clip: 'crack-3cbd3c57.mp3', gain: 0.92 },
  // Alaska Snow Blast, Earpiece Drop Clink, Mammoths & Blizzard Double Click!
  { id: 'xen-snow-blast', at: 267.6, clip: 'xero_snow_gust.mp3', gain: 1.18 },
  { id: 'xen-earpiece-drop', at: 273.8, clip: 'clink-169430e3.mp3', gain: 0.55, rate: 1.3, pan: -0.32 },
  { id: 'xen-mammoth-1', at: 303.2, clip: 'xero_mammoth_step.mp3', gain: 0.88, pan: -0.24 },
  { id: 'xen-mammoth-2', at: 307.6, clip: 'xero_mammoth_step.mp3', gain: 0.92, rate: 0.92, pan: 0.0 },
  { id: 'xen-mammoth-3', at: 312.2, clip: 'xero_mammoth_step.mp3', gain: 0.95, rate: 0.88, pan: 0.24 },
  { id: 'xen-blizzard-1', at: 314.8, clip: 'xero_snow_gust.mp3', gain: 0.98 },
  { id: 'xen-blizzard-2', at: 322.2, clip: 'xero_snow_gust.mp3', gain: 0.9, rate: 0.95 },
  { id: 'xen-snow-click-1', at: 346.38, clip: 'xero_double_click.mp3', gain: 1.25, pan: -0.35 },
  { id: 'xen-snow-click-2', at: 349.8, clip: 'xero_double_click.mp3', gain: 1.2, pan: -0.2 },
  { id: 'xen-snow-open', at: 361.55, clip: 'xero_elevator_open.mp3', gain: 0.95 },
  { id: 'xen-museum-open', at: 376.75, clip: 'xero_elevator_open.mp3', gain: 0.9 },
];

// ============================================================================
// VERIFICATION BOOKMARKS (STORY BEAT JUMP STRIP)
// ============================================================================

export const XERO12_AR_SAMPLE30_BOOKMARKS: Xero12Bookmark[] = [
  { label: '1. عداد 00:12 وبداية الحركة', time: 0.0 },
  { label: '2. لمح الحذاء وظل الاقتراب', time: 2.8 },
  { label: '3. الانحناء والارتكاز والمدّ', time: 5.5 },
  { label: '4. نزول الرأس والرقبة (المقياس)', time: 7.6 },
  { label: '5. الشمّ وتدفّق الهواء والرباط', time: 8.6 },
  { label: '6. سحب اليد والاحتماء بالباب', time: 10.0 },
  { label: '7. ريم عبر السماعة', time: 13.5 },
  { label: '8. القطع للمتحف قبل نص ساعة', time: 15.6 },
  { label: '9. شاشة التحدي (١٢ دقيقة)', time: 22.0 },
  { label: '10. توزيع المكانين وكرسي ريم', time: 26.6 },
  { label: '11. ريم تختار الكرسي والمايك', time: 29.7 },
];

export const XERO12_AR_BOOKMARKS: Xero12Bookmark[] = [
  { label: '1. افتتاحية تي ريكس', time: 7.6 },
  { label: '2. المتحف واللوحة', time: 22.0 },
  { label: '3. الطين للركبة والسحب', time: 43.8 },
  { label: '4. الكرسي يتحرك!', time: 86.2 },
  { label: '5. مطاردة الحذاء وريم', time: 100.2 },
  { label: '6. طقّتين واللمبة', time: 127.4 },
  { label: '7. أبو قرون يرمش', time: 146.2 },
  { label: '8. تي ريكس يعبر النهر', time: 164.0 },
  { label: '9. الرباط والعطسة!', time: 199.6 },
  { label: '10. ألاسكا وسقوط السماعة', time: 233.4 },
  { label: '11. طقّتين في الثلج', time: 313.5 },
  { label: '12. نكتة أرجل الكرسي', time: 355.0 },
];

export const XERO12_EN_BOOKMARKS: Xero12Bookmark[] = [
  { label: '1. T. rex Thumbnail', time: 7.8 },
  { label: '2. Museum & Sign', time: 22.0 },
  { label: '3. Mud & Red Door', time: 47.0 },
  { label: '4. Walking Bench!', time: 98.5 },
  { label: '5. Shoe Chase & Reem', time: 115.5 },
  { label: '6. Two Clicks & Lamp', time: 145.5 },
  { label: '7. Triceratops Blink', time: 168.5 },
  { label: '8. T. rex River Cross', time: 192.8 },
  { label: '9. Lace & SNEEZE!', time: 237.0 },
  { label: '10. Alaska & Earpiece', time: 273.8 },
  { label: '11. Clicks in Snow', time: 358.2 },
  { label: '12. Bench-Legs Joke', time: 412.0 },
];

export const getXero12ShotAt = (lang: Xero12Lang, t: number): ShotSpec => {
  const shots = lang === 'ar' ? XERO12_AR_SHOTS : XERO12_EN_SHOTS;
  const clamped = Math.max(0, t);
  for (let i = 0; i < shots.length; i++) {
    if (clamped < shots[i].end || i === shots.length - 1) return shots[i];
  }
  return shots[shots.length - 1];
};

export const getXero12SubtitleAt = (
  lang: Xero12Lang,
  t: number,
  policy: SubtitlePolicy = XERO12_DEFAULT_SUBTITLE_POLICY,
): SubtitleCue | null => {
  const subs = lang === 'ar' ? XERO12_AR_SUBTITLES : XERO12_EN_SUBTITLES;
  return resolveSubtitleAt(subs, t, policy, true);
};
