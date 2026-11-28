import {
  CharacterIdentity,
  resolveStoryCast,
} from '../engine/characterIdentity';
import { HeldPropKind, Look } from '../engine/rig';

export type ThreeYearsRoleKey = 'hamad' | 'mother' | 'father';

/**
 * Locked Cast for «صحيت… وأمي تقول إني ميت من ٣ سنين» resolved deterministically
 * through the shared AmberFrame `resolveStoryCast()` engine.
 * - Hamad keeps identical face, hair, eyebrows, eyes, nose, mouth, and hands
 *   across present scenes, morning flashback, and the recorded video screen.
 * - Mother is strictly beard-free (`facialHair: 'none'`) with a modest home headscarf.
 * - Father is a weathered man in his 50s with greying temples and restrained posture.
 */
export const THREE_YEARS_CAST_IDENTITIES: Record<ThreeYearsRoleKey, CharacterIdentity> =
  resolveStoryCast<ThreeYearsRoleKey>(
    [
      {
        roleKey: 'hamad',
        characterId: 'ty_hamad',
        ageGroup: 'young',
        outfitStyle: 'jacket',
        seed: 202601,
        pinned: {
          hairStyle: 'texturedCrop',
          headShape: 'oval',
          eyeShape: 'almond',
          eyeSize: 1.0,
          eyeSpacing: 1.0,
          browStyle: 'medium',
          noseStyle: 'straight',
          mouthStyle: 'classic',
          earSize: 0.96,
          facialDetail: 'none',
          facialHair: 'stubble',
          accessory: 'none',
          bodyWidth: 1.0,
          headScale: 1.0,
          postureLean: 0.4,
        },
      },
      {
        roleKey: 'mother',
        characterId: 'ty_mother',
        ageGroup: 'mature',
        outfitStyle: 'cardigan',
        seed: 202602,
        pinned: {
          hairStyle: 'lowBun',
          greyTemples: true,
          headShape: 'oval',
          eyeShape: 'hooded',
          eyeSize: 0.98,
          eyeSpacing: 0.98,
          browStyle: 'thin',
          noseStyle: 'straight',
          mouthStyle: 'classic',
          earSize: 0.9,
          facialDetail: 'ageLines',
          facialHair: 'none',
          accessory: 'scarf',
          bodyWidth: 0.94,
          headScale: 0.98,
          postureLean: 0.7,
        },
      },
      {
        roleKey: 'father',
        characterId: 'ty_father',
        ageGroup: 'mature',
        outfitStyle: 'cardigan',
        seed: 202603,
        pinned: {
          hairStyle: 'recedingPart',
          greyTemples: true,
          headShape: 'square',
          eyeShape: 'hooded',
          eyeSize: 0.94,
          eyeSpacing: 1.02,
          browStyle: 'thick',
          noseStyle: 'aquiline',
          mouthStyle: 'firm',
          earSize: 1.0,
          facialDetail: 'ageLines',
          facialHair: 'shortBeard',
          accessory: 'none',
          bodyWidth: 1.06,
          headScale: 0.99,
          postureLean: 1.1,
        },
      },
    ],
    [],
  );

const HAMAD_ID = THREE_YEARS_CAST_IDENTITIES.hamad;
const MOTHER_ID = THREE_YEARS_CAST_IDENTITIES.mother;
const FATHER_ID = THREE_YEARS_CAST_IDENTITIES.father;

const cloneWithOutfit = (
  id: CharacterIdentity,
  outfitStyle: CharacterIdentity['outfitStyle'],
): CharacterIdentity => ({
  ...id,
  outfitStyle,
});

const INK = '#111018';
const FACE = '#14121A';

export const THREE_YEARS_LOOKS = {
  /** Hamad outdoors / morning & sunset jacket over stone collared shirt */
  hamadMorning: {
    id: 'ty_hamad',
    skin: '#ECCBB0',
    skinShade: '#D4AC8C',
    hand: '#ECCBB0',
    jacket: '#2B313C',
    jacketShade: '#1D222B',
    accent: '#D8CDBF',
    limb: '#242934',
    line: INK,
    face: FACE,
    hair: '#1A1614',
    shoe: '#151418',
    identity: HAMAD_ID,
  } satisfies Look,

  /** Hamad indoors / morning prep / secret office / on-screen video (exact same stone shirt!) */
  hamadShirt: {
    id: 'ty_hamad',
    skin: '#ECCBB0',
    skinShade: '#D4AC8C',
    hand: '#ECCBB0',
    jacket: '#C9BFA9',
    jacketShade: '#A99E88',
    accent: '#3C424E',
    limb: '#262C37',
    line: INK,
    face: FACE,
    hair: '#1A1614',
    shoe: '#151418',
    identity: cloneWithOutfit(HAMAD_ID, 'suit'),
  } satisfies Look,

  /** Hamad in morning memory flashback (warm kitchen light, identical shirt) */
  hamadFlashback: {
    id: 'ty_hamad',
    skin: '#F1D2B4',
    skinShade: '#D9B18E',
    hand: '#F1D2B4',
    jacket: '#D5C7AD',
    jacketShade: '#B5A68C',
    accent: '#4A433B',
    limb: '#2F2C2A',
    line: INK,
    face: FACE,
    hair: '#1A1614',
    shoe: '#1A1715',
    identity: cloneWithOutfit(HAMAD_ID, 'suit'),
  } satisfies Look,

  /** Mother in modest Saudi home dress & warm draped headscarf */
  mother: {
    id: 'ty_mother',
    skin: '#E8C5A8',
    skinShade: '#CEA485',
    hand: '#E8C5A8',
    jacket: '#4B3A42',
    jacketShade: '#35272E',
    accent: '#C9B6A2',
    limb: '#372A31',
    line: INK,
    face: FACE,
    hair: '#2B2524',
    shoe: '#1A1518',
    identity: MOTHER_ID,
  } satisfies Look,

  /** Father — tired 50s Saudi father in muted navy-slate cardigan */
  father: {
    id: 'ty_father',
    skin: '#DFB99B',
    skinShade: '#C49A7B',
    hand: '#DFB99B',
    jacket: '#2F3640',
    jacketShade: '#20262E',
    accent: '#B5ACA0',
    limb: '#22262E',
    line: INK,
    face: FACE,
    hair: '#3A3A3E',
    shoe: '#16161A',
    identity: FATHER_ID,
  } satisfies Look,
};

export interface ThreeYearsCastSheetEntry {
  roleKey: ThreeYearsRoleKey;
  arName: string;
  enRole: string;
  look: Look;
  heldProp?: HeldPropKind;
}

export const THREE_YEARS_CAST_REFERENCE_ROW: ThreeYearsCastSheetEntry[] = [
  {
    roleKey: 'hamad',
    arName: 'حمد (الصباح والغروب)',
    enRole: 'Hamad — Jacket & Stone Shirt',
    look: THREE_YEARS_LOOKS.hamadMorning,
  },
  {
    roleKey: 'hamad',
    arName: 'حمد (داخل الشقة والمقطع)',
    enRole: 'Hamad — Stone Shirt (Indoor & Video)',
    look: THREE_YEARS_LOOKS.hamadShirt,
  },
  {
    roleKey: 'mother',
    arName: 'الأم',
    enRole: 'Mother — Modest Home Dress & Scarf',
    look: THREE_YEARS_LOOKS.mother,
  },
  {
    roleKey: 'father',
    arName: 'الأب',
    enRole: 'Father — Weathered 50s Cardigan',
    look: THREE_YEARS_LOOKS.father,
  },
];
