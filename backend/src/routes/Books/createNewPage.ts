import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { recordBookActivity } from "../../lib/bookActivity.js";
import { auth } from "../../lib/auth.js";

const createNewPage = new Hono()

createNewPage.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const { bookId, choice, xp, currentPageId, requiredClasses, index, gameType, gameXP } = body
    
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;
    const userId = user?.id;
    const userEmail = user?.email;
    const bookIdNumber = Number(bookId)

    if (!user || user?.role !== 'author') {
      return c.json({ error: 'Unauthorized' }, 403)
    }

    const book = await prisma.book.findUnique({
      where: { id: bookIdNumber },
    })

    if (!book) {
      return c.json({ error: 'Book does not exist' }, 404)
    }

    const maxIndexPage = await prisma.page.findFirst({
      where: { bookId: bookIdNumber },
      orderBy: { index: 'desc' },
      select: { index: true },
    })

    if(maxIndexPage && currentPageId) {
      const xpNumber = Number(xp)
      
      if (!choice || typeof choice !== 'string' || !choice.trim()) {
        return c.json({ error: 'Choice text cannot be empty' }, 400)
      }

      if (xp === undefined || xp === null) {
        return c.json({ error: 'xp is required' }, 400)
      }

      if (!Number.isInteger(xpNumber)) {
        return c.json({ error: 'xp must be an integer' }, 400)
      }

      if (xpNumber < 0) {
        return c.json({ error: 'xp cannot be negative' }, 400)
      }

      if (requiredClasses && !Array.isArray(requiredClasses)) {
        return c.json({ error: 'requiredClasses must be an array' }, 400)
      }
    }

    if (!userId || !userEmail) {
      return c.json({ error: 'userId and userEmail are required' }, 400)
    }

    if (!bookId || !Number.isInteger(bookIdNumber)) {
      return c.json({ error: 'bookId is required and must be an integer' }, 400)
    }

    let newIndex = index !== undefined 
        ? index 
        : (maxIndexPage ? maxIndexPage.index + 1 : 1)

    const newPage = await prisma.page.create({
      data: {
        content: '',
        index: newIndex,
        bookId: bookIdNumber,
        gameType: gameType || null,
        gameXP: gameXP !== undefined ? Number(gameXP) : null,
      },
      select: {
        id: true,
        index: true,
        bookId: true,
      },
    })

    if (maxIndexPage && currentPageId){
      const xpNumber = Number(xp)
      const classesToInsert = (requiredClasses && requiredClasses.length > 0) 
        ? requiredClasses 
        : ['*'];

      await prisma.pageLink.create({
        data: {
          pageId: currentPageId,
          nextPageId: newPage.id,
          choice: choice.trim(),
          xp: xpNumber,
          requiredClasses: {
            create: classesToInsert.map((className: string) => ({
              className: className
            }))
          }
        },
      })

      await recordBookActivity(
        newPage.bookId,
        `Page ${newPage.index} created from page ${currentPageId} (choice "${choice.trim()}") by ${userEmail} (${userId}).`,
      )
    } else {
        await recordBookActivity(
        newPage.bookId,
        `Page ${newPage.index} created alone by ${userEmail} (${userId}).`,
      )
    }

    return c.json({
      success: true,
      message: 'Page created successfully',
      newPageIndex: newIndex,
      newPageId: newPage.id,
      id: newPage.id,
      index: newIndex
    }, 201)

  } catch (error) {
    console.error('Error creating page:', error)
    return c.json(
      { error: 'Server error while creating page' },
      500
    )
  }
})

export default createNewPage