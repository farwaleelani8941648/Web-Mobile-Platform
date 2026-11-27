import { describe, it, expect, vi, beforeEach } from 'vitest'
import getAuthorsBook from '../../../src/routes/Books/getAuthorsBook.js'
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
    bookEdit: {
      findMany: vi.fn()
    },
    user: {
      count: vi.fn(),
      findMany: vi.fn()
    },
    $transaction: vi.fn()
  }
}))

describe('GET / (getAuthorsBook)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return a list of authors excluding current user', async () => {
    const mockUser = { id: 'user-me' }
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: mockUser } as any)

    const mockUsers = [
      { id: 'user-1', name: 'Author 1', email: 'a1@test.com' },
      { id: 'user-2', name: 'Author 2', email: 'a2@test.com' }
    ]
    const mockCount = 10

    vi.mocked(prisma.$transaction).mockResolvedValue([mockCount, mockUsers])

    const req = new Request('http://localhost/', {
      method: 'GET'
    })

    const res = await getAuthorsBook.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.users).toEqual(mockUsers)
    expect(data.totalPages).toBe(2) 
    expect(data.currentPage).toBe(1)

    expect(prisma.user.count).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        id: { notIn: ['user-me'] },
        role: 'author'
      })
    }))
  })

  it('should filter authors by search query', async () => {
    const mockUser = { id: 'user-me' }
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: mockUser } as any)
    vi.mocked(prisma.$transaction).mockResolvedValue([0, []])

    const req = new Request('http://localhost/?search=John', {
      method: 'GET'
    })

    await getAuthorsBook.request(req)

    expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        OR: [
            { name: { contains: 'John', mode: 'insensitive' } },
            { email: { contains: 'John', mode: 'insensitive' } }
        ]
      })
    }))
  })

  it('should exclude existing collaborators when bookId is provided', async () => {
    const mockUser = { id: 'user-me' }
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: mockUser } as any)

    vi.mocked(prisma.bookEdit.findMany).mockResolvedValue([
      { userId: 'existing-collab-1' },
      { userId: 'existing-collab-2' }
    ] as any)

    vi.mocked(prisma.$transaction).mockResolvedValue([0, []])

    const req = new Request('http://localhost/?bookId=123', {
      method: 'GET'
    })

    await getAuthorsBook.request(req)

    expect(prisma.bookEdit.findMany).toHaveBeenCalledWith({
      where: { bookId: 123 },
      select: { userId: true }
    })

    expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        id: { 
          notIn: expect.arrayContaining(['user-me', 'existing-collab-1', 'existing-collab-2']) 
        }
      })
    }))
  })

  it('should handle pagination correctly (page 3)', async () => {
    const mockUser = { id: 'user-me' }
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: mockUser } as any)
    vi.mocked(prisma.$transaction).mockResolvedValue([0, []])

    const req = new Request('http://localhost/?page=3', {
      method: 'GET'
    })

    await getAuthorsBook.request(req)

    expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({
      skip: 10,
      take: 5
    }))
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'GET'
    })

    const res = await getAuthorsBook.request(req)
    expect(res.status).toBe(401)
  })
})