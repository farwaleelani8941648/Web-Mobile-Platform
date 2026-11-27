import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Hono } from 'hono'
import savePage from '../../../src/routes/Books/savePage.js'
import { auth } from '../../../src/lib/auth.js'
import prisma from '../../../src/lib/prisma.js'
import * as imageStorage from '../../../src/lib/imageStorage.js'
import * as bookActivity from '../../../src/lib/bookActivity.js'

// 1. Mise à jour des mocks pour inclure 'book.update' et 'page.findMany'
vi.mock('../../../src/lib/auth.js', () => ({
  auth: {
    api: {
      getSession: vi.fn()
    }
  }
}))

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    bookEdit: {
      findMany: vi.fn()
    },
    page: {
      update: vi.fn(),
      findMany: vi.fn()
    },
    book: {
      update: vi.fn()
    }
  }
}))

vi.mock('../../../src/lib/imageStorage.js', () => ({
  uploadImage: vi.fn()
}))

vi.mock('../../../src/lib/bookActivity.js', () => ({
  recordBookActivity: vi.fn()
}))

describe('PUT /:pageId (savePage)', () => {
  let testApp: Hono

  beforeEach(() => {
    vi.clearAllMocks()
    testApp = new Hono()
    testApp.route('/books/:bookId/pages', savePage)
  })

  it('should save page and set status to DRAFT_READY if all pages are connected', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'test@test.com', role: 'author' }
    } as any)

    vi.mocked(prisma.bookEdit.findMany).mockResolvedValue([{ userId: 'user-123' }] as any)

    vi.mocked(prisma.page.update).mockResolvedValue({
      id: 10,
      index: 1,
      bookId: 1,
      content: 'Updated content'
    } as any)

    vi.mocked(prisma.page.findMany).mockResolvedValue([
      { 
        id: 10, 
        index: 1,
        nextLinks: [{ nextPageId: 11 }] 
      },
      { 
        id: 11, 
        index: 2, 
        nextLinks: [] 
      }
    ] as any)

    const formData = new FormData()
    formData.append('content', 'Updated content')
    formData.append('userId', 'user-123')
    formData.append('userEmail', 'test@test.com')

    const req = new Request('http://localhost/books/1/pages/10', {
      method: 'PUT',
      body: formData
    })

    const res = await testApp.request(req)
    expect(res.status).toBe(200)

    expect(prisma.book.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { isPlayable: true, status: 'DRAFT_READY' }
    })
  })

  it('should save page and set status to DRAFT if pages are orphaned', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'test@test.com', role: 'author' }
    } as any)

    vi.mocked(prisma.bookEdit.findMany).mockResolvedValue([{ userId: 'user-123' }] as any)

    vi.mocked(prisma.page.update).mockResolvedValue({
      id: 10,
      index: 1,
      bookId: 1,
      content: 'Content'
    } as any)

    vi.mocked(prisma.page.findMany).mockResolvedValue([
      { 
        id: 10, 
        index: 1, 
        nextLinks: []
      },
      { 
        id: 11, 
        index: 2, 
        nextLinks: [] 
      }
    ] as any)

    const formData = new FormData()
    formData.append('content', 'Content')
    formData.append('userId', 'user-123')
    formData.append('userEmail', 'test@test.com')

    const req = new Request('http://localhost/books/1/pages/10', {
      method: 'PUT',
      body: formData
    })

    const res = await testApp.request(req)
    expect(res.status).toBe(200)

    expect(prisma.book.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { isPlayable: false, status: 'DRAFT' }
    })
  })

  it('should upload image and update book status', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.bookEdit.findMany).mockResolvedValue([{ userId: 'user-123' }] as any)
    vi.mocked(imageStorage.uploadImage).mockResolvedValue('https://supa.base/img.png')
    
    vi.mocked(prisma.page.update).mockResolvedValue({
      id: 10,
      bookId: 1,
      imageUrl: 'https://supa.base/img.png'
    } as any)

    vi.mocked(prisma.page.findMany).mockResolvedValue([
      { id: 10, index: 1, nextLinks: [] }
    ] as any)

    const formData = new FormData()
    formData.append('content', '<img src="blob:tmp">')
    formData.append('userId', 'user-123')
    formData.append('userEmail', 'mail')
    const file = new File(['data'], 'test.png', { type: 'image/png' })
    formData.append('image', file)

    const req = new Request('http://localhost/books/1/pages/10', {
      method: 'PUT',
      body: formData
    })

    await testApp.request(req)
    
    expect(imageStorage.uploadImage).toHaveBeenCalled()
    expect(prisma.book.update).toHaveBeenCalled()
  })

  it('should return 403 if user role is not author', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'player' }
    } as any)

    const req = new Request('http://localhost/books/1/pages/10', { method: 'PUT' })
    const res = await testApp.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 400 if content is missing', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: { id: 'u', role: 'author' } } as any)
    vi.mocked(prisma.bookEdit.findMany).mockResolvedValue([{ userId: 'u' }] as any)

    const formData = new FormData()
    formData.append('userId', 'u')
    formData.append('userEmail', 'e')

    const req = new Request('http://localhost/books/1/pages/10', {
      method: 'PUT',
      body: formData
    })

    const res = await testApp.request(req)
    expect(res.status).toBe(400)
  })
})