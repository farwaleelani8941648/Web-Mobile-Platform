import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getCollections = new Hono();

getCollections.get('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }

    if (user.role !== "editor") {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const collections = await prisma.collection.findMany({
      where: {
        authorId: user.id
      },
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        _count: {
          select: { books: true }
        }
      }
    });

    return c.json({
      success: true,
      data: collections
    });

  } catch (error) {
    console.error("Error fetching collections:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default getCollections;