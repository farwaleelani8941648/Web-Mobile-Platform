import { describe, it, expect, vi, beforeEach } from 'vitest'
import inviteAuthorBook from '../../../src/routes/Books/inviteAuthorBook.js'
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
      findUnique: vi.fn()
    },
    bookEdit: {
      create: vi.fn()
    }
  }
}))

describe('POST / (inviteAuthorBook)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should invite an author successfully if user owns the book', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'owner-123' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({
      id: 1,
      authorId: 'owner-123'
    } as any)

    vi.mocked(prisma.bookEdit.create).mockResolvedValue({ id: 100 } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        userId: 'invited-user-456'
      })
    })

    const res = await inviteAuthorBook.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(prisma.bookEdit.create).toHaveBeenCalledWith({
      data: {
        bookId: 1,
        userId: 'invited-user-456'
      }
    })
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ bookId: 1, userId: 'user-2' })
    })

    const res = await inviteAuthorBook.request(req)
    expect(res.status).toBe(401)
  })

  it('should return 403 if user is not the book owner', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'hacker-123' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({
      id: 1,
      authorId: 'real-owner-999'
    } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ bookId: 1, userId: 'friend' })
    })

    const res = await inviteAuthorBook.request(req)
    expect(res.status).toBe(403)
    const json = await res.json()
    expect(json.error).toBe('You can only invite people to your own books')
  })

  it('should return 403 if book does not exist', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'owner-123' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ bookId: 999, userId: 'friend' })
    })

    const res = await inviteAuthorBook.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 400 if invitation fails (e.g. already invited)', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'owner-123' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({
      id: 1,
      authorId: 'owner-123'
    } as any)

    vi.mocked(prisma.bookEdit.create).mockRejectedValue(new Error('Unique constraint failed'))

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ bookId: 1, userId: 'already-invited' })
    })

    const res = await inviteAuthorBook.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Author already invited or error occurred')
  })
})