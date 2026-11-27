import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getBookActivities = new Hono();

getBookActivities.get("/:bookId", async (c) => {
  const bookId = Number(c.req.param("bookId"));
  if (Number.isNaN(bookId)) {
    return c.json({ error: "Identifiant de livre invalide." }, 400);
  }

  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  const user = session?.user;

  if (!user) {
    return c.json({ error: "Non authentifié." }, 401);
  }

  const limitParam = Number(c.req.query("limit") ?? 25);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 100)
    : 25;

  try {
    const book = await prisma.book.findUnique({
      where: { id: bookId },
      select: { 
        id: true, 
        name: true,
        authorId: true,
        author: {
          select: {
            id: true,
            authorContracts: {
              where: {
                editorId: user.id,
                status: "ACCEPTED"
              },
              select: {
                id: true
              }
            }
          }
        }
      },
    });

    if (!book) {
      return c.json({ error: "Livre introuvable." }, 404);
    }

    // Vérification des autorisations
    const isAdmin = user.role === "administrator";
    const isAuthor = user.role === "author" && book.authorId === user.id;
    const isEditor = user.role === "editor" && book.author.authorContracts.length > 0;

    if (!isAdmin && !isAuthor && !isEditor) {
      return c.json({ error: "Non autorisé à consulter les activités de ce livre." }, 403);
    }

    const activities = await prisma.bookActivity.findMany({
      where: { bookId },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        log: true,
        createdAt: true,
      },
    });

    return c.json({ book: { id: book.id, name: book.name }, activities });
  } catch (error) {
    console.error("Get book activities error:", error);
    return c.json(
      { error: "Erreur lors de la récupération des activités du livre." },
      500,
    );
  }
});

export default getBookActivities;

