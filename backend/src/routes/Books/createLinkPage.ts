import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { recordBookActivity } from "../../lib/bookActivity.js";
import { auth } from "../../lib/auth.js";

const createLinkPage = new Hono()

createLinkPage.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const { bookId, fromPageId, toPageId, choice, xp, classes } = body
    
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (user?.role !== "author" && user?.role !== "admin") {
        return c.json({ error: "Unauthorized" }, 403);
    }

    if (!bookId || !fromPageId || !toPageId || !choice) {
        return c.json({ error: "bookId, fromPageId, toPageId and choice are required" }, 400);
    }

    const classList = Array.isArray(classes) ? classes : [];

    const newLink = await prisma.pageLink.create({
      data: {
        pageId: Number(fromPageId),
        nextPageId: Number(toPageId),
        choice: String(choice),
        xp: Number(xp) || 0,
        requiredClasses: {
          create: classList.map((className: string) => ({
            className: String(className)
          }))
        }
      },
      include: {
        nextPage: {
          select: {
            index: true
          }
        },
        requiredClasses: true
      }
    })


    return c.json(newLink, 201);

  } catch (error) {
    console.error("Error creating link:", error);
    if ((error as any).code === 'P2002') {
      return c.json({ error: "A link already exists between these two pages" }, 409);
    }
    return c.json({ error: "Internal Server Error" }, 500);
  }
})

export default createLinkPage;