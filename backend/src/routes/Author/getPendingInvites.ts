import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getPendingInvites = new Hono();

getPendingInvites.get('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }
    if (user.role !== "author") {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const invites = await prisma.publishingContract.findMany({
      where: {
        authorId: user.id,
        status: "PENDING"
      },
      include: {
        editor: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return c.json({
      success: true,
      data: invites
    });

  } catch (error) {
    console.error("Error fetching invites:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default getPendingInvites;