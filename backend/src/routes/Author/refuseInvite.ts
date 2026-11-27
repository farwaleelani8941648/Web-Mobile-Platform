import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const refuseInvite = new Hono();

refuseInvite.delete('/:id', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;
    const contractId = c.req.param('id');

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const contract = await prisma.publishingContract.findUnique({
        where: { id: contractId }
    });

    if (!contract || contract.authorId !== user.id) {
        return c.json({ error: 'Contract not found or unauthorized' }, 404);
    }

    await prisma.publishingContract.delete({
      where: { id: contractId }
    });

    return c.json({ success: true, message: "Invitation refused" });

  } catch (error) {
    console.error("Error refusing invite:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default refuseInvite;