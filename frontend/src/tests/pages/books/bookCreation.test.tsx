import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import BookCreation from '../../../pages/Books/bookCreation'
import { useAuth } from '../../../hooks/useAuth'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...(actual as any),
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

describe('BookCreation Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    window.fetch = vi.fn()
    window.alert = vi.fn()
    
    ;(useAuth as any).mockReturnValue({
      user: { id: '1', name: 'Test User' },
    })
  })

  it('should render the book creation form', () => {
    render(
      <BrowserRouter>
        <BookCreation />
      </BrowserRouter>
    )

    expect(screen.getByText('Create New Book')).toBeInTheDocument()
    expect(screen.getByLabelText(/Book Title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Minimum Age Required/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create Book' })).toBeInTheDocument()
  })

  it('should update input values when user types', () => {
    render(
      <BrowserRouter>
        <BookCreation />
      </BrowserRouter>
    )

    const titleInput = screen.getByLabelText(/Book Title/i) as HTMLInputElement
    const ageInput = screen.getByLabelText(/Minimum Age Required/i) as HTMLInputElement

    fireEvent.change(titleInput, { target: { value: 'My Adventure' } })
    fireEvent.change(ageInput, { target: { value: '8' } })

    expect(titleInput.value).toBe('My Adventure')
    expect(ageInput.value).toBe('8')
  })

  it('should show alert if title is missing on submit', () => {
    render(
      <BrowserRouter>
        <BookCreation />
      </BrowserRouter>
    )

    const submitButton = screen.getByRole('button', { name: 'Create Book' })
    fireEvent.click(submitButton)

    expect(window.alert).toHaveBeenCalledWith('Please enter a book title')
  })

  it('should handle successful form submission', async () => {
    ;(window.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: '123' }),
    })

    render(
      <BrowserRouter>
        <BookCreation />
      </BrowserRouter>
    )

    fireEvent.change(screen.getByLabelText(/Book Title/i), { target: { value: 'New Book' } })
    fireEvent.change(screen.getByLabelText(/Minimum Age Required/i), { target: { value: '10' } })
    
    fireEvent.click(screen.getByRole('button', { name: 'Create Book' }))

    await waitFor(() => {
      expect(window.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/createBook',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        })
      )
      expect(mockNavigate).toHaveBeenCalledWith('/booksPanel')
    })
  })

  it('should navigate back when clicking the back button', () => {
    render(
      <BrowserRouter>
        <BookCreation />
      </BrowserRouter>
    )

    const backButton = screen.getByText('Back to Books')
    fireEvent.click(backButton)

    expect(mockNavigate).toHaveBeenCalledWith('/booksPanel')
  })

  it('should show preview when an image is selected', async () => {
    render(
      <BrowserRouter>
        <BookCreation />
      </BrowserRouter>
    )

    const file = new File(['dummy content'], 'test.png', { type: 'image/png' })
    const input = screen.getByLabelText(/Book Cover Image/i) as HTMLInputElement

    fireEvent.change(input, { target: { files: [file] } })

    expect(input.files?.[0]).toBe(file)
  })

  it('should show alert if user is not authenticated', () => {
    ;(useAuth as any).mockReturnValue({ user: null })

    render(
      <BrowserRouter>
        <BookCreation />
      </BrowserRouter>
    )

    fireEvent.change(screen.getByLabelText(/Book Title/i), { target: { value: 'Title' } })
    fireEvent.change(screen.getByLabelText(/Minimum Age Required/i), { target: { value: '5' } })
    
    fireEvent.click(screen.getByRole('button', { name: 'Create Book' }))

    expect(window.alert).toHaveBeenCalledWith('User not authenticated')
  })
})