import { describe, it, expect, vi, beforeEach } from 'vitest'
import getPendingInvites from '../../../src/routes/Author/getPendingInvites.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    publishingContract: {
      findMany: vi.fn()
    }
  }
}))

vi.mock('../../../src/lib/auth.js', () => ({
  auth: {
    api: {
      getSession: vi.fn()
    }
  }
}))

describe('GET / (getPendingInvites)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await getPendingInvites.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('User not authenticated')
  })

  it('should return 403 if user is not an author', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)

    const res = await getPendingInvites.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return pending invites for an author', async () => {
    const mockInvites = [
      {
        id: 'contract-1',
        authorId: 'author-1',
        status: 'PENDING',
        createdAt: new Date(),
        editor: {
          name: 'Editor One',
          email: 'editor1@example.com'
        }
      }
    ]

    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'author-1', role: 'author' }
    } as any)
    vi.mocked(prisma.publishingContract.findMany).mockResolvedValue(mockInvites as any)

    const res = await getPendingInvites.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.data).toHaveLength(1)
    expect(data.data[0].editor.name).toBe('Editor One')
    expect(prisma.publishingContract.findMany).toHaveBeenCalledWith({
      where: {
        authorId: 'author-1',
        status: 'PENDING'
      },
      include: {
        editor: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'author-1', role: 'author' }
    } as any)
    vi.mocked(prisma.publishingContract.findMany).mockRejectedValue(new Error('DB Error'))

    const res = await getPendingInvites.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})