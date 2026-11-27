import { describe, it, expect, vi, beforeEach } from 'vitest'
import getAllAuthors from '../../../src/routes/Collection/getAllAuthor.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    $transaction: vi.fn(),
    user: {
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

describe('GET / (getAllAuthors)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await getAllAuthors.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('User not authenticated')
  })

  it('should return 403 if user is not an editor', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'author' }
    } as any)

    const res = await getAllAuthors.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return authors with default pagination', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)

    const mockAuthors = [
      {
        id: 'auth-1',
        name: 'Author One',
        email: 'auth1@test.com',
        booksAuthored: [],
        authorContracts: [{ status: 'PENDING' }]
      }
    ]

    vi.mocked(prisma.$transaction).mockResolvedValue([1, mockAuthors])

    const res = await getAllAuthors.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.data[0].status).toBe('PENDING')
    expect(data.meta).toEqual({
      total: 1,
      page: 1,
      totalPages: 1
    })
  })

  it('should handle search and custom pagination', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)

    vi.mocked(prisma.$transaction).mockResolvedValue([0, []])

    const res = await getAllAuthors.request('http://localhost/?page=2&limit=5&search=test', {
      method: 'GET'
    })

    expect(res.status).toBe(200)
    expect(prisma.$transaction).toHaveBeenCalled()
    const data = await res.json()
    expect(data.meta.page).toBe(2)
  })

  it('should map null status when no contract exists', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)

    const mockAuthors = [
      {
        id: 'auth-2',
        name: 'Author Two',
        email: 'auth2@test.com',
        booksAuthored: [],
        authorContracts: []
      }
    ]

    vi.mocked(prisma.$transaction).mockResolvedValue([1, mockAuthors])

    const res = await getAllAuthors.request('http://localhost/', {
      method: 'GET'
    })

    const data = await res.json()
    expect(data.data[0].status).toBeNull()
  })

  it('should return 500 on transaction error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.$transaction).mockRejectedValue(new Error('DB Error'))

    const res = await getAllAuthors.request('http://localhost/', {
      method: 'GET'
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})