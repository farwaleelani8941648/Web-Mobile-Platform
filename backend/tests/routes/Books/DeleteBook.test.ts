import { describe, it, expect, vi, beforeEach } from 'vitest'
import deleteBook from '../../../src/routes/Books/DeleteBook.js'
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
      findUnique: vi.fn(),
      delete: vi.fn()
    },
    page: {
      deleteMany: vi.fn()
    },
    pageLink: {
      deleteMany: vi.fn()
    },
    bookEdit: {
      deleteMany: vi.fn()
    },
    bookActivity: {
      deleteMany: vi.fn()
    },
    userReading: {
      deleteMany: vi.fn()
    }
  }
}))

describe('DELETE /:bookId (deleteBook)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should delete a book and all related data successfully (author)', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({
      id: 1,
      name: 'Book to Delete',
      pages: [{ id: 10 }, { id: 11 }]
    } as any)

    vi.mocked(prisma.book.delete).mockResolvedValue({
      id: 1,
      name: 'Book to Delete'
    } as any)

    const req = new Request('http://localhost/1', {
      method: 'DELETE'
    })

    const res = await deleteBook.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)

    expect(prisma.pageLink.deleteMany).toHaveBeenCalled()
    expect(prisma.page.deleteMany).toHaveBeenCalledWith({ where: { bookId: 1 } })
    expect(prisma.bookEdit.deleteMany).toHaveBeenCalledWith({ where: { bookId: 1 } })
    expect(prisma.bookActivity.deleteMany).toHaveBeenCalledWith({ where: { bookId: 1 } })
    expect(prisma.userReading.deleteMany).toHaveBeenCalledWith({ where: { bookId: 1 } })
    expect(prisma.book.delete).toHaveBeenCalledWith({ where: { id: 1 } })
  })

  it('should allow admin to delete a book', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'admin-1', role: 'admin' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({
      id: 1,
      name: 'Admin Delete',
      pages: []
    } as any)

    vi.mocked(prisma.book.delete).mockResolvedValue({
      id: 1,
      name: 'Admin Delete'
    } as any)

    const req = new Request('http://localhost/1', {
      method: 'DELETE'
    })

    const res = await deleteBook.request(req)
    expect(res.status).toBe(200)
    expect(prisma.book.delete).toHaveBeenCalled()
  })

  it('should not delete pageLinks if book has no pages', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({
      id: 1,
      pages: [] 
    } as any)

    vi.mocked(prisma.book.delete).mockResolvedValue({ id: 1, name: 'Empty Book' } as any)

    const req = new Request('http://localhost/1', {
      method: 'DELETE'
    })

    await deleteBook.request(req)

    expect(prisma.pageLink.deleteMany).not.toHaveBeenCalled()
    expect(prisma.book.delete).toHaveBeenCalled()
  })

  it('should return 403 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/1', {
      method: 'DELETE'
    })

    const res = await deleteBook.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 403 if user role is player', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'player' }
    } as any)

    const req = new Request('http://localhost/1', {
      method: 'DELETE'
    })

    const res = await deleteBook.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 400 if bookId is invalid', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    const req = new Request('http://localhost/abc', {
      method: 'DELETE'
    })

    const res = await deleteBook.request(req)
    expect(res.status).toBe(400)
  })

  it('should return 404 if book not found', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue(null)

    const req = new Request('http://localhost/999', {
      method: 'DELETE'
    })

    const res = await deleteBook.request(req)
    expect(res.status).toBe(404)
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockRejectedValue(new Error('DB connection failed'))

    const req = new Request('http://localhost/1', {
      method: 'DELETE'
    })

    const res = await deleteBook.request(req)
    expect(res.status).toBe(500)
  })
})