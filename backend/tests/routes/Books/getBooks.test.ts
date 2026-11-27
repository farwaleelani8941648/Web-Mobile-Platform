import { describe, it, expect, vi, beforeEach } from 'vitest'
import getBooks from '../../../src/routes/Books/getBooks.js'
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

describe('GET / (getBooks)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return a list of books for the authenticated user', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123' }
    } as any)

    const mockBooks = [
      { id: 1, title: 'Book 1', authorId: 'user-123' },
      { id: 2, title: 'Book 2', authorId: 'user-123' }
    ]

    vi.mocked(prisma.book.findMany).mockResolvedValue(mockBooks as any)

    const req = new Request('http://localhost/', {
      method: 'GET'
    })

    const res = await getBooks.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(mockBooks)
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: { authorId: 'user-123' }
    })
  })

  it('should return an empty array if user has no books', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123' }
    } as any)

    vi.mocked(prisma.book.findMany).mockResolvedValue([])

    const req = new Request('http://localhost/', {
      method: 'GET'
    })

    const res = await getBooks.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual([])
  })

  it('should call prisma with undefined authorId if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)
    vi.mocked(prisma.book.findMany).mockResolvedValue([])

    const req = new Request('http://localhost/', {
      method: 'GET'
    })

    const res = await getBooks.request(req)
    expect(res.status).toBe(200)
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: { authorId: undefined }
    })
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123' }
    } as any)

    vi.mocked(prisma.book.findMany).mockRejectedValue(new Error('DB Error'))

    const req = new Request('http://localhost/', {
      method: 'GET'
    })

    const res = await getBooks.request(req)
    const json = await res.json()

    expect(res.status).toBe(500)
    expect(json.error).toBe('Erreur lors de la récupération des livres.')
  })
})