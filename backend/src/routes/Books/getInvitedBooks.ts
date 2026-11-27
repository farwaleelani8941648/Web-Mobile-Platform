import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getInvitedBooks = new Hono();

getInvitedBooks.get('/', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: 'Unauthorized' }, 401);

  const invitedBooks = await prisma.book.findMany({
    where: {
      bookEdits: {
        some: {
          userId: session.user.id
        }
      },
      authorId: { not: session.user.id }
    },
    include: {
      author: { select: { name: true } }
    }
  });

  return c.json(invitedBooks);
});

export default getInvitedBooks;