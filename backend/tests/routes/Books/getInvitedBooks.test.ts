import { describe, it, expect, vi, beforeEach } from 'vitest'
import getInvitedBooks from '../../../src/routes/Books/getInvitedBooks.js'
import { auth } from '../../../src/lib/auth.js'
import prisma from '../../../src/lib/prisma.js'

vi.mock('../../../src/lib/auth.js', () => ({
  auth: {
    api: {
      getSession: vi.fn()
    }
  }
}))

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    book: {
      findMany: vi.fn()
    }
  }
}))

describe('GET / (getInvitedBooks)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return books where user is an editor but not the author', async () => {
    const mockUser = { id: 'user-editor-123' }
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: mockUser } as any)

    const mockInvitedBooks = [
      { 
        id: 1, 
        name: 'Collab Book', 
        authorId: 'other-author', 
        author: { name: 'Other Author' } 
      }
    ]

    vi.mocked(prisma.book.findMany).mockResolvedValue(mockInvitedBooks as any)

    const req = new Request('http://localhost/', {
      method: 'GET'
    })

    const res = await getInvitedBooks.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(mockInvitedBooks)

    // Vérification précise de la logique de filtrage Prisma
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        bookEdits: {
          some: {
            userId: 'user-editor-123'
          }
        },
        authorId: { not: 'user-editor-123' }
      },
      include: {
        author: { select: { name: true } }
      }
    })
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'GET'
    })

    const res = await getInvitedBooks.request(req)
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.error).toBe('Unauthorized')
  })
})