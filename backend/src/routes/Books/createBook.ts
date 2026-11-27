import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { uploadImage } from "../../lib/imageStorage.js"
import { recordBookActivity } from "../../lib/bookActivity.js";
import { auth } from "../../lib/auth.js";

const createBook = new Hono()

createBook.post('/', async (c) => {
  try {
    const body = await c.req.parseBody()
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;
    const title = body.title as string
    const minAge = body.minAge as string
    const image = body.image as File | undefined
    const userId = user?.id
    const userEmail = user?.email

    if (user?.role !== "author") {
      return c.json({ error: 'Unauthorized' }, 403)
    }
    if (!userId) {
      return c.json({ error: 'User not authenticated' }, 401)
    }

    if (!userEmail) {
      return c.json({ error: 'User email is required' }, 400)
    }

    if (!title || !title.trim()) {
      return c.json({ error: 'Book title is required' }, 400)
    }

    if (!minAge || isNaN(parseInt(minAge)) || parseInt(minAge) < 0) {
      return c.json({ error: 'Valid minimum age is required' }, 400)
    }

    let imageUrl: string | null = null

    if (image) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
      if (!allowedTypes.includes(image.type)) {
        return c.json({ error: 'Invalid image type. Only JPEG, PNG and WebP are allowed' }, 400)
      }
      
      const maxSize = 5 * 1024 * 1024
      if (image.size > maxSize) {
        return c.json({ error: 'Image size must be less than 5MB' }, 400)
      }

      const buffer = Buffer.from(await image.arrayBuffer())
      const filename = `books/${crypto.randomUUID()}-${image.name}`

      imageUrl = await uploadImage(buffer, filename, image.type)
    }

    const createdBook = await prisma.book.create({
      data: {
        name: title,
        minReadingAge: parseInt(minAge),
        authorId: userId,
        imageUrl: imageUrl
      }
    })

    await prisma.page.create({
      data: {
        bookId: createdBook.id,
        index: 1,
        content: ""
      }
    })

    await prisma.bookEdit.create({
      data: {
        bookId: createdBook.id,
        userId: userId
      }
    })

    await recordBookActivity(
      createdBook.id,
      `Book "${title}" created by ${userEmail} (${userId}).`,
    )

    return c.json({ 
      success: true,
      message: "Book created successfully",
      data: {
        bookId: createdBook.id,
        title,
        minAge: parseInt(minAge),
        imageUrl
      }
    }, 201)

  } catch (error) {
    console.error("Error creating book:", error)
    return c.json({ error: "Internal server error" }, 500)
  }
})

export default createBook