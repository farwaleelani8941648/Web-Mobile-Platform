import { Hono } from 'hono'
import prisma from '../lib/prisma.js'
import { auth } from '../lib/auth.js'

const saveGameScore = new Hono()

saveGameScore.post('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers })
    const user = session?.user

    if (!user) {
      return c.json({ error: 'Non authentifié' }, 401)
    }

    const body = await c.req.json()
    const { pageId, gameType, score, xpEarned } = body

    // Validation
    if (!pageId || !gameType || score === undefined || xpEarned === undefined) {
      return c.json({ error: 'Paramètres manquants' }, 400)
    }

    // Vérifier que la page existe et contient bien un jeu
    const page = await prisma.page.findUnique({
      where: { id: parseInt(pageId) },
      select: { id: true, gameType: true }
    })

    if (!page) {
      return c.json({ error: 'Page introuvable' }, 404)
    }

    if (!page.gameType) {
      return c.json({ error: 'Cette page ne contient pas de mini-jeu' }, 400)
    }

    // Enregistrer le score
    const gameScore = await prisma.gameScore.create({
      data: {
        userId: user.id,
        pageId: parseInt(pageId),
        gameType,
        score: parseInt(score),
        xpEarned: parseInt(xpEarned)
      }
    })

    // Award XP to the user's active avatar
    if (parseInt(xpEarned) > 0) {
      const userWithAvatar = await prisma.user.findUnique({
        where: { id: user.id },
        select: { activeAvatarId: true },
      })

      if (userWithAvatar?.activeAvatarId) {
        await prisma.avatar.update({
          where: { id: userWithAvatar.activeAvatarId },
          data: {
            xp: {
              increment: parseInt(xpEarned),
            },
          },
        })
      }
    }

    return c.json({
      success: true,
      gameScore: {
        id: gameScore.id,
        score: gameScore.score,
        xpEarned: gameScore.xpEarned,
        createdAt: gameScore.createdAt
      }
    })

  } catch (error) {
    console.error('Erreur lors de la sauvegarde du score:', error)
    return c.json({ error: 'Erreur serveur' }, 500)
  }
})

export default saveGameScore
