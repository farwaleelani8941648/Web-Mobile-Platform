// =============================================================================
// AVATAR ROUTES
// CRUD for user's avatars + admin list.
// Uses normalized TraitAsset/TraitColor FKs (no JSON traits).
// =============================================================================

import { Hono } from "hono";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { auth } from "../lib/auth.js";

type Variables = { userId: string; userRole: string };

const avatars = new Hono<{ Variables: Variables }>();

// =============================================================================
// MIDDLEWARE (AUTH)
// Requires session and exposes userId + userRole in context.
// =============================================================================

avatars.use("*", async (c, next) => {
  const sessionRes = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!sessionRes || !sessionRes.user) {
    return c.json({ error: "unauthorized" }, 401);
  }

  c.set("userId", sessionRes.user.id);
  c.set("userRole", (sessionRes.user as any).role || "player");

  return next();
});

// =============================================================================
// VALIDATION SCHEMAS
// Frontend sends numeric FK IDs or null.
// =============================================================================

const GenderEnum = z.enum(["MALE", "FEMALE", "OTHER"]);

const OptId = z.number().int().positive().optional().nullable();
const OptString = z.string().min(1).nullable().optional();
const OptBool = z.coerce.boolean().optional();

const BaseAvatarBody = z.object({
  avatarName: z.string().min(1).optional(),
  gender: GenderEnum.optional(),

  // New: Character selection (FK -> Character.id)
  characterId: OptId,

  skinAssetId: OptId,
  skinColorId: OptId,
  hairAssetId: OptId,
  hairColorId: OptId,
  beardAssetId: OptId,
  beardColorId: OptId,
  eyebrowAssetId: OptId,
  eyebrowColorId: OptId,
  eyesAssetId: OptId,
  eyesColorId: OptId,
  lipsAssetId: OptId,
  lipsColorId: OptId,
  accessoryAssetId: OptId,
  accessoryColorId: OptId,
  shirtAssetId: OptId,
  shirtColorId: OptId,

  shirtPrintKey: OptString,
  isActive: OptBool,
});

// Create requires name + gender
const CreateBody = BaseAvatarBody.extend({
  avatarName: z.string().min(1),
  gender: GenderEnum,
});

// =============================================================================
// SHARED INCLUDE
// Must stay identical to activeAvatar + frontend types.
// =============================================================================

const avatarInclude = {
  skinAsset: true,
  skinColor: true,
  hairAsset: true,
  hairColor: true,
  beardAsset: true,
  beardColor: true,
  eyebrowAsset: true,
  eyebrowColor: true,
  eyesAsset: true,
  eyesColor: true,
  lipsAsset: true,
  lipsColor: true,
  accessoryAsset: true,
  accessoryColor: true,
  shirtAsset: true,
  shirtColor: true,

  // 👇 NEW: include character relation so frontend can read label + gender
  character: true,
} as const;

// Keys for trait FK fields in Avatar model
const FK_KEYS = [
  "skinAssetId",
  "skinColorId",
  "hairAssetId",
  "hairColorId",
  "beardAssetId",
  "beardColorId",
  "eyebrowAssetId",
  "eyebrowColorId",
  "eyesAssetId",
  "eyesColorId",
  "lipsAssetId",
  "lipsColorId",
  "accessoryAssetId",
  "accessoryColorId",
  "shirtAssetId",
  "shirtColorId",
] as const;

// =============================================================================
/**
 * CHARACTERS
 * GET /avatars/characters — list all active characters (for dropdown)
 */
// =============================================================================

avatars.get("/characters", async (c) => {
  const list = await prisma.character.findMany({
    where: { active: true },
    orderBy: { label: "asc" },
  });

  return c.json(list);
});

// =============================================================================
// ADMIN
// GET /avatars/admin — list all avatars (administrator only)
// =============================================================================

avatars.get("/admin", async (c) => {
  const role = c.get("userRole");

  if (role !== "administrator") {
    return c.json({ error: "forbidden" }, 403);
  }

  const list = await prisma.avatar.findMany({
    orderBy: [{ createdAt: "desc" }],
    include: {
      ...avatarInclude,
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          activeAvatarId: true,
        },
      },
    },
  });

  return c.json(list);
});

// =============================================================================
// USER ROUTES
// =============================================================================

// -----------------------------------------------------------------------------
// GET /avatars — list current user's avatars
// -----------------------------------------------------------------------------
avatars.get("/", async (c) => {
  const userId = c.get("userId");

  const list = await prisma.avatar.findMany({
    where: { userId },
    orderBy: [{ isActive: "desc" }, { updatedAt: "desc" }],
    include: avatarInclude,
  });

  return c.json(list);
});

// -----------------------------------------------------------------------------
// GET /avatars/:id — read one avatar (only own)
// -----------------------------------------------------------------------------
avatars.get("/:id", async (c) => {
  const userId = c.get("userId");
  const id = Number(c.req.param("id") ?? "");

  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "invalid id" }, 400);
  }

  const av = await prisma.avatar.findFirst({
    where: { id, userId },
    include: avatarInclude,
  });

  if (!av) return c.json({ error: "not found" }, 404);
  return c.json(av);
});

