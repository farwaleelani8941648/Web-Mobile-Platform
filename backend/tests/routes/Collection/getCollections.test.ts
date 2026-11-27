import { describe, it, expect, vi, beforeEach } from 'vitest'
import getCollections from '../../../src/routes/Collection/getCollections.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    collection: {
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

describe('GET / (getCollections)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await getCollections.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('User not authenticated')
  })

  it('should return 403 if user is not an editor', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'player' }
    } as any)

    const res = await getCollections.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return editor collections successfully', async () => {
    const mockCollections = [
      {
        id: 'coll-1',
        name: 'Collection 1',
        authorId: 'editor-1',
        _count: { books: 5 }
      },
      {
        id: 'coll-2',
        name: 'Collection 2',
        authorId: 'editor-1',
        _count: { books: 2 }
      }
    ]

    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findMany).mockResolvedValue(mockCollections as any)

    const res = await getCollections.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.data).toHaveLength(2)
    expect(prisma.collection.findMany).toHaveBeenCalledWith({
      where: { authorId: 'editor-1' },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { books: true } } }
    })
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findMany).mockRejectedValue(new Error('DB Error'))

    const res = await getCollections.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})