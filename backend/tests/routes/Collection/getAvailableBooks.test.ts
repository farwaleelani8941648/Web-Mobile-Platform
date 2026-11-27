import { describe, it, expect, vi, beforeEach } from 'vitest'
import getAvailableBooks from '../../../src/routes/Collection/getAvailableBooks.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    $transaction: vi.fn(),
    book: {
      count: vi.fn(),
      findMany: vi.fn()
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

describe('GET / (getAvailableBooks)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 403 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await getAvailableBooks.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return 403 if user is not an editor', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'author' }
    } as any)

    const res = await getAvailableBooks.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return available books with default pagination', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)

    const mockBooks = [
      {
        id: 1,
        name: 'Available Book',
        imageUrl: 'http://image.url',
        minReadingAge: 8,
        author: { name: 'John Doe' }
      }
    ]

    vi.mocked(prisma.$transaction).mockResolvedValue([1, mockBooks])

    const res = await getAvailableBooks.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.data).toHaveLength(1)
    expect(data.data[0].name).toBe('Available Book')
    expect(data.meta).toEqual({
      total: 1,
      page: 1,
      totalPages: 1
    })
  })

  it('should correctly apply search filters', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)

    vi.mocked(prisma.$transaction).mockResolvedValue([0, []])

    const res = await getAvailableBooks.request('http://localhost/?search=fantasy&page=2&limit=5', {
      method: 'GET'
    })

    expect(res.status).toBe(200)
    expect(prisma.$transaction).toHaveBeenCalled()
    const data = await res.json()
    expect(data.meta.page).toBe(2)
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.$transaction).mockRejectedValue(new Error('DB Error'))

    const res = await getAvailableBooks.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})