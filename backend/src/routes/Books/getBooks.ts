import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getBooks = new Hono();

getBooks.get("/", async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  const user = session?.user;
  const userId = user?.id;
  try {
    const books = await prisma.book.findMany({
      where: { authorId: userId },
    });
    return c.json(books);
  } catch (error) {
    return c.json({ error: "Erreur lors de la récupération des livres." }, 500);
  }
});

export default getBooks;