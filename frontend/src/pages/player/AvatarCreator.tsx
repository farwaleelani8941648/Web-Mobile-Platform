// =============================================================================
// AvatarCreator Page
// Player-side avatar editor + saved avatars list.
// Uses FK-based backend saving and DiceBear for rendering.
// =============================================================================

import { useState, useEffect, useMemo } from "react";
import type { JSX } from "react";
import { avataaars } from "@dicebear/collection";

import { useAuth } from "../../hooks/useAuth";

import {
  fetchMyAvatars,
  fetchActiveAvatar,
  setActiveAvatar,
  deleteAvatar,
  createAvatarFK,
  updateAvatarFK,
  buildCreateFKFromPreview,
  fetchCharacters,
  type CharacterRow,
} from "../../lib/avatarService";

import {
  renderDBAvatarToSVG,
  renderRecordToSVG,
  type DBAvatar,
  type AvatarRecord,
  computeAvatarSeed,
} from "../../lib/dicebearAdapter";

import {
  DEFAULT_AVATAR,
  MALE_RANDOM_PRESETS,
  FEMALE_RANDOM_PRESETS,
} from "../../lib/avatarPresets";

import { SKIN, HAIR, SHIRT, ACCESSORY_COLORS } from "../../lib/avatarPalettes";

import {
  EYE_VARIANTS,
  MOUTH_VARIANTS,
  HAIR_VARIANTS,
  ACCESSORY_VARIANTS,
  SHIRT_VARIANTS,
} from "../../lib/avatarVariantMaps";

// =============================================================================
// ICONS (toolbar)
// =============================================================================

const icoCls = "w-4 h-4";

