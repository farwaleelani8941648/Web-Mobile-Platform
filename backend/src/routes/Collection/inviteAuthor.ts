import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const inviteAuthor = new Hono();

inviteAuthor.post('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }

    if (user.role !== "editor") {
      return c.json({ error: 'Only editors can invite authors' }, 403);
    }

    const body = await c.req.json();
    const { authorId } = body;

    if (!authorId) {
      return c.json({ error: 'Author ID is required' }, 400);
    }

    if (user.id === authorId) {
        return c.json({ error: "You cannot invite yourself" }, 400);
    }

    const newContract = await prisma.publishingContract.create({
      data: {
        editorId: user.id,
        authorId: authorId,
      }
    });

    return c.json({
      success: true,
      message: "Invitation sent successfully",
      data: newContract
    });

  } catch (error: any) {
    if (error.code === 'P2002') {
      return c.json({ error: "An invitation or contract already exists with this author" }, 409);
    }

    console.error("Error inviting author:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default inviteAuthor;