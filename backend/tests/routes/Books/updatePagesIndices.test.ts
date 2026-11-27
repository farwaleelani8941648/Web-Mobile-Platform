import { describe, it, expect, vi, beforeEach } from 'vitest'
import updatePagesIndices from '../../../src/routes/Books/updatePagesIndices.js'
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
      update: vi.fn()
    },
    $transaction: vi.fn()
  }
}))

describe('PUT / (updatePagesIndices)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should update page indices successfully (author)', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.page.update).mockReturnValue({} as any)
    vi.mocked(prisma.$transaction).mockResolvedValue([{}, {}] as any)

    const req = new Request('http://localhost/', {
      method: 'PUT',
      body: JSON.stringify([
        { id: 1, index: 10 },
        { id: 2, index: 20 }
      ])
    })

    const res = await updatePagesIndices.request(req)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.count).toBe(2)
    
    expect(prisma.page.update).toHaveBeenCalledTimes(2)
    expect(prisma.$transaction).toHaveBeenCalled()
  })

  it('should allow admin to update indices', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'admin-1', role: 'admin' }
    } as any)

    vi.mocked(prisma.page.update).mockReturnValue({} as any)
    vi.mocked(prisma.$transaction).mockResolvedValue([] as any)

    const req = new Request('http://localhost/', {
      method: 'PUT',
      body: JSON.stringify([{ id: 1, index: 1 }])
    })

    const res = await updatePagesIndices.request(req)
    expect(res.status).toBe(200)
  })

  it('should return 400 if body is not an array', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    const req = new Request('http://localhost/', {
      method: 'PUT',
      body: JSON.stringify({ id: 1, index: 1 }) 
    })

    const res = await updatePagesIndices.request(req)
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Body must be an array of objects { id, index }')
  })

  it('should return 403 if user is not authorized', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'player' }
    } as any)

    const req = new Request('http://localhost/', {
      method: 'PUT',
      body: JSON.stringify([])
    })

    const res = await updatePagesIndices.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 403 if not logged in', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const req = new Request('http://localhost/', {
      method: 'PUT',
      body: JSON.stringify([])
    })

    const res = await updatePagesIndices.request(req)
    expect(res.status).toBe(403)
  })

  it('should return 500 on database error during transaction', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-123', role: 'author' }
    } as any)

    vi.mocked(prisma.page.update).mockReturnValue({} as any)
    vi.mocked(prisma.$transaction).mockRejectedValue(new Error('Transaction failed'))

    const req = new Request('http://localhost/', {
      method: 'PUT',
      body: JSON.stringify([{ id: 1, index: 1 }])
    })

    const res = await updatePagesIndices.request(req)
    expect(res.status).toBe(500)
  })
})