const SkinIcon = () => (
  <svg viewBox="0 0 24 24" className={icoCls} fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

const HairIcon = () => (
  <svg viewBox="0 0 24 24" className={icoCls} fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 11c0-4 3-7 7-7s7 3 7 7" />
    <path d="M6 11c0 4 4 7 6 7s6-3 6-7" />
  </svg>
);

const BeardIcon = () => (
  <svg viewBox="0 0 24 24" className={icoCls} fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 10c0 6 3 9 7 9s7-3 7-9" />
    <path d="M7 10c1 2 3 3 5 3s4-1 5-3" />
  </svg>
);

const BrowsIcon = () => (
  <svg viewBox="0 0 24 24" className={icoCls} fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 9c2-2 4-2 6-2s4 0 6 2" />
  </svg>
);

const EyesIcon = () => (
  <svg viewBox="0 0 24 24" className={icoCls} fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M2 12s3-5 10-5 10 5 10 5-3 5-10 5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="2.5" />
  </svg>
);

const LipsIcon = () => (
  <svg viewBox="0 0 24 24" className={icoCls} fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 12s3-3 9-3 9 3 9 3-3 3-9 3-9-3-9-3Z" />
  </svg>
);

const AccessoriesIcon = () => (
  <svg viewBox="0 0 24 24" className={icoCls} fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="10" width="7" height="4" rx="2" />
    <rect x="14" y="10" width="7" height="4" rx="2" />
    <path d="M10 12h4" />
  </svg>
);

const ShirtIcon = () => (
  <svg viewBox="0 0 24 24" className={icoCls} fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M7 6 9 4h6l2 2 3 1-3 5v7H7V12L4 7l3-1Z" />
  </svg>
);

// =============================================================================
// HELPERS (enums, UI tiles, palette helper)
// =============================================================================

function getSpriteEnums() {
  const props: any = (avataaars as any)?.schema?.properties ?? {};

  const read = (cands: string[]) => {
    for (const k of cands) {
      const node: any = props[k];
      const list = node?.anyOf?.[0]?.items?.enum ?? node?.items?.enum ?? [];
      if (Array.isArray(list) && list.length) return { key: k, list };
    }
    return { key: null, list: [] as string[] };
  };

  const facial = read(["facialHair", "facialhair"]);
  const brows = read(["eyebrows", "brows"]);
  const graphic = read(["graphic", "clothingGraphic"]);

  return {
    keys: {
      eyeKey: null,
      browsKey: brows.key,
      mouthKey: null,
      hairKey: null,
      clothesKey: null,
      accessKey: null,
      graphicKey: graphic.key,
    },
    eyes: Object.values(EYE_VARIANTS),
    brows: brows.list,
    mouth: Object.values(MOUTH_VARIANTS),
    hair: Object.values(HAIR_VARIANTS),
    facial: facial.list,
    clothes: Object.values(SHIRT_VARIANTS),
    accessories: Object.values(ACCESSORY_VARIANTS),
    graphic: graphic.list,
  };
}

type Attr =
  | "skin"
  | "hair"
  | "beard"
  | "brows"
  | "eyes"
  | "lips"
  | "accessories"
  | "shirt";

const Tile = ({
  children,
  active,
  on,
}: {
  children: JSX.Element | string;
  active: boolean;
  on: () => void;
}) => (
  <button
    onClick={on}
    className={`px-2 py-1 rounded-md border text-xs min-w-[2.25rem] text-center transition-colors ${
      active
        ? "bg-gray-900 text-white border-gray-900 shadow-sm"
        : "bg-white border-gray-300 hover:border-gray-900 hover:bg-gray-50"
    }`}
  >
    {children}
  </button>
);

const ColorSwatch = ({
  hex,
  active,
  onPick,
}: {
  hex: string;
  active: boolean;
  onPick: () => void;
}) => (
  <button
    onClick={onPick}
    className={`w-7 h-7 rounded-full border transition-all ${
      active ? "ring-2 ring-gray-900 border-gray-900" : "border-gray-300"
    }`}
    style={{ background: hex }}
    aria-label={hex}
    title={hex}
  />
);

function pickPalette<T extends Record<string, string>>(map: T, key: string): string {
  return key in map ? (map as any)[key] : Object.values(map)[0];
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function AvatarCreator() {
  const { user, loading } = useAuth();

  // ---------------------------------------------------------------------------
  // Persisted fields
  // ---------------------------------------------------------------------------
  const [avatarName, setAvatarName] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");

  // NEW: character selection
  const [characters, setCharacters] = useState<CharacterRow[]>([]);
  const [characterId, setCharacterId] = useState<number | null>(null);
  const [charactersLoading, setCharactersLoading] = useState(false);

  // ---------------------------------------------------------------------------
  // Colors (local preview)
  // ---------------------------------------------------------------------------
  const [skinColor, setSkinColor] = useState(SKIN.skin01);
  const [hairColor, setHairColor] = useState(HAIR.hairBlack);
  const [facialHairColor, setFacialHairColor] = useState(HAIR.hairBlack);
  const [shirtColor, setShirtColor] = useState(SHIRT.shirtCharcoal);
  const [accessoryColor, setAccessoryColor] = useState(ACCESSORY_COLORS.accBlack);
  const [eyeColor] = useState("#6B4F3A");
  const [mouthColor] = useState("#E98AA6");
  const [browColor] = useState<string | undefined>(undefined);

  // ---------------------------------------------------------------------------
  // Styles (local preview)
  // ---------------------------------------------------------------------------
  const [eyeShape, setEyeShape] = useState<string>("");
  const [browShape, setBrowShape] = useState<string>("");
  const [mouthShape, setMouthShape] = useState<string>("");
  const [hairStyle, setHairStyle] = useState<string>("");
  const [facialHairStyle, setFacialHairStyle] = useState<string>("");
  const [shirtStyle, setShirtStyle] = useState<string>("");
  const [shirtGraphic, setShirtGraphic] = useState<string>("");
  const [accessoryStyle, setAccessoryStyle] = useState<string>("");

  // Required dummy values for backend
  const [faceShape] = useState<string>("default");
  const [noseShape] = useState<string>("default");

  // ---------------------------------------------------------------------------
  // Sprite enums (from DiceBear schema)
  // ---------------------------------------------------------------------------
  const [eyesEnum, setEyesEnum] = useState<string[]>([]);
  const [browsEnum, setBrowsEnum] = useState<string[]>([]);
  const [mouthEnum, setMouthEnum] = useState<string[]>([]);
  const [hairEnum, setHairEnum] = useState<string[]>([]);
  const [facialHairEnum, setFacialHairEnum] = useState<string[]>([]);
  const [clothesEnum, setClothesEnum] = useState<string[]>([]);
  const [accessoriesEnum, setAccessoriesEnum] = useState<string[]>([]);
  const [graphicEnum, setGraphicEnum] = useState<string[]>([]);

  // ---------------------------------------------------------------------------
  // Derived enums / special IDs
  // ---------------------------------------------------------------------------
  const skinColors = useMemo(() => Array.from(new Set(Object.values(SKIN))), []);
  const uniqueEyesEnum = useMemo(() => Array.from(new Set(eyesEnum)), [eyesEnum]);
  const eyesWithoutDefault = useMemo(
    () => uniqueEyesEnum.filter((id) => !id.toLowerCase().includes("default")),
    [uniqueEyesEnum]
  );

  const uniqueBrowsEnum = useMemo(() => Array.from(new Set(browsEnum)), [browsEnum]);
  const uniqueMouthEnum = useMemo(() => Array.from(new Set(mouthEnum)), [mouthEnum]);
  const uniqueHairEnum = useMemo(() => Array.from(new Set(hairEnum)), [hairEnum]);
  const uniqueFacialHairEnum = useMemo(
    () => Array.from(new Set(facialHairEnum)),
    [facialHairEnum]
  );
  const uniqueClothesEnum = useMemo(
    () => Array.from(new Set(clothesEnum)),
    [clothesEnum]
  );
  const uniqueAccessoriesEnum = useMemo(
    () => Array.from(new Set(accessoriesEnum)),
    [accessoriesEnum]
  );
  const uniqueGraphicEnum = useMemo(
    () => Array.from(new Set(graphicEnum)),
    [graphicEnum]
  );

  const baldHairId = useMemo(
    () =>
      uniqueHairEnum.find((id) => {
        const v = id.toLowerCase();
        return v.includes("nohair") || v.includes("no_hair") || v.includes("blank");
      }) ?? "",
    [uniqueHairEnum]
  );

  const defaultMouthVariantId = useMemo(
    () =>
      uniqueMouthEnum.find((id) => id.toLowerCase().includes("default")) ??
      (uniqueMouthEnum[0] ?? ""),
    [uniqueMouthEnum]
  );

  const noneAccessoryId = useMemo(
    () =>
      uniqueAccessoriesEnum.find((id) => {
        const v = id.toLowerCase();
        return (
          v === "none" ||
          v.includes("noaccessory") ||
          v.includes("no_accessory") ||
          v.includes("blank")
        );
      }) ?? "",
    [uniqueAccessoriesEnum]
  );

  // Map characterId -> label for quick lookup in listing panel
  const characterLabelMap = useMemo(() => {
    const m = new Map<number, string>();
    for (const ch of characters) {
      m.set(ch.id, ch.label);
    }
    return m;
  }, [characters]);

  // ---------------------------------------------------------------------------
  // Saved avatars list + active avatar tracking
  // ---------------------------------------------------------------------------
  const [myAvatars, setMyAvatars] = useState<AvatarRecord[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [activeAvatarId, setActiveAvatarId] = useState<number | null>(null);
  const [settingActive, setSettingActive] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [currentAttr, setCurrentAttr] = useState<Attr>("skin");

  // =============================================================================
  // EFFECTS
  // =============================================================================

  useEffect(() => {
    const { eyes, brows, mouth, hair, facial, clothes, accessories, graphic } =
      getSpriteEnums();

    setEyesEnum(eyes);
    setBrowsEnum(brows);
    setMouthEnum(mouth);
    setHairEnum(hair);
    setFacialHairEnum(facial);
    setClothesEnum(clothes);
    setAccessoriesEnum(accessories);
    setGraphicEnum(graphic);

    const firstNonDefaultEye =
      eyes.find((id) => !id.toLowerCase().includes("default")) ?? eyes[0];

    if (!eyeShape && eyes.length) setEyeShape(firstNonDefaultEye);
    if (!browShape && brows.length) setBrowShape(brows[0]);
    if (!mouthShape && mouth.length) setMouthShape(mouth[0]);
    if (!hairStyle && hair.length) setHairStyle(hair[0]);
    if (!facialHairStyle && facial.length) setFacialHairStyle(facial[0]);
    if (!shirtStyle && clothes.length) setShirtStyle(clothes[0]);
    if (!accessoryStyle && accessories.length) setAccessoryStyle(accessories[0]);
    if (!shirtGraphic && graphic.length) setShirtGraphic(graphic[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // load avatars + active avatar
  useEffect(() => {
    (async () => {
      if (loading || !user) return;

      try {
        const [list, active] = await Promise.all([
          fetchMyAvatars(),
          fetchActiveAvatar(),
        ]);

        setMyAvatars(list as unknown as AvatarRecord[]);
        setActiveAvatarId(active.activeAvatarId ?? null);
      } catch (e) {
        console.error(e);
      } finally {
        setListLoading(false);
      }
    })();
  }, [loading, user]);

  // NEW: load characters for dropdown
  useEffect(() => {
    (async () => {
      if (loading || !user) return;
      setCharactersLoading(true);
      try {
        const list = await fetchCharacters();
        setCharacters(list);
      } catch (e) {
        console.error("Failed to load characters", e);
      } finally {
        setCharactersLoading(false);
      }
    })();
  }, [loading, user]);

  // =============================================================================
  // DERIVED VALUES
  // =============================================================================

  const orderedAvatars = useMemo(() => {
    const list = [...myAvatars];
    return list.sort((a, b) => {
      const aActive = a.id === activeAvatarId;
      const bActive = b.id === activeAvatarId;
      if (aActive && !bActive) return -1;
      if (!aActive && bActive) return 1;
      return (b.id ?? 0) - (a.id ?? 0);
    });
  }, [myAvatars, activeAvatarId]);

  const previewDB = useMemo<DBAvatar>(
    () => ({
      avatarName: avatarName || DEFAULT_AVATAR.avatarName,
      gender,

      skinColor,
      hairColor,
      facialHairColor,
      shirtColor,
      accessoryColor,
      eyeColor,
      mouthColor,
      browColor,

      eyeShape,
      browShape,
      mouthShape,
      hairStyle,
      facialHairStyle,
      faceShape,
      noseShape,
      shirtStyle,
      shirtGraphic,
      accessoryStyle,
    }),
    [
      avatarName,
      gender,
      skinColor,
      hairColor,
      facialHairColor,
      shirtColor,
      accessoryColor,
      eyeColor,
      mouthColor,
      browColor,
      eyeShape,
      browShape,
      mouthShape,
      hairStyle,
      facialHairStyle,
      faceShape,
      noseShape,
      shirtStyle,
      shirtGraphic,
      accessoryStyle,
    ]
  );

  const svg = useMemo(
    () =>
      renderDBAvatarToSVG(
        previewDB,
        computeAvatarSeed(editingId ?? undefined, avatarName || null)
      ),
    [previewDB, editingId, avatarName]
  );

  // =============================================================================
  // ACTIONS (save, update, delete, activate, randomize)
  // =============================================================================

  async function handleSaveAvatar() {
    if (!user) return alert("You must be logged in.");
    if (!avatarName.trim()) return alert("Please enter avatar name");

    setSaving(true);
    try {
      const payload = await buildCreateFKFromPreview(avatarName, gender, previewDB);
      await createAvatarFK({
        ...payload,
        characterId: characterId ?? null,
      });

      const [list, active] = await Promise.all([
        fetchMyAvatars(),
        fetchActiveAvatar(),
      ]);

      setMyAvatars(list as unknown as AvatarRecord[]);
      setActiveAvatarId(active.activeAvatarId ?? null);
      setAvatarName("");

      alert("Avatar saved!");
    } catch (e) {
      console.error(e);
      alert("Error saving avatar");
    } finally {
      setSaving(false);
    }
  }

  function loadAvatarIntoEditor(av: AvatarRecord) {
    setAvatarName(av.avatarName ?? "");
    const g = (av.gender ?? "MALE").toString().toLowerCase();
    setGender(g.startsWith("f") ? "female" : "male");

    if ((av as any).characterId !== undefined) {
      setCharacterId((av as any).characterId ?? null);
    } else {
      setCharacterId(null);
    }

    if (av.skinColor?.hex) setSkinColor(av.skinColor.hex);
    if (av.hairColor?.hex) setHairColor(av.hairColor.hex);
    if (av.beardColor?.hex) setFacialHairColor(av.beardColor.hex);
    if (av.shirtColor?.hex) setShirtColor(av.shirtColor.hex);
    if (av.accessoryColor?.hex) setAccessoryColor(av.accessoryColor.hex);

    if (av.eyesAsset?.key) setEyeShape(av.eyesAsset.key);
    if (av.eyebrowAsset?.key) setBrowShape(av.eyebrowAsset.key);
    if (av.lipsAsset?.key) setMouthShape(av.lipsAsset.key);
    if (av.hairAsset?.key) setHairStyle(av.hairAsset.key);
    if (av.beardAsset?.key) setFacialHairStyle(av.beardAsset.key);
    if (av.shirtAsset?.key) setShirtStyle(av.shirtAsset.key);
    if (av.accessoryAsset?.key) setAccessoryStyle(av.accessoryAsset.key);

    if (av.shirtPrintKey) setShirtGraphic(av.shirtPrintKey);
  }

  async function handleUpdateAvatar() {
    if (!user || editingId == null) return;
    if (!avatarName.trim()) return alert("Please enter avatar name");

    setUpdating(true);
    try {
      const payload = await buildCreateFKFromPreview(avatarName, gender, previewDB);
      await updateAvatarFK(editingId, {
        ...payload,
        characterId: characterId ?? null,
      } as any);

      const [list, active] = await Promise.all([
        fetchMyAvatars(),
        fetchActiveAvatar(),
      ]);

      setMyAvatars(list as unknown as AvatarRecord[]);
      setActiveAvatarId(active.activeAvatarId ?? null);
      setEditingId(null);

      alert("Avatar updated!");
    } catch (e) {
      console.error(e);
      alert("Error updating avatar");
    } finally {
      setUpdating(false);
    }
  }

  async function handleChooseActive(id: number) {
    if (!user) return alert("Please log in first.");

    setSettingActive(true);
    try {
      await setActiveAvatar(id);
      const active = await fetchActiveAvatar();

      setActiveAvatarId(active.activeAvatarId ?? null);
      window.dispatchEvent(new Event("active-avatar:changed"));

      alert("Active avatar updated!");
    } catch (e) {
      console.error(e);
      alert("Error setting active avatar");
    } finally {
      setSettingActive(false);
    }
  }

  async function confirmDeleteAvatar() {
    if (!user || deletingId == null) return;

    setSettingActive(true);
    try {
      await deleteAvatar(deletingId);

      const [list, active] = await Promise.all([
        fetchMyAvatars(),
        fetchActiveAvatar(),
      ]);

      setMyAvatars(list as unknown as AvatarRecord[]);
      setActiveAvatarId(active.activeAvatarId ?? null);

      if (editingId === deletingId) setEditingId(null);
      setDeletingId(null);

      alert("Avatar deleted.");
    } catch (e) {
      console.error(e);
      alert("Error deleting avatar");
    } finally {
      setSettingActive(false);
    }
  }

  function handleRandomize() {
    const presets =
      gender === "male" ? MALE_RANDOM_PRESETS : FEMALE_RANDOM_PRESETS;

    const p = presets[Math.floor(Math.random() * presets.length)];

    setSkinColor(pickPalette(SKIN, p.skinColor));
    setHairColor(pickPalette(HAIR, p.hairColor));
    setShirtColor(pickPalette(SHIRT, p.shirtColor));
    setAccessoryColor(pickPalette(ACCESSORY_COLORS, p.accessoryColor!));

    setEyeShape(p.eyeShape || eyesWithoutDefault[0] || uniqueEyesEnum[0] || "");
    setBrowShape(p.browShape || uniqueBrowsEnum[0] || "");
    setMouthShape(p.mouthShape || uniqueMouthEnum[0] || "");
    setHairStyle(p.hairStyle || uniqueHairEnum[0] || "");
    setFacialHairStyle(uniqueFacialHairEnum[0] || "");

    setShirtStyle(p.shirtStyle || uniqueClothesEnum[0] || "");
    setShirtGraphic(shirtGraphic || uniqueGraphicEnum[0] || "");
    setAccessoryStyle(p.accessoryStyle || uniqueAccessoriesEnum[0] || "");
  }

  // Helper for pretty gender text
  function formatGender(g: AvatarRecord["gender"]): string {
    const raw = (g ?? "MALE").toString().toUpperCase();
    if (raw === "FEMALE") return "Female";
    if (raw === "OTHER") return "Other";
    return "Male";
  }

  // =============================================================================
  // RENDER
  // =============================================================================

  if (loading) return <div className="text-gray-600 text-xl">Loading user…</div>;
  if (!user) return <div className="text-gray-600">Please log in.</div>;

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 lg:items-start">
      {/* LEFT: Editor */}
      <div className="flex flex-col flex-1 gap-6 min-w-0 lg:max-w-none">
        {/* Name + gender + actions */}
        <div className="bg-white border border-gray-200 rounded-2xl px-5 py-4 flex flex-col md:flex-row md:items-end md:justify-between gap-4 shadow-sm">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.18em] uppercase mb-2">
                Avatar name
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none"
                value={avatarName}
                onChange={(e) => setAvatarName(e.target.value)}
                placeholder="e.g. Captain Nova"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.18em] uppercase mb-2">
                Gender
              </label>
              <select
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none bg-white"
                value={gender}
                onChange={(e) => setGender(e.target.value as "male" | "female")}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            {/* NEW: Character dropdown */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.18em] uppercase mb-2">
                Character
              </label>
              <select
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 focus:outline-none bg-white"
                value={characterId ?? ""}
                onChange={(e) =>
                  setCharacterId(e.target.value ? Number(e.target.value) : null)
                }
              >
                <option value="">
                  {charactersLoading ? "Loading characters…" : "No character"}
                </option>
                {!charactersLoading &&
                  characters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.label}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-end">
            <button
              onClick={handleRandomize}
              className="px-4 py-3 rounded-xl bg-gray-900 text-white text-sm font-semibold shadow-sm hover:bg-black transition-colors"
            >
              Randomize
            </button>

            {editingId == null ? (
              <button
                onClick={handleSaveAvatar}
                disabled={saving}
                className={`px-4 py-3 rounded-xl text-sm font-semibold border border-gray-900 ${
                  saving
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                    : "bg-white text-gray-900 hover:bg-gray-50"
                }`}
              >
                {saving ? "Saving..." : "Save avatar"}
              </button>
            ) : (
              <>
                <button
                  onClick={handleUpdateAvatar}
                  disabled={updating}
                  className={`px-4 py-3 rounded-xl text-sm font-semibold border border-emerald-700 ${
                    updating
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  }`}
                >
                  {updating ? "Updating..." : "Save changes"}
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="px-3 py-2 text-xs rounded-lg border border-transparent text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        {/* Preview */}
        <div className="flex flex-col items-center bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-gray-500 mb-2">
            Live preview
          </p>
          <div
            className="w-48 h-48"
            style={{ color: "inherit" }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>

        {/* Builder */}
        <div className="mt-1 bg-white border border-gray-200 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-gray-500">
                Avatar builder
              </p>
              <p className="text-sm font-semibold text-gray-900">
                Customize your character
              </p>
            </div>
            <p className="hidden sm:block text-[11px] text-gray-400">
              Pick a category, then choose style and color.
            </p>
          </div>

          {/* Content */}
          <div className="px-4 pb-4 pt-3 space-y-4">
            {/* Toolbar */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {([
                ["skin", <SkinIcon />, "Skin"],
                ["hair", <HairIcon />, "Hair"],
                ["beard", <BeardIcon />, "Beard & Mustache"],
                ["brows", <BrowsIcon />, "Eyebrows"],
                ["eyes", <EyesIcon />, "Eyes"],
                ["lips", <LipsIcon />, "Lips"],
                ["accessories", <AccessoriesIcon />, "Accessories"],
                ["shirt", <ShirtIcon />, "T-shirt"],
              ] as [Attr, JSX.Element, string][]).map(([key, Icon, label]) => (
                <button
                  key={key}
                  onClick={() => setCurrentAttr(key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    currentAttr === key
                      ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-700">
                    {Icon}
                  </span>
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* ---------------- SKIN ---------------- */}
            {currentAttr === "skin" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      Skin color
                    </p>
                    <p className="text-xs text-gray-500">
                      Applies to face, ears, neck and forehead.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skinColors.map((hex) => (
                    <ColorSwatch
                      key={hex}
                      hex={hex}
                      active={hex.toLowerCase() === skinColor.toLowerCase()}
                      onPick={() => setSkinColor(hex)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* ---------------- HAIR ---------------- */}
            {currentAttr === "hair" && (
              <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                        Hair style
                      </p>
                      <p className="text-xs text-gray-500">
                        Choose different looks for male / female.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                    <Tile
                      active={
                        (!!baldHairId && hairStyle === baldHairId) ||
                        (!baldHairId && !hairStyle)
                      }
                      on={() => setHairStyle(baldHairId || "")}
                    >
                      ✕
                    </Tile>
                    {uniqueHairEnum.length ? (
                      uniqueHairEnum
                        .filter((id) => !baldHairId || id !== baldHairId)
                        .map((id) => (
                          <Tile
                            key={id}
                            active={hairStyle === id}
                            on={() => setHairStyle(id)}
                          >
                            {id}
                          </Tile>
                        ))
                    ) : (
                      <Tile active={false} on={() => {}}>
                        (none)
                      </Tile>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify_between mb-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      Hair color
                    </p>
                    <p className="text-[11px] text-gray-400">Pick a shade</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(HAIR).map((hex) => (
                      <ColorSwatch
                        key={hex}
                        hex={hex}
                        active={hex.toLowerCase() === hairColor.toLowerCase()}
                        onPick={() => setHairColor(hex)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- BEARD ---------------- */}
            {currentAttr === "beard" && (
              <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                        Beard & mustache style
                      </p>
                      <p className="text-xs text-gray-500">
                        Available mainly for male avatars.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                    <Tile active={!facialHairStyle} on={() => setFacialHairStyle("")}>
                      ✕
                    </Tile>
                    {uniqueFacialHairEnum.length ? (
                      uniqueFacialHairEnum.map((id) => (
                        <Tile
                          key={id}
                          active={facialHairStyle === id}
                          on={() => setFacialHairStyle(id)}
                        >
                          {id}
                        </Tile>
                      ))
                    ) : (
                      <Tile active={false} on={() => {}}>
                        (none)
                      </Tile>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      Beard color
                    </p>
                    <p className="text-[11px] text-gray-400">
                      Match or contrast hair
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(HAIR).map((hex) => (
                      <ColorSwatch
                        key={hex}
                        hex={hex}
                        active={hex.toLowerCase() === facialHairColor.toLowerCase()}
                        onPick={() => setFacialHairColor(hex)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- BROWS ---------------- */}
            {currentAttr === "brows" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      Eyebrow style
                    </p>
                    <p className="text-xs text-gray-500">
                      Shape the expression of your avatar.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                  <Tile active={!browShape} on={() => setBrowShape("")}>
                    ✕
                  </Tile>
                  {uniqueBrowsEnum.map((id) => (
                    <Tile key={id} active={browShape === id} on={() => setBrowShape(id)}>
                      {id}
                    </Tile>
                  ))}
                </div>
              </div>
            )}

            {/* ---------------- EYES ---------------- */}
            {currentAttr === "eyes" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      Eye style
                    </p>
                    <p className="text-xs text-gray-500">
                      Happy, serious, surprised – pick a mood.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                  <Tile
                    active={!eyeShape || eyeShape === "default"}
                    on={() => setEyeShape("default")}
                  >
                    ✕
                  </Tile>

                  {uniqueEyesEnum
                    .filter((id) => id !== "default")
                    .map((id) => (
                      <Tile key={id} active={eyeShape === id} on={() => setEyeShape(id)}>
                        {id}
                      </Tile>
                    ))}
                </div>
              </div>
            )}

            {/* ---------------- LIPS ---------------- */}
            {currentAttr === "lips" && (
              <div className="space-y-3">
                <div className="flex items_center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      Mouth / lips
                    </p>
                    <p className="text-xs text-gray-500">
                      Subtle smile or bold expression.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                  <Tile
                    active={
                      (!!defaultMouthVariantId &&
                        mouthShape === defaultMouthVariantId) ||
                      (!defaultMouthVariantId && !mouthShape)
                    }
                    on={() => setMouthShape(defaultMouthVariantId)}
                  >
                    ✕
                  </Tile>
                  {uniqueMouthEnum
                    .filter((id) => !defaultMouthVariantId || id !== defaultMouthVariantId)
                    .map((id) => (
                      <Tile key={id} active={mouthShape === id} on={() => setMouthShape(id)}>
                        {id}
                      </Tile>
                    ))}
                </div>
              </div>
            )}

            {/* ---------------- ACCESSORIES ---------------- */}
            {currentAttr === "accessories" && (
              <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                        Accessory style
                      </p>
                      <p className="text-xs text-gray-500">
                        Glasses and accent pieces.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                    <Tile
                      active={
                        (!!noneAccessoryId && accessoryStyle === noneAccessoryId) ||
                        (!noneAccessoryId && !accessoryStyle)
                      }
                      on={() => setAccessoryStyle(noneAccessoryId || "")}
                    >
                      ✕
                    </Tile>
                    {uniqueAccessoriesEnum
                      .filter((id) => !noneAccessoryId || id !== noneAccessoryId)
                      .map((id) => (
                        <Tile key={id} active={accessoryStyle === id} on={() => setAccessoryStyle(id)}>
                          {id}
                        </Tile>
                      ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      Accessory color
                    </p>
                    <p className="text-[11px] text-gray-400">
                      Metal and accent tones
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(ACCESSORY_COLORS).map((hex) => (
                      <ColorSwatch
                        key={hex}
                        hex={hex}
                        active={hex.toLowerCase() === accessoryColor.toLowerCase()}
                        onPick={() => setAccessoryColor(hex)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- SHIRT ---------------- */}
            {currentAttr === "shirt" && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                        T-shirt style
                      </p>
                      <p className="text-xs text-gray-500">
                        Unisex cuts – tees, hoodies and more.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                    <Tile active={!shirtStyle} on={() => setShirtStyle("")}>
                      ✕
                    </Tile>
                    {uniqueClothesEnum.map((id) => (
                      <Tile key={id} active={shirtStyle === id} on={() => setShirtStyle(id)}>
                        {id}
                      </Tile>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      T-shirt color
                    </p>
                    <p className="text-[11px] text-gray-400">
                      Solid fabric colors
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(SHIRT).map((hex) => (
                      <ColorSwatch
                        key={hex}
                        hex={hex}
                        active={hex.toLowerCase() === shirtColor.toLowerCase()}
                        onPick={() => setShirtColor(hex)}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
                      T-shirt print
                    </p>
                    <p className="text-[11px] text.gray-400">
                      Graphic on the front
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-1">
                    <Tile active={!shirtGraphic} on={() => setShirtGraphic("")}>
                      ✕
                    </Tile>
                    {uniqueGraphicEnum.length ? (
                      uniqueGraphicEnum.map((id) => (
                        <Tile key={id} active={shirtGraphic === id} on={() => setShirtGraphic(id)}>
                          {id}
                        </Tile>
                      ))
                    ) : (
                      <Tile active={false} on={() => {}}>
                        (none)
                      </Tile>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* RIGHT: Saved avatars list */}
      <aside className="w-full lg:w-80 lg:flex-shrink-0 bg-white border border-gray-200 rounded-2xl shadow-sm p-4 h-fit max-h-[520px] flex flex-col lg:self-start">
        <h4 className="text-sm font-semibold text-gray-900 mb-1">
          Your avatars
        </h4>
        <p className="text-[11px] text-gray-500 mb-3">
          Select one active avatar to use across the app.
        </p>

        {listLoading ? (
          <p className="text-gray-500 text-sm">Loading…</p>
        ) : orderedAvatars.length === 0 ? (
          <p className="text-gray-500 text-sm">
            No avatars yet. Create one on the left.
          </p>
        ) : (
          <>
            <ul className="space-y-3 overflow-y-auto pr-1">
              {orderedAvatars.map((av) => {
                const smallSvg = renderRecordToSVG(av);

                // NEW: character label + gender for listing panel
                const charId = (av as any).characterId as number | null | undefined;
                const characterLabel = charId ? characterLabelMap.get(charId) || null : null;
                const genderLabel = formatGender(av.gender);

                return (
                  <li
                    key={av.id ?? Math.random()}
                    className={`border rounded-xl p-3 flex flex-col gap-3 transition-all ${
                      av.id === activeAvatarId
                        ? "border-gray-900 bg-gray-50"
                        : "border-gray-200 hover:border-gray-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gray-100 border border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                        <div
                          className="w-12 h-12 scale-[0.8]"
                          dangerouslySetInnerHTML={{ __html: smallSvg }}
                          title={av.avatarName || "Avatar"}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-gray-900 text-sm truncate flex items-center gap-2">
                          <span>{av.avatarName ?? "Unnamed"}</span>
                          {av.id === activeAvatarId && (
                            <span className="text-[10px] px-2 py-[2px] rounded-full border border-gray-900 bg-white text-gray-900 font-bold">
                              Active
                            </span>
                          )}
                        </div>
                        {/* NEW: "Character (Gender)" line */}
                        <div className="text-[11px] text-gray-500">
                          {characterLabel
                            ? `${characterLabel} (${genderLabel})`
                            : genderLabel}
                        </div>
                      </div>
                    </div>

                    {av.id != null && av.id !== activeAvatarId && (
                      <button
                        onClick={() => handleChooseActive(av.id!)}
                        disabled={settingActive}
                        className={`w-full px-3 py-2 rounded-lg text-xs font-semibold border ${
                          settingActive
                            ? "bg-gray-200 text-gray-500 border-gray-200 cursor-not-allowed"
                            : "bg-white text-gray-900 border-gray-900 hover:bg-gray-50"
                        }`}
                      >
                        {settingActive ? "Updating..." : "Use this avatar"}
                      </button>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (av.id == null) return;
                          setEditingId(av.id);
                          loadAvatarIntoEditor(av);
                        }}
                        className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold border border-blue-700 text-blue-700 bg.white hover:bg-blue-50 text-center"
                        title="Edit avatar"
                      >
                        Edit
                      </button>

                      {av.id != null && (
                        <button
                          onClick={() => setDeletingId(av.id!)}
                          className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold border border-red-700 text-red-700 bg-white hover:bg-red-50 text-center"
                          title="Delete avatar"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            {deletingId != null && (
              <div className="mt-3 p-3 border border-red-300 rounded-md bg-red-50 text-red-800">
                <div className="text-sm font-semibold mb-2">
                  Delete this avatar?
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await confirmDeleteAvatar();
                    }}
                    disabled={settingActive}
                    className="px-3 py-2 rounded border border-red-700 bg-red-600 text-white hover:bg-red-700 text-xs font-semibold"
                  >
                    {settingActive ? "Deleting..." : "Yes, delete"}
                  </button>
                  <button
                    onClick={() => setDeletingId(null)}
                    className="px-3 py-2 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-[11px] mt-2">
                  If this avatar was active, it will be unlinked automatically.
                </p>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
