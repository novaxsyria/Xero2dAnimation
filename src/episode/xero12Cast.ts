import { CharacterIdentity, resolveStoryCast } from '../engine/characterIdentity';
import { HeldPropKind, Look } from '../engine/rig';

export type Xero12RoleKey = 'hero' | 'reem' | 'kid' | 'parentMom' | 'parentDad';

/**
 * Locked Cast for «Xero 12 Minutes» (shared 1:1 between Xero12MinutesAR & Xero12MinutesEN).
 * Resolved deterministically via the shared AmberFrame `resolveStoryCast()` engine:
 * - Hero: signature Xero Orange Hoodie (#E07A28), dark pants, bright Blue Sneakers (#2B7DE9).
 * - Reem: Hero's witty older/peer sister — strictly beard-free (`facialHair: 'none'`), teal-slate jacket & coral accent.
 * - Kid + Parents: museum family waiting in line for the finale joke.
 */
export const XERO12_CAST_IDENTITIES: Record<Xero12RoleKey, CharacterIdentity> =
  resolveStoryCast<Xero12RoleKey>(
    [
      {
        roleKey: 'hero',
        characterId: 'xero12_hero',
        ageGroup: 'young',
        outfitStyle: 'hoodie',
        seed: 120001,
        pinned: {
          hairStyle: 'texturedCrop',
          headShape: 'oval',
          eyeShape: 'round',
          eyeSize: 1.04,
          eyeSpacing: 1.0,
          browStyle: 'medium',
          noseStyle: 'button',
          mouthStyle: 'classic',
          earSize: 0.98,
          facialDetail: 'none',
          facialHair: 'none',
          accessory: 'none',
          bodyWidth: 0.98,
          headScale: 1.02,
          postureLean: 0.35,
        },
      },
      {
        roleKey: 'reem',
        characterId: 'xero12_reem',
        ageGroup: 'young',
        outfitStyle: 'jacket',
        seed: 120002,
        pinned: {
          hairStyle: 'chinBob',
          headShape: 'heart',
          eyeShape: 'almond',
          eyeSize: 1.02,
          eyeSpacing: 0.98,
          browStyle: 'arched',
          noseStyle: 'straight',
          mouthStyle: 'classic',
          earSize: 0.9,
          facialDetail: 'none',
          facialHair: 'none',
          accessory: 'none',
          bodyWidth: 0.92,
          headScale: 0.99,
          postureLean: 0.25,
        },
      },
      {
        roleKey: 'kid',
        characterId: 'xero12_kid',
        ageGroup: 'child',
        outfitStyle: 'hoodie',
        seed: 120003,
        pinned: {
          hairStyle: 'childTuft',
          headShape: 'round',
          eyeShape: 'wide',
          eyeSize: 1.12,
          eyeSpacing: 1.02,
          browStyle: 'thin',
          noseStyle: 'button',
          mouthStyle: 'classic',
          earSize: 0.96,
          facialDetail: 'freckles',
          facialHair: 'none',
          accessory: 'none',
          bodyWidth: 0.88,
          headScale: 1.08,
          postureLean: 0.2,
        },
      },
      {
        roleKey: 'parentMom',
        characterId: 'xero12_parent_mom',
        ageGroup: 'adult',
        outfitStyle: 'cardigan',
        seed: 120004,
        pinned: {
          hairStyle: 'lowBun',
          headShape: 'oval',
          eyeShape: 'almond',
          eyeSize: 0.98,
          eyeSpacing: 0.98,
          browStyle: 'thin',
          noseStyle: 'straight',
          mouthStyle: 'classic',
          earSize: 0.9,
          facialDetail: 'none',
          facialHair: 'none',
          accessory: 'scarf',
          bodyWidth: 0.94,
          headScale: 0.98,
          postureLean: 0.3,
        },
      },
      {
        roleKey: 'parentDad',
        characterId: 'xero12_parent_dad',
        ageGroup: 'adult',
        outfitStyle: 'jacket',
        seed: 120005,
        pinned: {
          hairStyle: 'sidePart',
          headShape: 'square',
          eyeShape: 'hooded',
          eyeSize: 0.96,
          eyeSpacing: 1.02,
          browStyle: 'thick',
          noseStyle: 'broad',
          mouthStyle: 'firm',
          earSize: 1.0,
          facialDetail: 'none',
          facialHair: 'shortBeard',
          accessory: 'none',
          bodyWidth: 1.06,
          headScale: 0.99,
          postureLean: 0.45,
        },
      },
    ],
    [],
  );

const INK = '#111018';
const FACE = '#141522';

