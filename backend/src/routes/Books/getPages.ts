import { Hono } from "hono";
import prisma from "../../lib/prisma.js";

const getPages = new Hono();

getPages.get("/:bookId", async (c) => {
  console.log("GET /getPages/:bookId called");
  const bookIdParam = c.req.param("bookId");
  console.log("bookId param:", bookIdParam);
  const bookId = bookIdParam ? Number(bookIdParam) : undefined;
  
  if (!bookId || isNaN(bookId)) {
    return c.json({ error: "Invalid book ID" }, 400);
  }
  
  try {
    const pages = await prisma.page.findMany({
      where: { bookId: bookId },
      include: {
        nextLinks: {
          include: {
            requiredClasses: true,
            nextPage: {
              select: {
                index: true
              }
            }
          }
        }
      },
      orderBy: {
        index: 'asc'
      }
    });
    
    console.log(`Found ${pages.length} pages for book ${bookId}`);
    return c.json(pages);
  } catch (error) {
    console.error("Error fetching pages:", error);
    return c.json({ error: "Erreur lors de la récupération des pages." }, 500);
  }
});

export default getPages;