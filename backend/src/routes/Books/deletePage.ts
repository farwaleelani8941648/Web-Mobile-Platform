import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const deletePage = new Hono();

deletePage.delete("/:pageId", async (c) => {
    try {
        const pageIdParam = c.req.param("pageId");
        const pageId = pageIdParam ? Number(pageIdParam) : undefined;
        const session = await auth.api.getSession({ headers: c.req.raw.headers });
        const user = session?.user;

        if (user?.role !== "author" && user?.role !== "admin") {
            return c.json({ error: "Unauthorized" }, 403);
        }
        if (!pageId) {
            return c.json({ error: "pageId required" }, 400);
        }
        const page = await prisma.page.findUnique({
            where: { id: pageId },
        });
        if (!page) {
            return c.json({ error: "Page not found" }, 404);
        }
        await prisma.pageLink.deleteMany({
            where: { pageId: pageId },
        })
        await prisma.page.delete({
            where: { id: pageId },
        });
        return c.json({
            success: true,
            message: "Page deleted successfully",
        }, 200);
    } catch (error) {
        console.error("Error deleting page:", error);
        return c.json({ error: "Internal Server Error" }, 500);
    }
})

export default deletePage;