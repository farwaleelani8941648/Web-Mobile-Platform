import { describe, it, expect, vi, beforeEach } from 'vitest'
import refuseInvite from '../../../src/routes/Author/refuseInvite.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    publishingContract: {
      findUnique: vi.fn(),
      delete: vi.fn()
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

describe('DELETE /:id (refuseInvite)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await refuseInvite.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
  })

  it('should return 404 if contract does not exist', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'author-1' }
    } as any)
    vi.mocked(prisma.publishingContract.findUnique).mockResolvedValue(null)

    const res = await refuseInvite.request('http://localhost/999', {
      method: 'DELETE'
    })

    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Contract not found or unauthorized')
  })

  it('should return 404 if contract belongs to another author', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'author-1' }
    } as any)
    vi.mocked(prisma.publishingContract.findUnique).mockResolvedValue({
      id: '1',
      authorId: 'other-author'
    } as any)

    const res = await refuseInvite.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Contract not found or unauthorized')
  })

  it('should successfully refuse (delete) the invitation', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'author-1' }
    } as any)
    vi.mocked(prisma.publishingContract.findUnique).mockResolvedValue({
      id: '1',
      authorId: 'author-1'
    } as any)
    vi.mocked(prisma.publishingContract.delete).mockResolvedValue({ id: '1' } as any)

    const res = await refuseInvite.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.message).toBe('Invitation refused')
    expect(prisma.publishingContract.delete).toHaveBeenCalledWith({
      where: { id: '1' }
    })
  })

  it('should return 500 on database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'author-1' }
    } as any)
    vi.mocked(prisma.publishingContract.findUnique).mockRejectedValue(new Error('DB Error'))

    const res = await refuseInvite.request('http://localhost/1', {
      method: 'DELETE'
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})