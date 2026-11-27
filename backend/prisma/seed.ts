// =============================================================================
// PRISMA SEED
// Populates TraitAsset, TraitColor, and AvatarPreset tables.
// Idempotent: safe to re-run without duplicating rows.
// =============================================================================

import pkg from "../generated/prisma/index.js"; // prisma/seed.ts → ../generated/prisma
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

// =============================================================================
// TYPES (mirror Prisma enums)
// =============================================================================

type TraitCategory =
  | "SKIN"
  | "HAIR"
  | "BEARD_MUSTACHE"
  | "EYEBROW"
  | "EYES"
  | "LIPS"
  | "ACCESSORY"
  | "SHIRT";

type Gender = "MALE" | "FEMALE" | "OTHER";

// =============================================================================
// SEED DATA
// =============================================================================

const assets: Array<{
  category: TraitCategory;
  key: string;
  label: string;
  genderGate?: Gender | null;
  isDefault?: boolean;
}> = [
  // SKIN (single base; tones via TraitColor)
  { category: "SKIN", key: "default", label: "Default", isDefault: true },

  // HAIR / TOP
  { category: "HAIR", key: "noHair", label: "No Hair", genderGate: null, isDefault: true },
  { category: "HAIR", key: "shortHair", label: "Short Hair", genderGate: "MALE" },
  { category: "HAIR", key: "shortWaved", label: "Short Waved", genderGate: "FEMALE" },
  { category: "HAIR", key: "shortRound", label: "Short Round", genderGate: "MALE" },
  { category: "HAIR", key: "shortCurly", label: "Short Curly", genderGate: null },
  { category: "HAIR", key: "shortFlat", label: "Short Flat", genderGate: "MALE" },
  { category: "HAIR", key: "bob", label: "Bob", genderGate: "FEMALE" },
  { category: "HAIR", key: "bunHair", label: "Bun", genderGate: "FEMALE" },
  { category: "HAIR", key: "curly", label: "Curly", genderGate: null },
  { category: "HAIR", key: "dreads01", label: "Dreads 1", genderGate: null },
  { category: "HAIR", key: "dreads02", label: "Dreads 2", genderGate: null },
  { category: "HAIR", key: "frizzle", label: "Frizzle", genderGate: null },
  { category: "HAIR", key: "fro", label: "Fro", genderGate: null },
  { category: "HAIR", key: "froBand", label: "Fro Band", genderGate: null },
  { category: "HAIR", key: "longButNotTooLong", label: "Long (Not Too Long)", genderGate: "FEMALE" },
  { category: "HAIR", key: "shaggy", label: "Shaggy", genderGate: null },
  { category: "HAIR", key: "shaggyMullet", label: "Shaggy Mullet", genderGate: "MALE" },
  { category: "HAIR", key: "straight", label: "Straight", genderGate: "FEMALE" },
  { category: "HAIR", key: "straightStrand", label: "Straight Strand", genderGate: "FEMALE" },
  { category: "HAIR", key: "hat", label: "Hat", genderGate: null },
  { category: "HAIR", key: "hijab", label: "Hijab", genderGate: "FEMALE" },
  { category: "HAIR", key: "turban", label: "Turban", genderGate: "MALE" },

  // BEARD & MUSTACHE
  { category: "BEARD_MUSTACHE", key: "beardLight", label: "Beard Light", genderGate: "MALE" },
  { category: "BEARD_MUSTACHE", key: "beardMedium", label: "Beard Medium", genderGate: "MALE", isDefault: true },
  { category: "BEARD_MUSTACHE", key: "beardMajestic", label: "Beard Majestic", genderGate: "MALE" },

  // EYEBROWS
  { category: "EYEBROW", key: "default", label: "Default", isDefault: true },
  { category: "EYEBROW", key: "angry", label: "Angry" },
  { category: "EYEBROW", key: "angryNatural", label: "Angry Natural" },
  { category: "EYEBROW", key: "defaultNatural", label: "Default Natural" },
  { category: "EYEBROW", key: "raisedExcited", label: "Raised Excited" },
  { category: "EYEBROW", key: "raisedExcitedNatural", label: "Raised Excited Natural" },
  { category: "EYEBROW", key: "sadConcerned", label: "Sad Concerned" },
  { category: "EYEBROW", key: "sadConcernedNatural", label: "Sad Concerned Natural" },

  // EYES
  { category: "EYES", key: "default", label: "Default", isDefault: true },
  { category: "EYES", key: "angry", label: "Angry" },
  { category: "EYES", key: "angryNatural", label: "Angry Natural" },
  { category: "EYES", key: "defaultNatural", label: "Default Natural" },
  { category: "EYES", key: "eyeRoll", label: "Eye Roll" },
  { category: "EYES", key: "happy", label: "Happy" },
  { category: "EYES", key: "hearts", label: "Hearts" },
  { category: "EYES", key: "side", label: "Side" },
  { category: "EYES", key: "squint", label: "Squint" },
  { category: "EYES", key: "surprised", label: "Surprised" },
  { category: "EYES", key: "wink", label: "Wink" },
  { category: "EYES", key: "winkWacky", label: "Wink Wacky" },

  // LIPS
  { category: "LIPS", key: "default", label: "Default", isDefault: true },
  { category: "LIPS", key: "concerned", label: "Concerned" },
  { category: "LIPS", key: "disbelief", label: "Disbelief" },
  { category: "LIPS", key: "eating", label: "Eating" },
  { category: "LIPS", key: "grimace", label: "Grimace" },
  { category: "LIPS", key: "sad", label: "Sad" },
  { category: "LIPS", key: "screamOpen", label: "Scream Open" },
  { category: "LIPS", key: "serious", label: "Serious" },
  { category: "LIPS", key: "smile", label: "Smile" },
  { category: "LIPS", key: "tongue", label: "Tongue" },
  { category: "LIPS", key: "twinkle", label: "Twinkle" },
  { category: "LIPS", key: "vomit", label: "Vomit" },

  // ACCESSORIES
  { category: "ACCESSORY", key: "none", label: "None", isDefault: true },
  { category: "ACCESSORY", key: "kurt", label: "Kurt" },
  { category: "ACCESSORY", key: "prescription01", label: "Prescription 01" },
  { category: "ACCESSORY", key: "prescription02", label: "Prescription 02" },
  { category: "ACCESSORY", key: "round", label: "Round Glasses" },
  { category: "ACCESSORY", key: "sunglasses", label: "Sunglasses" },
  { category: "ACCESSORY", key: "wayfarers", label: "Wayfarers" },

  // SHIRT / CLOTHING
  { category: "SHIRT", key: "blazerShirt", label: "Blazer Shirt" },
  { category: "SHIRT", key: "blazerSweater", label: "Blazer Sweater" },
  { category: "SHIRT", key: "collarSweater", label: "Collar Sweater" },
  { category: "SHIRT", key: "graphicShirt", label: "Graphic Shirt", isDefault: true },
  { category: "SHIRT", key: "hoodie", label: "Hoodie" },
  { category: "SHIRT", key: "overall", label: "Overall" },
  { category: "SHIRT", key: "shirtCrew", label: "Shirt Crew" },
  { category: "SHIRT", key: "shirtScoop", label: "Shirt Scoop" },
  { category: "SHIRT", key: "shirtV", label: "Shirt V" },
  { category: "SHIRT", key: "tee", label: "Tee" },
  { category: "SHIRT", key: "tankTop", label: "Tank Top" },
];

