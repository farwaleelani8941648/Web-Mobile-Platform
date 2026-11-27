import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const inviteAuthorBook = new Hono();

inviteAuthorBook.post('/', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: 'Unauthorized' }, 401);

  const { bookId, userId } = await c.req.json();

  try {
    const book = await prisma.book.findUnique({ where: { id: Number(bookId) } });
    if (!book || book.authorId !== session.user.id) {
        return c.json({ error: "You can only invite people to your own books" }, 403);
    }

    await prisma.bookEdit.create({
      data: {
        bookId: Number(bookId),
        userId: userId
      }
    });

    return c.json({ success: true });
  } catch (error) {

    return c.json({ error: "Author already invited or error occurred" }, 400);
  }
});

export default inviteAuthorBook;