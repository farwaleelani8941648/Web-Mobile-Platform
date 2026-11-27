import { Hono } from "hono";
import prisma from "../lib/prisma.js";

const getAllBooks = new Hono();

getAllBooks.get("/", async (c) => {
  try {
    const books = await prisma.book.findMany({
      include: {
        author: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
    });
    return c.json(books);
  } catch (error) {
    console.error("Error fetching books:", error);
    return c.json({ error: "Erreur lors de la récupération des livres." }, 500);
  }
});

export default getAllBooks;
