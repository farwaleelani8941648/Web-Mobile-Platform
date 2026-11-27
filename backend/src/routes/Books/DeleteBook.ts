import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const deleteBook = new Hono();

deleteBook.delete("/:bookId", async (c) => {
  try {
    const bookIdParam = c.req.param("bookId");
    const bookId = bookIdParam ? Number(bookIdParam) : undefined;
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    const allowedRoles = ["author", "admin"];
    if (!allowedRoles.includes(user?.role || "")) {
      return c.json({ error: "Unauthorized" }, 403);
    }

    if (!bookId) {
      return c.json({ error: "bookId est requis" }, 400);
    }


    const book = await prisma.book.findUnique({
      where: { id: bookId },
      include: { pages: true },
    });

    if (!book) {
      return c.json({ error: "Book not found" }, 404);
    }

    const pageIds = book.pages.map((page) => page.id);

    if (pageIds.length > 0) {
      await prisma.pageLink.deleteMany({
        where: {
          OR: [
            { pageId: { in: pageIds } },
            { nextPageId: { in: pageIds } },
          ],
        },
      });
    }

    await prisma.page.deleteMany({
      where: { bookId: bookId },
    });

    await prisma.bookEdit.deleteMany({
      where: { bookId: bookId },
    });

    await prisma.bookActivity.deleteMany({
      where: { bookId: bookId },
    });

    await prisma.userReading.deleteMany({
      where: { bookId: bookId },
    });

    const deletedBook = await prisma.book.delete({
      where: { id: bookId },
    });

    return c.json({
      success: true,
      message: "Books and page deleted successfully",
      data: {
        bookId: deletedBook.id,
        title: deletedBook.name,
      },
    }, 200);

  } catch (error) {
    console.error("Error while deleting book and pages : ", error);
    return c.json({ 
      error: "Error while deleting book and pages. Please retry" 
    }, 500);
  }
});

export default deleteBook;