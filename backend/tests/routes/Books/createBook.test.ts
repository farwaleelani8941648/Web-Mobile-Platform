import { describe, it, expect, vi, beforeEach } from 'vitest'
import createBook from '../../../src/routes/Books/createBook.js'
import { auth } from '../../../src/lib/auth.js'
import prisma from '../../../src/lib/prisma.js'
import * as imageStorage from '../../../src/lib/imageStorage.js'
import * as bookActivity from '../../../src/lib/bookActivity.js'

vi.mock('../../../src/lib/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn()
    }
  }
}))

vi.mock('../../../src/lib/prisma', () => ({
  default: {
    book: {
      create: vi.fn()
    },
    page: {
      create: vi.fn()
    },
    bookEdit: {
      create: vi.fn()
    }
  }
}))

vi.mock('../../../src/lib/imageStorage', () => ({
  uploadImage: vi.fn()
}))

vi.mock('../../../src/lib/bookActivity', () => ({
  recordBookActivity: vi.fn()
}))

describe('POST / (createBook)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should create a book successfully with valid data and image', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'author@test.com',
      role: 'author'
    }
    
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: mockUser } as any)
    vi.mocked(imageStorage.uploadImage).mockResolvedValue('https://supabase.co/image.png')
    
    vi.mocked(prisma.book.create).mockResolvedValue({
      id: 'book-123',
      name: 'My Book',
      minReadingAge: 10,
      authorId: 'user-123',
      imageUrl: 'https://supabase.co/image.png'
    } as any)

    const formData = new FormData()
    formData.append('title', 'My Book')
    formData.append('minAge', '10')
    
    const fileContent = new Uint8Array([137, 80, 78, 71]) 
    const file = new File([fileContent], 'cover.png', { type: 'image/png' })
    formData.append('image', file)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    const res = await createBook.request(req)
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(data.success).toBe(true)
    expect(imageStorage.uploadImage).toHaveBeenCalled()
    expect(prisma.book.create).toHaveBeenCalled()
    
    expect(prisma.page.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        bookId: 'book-123',
        index: 1
      })
    }))
    
    expect(bookActivity.recordBookActivity).toHaveBeenCalled()
  })

  it('should return 403 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const formData = new FormData()
    formData.append('title', 'My Book')
    formData.append('minAge', '10')

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    const res = await createBook.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 403 if user is not an author', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'user@test.com', role: 'user' }
    } as any)

    const formData = new FormData()
    formData.append('title', 'My Book')
    formData.append('minAge', '10')

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    const res = await createBook.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 400 if title is missing', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'author@test.com', role: 'author' }
    } as any)

    const formData = new FormData()
    formData.append('minAge', '10')

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    const res = await createBook.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Book title is required')
  })

  it('should return 400 if minAge is invalid', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'author@test.com', role: 'author' }
    } as any)

    const formData = new FormData()
    formData.append('title', 'My Book')
    formData.append('minAge', '-5')

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    const res = await createBook.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Valid minimum age is required')
  })

  it('should return 400 if image type is not allowed', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'author@test.com', role: 'author' }
    } as any)

    const formData = new FormData()
    formData.append('title', 'My Book')
    formData.append('minAge', '10')
    
    const file = new File(['text content'], 'info.txt', { type: 'text/plain' })
    formData.append('image', file)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    const res = await createBook.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toContain('Invalid image type')
  })

  it('should return 400 if image is too large', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'author@test.com', role: 'author' }
    } as any)

    const formData = new FormData()
    formData.append('title', 'My Book')
    formData.append('minAge', '10')
    
    const largeContent = new Uint8Array(6 * 1024 * 1024)
    const file = new File([largeContent], 'large.png', { type: 'image/png' })
    formData.append('image', file)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: formData
    })

    const res = await createBook.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Image size must be less than 5MB')
  })
})