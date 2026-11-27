import { Hono } from "hono";
import prisma from "../lib/prisma.js";

const getLibrary = new Hono();

getLibrary.get("/", async (c) => {
  try {
    const page = parseInt(c.req.query("page") || "1");
    const limit = 12;
    const skip = (page - 1) * limit;

    const collections = await prisma.collection.findMany({
      where: {
        books: { some: { status: "PUBLISHED" } }
      },
      include: {
        books: {
          where: { status: "PUBLISHED" },
          take: 20,
          include: {
            author: { select: { name: true, email: true } }
          }
        }
      }
    });

    const allBooks = await prisma.book.findMany({
      where: { status: "PUBLISHED" },
      include: {
        author: { select: { name: true, email: true } }
      },
      orderBy: { id: "desc" },
      skip: skip,
      take: limit
    });

    const totalBooks = await prisma.book.count({ where: { status: "PUBLISHED" } });

    return c.json({ 
      collections, 
      allBooks, 
      hasMore: skip + allBooks.length < totalBooks 
    });
  } catch (error) {
    return c.json({ error: "Internal Server Error" }, 500);
  }
});

export default getLibrary;