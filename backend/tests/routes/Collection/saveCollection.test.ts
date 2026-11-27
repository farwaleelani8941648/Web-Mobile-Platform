import { describe, it, expect, vi, beforeEach } from 'vitest'
import saveCollection from '../../../src/routes/Collection/saveCollection.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    collection: {
      findUnique: vi.fn(),
      update: vi.fn()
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

describe('POST /:id (saveCollection)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 403 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await saveCollection.request('http://localhost/1', {
      method: 'POST',
      body: JSON.stringify({ bookIds: [1, 2] })
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return 403 if user is not an editor', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'author' }
    } as any)

    const res = await saveCollection.request('http://localhost/1', {
      method: 'POST',
      body: JSON.stringify({ bookIds: [1, 2] })
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return 404 if collection is not found', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue(null)

    const res = await saveCollection.request('http://localhost/999', {
      method: 'POST',
      body: JSON.stringify({ bookIds: [1, 2] })
    })

    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Collection not found')
  })

  it('should return 403 if user is not the owner of the collection', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue({
      id: '1',
      authorId: 'other-editor'
    } as any)

    const res = await saveCollection.request('http://localhost/1', {
      method: 'POST',
      body: JSON.stringify({ bookIds: [1, 2] })
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('You are not the owner of this collection')
  })

  it('should successfully update collection books', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue({
      id: '1',
      authorId: 'editor-1'
    } as any)
    vi.mocked(prisma.collection.update).mockResolvedValue({ id: '1' } as any)

    const bookIds = [10, 20]
    const res = await saveCollection.request('http://localhost/1', {
      method: 'POST',
      body: JSON.stringify({ bookIds })
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.count).toBe(2)
    expect(prisma.collection.update).toHaveBeenCalledWith({
      where: { id: '1' },
      data: {
        books: {
          set: [{ id: 10 }, { id: 20 }]
        }
      }
    })
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockRejectedValue(new Error('DB Error'))

    const res = await saveCollection.request('http://localhost/1', {
      method: 'POST',
      body: JSON.stringify({ bookIds: [1] })
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})