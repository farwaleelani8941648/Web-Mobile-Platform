import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const saveCollection = new Hono();

saveCollection.post('/:id', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;
    const collectionId = c.req.param('id');
    
    const body = await c.req.json();
    const { bookIds } = body;

    if (!user || user.role !== "editor") {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const collection = await prisma.collection.findUnique({
      where: { id: collectionId },
    });

    if (!collection) {
      return c.json({ error: 'Collection not found' }, 404);
    }

    if (collection.authorId !== user.id) {
        return c.json({ error: 'You are not the owner of this collection' }, 403);
    }

    await prisma.collection.update({
      where: { id: collectionId },
      data: {
        books: {
          set: bookIds.map((id: number) => ({ id }))
        }
      }
    });

    return c.json({
      success: true,
      message: "Collection updated successfully",
      count: bookIds.length
    });

  } catch (error) {
    console.error("Error saving collection:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default saveCollection;