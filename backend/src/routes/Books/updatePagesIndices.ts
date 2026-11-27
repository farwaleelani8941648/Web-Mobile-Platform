import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const updatePagesIndices = new Hono()

updatePagesIndices.put('/', async (c) => {
  try {
    const body = await c.req.json()
    
    if (!Array.isArray(body)) {
        return c.json({ error: "Body must be an array of objects { id, index }" }, 400);
    }

    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (user?.role !== "author" && user?.role !== "admin") {
        return c.json({ error: "Unauthorized" }, 403);
    }

    const updates = body.map((page) => 
        prisma.page.update({
            where: { id: Number(page.id) },
            data: { index: Number(page.index) }
        })
    )

    await prisma.$transaction(updates)

    return c.json({ success: true, count: body.length }, 200);

  } catch (error) {
    console.error("Error updating indices:", error);
    return c.json({ error: "Internal Server Error" }, 500);
  }
})

export default updatePagesIndices;