const colorsByCategory: Record<TraitCategory, Array<{ hex: string; label: string }>> = {
  SKIN: [
    { hex: "#F9D7B9", label: "Skin 1" },
    { hex: "#EEC1A8", label: "Skin 2" },
    { hex: "#D9A074", label: "Skin 3" },
    { hex: "#A66A3C", label: "Skin 4" },
    { hex: "#7C4F2B", label: "Skin 5" },
    { hex: "#5A3A22", label: "Skin 6" },
    { hex: "#3C2716", label: "Skin 7" },
    { hex: "#F5CBA7", label: "Skin 8" },
    { hex: "#E9B38C", label: "Skin 9" },
    { hex: "#C6906C", label: "Skin 10" },
  ],

  HAIR: [
    { hex: "#000000", label: "Black" },
    { hex: "#2C1B10", label: "Dark Brown" },
    { hex: "#5C3B25", label: "Brown" },
    { hex: "#8C6239", label: "Light Brown" },
    { hex: "#D9B382", label: "Blonde" },
    { hex: "#C97A40", label: "Ginger" },
    { hex: "#6B6B6B", label: "Grey" },
    { hex: "#3A2D1F", label: "Chocolate" },
    { hex: "#1F3A5B", label: "Blue" },
    { hex: "#5B1F4A", label: "Purple" },
  ],

  BEARD_MUSTACHE: [
    { hex: "#000000", label: "Black" },
    { hex: "#2C1B10", label: "Dark Brown" },
    { hex: "#6B6B6B", label: "Grey" },
    { hex: "#C97A40", label: "Ginger" },
    { hex: "#5C3B25", label: "Brown" },
  ],

  EYEBROW: [
    { hex: "#000000", label: "Black" },
    { hex: "#2C1B10", label: "Dark Brown" },
    { hex: "#6B6B6B", label: "Grey" },
  ],

  EYES: [
    { hex: "#2F3E46", label: "Dark" },
    { hex: "#1B4965", label: "Blue" },
    { hex: "#2A9D8F", label: "Green" },
    { hex: "#99582A", label: "Hazel" },
  ],

  LIPS: [
    { hex: "#C97A7A", label: "Rose" },
    { hex: "#8C3A3A", label: "Brick" },
    { hex: "#B56576", label: "Berry" },
  ],

  ACCESSORY: [
    { hex: "#000000", label: "Black" },
    { hex: "#6B6B6B", label: "Grey" },
    { hex: "#D9B382", label: "Gold" },
    { hex: "#8DA9C4", label: "Steel" },
  ],

  SHIRT: [
    { hex: "#1F2937", label: "Charcoal" },
    { hex: "#2563EB", label: "Blue" },
    { hex: "#16A34A", label: "Green" },
    { hex: "#D97706", label: "Orange" },
    { hex: "#DC2626", label: "Red" },
  ],
};

