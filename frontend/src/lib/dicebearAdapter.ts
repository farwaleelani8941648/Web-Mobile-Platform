// =============================================================================
// DiceBear Adapter
// Converts local draft avatars (DBAvatar) and backend records (AvatarRecord)
// into DiceBear avataaars options + SVG.
// This is the single rendering pipeline used across the app.
// =============================================================================

import { createAvatar } from "@dicebear/core";
import { avataaars } from "@dicebear/collection";

import { SKIN, HAIR, SHIRT, ACCESSORY_COLORS } from "./avatarPalettes";

// =============================================================================
// TYPES
// =============================================================================

// Local draft type (frontend-only, used before saving)
export type DBAvatar = {
  avatarName: string;
  gender: "male" | "female" | "other";

  skinColor: string;
  hairColor: string;
  shirtColor: string;
  accessoryColor?: string;
  eyeColor?: string;
  browColor?: string;
  mouthColor?: string;
  facialHairColor?: string;

  eyeShape: string;
  mouthShape: string;
  hairStyle: string;
  faceShape: string;
  noseShape: string;
  earShape?: string;
  browShape?: string;

  shirtStyle?: string;
  shirtGraphic?: string;
  accessoryStyle?: string;

  facialHairStyle?: string;
};

// Backend avatar record (only fields needed for rendering)
export type AvatarRecord = {
  id?: number;
  avatarName?: string | null;
  xp?: number;
  gender?:
    | "MALE"
    | "FEMALE"
    | "OTHER"
    | "male"
    | "female"
    | "other"
    | null;

  skinColor?: { id?: number; hex?: string | null; label?: string | null } | null;
  hairColor?: { id?: number; hex?: string | null; label?: string | null } | null;
  beardColor?: { id?: number; hex?: string | null; label?: string | null } | null;
  eyebrowColor?:
    | { id?: number; hex?: string | null; label?: string | null }
    | null;
  eyesColor?: { id?: number; hex?: string | null; label?: string | null } | null;
  lipsColor?: { id?: number; hex?: string | null; label?: string | null } | null;
  accessoryColor?:
    | { id?: number; hex?: string | null; label?: string | null }
    | null;
  shirtColor?: { id?: number; hex?: string | null; label?: string | null } | null;

  skinAsset?: { id?: number; key?: string | null; label?: string | null } | null;
  hairAsset?: { id?: number; key?: string | null; label?: string | null } | null;
  beardAsset?: { id?: number; key?: string | null; label?: string | null } | null;
  eyebrowAsset?:
    | { id?: number; key?: string | null; label?: string | null }
    | null;
  eyesAsset?: { id?: number; key?: string | null; label?: string | null } | null;
  lipsAsset?: { id?: number; key?: string | null; label?: string | null } | null;
  accessoryAsset?:
    | { id?: number; key?: string | null; label?: string | null }
    | null;
  shirtAsset?: { id?: number; key?: string | null; label?: string | null } | null;

  shirtPrintKey?: string | null;

  // NEW: Character relation (for display only)
  character?: {
    id?: number;
    key?: string | null;
    label?: string | null;
    gender?: "MALE" | "FEMALE" | "OTHER" | null;
  } | null;
};

// =============================================================================
// COMMON HELPERS
// =============================================================================

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function normalizeHex(x?: string | null): string | undefined {
  if (!x) return undefined;

  const s = String(x).trim();
  if (!HEX_RE.test(s)) return undefined;

  const h = s.toLowerCase();
  if (h.length === 4) {
    return `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`;
  }
  return h;
}

function paletteOrHex(
  palette: Record<string, string>,
  value?: string,
  fallbackKey?: string
): string | undefined {
  if (!value) return undefined;

  const asHex = normalizeHex(value);
  if (asHex) return asHex;

  const from = palette[value];
  if (from) return normalizeHex(from);

  const fbKey = fallbackKey ?? Object.keys(palette)[0];
  return normalizeHex(palette[fbKey]);
}

function toDicebearColorArray(hex?: string | null): string[] | undefined {
  const h = normalizeHex(hex ?? undefined);
  if (!h) return undefined;
  return [h.startsWith("#") ? h.slice(1) : h];
}

// =============================================================================
// SCHEMA DETECTION (DiceBear v9-safe)
// =============================================================================

type SchemaProps = Record<string, any>;

const getProps = (): SchemaProps =>
  ((avataaars as unknown as any)?.schema?.properties ?? {}) as SchemaProps;

