// =============================================================================
// Avatar Service
// Frontend API + helpers for:
//  - fetching avatars
//  - setting active avatar
//  - converting ServerAvatar -> DBAvatar preview
//  - building FK payloads from editor preview
// =============================================================================

import type { DBAvatar } from "./dicebearAdapter";
import {
  resolveAssetId,
  resolveColorId,
  type Gender as CatalogGender,
} from "./traitsService";

// =============================================================================
// API BASES
// =============================================================================

import { getApiUrl } from "./apiConfig";

const BASE_URL = getApiUrl("/api/avatars");

// =============================================================================
/** CHARACTERS (NEW) */
// =============================================================================

export type CharacterRow = {
  id: number;
  key: string;
  label: string;
  description?: string | null;
};

export async function fetchCharacters(): Promise<CharacterRow[]> {
  const res = await fetch(`${BASE_URL}/characters`, {
    method: "GET",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(await pickErr(res, "Failed to load characters"));
  }

  return res.json();
}

// =============================================================================
// TYPES (Server shapes)
// =============================================================================

// Each trait relation can be null; when present it includes id + key/hex + label
type RelAsset = { id: number; key: string; label: string } | null;
type RelColor = { id: number; hex: string; label: string } | null;

// Full avatar object as returned by backend (includes Prisma relations)
export type ServerAvatar = {
  id: number;
  userId?: string;
  avatarName: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  isActive?: boolean;
  xp?: number;
  createdAt: string;
  updatedAt: string;

  // NEW: scalar FK to Character
  characterId?: number | null;

  // NEW: Character relation (for display like "Doctor (Female)")
  character?: {
    id: number;
    key: string | null;
    label: string | null;
    gender?: "MALE" | "FEMALE" | "OTHER" | null;
  } | null;

  skinAsset: RelAsset;
  skinColor: RelColor;
  hairAsset: RelAsset;
  hairColor: RelColor;
  beardAsset: RelAsset;
  beardColor: RelColor;
  eyebrowAsset: RelAsset;
  eyebrowColor: RelColor;
  eyesAsset: RelAsset;
  eyesColor: RelColor;
  lipsAsset: RelAsset;
  lipsColor: RelColor;
  accessoryAsset: RelAsset;
  accessoryColor: RelColor;
  shirtAsset: RelAsset;
  shirtColor: RelColor;

  shirtPrintKey?: string | null;
};

export type ActiveAvatarResponse = {
  activeAvatarId: number | null;
  avatar: ServerAvatar | null;
};

// =============================================================================
// CONVERTERS (ServerAvatar -> DBAvatar)
// Used for DiceBear preview/rendering.
// =============================================================================

export function serverToDB(a: ServerAvatar): DBAvatar {
  const g: DBAvatar["gender"] =
    a.gender === "FEMALE"
      ? "female"
      : a.gender === "OTHER"
      ? "other"
      : "male";

  return {
    avatarName: a.avatarName,
    gender: g,

    skinColor: a.skinColor?.hex ?? "#f3d2c1",
    hairColor: a.hairColor?.hex ?? "#1f1f1f",
    shirtColor: a.shirtColor?.hex ?? "#2b3a55",
    accessoryColor: a.accessoryColor?.hex ?? undefined,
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

// =============================================================================
// FETCH (List / Read)
// =============================================================================

export async function fetchMyAvatars(): Promise<ServerAvatar[]> {
  const res = await fetch(BASE_URL, {
    method: "GET",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(await pickErr(res, "Failed to load avatars"));
  }

  return res.json();
}

export async function fetchAvatar(id: number): Promise<ServerAvatar> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "GET",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(await pickErr(res, "Failed to load avatar"));
  }

  return res.json();
}

// =============================================================================
// ACTIVE AVATAR API
// =============================================================================

export async function fetchActiveAvatar(): Promise<ActiveAvatarResponse> {
  const res = await fetch(getApiUrl("/api/active-avatar"), {
    method: "GET",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(await pickErr(res, "Failed to load active avatar"));
  }

  return res.json();
}

export async function setActiveAvatar(avatarId: number): Promise<void> {
  const res = await fetch(getApiUrl(`/api/active-avatar/${avatarId}`), {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(await pickErr(res, "Failed to set active avatar"));
  }
}

// =============================================================================
// CREATE / UPDATE PAYLOADS (FK-based)
// =============================================================================

export type CreateAvatarFK = {
  avatarName: string;
  gender: "MALE" | "FEMALE" | "OTHER";

  // NEW: FK to Character
  characterId?: number | null;

  skinAssetId?: number | null;
  skinColorId?: number | null;
  hairAssetId?: number | null;
  hairColorId?: number | null;
  beardAssetId?: number | null;
  beardColorId?: number | null;
  eyebrowAssetId?: number | null;
  eyebrowColorId?: number | null;
  eyesAssetId?: number | null;
  eyesColorId?: number | null;
  lipsAssetId?: number | null;
  lipsColorId?: number | null;
  accessoryAssetId?: number | null;
  accessoryColorId?: number | null;
  shirtAssetId?: number | null;
  shirtColorId?: number | null;

  shirtPrintKey?: string | null;
  isActive?: boolean;
};

export type UpdateAvatarFK = Partial<CreateAvatarFK>;

export async function createAvatarFK(
  data: CreateAvatarFK
): Promise<ServerAvatar> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error(await pickErr(res, "Failed to create avatar"));
  }

  return res.json();
}

export async function updateAvatarFK(
  id: number,
  patch: UpdateAvatarFK
): Promise<ServerAvatar> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(patch),
  });

  if (!res.ok) {
    throw new Error(await pickErr(res, "Failed to update avatar"));
  }

  return res.json();
}

