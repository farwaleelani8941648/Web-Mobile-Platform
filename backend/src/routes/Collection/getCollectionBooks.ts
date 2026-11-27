import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getCollectionBooks = new Hono();

getCollectionBooks.get('/:id', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;
    const collectionId = c.req.param('id');

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }

    const collection = await prisma.collection.findUnique({
      where: { id: collectionId },
      select: {
        name: true,
        authorId: true,
        books: {
          select: {
            id: true,
            name: true,
            imageUrl: true,
            minReadingAge: true,
            author: {
              select: {
                name: true
              }
            }
          },
          orderBy: {
            name: 'asc'
          }
        }
      }
    });

    if (!collection) {
      return c.json({ error: 'Collection not found' }, 404);
    }

    if (collection.authorId !== user.id && user.role === "editor") {
        return c.json({ error: 'Unauthorized' }, 403);
    }

    return c.json({
      success: true,
      data: collection
    });

  } catch (error) {
    console.error("Error fetching collection books:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default getCollectionBooks;