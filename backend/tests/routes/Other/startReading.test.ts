import { describe, it, expect, vi, beforeEach } from 'vitest'
import startReading from '../../../src/routes/startReading.js'
import prisma from '../../../src/lib/prisma.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    userReading: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn()
    },
    page: {
      findFirst: vi.fn()
    }
  }
}))

describe('POST /startReading', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 400 if userId is missing', async () => {
    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId: 1 })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBe('userId et bookId sont requis')
  })

  it('should return 400 if bookId is missing', async () => {
    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-123' })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(400)
    expect(data.error).toBe('userId et bookId sont requis')
  })

  it('should create new reading and start at page 1 for first time user', async () => {
    vi.mocked(prisma.userReading.findUnique).mockResolvedValue(null)

    const mockUserReading = {
      userId: 'user-123',
      bookId: 1,
      readingState: 1,
      completed: false
    }

    vi.mocked(prisma.userReading.create).mockResolvedValue(mockUserReading as any)

    const mockPage = {
      id: 1,
      bookId: 1,
      index: 1,
      content: 'Page content',
      nextLinks: []
    }

    vi.mocked(prisma.page.findFirst).mockResolvedValue(mockPage as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-123', bookId: 1 })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.startPageIndex).toBe(1)
    expect(data.isResuming).toBe(false)
    expect(data.page).toEqual(mockPage)
    expect(prisma.userReading.create).toHaveBeenCalledWith({
      data: {
        userId: 'user-123',
        bookId: 1,
        readingState: 1
      }
    })
  })

  it('should resume reading from saved page for existing user', async () => {
    const mockUserReading = {
      userId: 'user-123',
      bookId: 1,
      readingState: 5,
      completed: false
    }

    vi.mocked(prisma.userReading.findUnique).mockResolvedValue(mockUserReading as any)

    const mockPage = {
      id: 5,
      bookId: 1,
      index: 5,
      content: 'Page 5 content',
      nextLinks: []
    }

    vi.mocked(prisma.page.findFirst).mockResolvedValue(mockPage as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-123', bookId: 1 })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.startPageIndex).toBe(5)
    expect(data.isResuming).toBe(true)
    expect(data.page.index).toBe(5)
  })

  it('should restart from page 1 when restart is true for existing user', async () => {
    const mockUserReading = {
      userId: 'user-123',
      bookId: 1,
      readingState: 5,
      completed: true
    }

    vi.mocked(prisma.userReading.findUnique).mockResolvedValue(mockUserReading as any)

    const updatedUserReading = {
      userId: 'user-123',
      bookId: 1,
      readingState: 1,
      completed: false
    }

    vi.mocked(prisma.userReading.update).mockResolvedValue(updatedUserReading as any)

    const mockPage = {
      id: 1,
      bookId: 1,
      index: 1,
      content: 'Page 1 content',
      nextLinks: []
    }

    vi.mocked(prisma.page.findFirst).mockResolvedValue(mockPage as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-123', bookId: 1, restart: true })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.startPageIndex).toBe(1)
    expect(data.isResuming).toBe(false)
    expect(prisma.userReading.update).toHaveBeenCalledWith({
      where: {
        userId_bookId: {
          userId: 'user-123',
          bookId: 1
        }
      },
      data: {
        readingState: 1,
        completed: false
      }
    })
  })

  it('should create new reading when restart is true for new user', async () => {
    vi.mocked(prisma.userReading.findUnique).mockResolvedValue(null)

    const mockUserReading = {
      userId: 'user-123',
      bookId: 1,
      readingState: 1,
      completed: false
    }

    vi.mocked(prisma.userReading.create).mockResolvedValue(mockUserReading as any)

    const mockPage = {
      id: 1,
      bookId: 1,
      index: 1,
      content: 'Page content',
      nextLinks: []
    }

    vi.mocked(prisma.page.findFirst).mockResolvedValue(mockPage as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-123', bookId: 1, restart: true })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.startPageIndex).toBe(1)
    expect(data.isResuming).toBe(false)
  })

  it('should return 404 if start page is not found', async () => {
    vi.mocked(prisma.userReading.findUnique).mockResolvedValue(null)

    const mockUserReading = {
      userId: 'user-123',
      bookId: 1,
      readingState: 1,
      completed: false
    }

    vi.mocked(prisma.userReading.create).mockResolvedValue(mockUserReading as any)
    vi.mocked(prisma.page.findFirst).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-123', bookId: 1 })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(404)
    expect(data.error).toBe('Page de départ non trouvée')
  })

  it('should return 500 on database error', async () => {
    vi.mocked(prisma.userReading.findUnique).mockRejectedValue(new Error('DB Error'))

    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-123', bookId: 1 })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(500)
    expect(data.error).toBe('Erreur lors du démarrage de la lecture')
  })

  it('should include page with nextLinks', async () => {
    vi.mocked(prisma.userReading.findUnique).mockResolvedValue(null)

    const mockUserReading = {
      userId: 'user-123',
      bookId: 1,
      readingState: 1,
      completed: false
    }

    vi.mocked(prisma.userReading.create).mockResolvedValue(mockUserReading as any)

    const mockPage = {
      id: 1,
      bookId: 1,
      index: 1,
      content: 'Page content',
      nextLinks: [
        {
          id: 1,
          fromPageId: 1,
          toPageId: 2,
          nextPage: { id: 2, index: 2, content: 'Next page' }
        }
      ]
    }

    vi.mocked(prisma.page.findFirst).mockResolvedValue(mockPage as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-123', bookId: 1 })
    })

    const res = await startReading.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.page.nextLinks).toHaveLength(1)
    expect(prisma.page.findFirst).toHaveBeenCalledWith({
      where: {
        bookId: 1,
        index: 1
      },
      include: {
        nextLinks: {
          include: {
            nextPage: true
          }
        }
      }
    })
  })
})
