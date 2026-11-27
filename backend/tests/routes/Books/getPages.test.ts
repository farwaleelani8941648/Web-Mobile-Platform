import { describe, it, expect, vi, beforeEach } from 'vitest'
import getPages from '../../../src/routes/Books/getPages.js'
import prisma from '../../../src/lib/prisma.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    page: {
      findMany: vi.fn()
    }
  }
}))

describe('GET /:bookId (getPages)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return all pages for a valid bookId', async () => {
    const mockPages = [
      {
        id: 1,
        index: 1,
        content: 'Start',
        nextLinks: [
          {
            id: 10,
            requiredClasses: [],
            nextPage: { index: 2 }
          }
        ]
      },
      {
        id: 2,
        index: 2,
        content: 'End',
        nextLinks: []
      }
    ]

    vi.mocked(prisma.page.findMany).mockResolvedValue(mockPages as any)

    const req = new Request('http://localhost/1', {
      method: 'GET'
    })

    const res = await getPages.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data).toEqual(mockPages)

    expect(prisma.page.findMany).toHaveBeenCalledWith({
      where: { bookId: 1 },
      include: {
        nextLinks: {
          include: {
            requiredClasses: true,
            nextPage: {
              select: {
                index: true
              }
            }
          }
        }
      },
      orderBy: {
        index: 'asc'
      }
    })
  })

  it('should return 400 if bookId is invalid', async () => {
    const req = new Request('http://localhost/abc', {
      method: 'GET'
    })

    const res = await getPages.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Invalid book ID')
  })

  it('should return 500 on database error', async () => {
    vi.mocked(prisma.page.findMany).mockRejectedValue(new Error('DB connection failed'))

    const req = new Request('http://localhost/1', {
      method: 'GET'
    })

    const res = await getPages.request(req)
    expect(res.status).toBe(500)
    const json = await res.json()
    expect(json.error).toBe('Erreur lors de la récupération des pages.')
  })
})