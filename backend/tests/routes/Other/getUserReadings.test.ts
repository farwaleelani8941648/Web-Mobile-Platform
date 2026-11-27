import { describe, it, expect, vi, beforeEach } from 'vitest'
import getUserReadings from '../../../src/routes/getUserReadings.js'
import prisma from '../../../src/lib/prisma.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    userReading: {
      findMany: vi.fn()
    }
  }
}))

describe('GET /getUserReadings/:userId', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return empty collections and readings for user with no readings', async () => {
    vi.mocked(prisma.userReading.findMany).mockResolvedValue([])

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.collections).toEqual([])
    expect(data.allReadings).toEqual([])
  })

  it('should return user readings', async () => {
    const mockUserReadings = [
      {
        bookId: 1,
        readingState: 5,
        completed: false,
        book: {
          name: 'Book 1',
          minReadingAge: 10,
          status: 'PUBLISHED',
          author: {
            name: 'Author 1',
            email: 'author1@example.com'
          },
          pages: [{ index: 10 }],
          collections: [
            {
              id: 1,
              name: 'Collection 1',
              genre: 'Fantasy'
            }
          ]
        }
      }
    ]

    vi.mocked(prisma.userReading.findMany).mockResolvedValue(mockUserReadings as any)

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.allReadings).toHaveLength(1)
    expect(data.allReadings[0]).toEqual({
      bookId: 1,
      bookName: 'Book 1',
      minReadingAge: 10,
      author: {
        name: 'Author 1',
        email: 'author1@example.com'
      },
      currentPage: 5,
      totalPages: 10,
      completed: false,
      collection: {
        id: 1,
        name: 'Collection 1',
        genre: 'Fantasy'
      }
    })
  })

  it('should show correct state for completed books', async () => {
    const mockUserReadings = [
      {
        bookId: 1,
        readingState: 10,
        completed: true,
        book: {
          name: 'Completed Book',
          minReadingAge: 12,
          status: 'PUBLISHED',
          author: {
            name: 'Author 1',
            email: 'author1@example.com'
          },
          pages: [{ index: 10 }],
          collections: [
            {
              id: 1,
              name: 'Collection 1',
              genre: 'Adventure'
            }
          ]
        }
      }
    ]

    vi.mocked(prisma.userReading.findMany).mockResolvedValue(mockUserReadings as any)

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.allReadings[0].completed).toBe(true)
    expect(data.allReadings[0].currentPage).toBe(10)
    expect(data.allReadings[0].totalPages).toBe(10)
  })

  it('should organize readings by collections', async () => {
    const mockUserReadings = [
      {
        bookId: 1,
        readingState: 5,
        completed: false,
        book: {
          name: 'Book 1',
          minReadingAge: 10,
          status: 'PUBLISHED',
          author: { name: 'Author 1', email: 'author1@example.com' },
          pages: [{ index: 10 }],
          collections: [{ id: 1, name: 'Fantasy Collection', genre: 'Fantasy' }]
        }
      },
      {
        bookId: 2,
        readingState: 3,
        completed: false,
        book: {
          name: 'Book 2',
          minReadingAge: 8,
          status: 'PUBLISHED',
          author: { name: 'Author 2', email: 'author2@example.com' },
          pages: [{ index: 8 }],
          collections: [{ id: 1, name: 'Fantasy Collection', genre: 'Fantasy' }]
        }
      },
      {
        bookId: 3,
        readingState: 2,
        completed: false,
        book: {
          name: 'Book 3',
          minReadingAge: 12,
          status: 'PUBLISHED',
          author: { name: 'Author 3', email: 'author3@example.com' },
          pages: [{ index: 6 }],
          collections: [{ id: 2, name: 'Adventure Collection', genre: 'Adventure' }]
        }
      }
    ]

    vi.mocked(prisma.userReading.findMany).mockResolvedValue(mockUserReadings as any)

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.collections).toHaveLength(2)

    const fantasyCollection = data.collections.find((c: any) => c.id === 1)
    expect(fantasyCollection.name).toBe('Fantasy Collection')
    expect(fantasyCollection.readings).toHaveLength(2)

    const adventureCollection = data.collections.find((c: any) => c.id === 2)
    expect(adventureCollection.name).toBe('Adventure Collection')
    expect(adventureCollection.readings).toHaveLength(1)
  })

  it('should filter only PUBLISHED books', async () => {
    vi.mocked(prisma.userReading.findMany).mockResolvedValue([])

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    await getUserReadings.request(req)

    expect(prisma.userReading.findMany).toHaveBeenCalledWith({
      where: {
        userId: 'user-123',
        book: {
          is: {
            status: 'PUBLISHED'
          }
        }
      },
      include: expect.any(Object)
    })
  })

  it('should handle books without collections', async () => {
    const mockUserReadings = [
      {
        bookId: 1,
        readingState: 5,
        completed: false,
        book: {
          name: 'Book 1',
          minReadingAge: 10,
          status: 'PUBLISHED',
          author: { name: 'Author 1', email: 'author1@example.com' },
          pages: [{ index: 10 }],
          collections: []
        }
      }
    ]

    vi.mocked(prisma.userReading.findMany).mockResolvedValue(mockUserReadings as any)

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.allReadings[0].collection).toBeNull()
    expect(data.collections).toHaveLength(0)
  })

  it('should handle books with no pages', async () => {
    const mockUserReadings = [
      {
        bookId: 1,
        readingState: 1,
        completed: false,
        book: {
          name: 'Empty Book',
          minReadingAge: 10,
          status: 'PUBLISHED',
          author: { name: 'Author', email: 'author@example.com' },
          pages: [],
          collections: []
        }
      }
    ]

    vi.mocked(prisma.userReading.findMany).mockResolvedValue(mockUserReadings as any)

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.allReadings[0].totalPages).toBe(1)
  })

  it('should return 500 on database error', async () => {
    vi.mocked(prisma.userReading.findMany).mockRejectedValue(new Error('DB Error'))

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(res.status).toBe(500)
    expect(data.error).toBe('Erreur lors de la récupération des lectures')
  })

  it('should include author information in readings', async () => {
    const mockUserReadings = [
      {
        bookId: 1,
        readingState: 5,
        completed: false,
        book: {
          name: 'Book 1',
          minReadingAge: 10,
          status: 'PUBLISHED',
          author: {
            name: 'John Doe',
            email: 'john@example.com'
          },
          pages: [{ index: 10 }],
          collections: []
        }
      }
    ]

    vi.mocked(prisma.userReading.findMany).mockResolvedValue(mockUserReadings as any)

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(data.allReadings[0].author).toEqual({
      name: 'John Doe',
      email: 'john@example.com'
    })
  })

  it('should return only first collection when book has multiple collections', async () => {
    const mockUserReadings = [
      {
        bookId: 1,
        readingState: 5,
        completed: false,
        book: {
          name: 'Book 1',
          minReadingAge: 10,
          status: 'PUBLISHED',
          author: { name: 'Author', email: 'author@example.com' },
          pages: [{ index: 10 }],
          collections: [
            { id: 1, name: 'Collection 1', genre: 'Fantasy' },
            { id: 2, name: 'Collection 2', genre: 'Adventure' }
          ]
        }
      }
    ]

    vi.mocked(prisma.userReading.findMany).mockResolvedValue(mockUserReadings as any)

    const req = new Request('http://localhost/user-123', {
      method: 'GET'
    })

    const res = await getUserReadings.request(req)
    const data = await res.json()

    expect(data.allReadings[0].collection).toEqual({
      id: 1,
      name: 'Collection 1',
      genre: 'Fantasy'
    })
  })
})