function firstKey<K extends string>(candidates: K[]): K | null {
  const props = getProps();
  for (const k of candidates) if (k in props) return k;
  return null;
}

function readEnumByKey(propKey: string | null): string[] {
  if (!propKey) return [];
  const node: any = getProps()[propKey] ?? {};
  const anyOfEnum: string[] | undefined = node?.anyOf?.[0]?.items?.enum;
  const directEnum: string[] | undefined = node?.items?.enum;
  const list = anyOfEnum ?? directEnum ?? [];
  return Array.isArray(list) ? list : [];
}

function sanitizeVariant(
  value: string | undefined | null,
  propKey: string | null
): string | undefined {
  if (!value || !propKey) return undefined;
  const allowed = readEnumByKey(propKey);
  if (allowed.length === 0) return value;
  const v = String(value).trim();
  return allowed.includes(v) ? v : undefined;
}

export function logAvataaarsKeysOnce(): void {
  if (typeof window === "undefined") return;
  if ((window as any).__AVATAAARS_KEYS_LOGGED__) return;

  (window as any).__AVATAAARS_KEYS_LOGGED__ = true;
  const props = getProps();

  console.groupCollapsed("[DiceBear avataaars] schema keys");
  console.log(Object.keys(props));
  console.groupEnd();
}

// =============================================================================
// KEY MAPPING (DB keys -> avataaars enums)
// =============================================================================

function mapHairToTopKey(hair?: string | null): string | undefined {
  if (!hair) return undefined;
  const v = hair.trim();

  switch (v) {
    case "noHair":
      return undefined;

    case "shortHair":
      return "sides";
    case "shortWaved":
      return "shortWaved";
    case "shortRound":
      return "shortRound";
    case "shortCurly":
      return "shortCurly";
    case "shortFlat":
      return "shortFlat";

    case "bob":
      return "bob";
    case "bunHair":
      return "bun";
    case "curly":
      return "curly";
    case "dreads01":
      return "dreads01";
    case "dreads02":
      return "dreads02";
    case "frizzle":
      return "frizzle";
    case "fro":
      return "fro";
    case "froBand":
      return "froBand";
    case "longButNotTooLong":
      return "longButNotTooLong";
    case "shaggy":
      return "shaggy";
    case "shaggyMullet":
      return "shaggyMullet";

    case "straight":
      return "straight01";
    case "straightStrand":
      return "straightAndStrand";

    case "hat":
      return "hat";
    case "hijab":
      return "hijab";
    case "turban":
      return "turban";

    default:
      return undefined;
  }
}

function mapShirtToClothKey(style?: string | null): string | undefined {
  if (!style) return undefined;
  const v = style.trim();

  switch (v) {
    case "blazerShirt":
      return "blazerAndShirt";
    case "blazerSweater":
      return "blazerAndSweater";
    case "collarSweater":
      return "collarAndSweater";

    case "graphicShirt":
      return "graphicShirt";
    case "hoodie":
      return "hoodie";
    case "overall":
      return "overall";

    case "shirtCrew":
      return "shirtCrewNeck";
    case "shirtScoop":
      return "shirtScoopNeck";
    case "shirtV":
      return "shirtVNeck";

    case "tee":
      return "shirtCrewNeck";
    case "tankTop":
      return "shirtScoopNeck";

    default:
      return undefined;
  }
}

function mapAccessoryToSpriteKey(style?: string | null): string | undefined {
  if (!style) return undefined;
  const v = style.trim();

  if (v === "none") return undefined;

  switch (v) {
    case "kurt":
    case "prescription01":
    case "prescription02":
    case "round":
    case "sunglasses":
    case "wayfarers":
      return v;
    case "eyepatch":
      return "eyepatch";
    default:
      return undefined;
  }
}

function mapEyesToSpriteKey(eye?: string | null): string | undefined {
  if (!eye) return undefined;
  const v = eye.trim();

  switch (v) {
    case "default":
      return "default";
    case "angry":
      return "squint";
    case "angryNatural":
      return "close";
    case "defaultNatural":
      return "cry";
    case "eyeRoll":
      return "eyeRoll";
    case "happy":
      return "happy";
    case "hearts":
      return "hearts";
    case "side":
      return "side";
    case "squint":
      return "dizzy";
    case "surprised":
      return "surprised";
    case "wink":
      return "wink";
    case "winkWacky":
      return "winkWacky";
    default:
      return v;
  }
}

