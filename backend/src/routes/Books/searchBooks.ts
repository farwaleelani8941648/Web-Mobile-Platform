import { Hono } from "hono";
import prisma from "../../lib/prisma.js";

const searchBooks = new Hono();

searchBooks.get("/", async (c) => {
  const query = c.req.query("q")?.trim() ?? "";
  const searchBy = (c.req.query("by") ?? "all").toLowerCase();
  const limitParam = Number(c.req.query("limit") ?? 10);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 50)
    : 10;

  const normalizedSearchBy =
    searchBy === "title" || searchBy === "author" ? searchBy : "all";

  let whereClause;
  if (query) {
    const nameFilter = {
      name: {
        contains: query,
        mode: "insensitive" as const,
      },
    };

    const authorEmailFilter = {
      author: {
        email: {
          contains: query,
          mode: "insensitive" as const,
        },
      },
    };

    if (normalizedSearchBy === "title") {
      whereClause = nameFilter;
    } else if (normalizedSearchBy === "author") {
      whereClause = authorEmailFilter;
    } else {
      whereClause = {
        OR: [nameFilter, authorEmailFilter],
      };
    }
  }

  try {
    const books = await prisma.book.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
      take: limit,
    });

    return c.json(books);
  } catch (error) {
    console.error("Search books error:", error);
    return c.json(
      { error: "Erreur lors de la recherche de livres." },
      500,
    );
  }
});

export default searchBooks;

