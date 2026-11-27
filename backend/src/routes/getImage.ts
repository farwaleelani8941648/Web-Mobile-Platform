import { Hono } from "hono";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { existsSync } from "node:fs";
import { getMimeType } from "hono/utils/mime";
import { auth } from "../lib/auth.js";

const getImage = new Hono();

getImage.get("/:folder/:filename", async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const folder = c.req.param("folder");
  const filename = c.req.param("filename");

  const rootDir = resolve(process.cwd(), "src", "img");
  const filePath = resolve(rootDir, folder, filename);

  if (!filePath.startsWith(rootDir)) {
    return c.json({ error: "Forbidden" }, 403);
  }

  if (!existsSync(filePath)) {
    return c.json({ error: "Not Found" }, 404);
  }

  const fileBuffer = await readFile(filePath);
  const mimeType = getMimeType(filename) || "application/octet-stream";

  return c.body(new Uint8Array(fileBuffer), 200, {
    "Content-Type": mimeType,
  });
});

export default getImage;