// =============================================================================
// DRAFT (DBAvatar) -> DiceBear OPTIONS
// =============================================================================

export type DicebearOptions = Record<string, unknown>;

export function dbToDicebearOptions(a: DBAvatar): DicebearOptions {
  const opts: DicebearOptions = {};

  const KEY_TOP = firstKey(["top", "hair"]);
  const KEY_EYES = firstKey(["eyes"]);
  const KEY_BROWS = firstKey(["eyebrows", "brows"]);
  const KEY_MOUTH = firstKey(["mouth"]);
  const KEY_FACIAL = firstKey(["facialHair", "facialhair"]);
  const KEY_CLOTH = firstKey(["clothing", "clothes", "clothe", "shirt"]);
  const KEY_GRAPHIC = firstKey(["clothingGraphic", "graphic"]);
  const KEY_ACCESS = firstKey(["accessories", "accessory"]);

  const KEY_SKIN_COLOR = firstKey(["skinColor", "skin", "baseColor"]);
  const KEY_TOP_COLOR = firstKey(["hairColor", "topColor"]);
  const KEY_HAT_COLOR = firstKey(["hatColor"]);
  const KEY_CLOTH_COLOR = firstKey([
    "clothingColor",
    "clothesColor",
    "clotheColor",
    "shirtColor",
  ]);
  const KEY_ACCESS_COLOR = firstKey(["accessoriesColor", "accColor"]);
  const KEY_FACIAL_COLOR = firstKey(["facialHairColor", "facialhairColor"]);

  const KEY_FACIAL_PROB = firstKey([
    "facialHairProbability",
    "facialhairProbability",
  ]);
  const KEY_ACCESS_PROB = firstKey([
    "accessoriesProbability",
    "accessoryProbability",
  ]);
  const KEY_TOP_PROB = firstKey(["topProbability"]);

  const mappedTop = mapHairToTopKey(a.hairStyle);
  const topVal = sanitizeVariant(mappedTop, KEY_TOP);

  const skinHex = paletteOrHex(SKIN, a.skinColor);
  const hairHex = paletteOrHex(HAIR, a.hairColor);
  const clothHex = paletteOrHex(SHIRT, a.shirtColor);

  const skinArr = toDicebearColorArray(skinHex);
  const hairArr = toDicebearColorArray(hairHex);
  const clothArr = toDicebearColorArray(clothHex);
  const accArr = toDicebearColorArray(a.accessoryColor);
  const facialArr = toDicebearColorArray(a.facialHairColor);

  if (KEY_SKIN_COLOR && skinArr) opts[KEY_SKIN_COLOR] = skinArr;
  if (KEY_CLOTH_COLOR && clothArr) opts[KEY_CLOTH_COLOR] = clothArr;
  if (KEY_ACCESS_COLOR && accArr) opts[KEY_ACCESS_COLOR] = accArr;
  if (KEY_FACIAL_COLOR && facialArr) opts[KEY_FACIAL_COLOR] = facialArr;

  if (hairArr) {
    const isHeadwear =
      topVal === "hijab" ||
      topVal === "turban" ||
      topVal === "hat" ||
      (typeof topVal === "string" && topVal.startsWith("winterHat"));

    if (isHeadwear) {
      if (KEY_HAT_COLOR) {
        opts[KEY_HAT_COLOR] = hairArr;
      } else if (KEY_TOP_COLOR) {
        opts[KEY_TOP_COLOR] = hairArr;
      }
    } else if (KEY_TOP_COLOR) {
      opts[KEY_TOP_COLOR] = hairArr;
    }
  }

  const mappedEyes = mapEyesToSpriteKey(a.eyeShape);
  const eyesVal = sanitizeVariant(mappedEyes, KEY_EYES);
  const browsVal = sanitizeVariant(a.browShape, KEY_BROWS);
  const mouthVal = sanitizeVariant(a.mouthShape, KEY_MOUTH);
  const facialVal = sanitizeVariant(a.facialHairStyle, KEY_FACIAL);
  const mappedCloth = mapShirtToClothKey(a.shirtStyle);
  const clothVal = sanitizeVariant(mappedCloth, KEY_CLOTH);
  const graphicVal = sanitizeVariant(a.shirtGraphic, KEY_GRAPHIC);
  const mappedAccessory = mapAccessoryToSpriteKey(a.accessoryStyle);
  const accessVal = sanitizeVariant(mappedAccessory, KEY_ACCESS);

  if (topVal && KEY_TOP) opts[KEY_TOP] = [topVal];
  if (eyesVal && KEY_EYES) opts[KEY_EYES] = [eyesVal];
  if (browsVal && KEY_BROWS) opts[KEY_BROWS] = [browsVal];
  if (mouthVal && KEY_MOUTH) opts[KEY_MOUTH] = [mouthVal];
  if (facialVal && KEY_FACIAL) opts[KEY_FACIAL] = [facialVal];
  if (clothVal && KEY_CLOTH) opts[KEY_CLOTH] = [clothVal];
  if (graphicVal && KEY_GRAPHIC) opts[KEY_GRAPHIC] = [graphicVal];
  if (accessVal && KEY_ACCESS) opts[KEY_ACCESS] = [accessVal];

  if (facialVal && KEY_FACIAL_PROB) opts[KEY_FACIAL_PROB] = 100;

  if (a.accessoryStyle === "none" && KEY_ACCESS_PROB) {
    opts[KEY_ACCESS_PROB] = 0;
  } else if (accessVal && KEY_ACCESS_PROB) {
    opts[KEY_ACCESS_PROB] = 100;
  }

  if (a.hairStyle === "noHair" && KEY_TOP_PROB) {
    opts[KEY_TOP_PROB] = 0;
  } else if (topVal && KEY_TOP_PROB) {
    opts[KEY_TOP_PROB] = 100;
  }

  return opts;
}

