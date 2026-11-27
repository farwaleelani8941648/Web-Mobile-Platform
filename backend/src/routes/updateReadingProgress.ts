import { Hono } from "hono";
import prisma from "../lib/prisma.js";

const updateReadingProgress = new Hono();

updateReadingProgress.put("/", async (c) => {
  try {
    const body = await c.req.json();
    const { userId, bookId, currentPageIndex, isEndOfStory } = body;

    if (!userId || !bookId || currentPageIndex === undefined) {
      return c.json({ error: "userId, bookId et currentPageIndex sont requis" }, 400);
    }

    // Get the previous reading state to find the PageLink
    const previousReading = await prisma.userReading.findUnique({
      where: {
        userId_bookId: {
          userId: userId,
          bookId: parseInt(bookId),
        },
      },
    });

    const previousPageIndex = previousReading?.readingState;

    // Vérifier si la page actuelle est une page finale (sans liens suivants)
    const currentPage = await prisma.page.findFirst({
      where: {
        bookId: parseInt(bookId),
        index: parseInt(currentPageIndex),
      },
      include: {
        nextLinks: true,
      },
    });

    const isPageFinal = currentPage && currentPage.nextLinks.length === 0;
    const shouldMarkCompleted: boolean = isEndOfStory === true || isPageFinal === true;

    // Award XP if we're advancing from a previous page
    let xpAwarded = 0;
    if (previousPageIndex && previousPageIndex !== parseInt(currentPageIndex)) {
      // Find the previous page
      const previousPage = await prisma.page.findFirst({
        where: {
          bookId: parseInt(bookId),
          index: previousPageIndex,
        },
        include: {
          nextLinks: {
            include: {
              nextPage: {
                select: {
                  id: true,
                  index: true,
                },
              },
            },
          },
        },
      });

      // Find the PageLink that connects previous page to current page
      if (previousPage && currentPage) {
        const chosenLink = previousPage.nextLinks.find(
          (link) => link.nextPage.index === parseInt(currentPageIndex)
        );

        if (chosenLink && chosenLink.xp > 0) {
          xpAwarded = chosenLink.xp;

          // Get user's active avatar
          const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { activeAvatarId: true },
          });

          if (user?.activeAvatarId) {
            // Award XP to the active avatar
            await prisma.avatar.update({
              where: { id: user.activeAvatarId },
              data: {
                xp: {
                  increment: xpAwarded,
                },
              },
            });
          }
        }
      }
    }

    // Mettre à jour la progression de lecture
    const updatedReading = await prisma.userReading.upsert({
      where: {
        userId_bookId: {
          userId: userId,
          bookId: parseInt(bookId),
        },
      },
      update: {
        readingState: parseInt(currentPageIndex),
        completed: shouldMarkCompleted,
      },
      create: {
        userId: userId,
        bookId: parseInt(bookId),
        readingState: parseInt(currentPageIndex),
        completed: shouldMarkCompleted,
      },
    });

    return c.json({
      success: true,
      message: shouldMarkCompleted ? "Livre terminé !" : "Progression sauvegardée",
      readingState: updatedReading.readingState,
      completed: updatedReading.completed,
      xpAwarded: xpAwarded,
    });
  } catch (error) {
    console.error("Error updating reading progress:", error);
    return c.json({ error: "Erreur lors de la sauvegarde de la progression" }, 500);
  }
});

export default updateReadingProgress;
