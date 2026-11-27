// =============================================================================
// Traits Service
// Frontend fetch + cache utilities for trait assets and colors.
// Used by avatar editor to resolve logical keys/hex → DB foreign keys.
// =============================================================================

import { API_HOSTNAME } from "./apiConfig";

// Prefer Vite env; fallback for local dev.
// Must stay aligned with avatarService.ts.
const API_BASE: string = API_HOSTNAME;

// =============================================================================
// TYPES
// =============================================================================

export type Category =
  | "SKIN"
  | "HAIR"
  | "BEARD_MUSTACHE"
  | "EYEBROW"
  | "EYES"
  | "LIPS"
  | "ACCESSORY"
  | "SHIRT";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export type TraitAssetRow = {
  id: number;
  category: Category;
  key: string;
  label: string;
  genderGate: Gender | null;
  isDefault: boolean;
  active: boolean;
};

export type TraitColorRow = {
  id: number;
  category: Category;
  hex: string;
  label: string;
  order: number;
  active: boolean;
};

// =============================================================================
// IN-MEMORY CACHES
// Avoid repeated requests during a tab session.
// =============================================================================

// cache key: `${Category}:${Gender | ""}` (assets can be gender-gated)
const assetsCache: Partial<
  Record<`${Category}:${Gender | ""}`, TraitAssetRow[]>
> = {};

// cache key: Category (colors are not gender-gated)
const colorsCache: Partial<Record<Category, TraitColorRow[]>> = {};

// =============================================================================
// PUBLIC API
// =============================================================================

export async function getAssets(
  category: Category,
  gender?: Gender
): Promise<TraitAssetRow[]> {
  const key = `${category}:${gender ?? ""}` as const;
  if (assetsCache[key]) return assetsCache[key]!;

  const q = new URLSearchParams({
    category,
    activeOnly: "true",
    ...(gender ? { gender } : {}),
  });

  const res = await fetch(`${API_BASE}/api/traits/assets?${q.toString()}`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to load assets");
  }

  const rows: TraitAssetRow[] = await res.json();
  assetsCache[key] = rows;
  return rows;
}

export async function getColors(category: Category): Promise<TraitColorRow[]> {
  if (colorsCache[category]) return colorsCache[category]!;

  const q = new URLSearchParams({
    category,
    activeOnly: "true",
  });

  const res = await fetch(`${API_BASE}/api/traits/colors?${q.toString()}`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to load colors");
  }

  const rows: TraitColorRow[] = await res.json();
  colorsCache[category] = rows;
  return rows;
}

export async function resolveAssetId(
  category: Category,
  variantKey: string | undefined,
  gender?: Gender
): Promise<number | null> {
  if (!variantKey) return null;

  const list = await getAssets(category, gender);
  const found = list.find((a) => a.key === variantKey);

  // Debug log kept for save-troubleshooting.
  console.log("[ASSET-RESOLVE]", {
    category,
    gender: gender ?? null,
    variantKey,
    matchedId: found?.id ?? null,
    availableKeys: list.map((a) => a.key),
  });

  return found ? found.id : null;
}

export async function resolveColorId(
  category: Category,
  hex: string | undefined
): Promise<number | null> {
  if (!hex) return null;

  const norm = normalizeHex(hex);
  if (!norm) return null;

  const list = await getColors(category);
  const found = list.find((c) => normalizeHex(c.hex) === norm);

  return found ? found.id : null;
}

// =============================================================================
// INTERNAL HELPERS
// =============================================================================

function normalizeHex(x?: string | null): string | null {
  if (!x) return null;

  const h = x.toLowerCase().trim();

  if (/^#[0-9a-f]{3}$/i.test(h)) {
    return `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`;
  }

  if (/^#[0-9a-f]{6}$/i.test(h)) {
    return h;
  }

  return null;
}