// =============================================================================
// BACKEND RECORD -> DBAvatar -> DiceBear OPTIONS
// =============================================================================

function recordToDBAvatar(a: AvatarRecord): DBAvatar {
  const gRaw = (a.gender ?? "MALE").toString().toUpperCase();
  const gender: DBAvatar["gender"] =
    gRaw === "FEMALE" ? "female" : gRaw === "OTHER" ? "other" : "male";

  return {
    avatarName: a.avatarName ?? "",
    gender,

    skinColor: a.skinColor?.hex ?? SKIN.skin01,
    hairColor: a.hairColor?.hex ?? HAIR.hairBlack,
    shirtColor: a.shirtColor?.hex ?? SHIRT.shirtCharcoal,
    accessoryColor: a.accessoryColor?.hex ?? ACCESSORY_COLORS.accBlack,
    eyeColor: a.eyesColor?.hex ?? undefined,
    browColor: a.eyebrowColor?.hex ?? undefined,
    mouthColor: a.lipsColor?.hex ?? undefined,
    facialHairColor: a.beardColor?.hex ?? undefined,

    eyeShape: a.eyesAsset?.key ?? "",
    mouthShape: a.lipsAsset?.key ?? "",
    hairStyle: a.hairAsset?.key ?? "",
    faceShape: "default",
    noseShape: "default",
    earShape: undefined,
    browShape: a.eyebrowAsset?.key ?? "",

    shirtStyle: a.shirtAsset?.key ?? "",
    shirtGraphic: a.shirtPrintKey ?? undefined,
    accessoryStyle: a.accessoryAsset?.key ?? "",
    facialHairStyle: a.beardAsset?.key ?? "",
  };
}

export function recordToDicebearOptions(a: AvatarRecord): DicebearOptions {
  return dbToDicebearOptions(recordToDBAvatar(a));
}

// =============================================================================
// SVG RENDER HELPERS
// =============================================================================

const DEFAULT_SEED = "cipe-avatar-preview";

export function computeAvatarSeed(
  id?: number | null,
  name?: string | null
): string {
  const trimmedName = name?.trim();
  if (trimmedName && trimmedName.length > 0) {
    return `name:${trimmedName.toLowerCase()}`;
  }
  if (typeof id === "number") {
    return `id:${id}`;
  }
  return DEFAULT_SEED;
}

export function renderRecordToSVG(a: AvatarRecord, seed?: string): string {
  const opts = recordToDicebearOptions(a);
  const useSeed = seed ?? computeAvatarSeed(a.id ?? undefined, a.avatarName ?? null);

  return createAvatar(avataaars, {
    seed: useSeed,
    ...opts,
    backgroundType: [],
  } as any).toString();
}

export function renderDBAvatarToSVG(a: DBAvatar, seed?: string): string {
  const opts = dbToDicebearOptions(a);
  const useSeed = seed ?? computeAvatarSeed(undefined, a.avatarName);

  return createAvatar(avataaars, {
    seed: useSeed,
    ...opts,
    backgroundType: [],
  } as any).toString();
}
