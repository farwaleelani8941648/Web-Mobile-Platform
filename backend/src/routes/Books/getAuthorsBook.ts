import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const getAuthorsBook = new Hono();

getAuthorsBook.get('/', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: 'Unauthorized' }, 401);

  const page = Number(c.req.query('page')) || 1;
  const limit = 5;
  const search = c.req.query('search') || "";
  const bookId = c.req.query('bookId');
  const skip = (page - 1) * limit;

  const excludedIds = [session.user.id];

  if (bookId) {
    const existingCollaborators = await prisma.bookEdit.findMany({
        where: { bookId: Number(bookId) },
        select: { userId: true }
    });
    existingCollaborators.forEach(c => excludedIds.push(c.userId));
  }

  const whereClause = {
    id: { notIn: excludedIds },
    role: 'author',
    OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } }
    ]
  };

  const [count, users] = await prisma.$transaction([
    prisma.user.count({ where: whereClause }),
    prisma.user.findMany({
      where: whereClause,
      skip,
      take: limit,
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' }
    })
  ]);

  return c.json({
    users,
    totalPages: Math.ceil(count / limit),
    currentPage: page
  });
});

export default getAuthorsBook;