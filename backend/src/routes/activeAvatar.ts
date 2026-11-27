// =============================================================================
// ACTIVE AVATAR ROUTES
// Handles reading + setting the currently active avatar for a user.
// All responses include the same trait relations as /avatars.
// =============================================================================

import { Hono } from "hono";
import prisma from "../lib/prisma.js";
import { auth } from "../lib/auth.js";

type Variables = { userId: string };

const activeAvatar = new Hono<{ Variables: Variables }>();

// =============================================================================
// MIDDLEWARE (AUTH)
// Requires a valid session and stores userId in context.
// =============================================================================

activeAvatar.use("*", async (c, next) => {
  const sessionRes = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!sessionRes || !sessionRes.user) {
    return c.json({ error: "unauthorized" }, 401);
  }

  c.set("userId", sessionRes.user.id);
  return next();
});

// =============================================================================
// SHARED INCLUDE
// Keep identical to /avatars include so frontend types match.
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

  // 👇 New: include character relation
  character: true,
} as const;

// =============================================================================
// GET /active-avatar
// Returns current active avatar pointer + full avatar object (or nulls).
// =============================================================================

activeAvatar.get("/", async (c) => {
  const userId = c.get("userId");
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { activeAvatarId: true },
  });

  if (!user) {
    return c.json({ error: "user not found" }, 404);
  }

  if (!user.activeAvatarId) {
    return c.json({ activeAvatarId: null, avatar: null });
  }

  const avatar = await prisma.avatar.findFirst({
    where: { id: user.activeAvatarId, userId },
    include: avatarInclude,
  });

  // If avatar was deleted but user pointer still exists
  if (!avatar) {
    return c.json({ activeAvatarId: null, avatar: null });
  }

  return c.json({
    activeAvatarId: user.activeAvatarId,
    avatar,
  });
});

// =============================================================================
// POST /active-avatar/:avatarId
// Sets the given avatar as active and ensures only one active avatar per user.
// =============================================================================

activeAvatar.post("/:avatarId", async (c) => {
  const userId = c.get("userId");
  const avatarId = Number(c.req.param("avatarId"));

  if (!Number.isInteger(avatarId) || avatarId <= 0) {
    return c.json({ error: "invalid avatar id" }, 400);
  }

  const owned = await prisma.avatar.findFirst({
    where: { id: avatarId, userId },
    select: { id: true, isActive: true },
  });

  if (!owned) {
    return c.json({ error: "avatar not found or not yours" }, 404);
  }

  // Idempotent: if already active, just sync user pointer
  if (owned.isActive) {
    await prisma.user.update({
      where: { id: userId },
      data: { activeAvatarId: avatarId },
    });
    return c.json({ ok: true, activeAvatarId: avatarId });
  }

  await prisma.$transaction([
    prisma.avatar.updateMany({
      where: { userId, isActive: true, NOT: { id: avatarId } },
      data: { isActive: false },
    }),
    prisma.avatar.update({
      where: { id: avatarId },
      data: { isActive: true },
    }),
    prisma.user.update({
      where: { id: userId },
      data: { activeAvatarId: avatarId },
    }),
  ]);

  return c.json({ ok: true, activeAvatarId: avatarId });
});

export default activeAvatar;
