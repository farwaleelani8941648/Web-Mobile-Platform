import { describe, it, expect, vi, beforeEach } from 'vitest'
import getCollectionBooks from '../../../src/routes/Collection/getCollectionBooks.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    collection: {
      findUnique: vi.fn()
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

describe('GET /:id (getCollectionBooks)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await getCollectionBooks.request('http://localhost/1', {
      method: 'GET'
    })

    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('User not authenticated')
  })

  it('should return 404 if collection is not found', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue(null)

    const res = await getCollectionBooks.request('http://localhost/999', {
      method: 'GET'
    })

    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Collection not found')
  })

  it('should return 403 if editor tries to access another editor collection', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue({
      authorId: 'editor-2',
      books: []
    } as any)

    const res = await getCollectionBooks.request('http://localhost/1', {
      method: 'GET'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return collection books for the owner', async () => {
    const mockCollection = {
      name: 'My Collection',
      authorId: 'editor-1',
      books: [
        {
          id: 101,
          name: 'Book A',
          imageUrl: 'img-url',
          minReadingAge: 5,
          author: { name: 'Author Name' }
        }
      ]
    }

    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue(mockCollection as any)

    const res = await getCollectionBooks.request('http://localhost/1', {
      method: 'GET'
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.data.name).toBe('My Collection')
    expect(data.data.books).toHaveLength(1)
  })

  it('should allow non-editor users to view collection books', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'player' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue({
      authorId: 'editor-1',
      books: [{ id: 1, name: 'Book 1' }]
    } as any)

    const res = await getCollectionBooks.request('http://localhost/1', {
      method: 'GET'
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockRejectedValue(new Error('DB Error'))

    const res = await getCollectionBooks.request('http://localhost/1', {
      method: 'GET'
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})