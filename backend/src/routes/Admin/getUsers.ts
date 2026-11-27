import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getUsers = new Hono();

getUsers.get('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }

    if (user.role !== "administrator") {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const users = await prisma.user.findMany({
      where: {
        deleted: false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        suspended: true,
        deleted: true,
        createdAt: true,
        emailVerified: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return c.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

export default getUsers;

