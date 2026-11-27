import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const deleteUser = new Hono();

deleteUser.delete('/:userId', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }

    if (user.role !== "administrator") {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const userId = c.req.param('userId');

    // Prevent deleting yourself
    if (userId === user.id) {
      return c.json({ error: 'Cannot delete yourself' }, 400);
    }

    // Soft delete: mark as deleted
    const deletedUser = await prisma.user.update({
      where: { id: userId },
      data: { 
        deleted: true,
        suspended: true, // Also suspend when deleting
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
    });

    // Delete all sessions
    await prisma.session.deleteMany({
      where: { userId },
    });

    return c.json({ success: true, user: deletedUser });
  } catch (error) {
    console.error('Error deleting user:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

export default deleteUser;

