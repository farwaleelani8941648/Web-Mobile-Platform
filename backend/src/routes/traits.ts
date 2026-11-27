// =============================================================================
// TRAITS ROUTES (READ-ONLY)
// Provides TraitAsset, TraitColor, and AvatarPreset catalogs to frontend.
// All routes require authentication.
// =============================================================================

import { Hono } from "hono";
import prisma from "../lib/prisma.js";
import { auth } from "../lib/auth.js";

const traits = new Hono();

// =============================================================================
// MIDDLEWARE (AUTH)
// Read-only access: session required.
// =============================================================================

traits.use("*", async (c, next) => {
  const sessionRes = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!sessionRes || !sessionRes.user) {
    return c.json({ error: "unauthorized" }, 401);
  }

  return next();
});

// =============================================================================
// TYPES & CONSTANTS
// =============================================================================

type Category =
  | "SKIN"
  | "HAIR"
  | "BEARD_MUSTACHE"
  | "EYEBROW"
  | "EYES"
  | "LIPS"
  | "ACCESSORY"
  | "SHIRT";

type Gender = "MALE" | "FEMALE" | "OTHER";

const CATEGORY_SET = new Set<Category>([
  "SKIN",
  "HAIR",
  "BEARD_MUSTACHE",
  "EYEBROW",
  "EYES",
  "LIPS",
  "ACCESSORY",
  "SHIRT",
]);

const GENDER_SET = new Set<Gender>(["MALE", "FEMALE", "OTHER"]);

// =============================================================================
// HELPERS
// =============================================================================

const qbool = (v: string | undefined, def = true) => {
  if (v === undefined) return def;

  const s = v.toLowerCase();
  if (s === "true" || s === "1") return true;
  if (s === "false" || s === "0") return false;

  return def;
};

const bad = (c: any, msg: string, details?: any) =>
  c.json({ error: "bad_request", message: msg, details }, 400);

// =============================================================================
// ROUTES
// =============================================================================

// -----------------------------------------------------------------------------
// GET /traits/assets
// Query:
//   category=HAIR|... (required)
//   gender=MALE|FEMALE|OTHER (optional; includes gender-gated + unisex)
//   activeOnly=true|false (optional; default true)
// -----------------------------------------------------------------------------
traits.get("/assets", async (c) => {
  const categoryRaw = c.req.query("category") || "";
  const up = categoryRaw.toUpperCase() as Category;

  if (!CATEGORY_SET.has(up)) {
    return bad(c, "invalid category", { allowed: Array.from(CATEGORY_SET) });
  }
  const category: Category = up;

  const genderRaw = c.req.query("gender");
  const genderUp = (genderRaw ? genderRaw.toUpperCase() : undefined) as
    | Gender
    | undefined;

  if (genderUp && !GENDER_SET.has(genderUp)) {
    return bad(c, "invalid gender", { allowed: Array.from(GENDER_SET) });
  }

  const activeOnly = qbool(c.req.query("activeOnly"), true);

  const where: any = {
    category,
    ...(activeOnly ? { active: true } : {}),
  };

  if (genderUp) {
    where.OR = [{ genderGate: genderUp }, { genderGate: null }];
  }

  const rows = await prisma.traitAsset.findMany({
    where,
    orderBy: [{ isDefault: "desc" }, { label: "asc" }, { id: "asc" }],
  });

  return c.json(rows);
});

// -----------------------------------------------------------------------------
// GET /traits/colors
// Query:
//   category=HAIR|... (required)
//   activeOnly=true|false (optional; default true)
// -----------------------------------------------------------------------------
traits.get("/colors", async (c) => {
  const categoryRaw = c.req.query("category") || "";
  const up = categoryRaw.toUpperCase() as Category;

  if (!CATEGORY_SET.has(up)) {
    return bad(c, "invalid category", { allowed: Array.from(CATEGORY_SET) });
  }
  const category: Category = up;

  const activeOnly = qbool(c.req.query("activeOnly"), true);

  const where: any = {
    category,
    ...(activeOnly ? { active: true } : {}),
  };

  const rows = await prisma.traitColor.findMany({
    where,
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });

  return c.json(rows);
});

// -----------------------------------------------------------------------------
// GET /traits/presets
// Query:
//   gender=MALE|FEMALE|OTHER (optional)
//   limit=1..50 (optional; default 10)
// -----------------------------------------------------------------------------
traits.get("/presets", async (c) => {
  const genderRaw = c.req.query("gender");
  const genderUp = (genderRaw ? genderRaw.toUpperCase() : undefined) as
    | Gender
    | undefined;

  if (genderUp && !GENDER_SET.has(genderUp)) {
    return bad(c, "invalid gender", { allowed: Array.from(GENDER_SET) });
  }

  const limitStr = c.req.query("limit");
  let limit = 10;

  if (limitStr) {
    const n = Number(limitStr);
    if (!Number.isFinite(n) || n < 1 || n > 50) {
      return bad(c, "limit must be between 1 and 50");
    }
    limit = Math.floor(n);
  }

  const where: any = { active: true };
  if (genderUp) where.gender = genderUp;

  const rows = await prisma.avatarPreset.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: limit,
  });

  return c.json(rows);
});

export default traits;