export async function deleteAvatar(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(await pickErr(res, "Failed to delete avatar"));
  }
}

// =============================================================================
// FK BUILDER (DBAvatar preview -> CreateAvatarFK)
// Resolves logical keys/hex into DB ids via traitsService.
// =============================================================================

export async function buildCreateFKFromPreview(
  name: string,
  gender: "male" | "female" | "other",
  a: DBAvatar
): Promise<CreateAvatarFK> {
  const G: CatalogGender =
    gender === "female" ? "FEMALE" : gender === "other" ? "OTHER" : "MALE";

  const [
    skinAssetId,
    skinColorId,
    hairAssetId,
    hairColorId,
    beardAssetId,
    beardColorId,
    eyebrowAssetId,
    eyebrowColorId,
    eyesAssetId,
    eyesColorId,
    lipsAssetId,
    lipsColorId,
    accessoryAssetId,
    accessoryColorId,
    shirtAssetId,
    shirtColorId,
  ] = await Promise.all([
    resolveAssetId("SKIN", a.faceShape || "default"),
    resolveColorId("SKIN", a.skinColor),

    resolveAssetId("HAIR", a.hairStyle || ""),
    resolveColorId("HAIR", a.hairColor),

    resolveAssetId("BEARD_MUSTACHE", a.facialHairStyle || ""),
    resolveColorId("BEARD_MUSTACHE", a.facialHairColor),

    resolveAssetId("EYEBROW", a.browShape || ""),
    resolveColorId("EYEBROW", a.browColor),

    resolveAssetId("EYES", a.eyeShape || ""),
    resolveColorId("EYES", a.eyeColor),

    resolveAssetId("LIPS", a.mouthShape || ""),
    resolveColorId("LIPS", a.mouthColor),

    resolveAssetId("ACCESSORY", a.accessoryStyle || ""),
    resolveColorId("ACCESSORY", a.accessoryColor),

    resolveAssetId("SHIRT", a.shirtStyle || ""),
    resolveColorId("SHIRT", a.shirtColor),
  ]);

  return {
    avatarName: name,
    gender: G,
    skinAssetId,
    skinColorId,
    hairAssetId,
    hairColorId,
    beardAssetId,
    beardColorId,
    eyebrowAssetId,
    eyebrowColorId,
    eyesAssetId,
    eyesColorId,
    lipsAssetId,
    lipsColorId,
    accessoryAssetId,
    accessoryColorId,
    shirtAssetId,
    shirtColorId,
    shirtPrintKey: a.shirtGraphic ?? null,
    // characterId will be added explicitly from the AvatarCreator
    // when calling createAvatarFK/updateAvatarFK.
  };
}

// =============================================================================
// ERROR HELPER
// =============================================================================

async function pickErr(res: Response, fb: string): Promise<string> {
  try {
    const b = await res.json();

    if (b?.error) {
      if (typeof b.error === "string") return b.error;
      if (typeof b.error.message === "string") return b.error.message;
    }

    if (b?.details && Array.isArray(b.details)) {
      return b.details.join(", ");
    }
  } catch {
    // ignore JSON parse errors
  }

  return fb;
}
