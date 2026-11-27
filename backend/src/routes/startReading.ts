import { Hono } from "hono";
import prisma from "../lib/prisma.js";

const startReading = new Hono();

startReading.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const { userId, bookId, restart = false } = body;

    if (!userId || !bookId) {
      return c.json({ error: "userId et bookId sont requis" }, 400);
    }

    // Vérifier si l'utilisateur a déjà commencé ce livre
    let userReading = await prisma.userReading.findUnique({
      where: {
        userId_bookId: {
          userId: userId,
          bookId: parseInt(bookId),
        },
      },
    });

    let startPageIndex = 1;

    // Si restart = true, forcer la page 1
    if (restart) {
      startPageIndex = 1;
      if (userReading) {
        userReading = await prisma.userReading.update({
          where: {
            userId_bookId: {
              userId: userId,
              bookId: parseInt(bookId),
            },
          },
          data: {
            readingState: 1,
            completed: false,
          },
        });
      } else {
        userReading = await prisma.userReading.create({
          data: {
            userId: userId,
            bookId: parseInt(bookId),
            readingState: 1,
          },
        });
      }
    }
    // Si l'utilisateur a déjà commencé et ne veut pas redémarrer
    else if (userReading) {
      startPageIndex = userReading.readingState || 1;
    }
    // Sinon, créer une nouvelle entrée UserReading
    else {
      userReading = await prisma.userReading.create({
        data: {
          userId: userId,
          bookId: parseInt(bookId),
          readingState: 1,
        },
      });
      startPageIndex = 1;
    }

    // Récupérer la page de départ avec ses liens
    const startPage = await prisma.page.findFirst({
      where: {
        bookId: parseInt(bookId),
        index: startPageIndex,
      },
      include: {
        nextLinks: {
          include: {
            nextPage: true,
          },
        },
      },
    });

    if (!startPage) {
      return c.json({ error: "Page de départ non trouvée" }, 404);
    }

    const result = {
      success: true,
      startPageIndex,
      isResuming: !restart && startPageIndex > 1,
      page: startPage,
    };

    console.log('startReading response:', {
      userId,
      bookId,
      restart,
      startPageIndex,
      isResuming: result.isResuming,
      hadExistingReading: !!userReading,
      readingState: userReading?.readingState
    });

    return c.json(result);
  } catch (error) {
    console.error("Error starting reading:", error);
    return c.json({ error: "Erreur lors du démarrage de la lecture" }, 500);
  }
});

export default startReading;
