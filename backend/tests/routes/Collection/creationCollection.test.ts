import { describe, it, expect, vi, beforeEach } from 'vitest'
import createCollection from '../../../src/routes/Collection/creationCollection.js'
import prisma from '../../../src/lib/prisma.js'
import { uploadImage } from '../../../src/lib/imageStorage.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    collection: {
      create: vi.fn()
    }
  }
}))

vi.mock('../../../src/lib/imageStorage.js', () => ({
  uploadImage: vi.fn()
}))

vi.mock('../../../src/lib/auth.js', () => ({
  auth: {
    api: {
      getSession: vi.fn()
    }
  }
}))

describe('POST / (createCollection)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await createCollection.request('http://localhost/', {
      method: 'POST'
    })

    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('User not authenticated')
  })

  it('should return 403 if user is not an editor', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'user' }
    } as any)

    const res = await createCollection.request('http://localhost/', {
      method: 'POST'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return 400 if title is missing', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)

    const formData = new FormData()
    formData.append('minAge', '10')
    formData.append('genre', 'Fantasy')

    const res = await createCollection.request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Collection title is required')
  })

  it('should return 400 if minAge is invalid', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)

    const formData = new FormData()
    formData.append('title', 'Collection 1')
    formData.append('minAge', '-5')
    formData.append('genre', 'Fantasy')

    const res = await createCollection.request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Valid minimum age is required')
  })

  it('should return 400 if genre is missing', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)

    const formData = new FormData()
    formData.append('title', 'Collection 1')
    formData.append('minAge', '10')

    const res = await createCollection.request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Genre is required')
  })

  it('should return 400 if image type is invalid', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)

    const formData = new FormData()
    formData.append('title', 'Collection 1')
    formData.append('minAge', '10')
    formData.append('genre', 'Fantasy')
    const blob = new Blob(['dummy'], { type: 'application/pdf' })
    formData.append('image', blob, 'test.pdf')

    const res = await createCollection.request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Invalid image type. Only JPEG, PNG and WebP are allowed')
  })

  it('should return 400 if image is too large', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)

    const formData = new FormData()
    formData.append('title', 'Collection 1')
    formData.append('minAge', '10')
    formData.append('genre', 'Fantasy')
    const largeBlob = new Blob([new Uint8Array(6 * 1024 * 1024)], { type: 'image/jpeg' })
    formData.append('image', largeBlob, 'large.jpg')

    const res = await createCollection.request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Image size must be less than 5MB')
  })

  it('should successfully create collection without image', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.create).mockResolvedValue({
      id: 1,
      name: 'Collection 1',
      minAge: 10,
      genre: 'Fantasy',
      imageUrl: null,
      authorId: 'user-1'
    } as any)

    const formData = new FormData()
    formData.append('title', 'Collection 1')
    formData.append('minAge', '10')
    formData.append('genre', 'Fantasy')

    const res = await createCollection.request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(prisma.collection.create).toHaveBeenCalledWith({
      data: {
        name: 'Collection 1',
        minAge: 10,
        genre: 'Fantasy',
        imageUrl: null,
        authorId: 'user-1'
      }
    })
  })

  it('should successfully create collection with image', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(uploadImage).mockResolvedValue('http://image.url')
    vi.mocked(prisma.collection.create).mockResolvedValue({
      id: 1,
      name: 'Collection 1',
      minAge: 10,
      genre: 'Fantasy',
      imageUrl: 'http://image.url',
      authorId: 'user-1'
    } as any)

    const formData = new FormData()
    formData.append('title', 'Collection 1')
    formData.append('minAge', '10')
    formData.append('genre', 'Fantasy')
    const blob = new Blob(['dummy'], { type: 'image/jpeg' })
    formData.append('image', blob, 'test.jpg')

    const res = await createCollection.request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(uploadImage).toHaveBeenCalled()
    expect(prisma.collection.create).toHaveBeenCalledWith({
      data: {
        name: 'Collection 1',
        minAge: 10,
        genre: 'Fantasy',
        imageUrl: 'http://image.url',
        authorId: 'user-1'
      }
    })
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.collection.create).mockRejectedValue(new Error('DB Error'))

    const formData = new FormData()
    formData.append('title', 'Collection 1')
    formData.append('minAge', '10')
    formData.append('genre', 'Fantasy')

    const res = await createCollection.request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})