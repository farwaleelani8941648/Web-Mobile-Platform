import { Hono } from "hono";
import prisma from "../lib/prisma.js";
import { auth } from "../lib/auth.js";

const getLeaderboard = new Hono();

getLeaderboard.get("/", async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Get all avatars sorted by XP descending
    const allAvatars = await prisma.avatar.findMany({
      where: {
        xp: { gte: 0 }, // Only avatars with XP >= 0
      },
      orderBy: {
        xp: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        character: {
          select: {
            id: true,
            key: true,
            label: true,
          },
        },
      },
    });

    // Calculate ranks (handle ties properly)
    const rankedAvatars = allAvatars.map((avatar, index) => {
      let rank = index + 1;
      
      // If this avatar has the same XP as the previous one, use the same rank
      if (index > 0 && allAvatars[index - 1].xp === avatar.xp) {
        // Find the first avatar with this XP value to get the correct rank
        let firstIndex = index;
        while (firstIndex > 0 && allAvatars[firstIndex - 1].xp === avatar.xp) {
          firstIndex--;
        }
        rank = firstIndex + 1;
      }

      return {
        id: avatar.id,
        avatarName: avatar.avatarName,
        xp: avatar.xp,
        userId: avatar.userId,
        userName: avatar.user.name || "Unknown",
        characterName: avatar.character?.label || avatar.avatarName,
        rank: rank,
      };
    });

    // Get top 10
    const top10 = rankedAvatars.slice(0, 10);

    // Get user's active avatar
    const userWithAvatar = await prisma.user.findUnique({
      where: { id: user.id },
      select: { activeAvatarId: true },
    });

    let userAvatar = null;
    if (userWithAvatar?.activeAvatarId) {
      const userAvatarData = rankedAvatars.find(
        (a) => a.id === userWithAvatar.activeAvatarId
      );
      
      if (userAvatarData) {
        userAvatar = userAvatarData;
      }
    }

    // Check if user is in top 10
    const userInTop10 = userAvatar && top10.some((a) => a.id === userAvatar!.id);

    return c.json({
      top10: top10,
      userAvatar: userInTop10 ? null : userAvatar, // Only return if not in top 10
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return c.json({ error: "Failed to fetch leaderboard" }, 500);
  }
});

export default getLeaderboard;