export const XERO12_LOOKS = {
  /** Hero in signature Xero Orange Hoodie (#E07A28) + dark pants + bright Blue Sneakers (#2B7DE9) */
  hero: {
    id: 'xero12_hero',
    skin: '#F2DAC2',
    skinShade: '#D9BA9C',
    hand: '#F2DAC2',
    jacket: '#E07A28',
    jacketShade: '#B85D18',
    accent: '#F6E7D0',
    limb: '#2A2D3A',
    line: INK,
    face: FACE,
    hair: '#1D1820',
    shoe: '#2B7DE9',
    extra: 'hood',
    identity: XERO12_CAST_IDENTITIES.hero,
  } satisfies Look,

  /** Hero with muddy/wet darkened blue sneakers (Stop 1 forest mud / Stop 2 riverbank) */
  heroMuddy: {
    id: 'xero12_hero',
    skin: '#F2DAC2',
    skinShade: '#D9BA9C',
    hand: '#F2DAC2',
    jacket: '#E07A28',
    jacketShade: '#B85D18',
    accent: '#F6E7D0',
    limb: '#2A2D3A',
    line: INK,
    face: FACE,
    hair: '#1D1820',
    shoe: '#215EB5',
    extra: 'hood',
    identity: XERO12_CAST_IDENTITIES.hero,
  } satisfies Look,

  /** Hero after losing one sneaker (wearing wet grey sock on one foot — paired with single blue shoe overlay) */
  heroWetSock: {
    id: 'xero12_hero',
    skin: '#F2DAC2',
    skinShade: '#D9BA9C',
    hand: '#F2DAC2',
    jacket: '#E07A28',
    jacketShade: '#B85D18',
    accent: '#F6E7D0',
    limb: '#2A2D3A',
    line: INK,
    face: FACE,
    hair: '#1D1820',
    shoe: '#768294',
    extra: 'hood',
    identity: XERO12_CAST_IDENTITIES.hero,
  } satisfies Look,

  /** Hero bare foot in Alaska snow after wringing & pocketing sock */
  heroBareFoot: {
    id: 'xero12_hero',
    skin: '#F2DAC2',
    skinShade: '#D9BA9C',
    hand: '#F2DAC2',
    jacket: '#E07A28',
    jacketShade: '#B85D18',
    accent: '#F6E7D0',
    limb: '#2A2D3A',
    line: INK,
    face: FACE,
    hair: '#1D1820',
    shoe: '#E8C5B0',
    extra: 'hood',
    identity: XERO12_CAST_IDENTITIES.hero,
  } satisfies Look,

  /** Reem — expressive sister at museum screen & mic (distinct teal jacket, coral accent, zero facial hair) */
  reem: {
    id: 'xero12_reem',
    skin: '#F3DFCC',
    skinShade: '#DABFA8',
    hand: '#F3DFCC',
    jacket: '#2F6F78',
    jacketShade: '#205158',
    accent: '#E88463',
    limb: '#2D2A3B',
    line: INK,
    face: FACE,
    hair: '#291B18',
    shoe: '#D87A5C',
    extra: 'bob',
    identity: XERO12_CAST_IDENTITIES.reem,
  } satisfies Look,

  /** Waiting little boy at museum finale */
  kid: {
    id: 'xero12_kid',
    skin: '#F4DFCA',
    skinShade: '#DBC0A7',
    hand: '#F4DFCA',
    jacket: '#3D7868',
    jacketShade: '#2B594D',
    accent: '#F0BD4F',
    limb: '#2B3242',
    line: INK,
    face: FACE,
    hair: '#231A18',
    shoe: '#D9644A',
    extra: 'child',
    identity: XERO12_CAST_IDENTITIES.kid,
  } satisfies Look,

  /** Waiting family mother */
  parentMom: {
    id: 'xero12_parent_mom',
    skin: '#EED6C0',
    skinShade: '#D5B89E',
    hand: '#EED6C0',
    jacket: '#6A475D',
    jacketShade: '#4F3345',
    accent: '#D9B675',
    limb: '#342B3A',
    line: INK,
    face: FACE,
    hair: '#35221D',
    shoe: '#26202E',
    extra: 'bob',
    identity: XERO12_CAST_IDENTITIES.parentMom,
  } satisfies Look,

  /** Waiting family father */
  parentDad: {
    id: 'xero12_parent_dad',
    skin: '#E4C5AA',
    skinShade: '#C9A587',
    hand: '#E4C5AA',
    jacket: '#3A4652',
    jacketShade: '#28323C',
    accent: '#C49A5E',
    limb: '#262C36',
    line: INK,
    face: FACE,
    hair: '#231F22',
    shoe: '#1A1C24',
    extra: 'suit',
    identity: XERO12_CAST_IDENTITIES.parentDad,
  } satisfies Look,
};

export interface Xero12CastSheetEntry {
  roleKey: Xero12RoleKey;
  arName: string;
  enRole: string;
  look: Look;
  heldProp?: HeldPropKind;
}

export const XERO12_CAST_REFERENCE_ROW: Xero12CastSheetEntry[] = [
  {
    roleKey: 'hero',
    arName: 'البطل (هودي برتقالي وحذاء أزرق)',
    enRole: 'Hero — Signature Orange Hoodie & Blue Sneakers',
    look: XERO12_LOOKS.hero,
  },
  {
    roleKey: 'reem',
    arName: 'ريم (الأخت عند الشاشة والمايك)',
    enRole: 'Reem — Control Screen & Mic Operator',
    look: XERO12_LOOKS.reem,
  },
  {
    roleKey: 'kid',
    arName: 'الطفل المنتظر (النهاية)',
    enRole: 'Museum Kid — Finale Bench Joke',
    look: XERO12_LOOKS.kid,
  },
];
