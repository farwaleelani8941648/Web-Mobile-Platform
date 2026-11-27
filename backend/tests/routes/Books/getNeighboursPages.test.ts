import { describe, it, expect, vi, beforeEach } from 'vitest'
import getNeighboursPages from '../../../src/routes/Books/getNeighboursPages.js'
import prisma from '../../../src/lib/prisma.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    page: {
      findFirst: vi.fn(),
      findMany: vi.fn()
    }
  }
}))

describe('GET /:bookId/:pageIndex (getNeighboursPages)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return current page with links and all book pages', async () => {
    const mockCurrentPage = {
      id: 10,
      index: 5,
      bookId: 1,
      content: 'Page Content',
      nextLinks: [
        {
          id: 101,
          nextPage: { index: 6 },
          requiredClasses: [{ className: 'Warrior' }]
        }
      ],
      prevLinks: [
        {
          id: 99,
          page: { index: 4 }
        }
      ]
    }

    const mockAllPages = [
      { id: 1, index: 1 },
      { id: 10, index: 5 },
      { id: 11, index: 6 }
    ]

    vi.mocked(prisma.page.findFirst).mockResolvedValue(mockCurrentPage as any)
    vi.mocked(prisma.page.findMany).mockResolvedValue(mockAllPages as any)

    const req = new Request('http://localhost/1/5', {
      method: 'GET'
    })

    const res = await getNeighboursPages.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.currentPage).toEqual(mockCurrentPage)
    expect(data.allPages).toEqual(mockAllPages)

    expect(prisma.page.findFirst).toHaveBeenCalledWith({
      where: {
        bookId: 1,
        index: 5
      },
      include: {
        nextLinks: {
          include: {
            nextPage: {
              select: { index: true }
            },
            requiredClasses: {
              select: { className: true }
            }
          }
        },
        prevLinks: {
          include: {
            page: {
              select: { index: true }
            }
          }
        }
      }
    })

    expect(prisma.page.findMany).toHaveBeenCalledWith({
      where: { bookId: 1 },
      orderBy: { index: 'asc' }
    })
  })

  it('should return 400 if parameters are invalid numbers', async () => {
    const req = new Request('http://localhost/abc/xyz', {
      method: 'GET'
    })

    const res = await getNeighboursPages.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('bookId et pageIndex sont requis')
  })

  it('should return 404 if page is not found', async () => {
    vi.mocked(prisma.page.findFirst).mockResolvedValue(null)

    const req = new Request('http://localhost/1/999', {
      method: 'GET'
    })

    const res = await getNeighboursPages.request(req)
    expect(res.status).toBe(404)
    const json = await res.json()
    expect(json.error).toBe('Page non trouvée')
  })

  it('should return 500 on database error', async () => {
    vi.mocked(prisma.page.findFirst).mockRejectedValue(new Error('DB Error'))

    const req = new Request('http://localhost/1/5', {
      method: 'GET'
    })

    const res = await getNeighboursPages.request(req)
    expect(res.status).toBe(500)
    const json = await res.json()
    expect(json.error).toBe('Erreur lors de la récupération des pages.')
  })
})