import { describe, it, expect, vi, beforeEach } from 'vitest'
import updateBookStatus from '../../../src/routes/Books/updateBookStatus.js'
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
      update: vi.fn()
    }
  }
}))

describe('PATCH / (updateBookStatus)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should update book status successfully as author', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.book.update).mockResolvedValue({
      id: 1,
      status: 'PUBLISHED',
      isPlayable: true
    } as any)

    const req = new Request('http://localhost/', {
      method: 'PATCH',
      body: JSON.stringify({
        bookId: 1,
        status: 'PUBLISHED',
        isPlayable: true
      })
    })

    const res = await updateBookStatus.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.status).toBe('PUBLISHED')
    expect(prisma.book.update).toHaveBeenCalledWith({
      where: { 
        id: 1,
        authorId: 'user-123' 
      },
      data: {
        isPlayable: true,
        status: 'PUBLISHED'
      }
    })
  })

  it('should update book status successfully as admin', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'admin-1', role: 'admin' }
    } as any)

    vi.mocked(prisma.book.update).mockResolvedValue({
      id: 1,
      status: 'PUBLISHED'
    } as any)

    const req = new Request('http://localhost/', {
      method: 'PATCH',
      body: JSON.stringify({
        bookId: 1,
        status: 'PUBLISHED'
      })
    })

    const res = await updateBookStatus.request(req)

    expect(res.status).toBe(200)
    expect(prisma.book.update).toHaveBeenCalledWith({
      where: { 
        id: 1,
        authorId: undefined 
      },
      data: {
        isPlayable: undefined,
        status: 'PUBLISHED'
      }
    })
  })

  it('should return 400 if bookId is missing', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    const req = new Request('http://localhost/', {
      method: 'PATCH',
      body: JSON.stringify({
        status: 'PUBLISHED'
      })
    })

    const res = await updateBookStatus.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('bookId is required')
  })

  it('should return 403 if user role is player', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'player' }
    } as any)

    const req = new Request('http://localhost/', {
      method: 'PATCH',
      body: JSON.stringify({ bookId: 1 })
    })

    const res = await updateBookStatus.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 403 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'PATCH',
      body: JSON.stringify({ bookId: 1 })
    })

    const res = await updateBookStatus.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.book.update).mockRejectedValue(new Error('DB Error'))

    const req = new Request('http://localhost/', {
      method: 'PATCH',
      body: JSON.stringify({ bookId: 1 })
    })

    const res = await updateBookStatus.request(req)
    expect(res.status).toBe(500)
  })
})