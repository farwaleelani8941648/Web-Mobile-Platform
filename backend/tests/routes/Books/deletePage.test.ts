import { describe, it, expect, vi, beforeEach } from 'vitest'
import deletePage from '../../../src/routes/Books/deletePage.js'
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
    page: {
      findUnique: vi.fn(),
      delete: vi.fn()
    },
    pageLink: {
      deleteMany: vi.fn()
    }
  }
}))

describe('DELETE /:pageId (deletePage)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should delete a page successfully (author)', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.page.findUnique).mockResolvedValue({ id: 10 } as any)
    vi.mocked(prisma.page.delete).mockResolvedValue({ id: 10 } as any)

    const req = new Request('http://localhost/10', {
      method: 'DELETE'
    })

    const res = await deletePage.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(prisma.pageLink.deleteMany).toHaveBeenCalledWith({ where: { pageId: 10 } })
    expect(prisma.page.delete).toHaveBeenCalledWith({ where: { id: 10 } })
  })

  it('should delete a page successfully (admin)', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'admin-1', role: 'admin' }
    } as any)

    vi.mocked(prisma.page.findUnique).mockResolvedValue({ id: 10 } as any)

    const req = new Request('http://localhost/10', {
      method: 'DELETE'
    })

    const res = await deletePage.request(req)
    expect(res.status).toBe(200)
    expect(prisma.page.delete).toHaveBeenCalled()
  })

  it('should return 403 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/10', {
      method: 'DELETE'
    })

    const res = await deletePage.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 403 if user role is player', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'player' }
    } as any)

    const req = new Request('http://localhost/10', {
      method: 'DELETE'
    })

    const res = await deletePage.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 400 if pageId is invalid', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    const req = new Request('http://localhost/abc', {
      method: 'DELETE'
    })

    const res = await deletePage.request(req)
    expect(res.status).toBe(400)
  })

  it('should return 404 if page not found', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.page.findUnique).mockResolvedValue(null)

    const req = new Request('http://localhost/999', {
      method: 'DELETE'
    })

    const res = await deletePage.request(req)
    expect(res.status).toBe(404)
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.page.findUnique).mockRejectedValue(new Error('DB Error'))

    const req = new Request('http://localhost/10', {
      method: 'DELETE'
    })

    const res = await deletePage.request(req)
    expect(res.status).toBe(500)
  })
})