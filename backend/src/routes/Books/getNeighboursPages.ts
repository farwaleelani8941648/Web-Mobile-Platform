import { Hono } from "hono";
import prisma from "../../lib/prisma.js";

const getNeighboursPages = new Hono();

getNeighboursPages.get("/:bookId/:pageIndex", async (c) => {

  const bookIdParam = c.req.param("bookId");
  const pageIndexParam = c.req.param("pageIndex");
  
  const bookId = bookIdParam ? Number(bookIdParam) : undefined;
  const pageIndex = pageIndexParam ? Number(pageIndexParam) : undefined;

  if (!bookId || !pageIndex) {
    return c.json({ error: "bookId et pageIndex sont requis" }, 400);
  }

  try {
    const currentPage = await prisma.page.findFirst({
      where: {
        bookId: bookId,
        index: pageIndex,
      },
      include: {
        nextLinks: { 
          include: { 
            nextPage: { 
              select: { 
                index: true 
              } 
            },
            requiredClasses: {
              select: {
                className: true
              }
            },
          } 
        },
        prevLinks: { 
          include: { 
            page: {
              select: {
                index: true
              }
            } 
          } 
        },
      },
    });

    if (!currentPage) {
      return c.json({ error: "Page non trouvée" }, 404);
    }

    const allPages = await prisma.page.findMany({
      where: { bookId: bookId },
      orderBy: { index: "asc" },
    });

    return c.json({
      currentPage,
      allPages,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des pages:", error);
    return c.json({ error: "Erreur lors de la récupération des pages." }, 500);
  }
});

export default getNeighboursPages;