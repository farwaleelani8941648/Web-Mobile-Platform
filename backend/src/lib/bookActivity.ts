import prisma from "./prisma.js";

export const recordBookActivity = async (
  bookId: number,
  log: string,
): Promise<void> => {
  if (!bookId || !log) {
    return;
  }

  try {
    await prisma.bookActivity.create({
      data: {
        bookId,
        log,
      },
    });
  } catch (error) {
    console.error("Failed to record book activity:", error);
  }
};

