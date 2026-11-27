import { Hono } from "hono";
import prisma from "../lib/prisma.js";

const getUserReadings = new Hono();

getUserReadings.get("/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");

    if (!userId) {
      return c.json({ error: "userId est requis" }, 400);
    }

    const userReadings = await prisma.userReading.findMany({
      where: {
        userId: userId,
        book: {
          is: {
            status: "PUBLISHED",
          },
        },
      },
      include: {
        book: {
          include: {
            author: {
              select: {
                name: true,
                email: true,
              },
            },
            pages: {
              select: {
                index: true,
              },
              orderBy: {
                index: "desc",
              },
              take: 1,
            },
            collections: {
              select: {
                id: true,
                name: true,
                genre: true,
              },
            },
          },
        },
      },
    });

    const readingsWithProgress = userReadings.map((reading) => {
      const firstCollection = reading.book.collections && reading.book.collections.length > 0
        ? reading.book.collections[0]
        : null;

      const maxPageIndex = reading.book.pages.length > 0 ? reading.book.pages[0].index : 1;
      const currentPage = reading.readingState || 1;

      return {
        bookId: reading.bookId,
        bookName: reading.book.name,
        minReadingAge: reading.book.minReadingAge,
        author: reading.book.author,
        currentPage: currentPage,
        totalPages: maxPageIndex,
        completed: reading.completed,
        collection: firstCollection,
      };
    });

    const collectionsMap = new Map();

    readingsWithProgress.forEach((reading) => {
      if (reading.collection) {
        const collectionId = reading.collection.id;
        if (!collectionsMap.has(collectionId)) {
          collectionsMap.set(collectionId, {
            id: reading.collection.id,
            name: reading.collection.name,
            genre: reading.collection.genre,
            readings: [],
          });
        }
        collectionsMap.get(collectionId).readings.push(reading);
      }
    });

    const collections = Array.from(collectionsMap.values());
    const allReadings = readingsWithProgress;

    return c.json({ collections, allReadings });
  } catch (error) {
    console.error("Error fetching user readings:", error);
    return c.json({ error: "Erreur lors de la récupération des lectures" }, 500);
  }
});

export default getUserReadings;
