import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { uploadImage } from "../../lib/imageStorage.js";
import { recordBookActivity } from "../../lib/bookActivity.js";
import { auth } from "../../lib/auth.js";

const savePage = new Hono();

savePage.put("/:pageId", async (c) => {
  try {
    const pageIdParam = c.req.param("pageId");
    const bookIdQuery = c.req.query("bookId");
    const pageId = pageIdParam ? Number(pageIdParam) : undefined;
    
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (user?.role !== "author") {
      return c.json({ error: "Unauthorized" }, 403);
    }

    if (!pageId) {
      return c.json({ error: "pageId est requis" }, 400);
    }

    const body = await c.req.parseBody();
    let { content, userId, userEmail, gameXP, gameType } = body;
    const imageFile = body["image"] as File | undefined;

    if (content === undefined || typeof content !== "string") {
      return c.json({ error: "Le contenu est requis" }, 400);
    }
    if (!userId || !userEmail) {
      return c.json({ error: "userId et userEmail sont requis" }, 400);
    }

    let finalImageUrl: string | null = null;

    if (imageFile instanceof File) {
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      const extension = imageFile.type.split("/")[1] || "png";
      const filename = `pages/page-${pageId}-${Date.now()}.${extension}`;
      
      finalImageUrl = await uploadImage(buffer, filename, imageFile.type);

      if (finalImageUrl) {
        content = content.replace(
          /<img[^>]+src="([^">]+)"[^>]*>/,
          (match) => match.replace(/src="([^">]+)"/, `src="${finalImageUrl}"`)
        );
      }
    }

    const updateData: { content: string; imageUrl?: string; gameXP?: number | null; gameType?: string | null } = { content };
    if (finalImageUrl) {
      updateData.imageUrl = finalImageUrl;
    }
    if (gameXP !== undefined) {
      updateData.gameXP = gameXP !== null && gameXP !== '' ? Number(gameXP) : null;
    }
    if (gameType !== undefined) {
      updateData.gameType = gameType !== null && gameType !== '' ? String(gameType) : null;
    }

    const updatedPage = await prisma.page.update({
      where: { id: pageId },
      data: updateData,
      select: {
        id: true,
        bookId: true,
        index: true,
        content: true,
        imageUrl: true,
      },
    });

    await recordBookActivity(
      updatedPage.bookId,
      `Page ${updatedPage.index} updated by ${userEmail} (${userId}).`
    );

    const allPages = await prisma.page.findMany({
      where: { bookId: updatedPage.bookId },
      select: { 
        id: true, 
        index: true, 
        nextLinks: { 
          select: { nextPageId: true } 
        } 
      }
    });

    let isPlayable = false;
    let status = "DRAFT";

    const startPage = allPages.find(p => p.index === 1);

    if (startPage && allPages.length > 0) {
      const visited = new Set<number>();
      const queue = [startPage.id];
      visited.add(startPage.id);

      while (queue.length > 0) {
        const currentId = queue.shift();
        if (currentId === undefined) continue;

        const currentPage = allPages.find(p => p.id === currentId);
        
        if (currentPage && currentPage.nextLinks) {
          for (const link of currentPage.nextLinks) {
            if (!visited.has(link.nextPageId)) {
              visited.add(link.nextPageId);
              queue.push(link.nextPageId);
            }
          }
        }
      }

      if (visited.size === allPages.length) {
        isPlayable = true;
        status = "DRAFT_READY";
      }
    }

    await prisma.book.update({
      where: { id: updatedPage.bookId },
      data: { isPlayable, status }
    });

    return c.json({
      success: true,
      message: "Page sauvegardée avec succès",
      data: updatedPage,
    }, 200);

  } catch (error) {
    console.error("Erreur lors de la sauvegarde:", error);
    return c.json(
      { error: "Erreur lors de la sauvegarde de la page" },
      500
    );
  }
});

export default savePage;