import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getAvailableBooks = new Hono();

getAvailableBooks.get('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    const page = Number(c.req.query('page')) || 1;
    const limit = Number(c.req.query('limit')) || 10;
    const search = c.req.query('search') || "";
    const skip = (page - 1) * limit;

    if (!user || user.role !== "editor") {
      return c.json({ error: 'Unauthorized' }, 403);
    }


    const whereClause: any = {
      OR: [
        {
          author: {
            authorContracts: {
              some: {
                editorId: user.id,
                status: "ACCEPTED"
              }
            }
          }
        },
        {
          authorId: user.id
        }
      ],
      ...(search ? {
        AND: {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { author: { name: { contains: search, mode: 'insensitive' } } }
          ]
        }
      } : {})
    };

    const [totalBooks, books] = await prisma.$transaction([
      prisma.book.count({ where: whereClause }),
      prisma.book.findMany({
        where: whereClause,
        skip: skip,
        take: limit,
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          imageUrl: true,
          minReadingAge: true,
          author: {
            select: { name: true }
          }
        }
      })
    ]);

    return c.json({
      success: true,
      data: books,
      meta: {
        total: totalBooks,
        page: page,
        totalPages: Math.ceil(totalBooks / limit)
      }
    });

  } catch (error) {
    console.error("Error fetching available books:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default getAvailableBooks;