// New: Characters for avatar "role" selection
const characters: Array<{ key: string; label: string; description?: string }> = [
  {
    key: "MAGE",
    label: "Mage",
    description: "A master of arcane magic and mysterious powers.",
  },
  {
    key: "KNIGHT",
    label: "Knight",
    description: "A brave warrior sworn to honor and protection.",
  },
  {
    key: "KING",
    label: "King",
    description: "A royal ruler who commands the kingdom.",
  },
  {
    key: "PEASANT",
    label: "Peasant",
    description: "A humble villager who works the land.",
  },
  {
    key: "CITIZEN",
    label: "Citizen",
    description: "An everyday inhabitant of the realm.",
  },
];

// =============================================================================
// HELPERS
// =============================================================================

const pickAsset = async (category: TraitCategory, gender?: Gender) => {
  const where: any = { category, active: true };

  // allow gender-specific OR unisex traits
  if (gender) {
    where.OR = [{ genderGate: gender }, { genderGate: null }];
  }

  const items = await prisma.traitAsset.findMany({ where });
  return items.length ? items[Math.floor(Math.random() * items.length)] : null;
};

const pickColor = async (category: TraitCategory) => {
  const items = await prisma.traitColor.findMany({
    where: { category, active: true },
    orderBy: { order: "asc" },
  });
  return items.length ? items[Math.floor(Math.random() * items.length)] : null;
};

// =============================================================================
// MAIN SEED
// =============================================================================

