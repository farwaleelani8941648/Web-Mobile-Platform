import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { uploadImage } from "../../lib/imageStorage.js"
import { auth } from "../../lib/auth.js";

const createCollection = new Hono()

createCollection.post('/', async (c) => {
  try {
    const body = await c.req.parseBody()
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;
    
    const title = body.title as string
    const minAge = body.minAge as string
    const genre = body.genre as string
    const image = body.image as File | undefined
    
    const userId = user?.id

    if (!userId || !user) {
      return c.json({ error: 'User not authenticated' }, 401)
    }

    if (user.role !== "editor") {
      return c.json({ error: 'Unauthorized' }, 403)
    }

    if (!title || !title.trim()) {
      return c.json({ error: 'Collection title is required' }, 400)
    }

    if (!minAge || isNaN(parseInt(minAge)) || parseInt(minAge) < 0) {
      return c.json({ error: 'Valid minimum age is required' }, 400)
    }

    if (!genre || !genre.trim()) {
      return c.json({ error: 'Genre is required' }, 400)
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
      const filename = `collections/${crypto.randomUUID()}-${image.name}`

      imageUrl = await uploadImage(buffer, filename, image.type)
    }

    const createdCollection = await prisma.collection.create({
      data: {
        name: title,
        minAge: parseInt(minAge),
        genre: genre,
        imageUrl: imageUrl,
        authorId: userId
      }
    })

    return c.json({ 
      success: true,
      message: "Collection created successfully",
      data: createdCollection
    }, 201)

  } catch (error) {
    console.error("Error creating collection:", error)
    return c.json({ error: "Internal server error" }, 500)
  }
})

export default createCollection