import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const updateBookStatus = new Hono()

updateBookStatus.patch('/', async (c) => {
  try {
    const body = await c.req.json()
    const { bookId, isPlayable, status } = body
    
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (user?.role !== "author" && user?.role !== "admin") {
        return c.json({ error: "Unauthorized" }, 403);
    }

    if (!bookId) {
        return c.json({ error: "bookId is required" }, 400);
    }

    const updatedBook = await prisma.book.update({
      where: { 
        id: Number(bookId),
        authorId: user.role === "admin" ? undefined : user.id
      },
      data: {
        isPlayable: isPlayable,
        status: status ? String(status) : undefined
      }
    })

    return c.json(updatedBook, 200);

  } catch (error) {
    console.error("Error updating book status:", error);
    return c.json({ error: "Internal Server Error" }, 500);
  }
})

export default updateBookStatus;