async function main() {
  console.log("▶ Starting seed…");

  // ---------------------------------------------------------------------------
  // 1) TraitAsset (idempotent)
  // ---------------------------------------------------------------------------
  console.log("→ Seeding TraitAsset…");
  for (const a of assets) {
    const existing = await prisma.traitAsset.findFirst({
      where: { category: a.category, key: a.key },
    });

    if (!existing) {
      await prisma.traitAsset.create({
        data: {
          category: a.category,
          key: a.key,
          label: a.label,
          genderGate: a.genderGate ?? null,
          collection: "avataaars",
          isDefault: a.isDefault ?? false,
          active: true,
        },
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 2) TraitColor (idempotent)
  // ---------------------------------------------------------------------------
  console.log("→ Seeding TraitColor…");
  for (const [cat, list] of Object.entries(colorsByCategory) as Array<
    [TraitCategory, { hex: string; label: string }[]]
  >) {
    let order = 0;

    for (const c of list) {
      const hex = c.hex.toLowerCase();
      const existing = await prisma.traitColor.findFirst({
        where: { category: cat, hex },
      });

      if (!existing) {
        await prisma.traitColor.create({
          data: {
            category: cat,
            hex,
            label: c.label,
            order,
            active: true,
          },
        });
      }

      order++;
    }
  }

  // ---------------------------------------------------------------------------
  // 3) AvatarPreset (10 randomized presets)
  // ---------------------------------------------------------------------------
  console.log("→ Seeding AvatarPreset…");
  for (let i = 1; i <= 10; i++) {
    const g: Gender = i % 2 === 0 ? "FEMALE" : "MALE";

    const skinA  = await pickAsset("SKIN", g);
    const skinC  = await pickColor("SKIN");
    const hairA  = await pickAsset("HAIR", g);
    const hairC  = await pickColor("HAIR");
    const beardA = g === "MALE" ? await pickAsset("BEARD_MUSTACHE", g) : null;
    const beardC = g === "MALE" ? await pickColor("BEARD_MUSTACHE") : null;
    const browA  = await pickAsset("EYEBROW", g);
    const browC  = await pickColor("EYEBROW");
    const eyesA  = await pickAsset("EYES", g);
    const eyesC  = await pickColor("EYES");
    const lipsA  = await pickAsset("LIPS", g);
    const lipsC  = await pickColor("LIPS");
    const accA   = await pickAsset("ACCESSORY", g);
    const accC   = await pickColor("ACCESSORY");
    const shirtA = await pickAsset("SHIRT", g);
    const shirtC = await pickColor("SHIRT");

    await prisma.avatarPreset.create({
      data: {
        name: `Preset ${i}`,
        gender: g,
        skinAssetId: skinA?.id ?? null,
        skinColorId: skinC?.id ?? null,
        hairAssetId: hairA?.id ?? null,
        hairColorId: hairC?.id ?? null,
        beardAssetId: beardA?.id ?? null,
        beardColorId: beardC?.id ?? null,
        eyebrowAssetId: browA?.id ?? null,
        eyebrowColorId: browC?.id ?? null,
        eyesAssetId: eyesA?.id ?? null,
        eyesColorId: eyesC?.id ?? null,
        lipsAssetId: lipsA?.id ?? null,
        lipsColorId: lipsC?.id ?? null,
        accessoryAssetId: accA?.id ?? null,
        accessoryColorId: accC?.id ?? null,
        shirtAssetId: shirtA?.id ?? null,
        shirtColorId: shirtC?.id ?? null,
      },
    });
  }

  // ---------------------------------------------------------------------------
  // 4) Character (idempotent)
  // ---------------------------------------------------------------------------
  console.log("→ Seeding Character…");
  for (const c of characters) {
    const existing = await prisma.character.findUnique({
      where: { key: c.key },
    });

    if (!existing) {
      await prisma.character.create({
        data: {
          key: c.key,
          label: c.label,
          description: c.description ?? null,
          active: true,
        },
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------
  const assetCount  = await prisma.traitAsset.count();
  const colorCount  = await prisma.traitColor.count();
  const presetCount = await prisma.avatarPreset.count();

  console.log(
    `Seed complete. Assets=${assetCount}, Colors=${colorCount}, Presets=${presetCount}`
  );

  const characterCount = await prisma.character.count();
  console.log(`Characters=${characterCount}`);
}

// =============================================================================
// RUNNER
// =============================================================================

main()
  .catch((e) => {
    console.error("Seed failed:", e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
