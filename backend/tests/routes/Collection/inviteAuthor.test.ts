import { describe, it, expect, vi, beforeEach } from 'vitest'
import inviteAuthor from '../../../src/routes/Collection/inviteAuthor.js'
import prisma from '../../../src/lib/prisma.js'
import { auth } from '../../../src/lib/auth.js'

vi.mock('../../../src/lib/prisma.js', () => ({
  default: {
    publishingContract: {
      create: vi.fn()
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

describe('POST / (inviteAuthor)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if user is not authenticated', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null)

    const res = await inviteAuthor.request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ authorId: 'author-1' })
    })

    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('User not authenticated')
  })

  it('should return 403 if user is not an editor', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'user-1', role: 'author' }
    } as any)

    const res = await inviteAuthor.request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ authorId: 'author-1' })
    })

    expect(res.status).toBe(403)
    const data = await res.json()
    expect(data.error).toBe('Only editors can invite authors')
  })

  it('should return 400 if authorId is missing', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)

    const res = await inviteAuthor.request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({})
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Author ID is required')
  })

  it('should return 400 if user tries to invite themselves', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)

    const res = await inviteAuthor.request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ authorId: 'editor-1' })
    })

    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('You cannot invite yourself')
  })

  it('should successfully send an invitation', async () => {
    const mockContract = {
      id: 'contract-1',
      editorId: 'editor-1',
      authorId: 'author-1'
    }

    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.publishingContract.create).mockResolvedValue(mockContract as any)

    const res = await inviteAuthor.request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ authorId: 'author-1' })
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(data.data).toEqual(mockContract)
    expect(prisma.publishingContract.create).toHaveBeenCalledWith({
      data: {
        editorId: 'editor-1',
        authorId: 'author-1'
      }
    })
  })

  it('should return 409 if invitation already exists (P2002 error)', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    
    const prismaError = new Error('Unique constraint failed')
    // @ts-ignore
    prismaError.code = 'P2002'
    vi.mocked(prisma.publishingContract.create).mockRejectedValue(prismaError)

    const res = await inviteAuthor.request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ authorId: 'author-1' })
    })

    expect(res.status).toBe(409)
    const data = await res.json()
    expect(data.error).toBe('An invitation or contract already exists with this author')
  })

  it('should return 500 on unexpected database error', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: 'editor-1', role: 'editor' }
    } as any)
    vi.mocked(prisma.publishingContract.create).mockRejectedValue(new Error('DB Error'))

    const res = await inviteAuthor.request('http://localhost/', {
      method: 'POST',
      body: JSON.stringify({ authorId: 'author-1' })
    })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('Internal server error')
  })
})