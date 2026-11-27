import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, cleanup } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import BookReader from '../../../pages/BookReader'

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'test-user-id', email: 'test@example.com', role: 'player' }
  })
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useParams: () => ({ bookId: '1' }),
    useSearchParams: () => [new URLSearchParams({ page: '1' })],
    useNavigate: () => vi.fn()
  }
})

describe('BookReader Component', () => {
  const mockFetch = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('fetch', mockFetch)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('should render loading state initially', () => {
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('active-avatar')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ avatar: null })
        })
      }
      return new Promise(() => {})
    })

    render(
      <BrowserRouter>
        <BookReader />
      </BrowserRouter>
    )

    const spinner = document.querySelector('.animate-spin')
    expect(spinner).toBeInTheDocument()
  })

  it('should display page content when loaded', async () => {
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('active-avatar')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ avatar: null })
        })
      }
      if (url.includes('getNeighboursPages')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            currentPage: {
              id: 1,
              content: 'Test page content',
              index: 1,
              nextLinks: [
                {
                  choice: 'Continue',
                  xp: 10,
                  nextPageId: 2,
                  nextPage: { id: 2, index: 2 },
                  requiredClasses: []
                }
              ],
              gameType: null,
              gameXP: null,
              imageUrl: null
            }
          })
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })

    render(
      <BrowserRouter>
        <BookReader />
      </BrowserRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Test page content')).toBeInTheDocument()
    })
  })

  it('should filter choices based on avatar classes', async () => {
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('active-avatar')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            avatar: {
              id: 1,
              avatarName: 'Test Avatar',
              character: {
                id: 1,
                key: 'MAGE',
                label: 'Mage',
                characterClasses: []
              }
            }
          })
        })
      }
      if (url.includes('getNeighboursPages')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            currentPage: {
              id: 1,
              content: 'Choose your path',
              index: 1,
              nextLinks: [
                {
                  choice: 'Magic Path',
                  xp: 10,
                  nextPageId: 2,
                  nextPage: { id: 2, index: 2 },
                  requiredClasses: [{ className: 'MAGE' }]
                },
                {
                  choice: 'Warrior Path',
                  xp: 10,
                  nextPageId: 3,
                  nextPage: { id: 3, index: 3 },
                  requiredClasses: [{ className: 'WARRIOR' }]
                },
                {
                  choice: 'Standard Path',
                  xp: 5,
                  nextPageId: 4,
                  nextPage: { id: 4, index: 4 },
                  requiredClasses: []
                }
              ],
              gameType: null,
              gameXP: null,
              imageUrl: null
            }
          })
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })

    render(
      <BrowserRouter>
        <BookReader />
      </BrowserRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Magic Path')).toBeInTheDocument()
      expect(screen.getByText('Standard Path')).toBeInTheDocument()
      expect(screen.queryByText('Warrior Path')).not.toBeInTheDocument()
    })
  })

  it('should display game when page has gameType', async () => {
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('active-avatar')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ avatar: null })
        })
      }
      if (url.includes('getNeighboursPages')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            currentPage: {
              id: 1,
              content: 'Play a game!',
              index: 1,
              nextLinks: [],
              gameType: 'snake',
              gameXP: 50,
              imageUrl: null
            }
          })
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })

    render(
      <BrowserRouter>
        <BookReader />
      </BrowserRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Snake - Eat the apples!')).toBeInTheDocument()
    })
  })

  it('should show standard choices when avatar is not loaded', async () => {
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('active-avatar')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ avatar: null })
        })
      }
      if (url.includes('getNeighboursPages')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            currentPage: {
              id: 1,
              content: 'Choose wisely',
              index: 1,
              nextLinks: [
                {
                  choice: 'Restricted Choice',
                  xp: 20,
                  nextPageId: 2,
                  nextPage: { id: 2, index: 2 },
                  requiredClasses: [{ className: 'WARRIOR' }]
                },
                {
                  choice: 'Open Choice',
                  xp: 10,
                  nextPageId: 3,
                  nextPage: { id: 3, index: 3 },
                  requiredClasses: []
                }
              ],
              gameType: null,
              gameXP: null,
              imageUrl: null
            }
          })
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })

    render(
      <BrowserRouter>
        <BookReader />
      </BrowserRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Open Choice')).toBeInTheDocument()
      expect(screen.queryByText('Restricted Choice')).not.toBeInTheDocument()
    })
  })
})
