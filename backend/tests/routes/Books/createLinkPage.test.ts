import { describe, it, expect, vi, beforeEach } from 'vitest'
import createLinkPage from '../../../src/routes/Books/createLinkPage.js'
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
    pageLink: {
      create: vi.fn()
    }
  }
}))

describe('POST / (createLinkPage)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should create a link successfully with valid data', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    const mockCreatedLink = {
      id: 1,
      pageId: 10,
      nextPageId: 11,
      choice: 'Go Left',
      xp: 0,
      requiredClasses: []
    }

    vi.mocked(prisma.pageLink.create).mockResolvedValue(mockCreatedLink as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        fromPageId: 10,
        toPageId: 11,
        choice: 'Go Left'
      })
    })

    const res = await createLinkPage.request(req)
    const data = await res.json()

    expect(res.status).toBe(201)
    expect(data).toEqual(mockCreatedLink)
    expect(prisma.pageLink.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        pageId: 10,
        nextPageId: 11,
        choice: 'Go Left'
      })
    }))
  })

  it('should create a link with xp and required classes', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'admin' }
    } as any)

    vi.mocked(prisma.pageLink.create).mockResolvedValue({ id: 2 } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        fromPageId: 10,
        toPageId: 12,
        choice: 'Fight',
        xp: 50,
        classes: ['Warrior', 'Mage']
      })
    })

    const res = await createLinkPage.request(req)
    expect(res.status).toBe(201)

    expect(prisma.pageLink.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        xp: 50,
        requiredClasses: {
          create: [
            { className: 'Warrior' },
            { className: 'Mage' }
          ]
        }
      })
    }))
  })

  it('should return 403 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        fromPageId: 1,
        toPageId: 2,
        choice: 'Test'
      })
    })

    const res = await createLinkPage.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 403 if user role is player', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'player' }
    } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        fromPageId: 1,
        toPageId: 2,
        choice: 'Test'
      })
    })

    const res = await createLinkPage.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 400 if required fields are missing', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        toPageId: 2,
        choice: 'Test'
      })
    })

    const res = await createLinkPage.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toContain('required')
  })

  it('should return 409 if link already exists', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    const error = new Error('Unique constraint failed')
    ;(error as any).code = 'P2002'
    vi.mocked(prisma.pageLink.create).mockRejectedValue(error)

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        fromPageId: 1,
        toPageId: 2,
        choice: 'Duplicate'
      })
    })

    const res = await createLinkPage.request(req)
    expect(res.status).toBe(409)
    const json = await res.json()
    expect(json.error).toBe('A link already exists between these two pages')
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.pageLink.create).mockRejectedValue(new Error('DB Error'))

    const req = new Request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({
        bookId: 1,
        fromPageId: 1,
        toPageId: 2,
        choice: 'Error'
      })
    })

    const res = await createLinkPage.request(req)
    expect(res.status).toBe(500)
  })
})