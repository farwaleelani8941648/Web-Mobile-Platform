import { describe, it, expect, vi, beforeEach } from 'vitest'
import createNewPage from '../../../src/routes/Books/createNewPage.js'
import { auth } from '../../../src/lib/auth.js'
import prisma from '../../../src/lib/prisma.js'
import * as bookActivity from '../../../src/lib/bookActivity.js'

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
    page: {
      findFirst: vi.fn(),
      create: vi.fn()
    },
    pageLink: {
      create: vi.fn()
    }
  }
}))

vi.mock('../../../src/lib/bookActivity.js', () => ({
  recordBookActivity: vi.fn()
}))

describe('POST / (createNewPage)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should create a standalone page successfully (first page)', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'author@test.com', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({ id: 1 } as any)
    vi.mocked(prisma.page.findFirst).mockResolvedValue(null)
    
    vi.mocked(prisma.page.create).mockResolvedValue({
      id: 100,
      index: 1,
      bookId: 1
    } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1
      })
    })

    const res = await createNewPage.request(req)
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(data.newPageIndex).toBe(1)
    expect(prisma.page.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        index: 1,
        bookId: 1
      })
    }))
    expect(prisma.pageLink.create).not.toHaveBeenCalled()
    expect(bookActivity.recordBookActivity).toHaveBeenCalled()
  })

  it('should create a linked page with choice and xp', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'author@test.com', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({ id: 1 } as any)
    vi.mocked(prisma.page.findFirst).mockResolvedValue({ index: 5 } as any)
    
    vi.mocked(prisma.page.create).mockResolvedValue({
      id: 101,
      index: 6,
      bookId: 1
    } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        currentPageId: 50,
        choice: 'Go forward',
        xp: 10,
        requiredClasses: ['Warrior']
      })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(201)

    expect(prisma.pageLink.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        pageId: 50,
        nextPageId: 101,
        choice: 'Go forward',
        xp: 10,
        requiredClasses: {
          create: [{ className: 'Warrior' }]
        }
      })
    }))
  })

  it('should return 403 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ bookId: 1 })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 403 if user is not an author', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'player' }
    } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ bookId: 1 })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 404 if book does not exist', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ bookId: 999 })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(404)
  })

  it('should return 400 if linked page is missing choice', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'a@a.com', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({ id: 1 } as any)
    vi.mocked(prisma.page.findFirst).mockResolvedValue({ index: 1 } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        currentPageId: 50,
        xp: 10
        // Missing choice
      })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Choice text cannot be empty')
  })

  it('should return 400 if linked page is missing xp', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'a@a.com', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({ id: 1 } as any)
    vi.mocked(prisma.page.findFirst).mockResolvedValue({ index: 1 } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        currentPageId: 50,
        choice: 'Choice'
        // Missing xp
      })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('xp is required')
  })

  it('should return 400 if xp is negative', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'a@a.com', role: 'author' }
    } as any)

    vi.mocked(prisma.book.findUnique).mockResolvedValue({ id: 1 } as any)
    vi.mocked(prisma.page.findFirst).mockResolvedValue({ index: 1 } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        currentPageId: 50,
        choice: 'Choice',
        xp: -5
      })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('xp cannot be negative')
  })

  it('should return 400 if bookId is missing', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'a@a.com', role: 'author' }
    } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        // Missing bookId
      })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(400)
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', email: 'a@a.com', role: 'author' }
    } as any)
    
    vi.mocked(prisma.book.findUnique).mockRejectedValue(new Error('DB Error'))

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ bookId: 1 })
    })

    const res = await createNewPage.request(req)
    expect(res.status).toBe(500)
  })
})