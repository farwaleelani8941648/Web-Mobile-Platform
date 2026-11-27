import { describe, it, expect, vi, beforeEach } from 'vitest'
import deleteCollection from '../../../src/routes/Collection/deleteCollection.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    collection: {
      findUnique: vi.fn(),
      delete: vi.fn()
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

describe('DELETE /:id (deleteCollection)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await deleteCollection.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('User not authenticated')
  })

  it('should return 403 if user is not an editor', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'user' }
    } as any)

    const res = await deleteCollection.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return 404 if collection does not exist', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue(null)

    const res = await deleteCollection.request('http://localhost/999', {
      method: 'DELETE'
    })

    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Collection not found')
  })

  it('should return 403 if user does not own the collection', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue({
      id: '1',
      authorId: 'other-user'
    } as any)

    const res = await deleteCollection.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('You can only delete your own collections')
  })

  it('should successfully delete the collection', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockResolvedValue({
      id: '1',
      authorId: 'user-1'
    } as any)
    vi.mocked(prisma.collection.delete).mockResolvedValue({ id: '1' } as any)

    const res = await deleteCollection.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.message).toBe('Collection deleted successfully')
    expect(prisma.collection.delete).toHaveBeenCalledWith({
      where: { id: '1' }
    })
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.findUnique).mockRejectedValue(new Error('DB Error'))

    const res = await deleteCollection.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})