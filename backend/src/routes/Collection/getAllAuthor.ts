import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getAllAuthors = new Hono();

getAllAuthors.get('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;
    
    const page = Number(c.req.query('page')) || 1;
    const limit = Number(c.req.query('limit')) || 10;
    const search = c.req.query('search') || "";
    const skip = (page - 1) * limit;

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }

    if (user.role !== "editor") {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const whereClause: any = {
      role: "author",
      authorContracts: {
        none: {
          editorId: user.id,
          status: "ACCEPTED"
        }
      },
      ...(search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      } : {})
    };

    const [totalAuthors, rawAuthors] = await prisma.$transaction([
      prisma.user.count({
        where: whereClause
      }),
      prisma.user.findMany({
        where: whereClause,
        skip: skip,
        take: limit,
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          email: true,
          booksAuthored: {
            select: {
              id: true,
              name: true
            }
          },
          authorContracts: {
            where: {
              editorId: user.id
            },
            select: {
              status: true
            },
            take: 1
          }
        }
      })
    ]);

    const authors = rawAuthors.map(author => ({
      ...author,
      status: author.authorContracts[0]?.status || null,
      authorContracts: undefined 
    }));

    return c.json({
      success: true,
      data: authors,
      meta: {
        total: totalAuthors,
        page: page,
        totalPages: Math.ceil(totalAuthors / limit)
      }
    });

  } catch (error) {
    console.error("Error fetching authors:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default getAllAuthors;