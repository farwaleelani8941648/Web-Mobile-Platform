import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const deleteCollection = new Hono();

deleteCollection.delete('/:id', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;
    const collectionId = c.req.param('id');

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }

    if (user.role !== "editor") {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const collection = await prisma.collection.findUnique({
      where: { id: collectionId },
    });

    if (!collection) {
      return c.json({ error: 'Collection not found' }, 404);
    }

    if (collection.authorId !== user.id) {
        return c.json({ error: 'You can only delete your own collections' }, 403);
    }

    await prisma.collection.delete({
      where: { id: collectionId },
    });

    return c.json({
      success: true,
      message: "Collection deleted successfully",
      id: collectionId
    });

  } catch (error) {
    console.error("Error deleting collection:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default deleteCollection;