// -----------------------------------------------------------------------------
// POST /avatars — create new avatar
// If isActive=true, it becomes the only active avatar and updates user pointer.
// -----------------------------------------------------------------------------
avatars.post("/", async (c) => {
  const userId = c.get("userId");
  const json = await c.req.json().catch(() => ({} as unknown));
  const parsed = CreateBody.safeParse(json);

  if (!parsed.success) {
    return c.json(
      { error: "validation_failed", details: parsed.error.format() },
      400
    );
  }

  const data = parsed.data;

  const createData: any = {
    userId,
    avatarName: data.avatarName,
    gender: data.gender,
    shirtPrintKey: data.shirtPrintKey ?? null,
  };

  // New: characterId FK
  if ("characterId" in data) {
    createData.characterId = (data as any).characterId ?? null;
  }

  for (const k of FK_KEYS) {
    if (k in data) {
      createData[k] = (data as any)[k] ?? null;
    }
  }

  const shouldActivate = data.isActive === true;

  if (shouldActivate) {
    const created = await prisma.$transaction(async (tx) => {
      const av = await tx.avatar.create({
        data: { ...createData, isActive: true },
      });

      await tx.avatar.updateMany({
        where: { userId, isActive: true, NOT: { id: av.id } },
        data: { isActive: false },
      });

      await tx.user.update({
        where: { id: userId },
        data: { activeAvatarId: av.id },
      });

      return av;
    });

    const withInclude = await prisma.avatar.findUnique({
      where: { id: created.id },
      include: avatarInclude,
    });

    return c.json(withInclude, 201);
  }

  const created = await prisma.avatar.create({
    data: createData,
    include: avatarInclude,
  });

  return c.json(created, 201);
});

// -----------------------------------------------------------------------------
// PATCH /avatars/:id — update own avatar
// Handles activation toggles + normal updates.
// -----------------------------------------------------------------------------
avatars.patch("/:id", async (c) => {
  const userId = c.get("userId");
  const id = Number(c.req.param("id") ?? "");

  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "invalid id" }, 400);
  }

  const exists = await prisma.avatar.findFirst({
    where: { id, userId },
    select: { id: true, isActive: true },
  });
  if (!exists) return c.json({ error: "not found" }, 404);

  const json = await c.req.json().catch(() => ({} as unknown));
  const parsed = BaseAvatarBody.safeParse(json);

  if (!parsed.success) {
    return c.json(
      { error: "validation_failed", details: parsed.error.format() },
      400
    );
  }

  const data = parsed.data;
  const updateData: any = {};

  if (data.avatarName !== undefined) updateData.avatarName = data.avatarName;
  if (data.gender !== undefined) updateData.gender = data.gender;
  if (data.shirtPrintKey !== undefined) {
    updateData.shirtPrintKey = data.shirtPrintKey;
  }

  // New: characterId FK
  if ((data as any).characterId !== undefined) {
    updateData.characterId = (data as any).characterId ?? null;
  }

  for (const k of FK_KEYS) {
    if (k in data) {
      updateData[k] = (data as any)[k] ?? null;
    }
  }

  const flag = data.isActive;

  if (flag === true) {
    await prisma.$transaction(async (tx) => {
      await tx.avatar.updateMany({
        where: { userId, isActive: true, NOT: { id } },
        data: { isActive: false },
      });

      await tx.avatar.update({
        where: { id },
        data: { ...updateData, isActive: true },
      });

      await tx.user.update({
        where: { id: userId },
        data: { activeAvatarId: id },
      });
    });
  } else if (flag === false && exists.isActive) {
    await prisma.$transaction(async (tx) => {
      await tx.avatar.update({
        where: { id },
        data: { ...updateData, isActive: false },
      });

      await tx.user.update({
        where: { id: userId },
        data: { activeAvatarId: null },
      });
    });
  } else {
    await prisma.avatar.update({
      where: { id },
      data: updateData,
    });
  }

  const updated = await prisma.avatar.findUnique({
    where: { id },
    include: avatarInclude,
  });

  return c.json(updated);
});

// -----------------------------------------------------------------------------
// DELETE /avatars/:id — delete own avatar
// If deleted avatar was active, clears user's activeAvatarId.
// -----------------------------------------------------------------------------
avatars.delete("/:id", async (c) => {
  const userId = c.get("userId");
  const id = Number(c.req.param("id") ?? "");

  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "invalid id" }, 400);
  }

  const av = await prisma.avatar.findFirst({
    where: { id, userId },
    select: { id: true, isActive: true },
  });
  if (!av) return c.json({ error: "not found" }, 404);

  await prisma.$transaction(async (tx) => {
    await tx.avatar.delete({ where: { id } });

    if (av.isActive) {
      await tx.user.update({
        where: { id: userId },
        data: { activeAvatarId: null },
      });
    }
  });

  return c.json({ ok: true });
});

export default avatars;
