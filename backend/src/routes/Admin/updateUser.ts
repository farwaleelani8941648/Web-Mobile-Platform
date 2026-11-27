import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const updateUser = new Hono();

updateUser.patch('/:userId', async (c) => {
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
    const body = await c.req.json();
    const { role, suspended } = body;

    // Prevent modifying yourself
    if (userId === user.id) {
      return c.json({ error: 'Cannot modify yourself' }, 400);
    }

    // Build update data object
    const updateData: { role?: string; suspended?: boolean } = {};

    // Validate and add role if provided
    if (role !== undefined) {
      const validRoles = ['player', 'author', 'editor', 'administrator'];
      if (!validRoles.includes(role)) {
        return c.json({ error: 'Invalid role. Must be one of: player, author, editor, administrator' }, 400);
      }
      updateData.role = role;
    }

    // Validate and add suspended if provided
    if (suspended !== undefined) {
      if (typeof suspended !== 'boolean') {
        return c.json({ error: 'Suspended must be a boolean' }, 400);
      }
      updateData.suspended = suspended;
    }

    // Check if at least one field is provided
    if (Object.keys(updateData).length === 0) {
      return c.json({ error: 'At least one field (role or suspended) must be provided' }, 400);
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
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

    // If suspending, also invalidate all sessions
    if (suspended === true) {
      await prisma.session.deleteMany({
        where: { userId },
      });
    }

    return c.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('Error updating user:', error);
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

export default updateUser;

