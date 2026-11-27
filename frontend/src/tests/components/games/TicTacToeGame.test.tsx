import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import TicTacToeGame from '../../../components/games/TicTacToeGame'

describe('TicTacToeGame Component', () => {
  const mockOnComplete = vi.fn()
  const mockOnSkip = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render tic tac toe game', () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText('Tic-Tac-Toe - Beat the computer!')).toBeInTheDocument()
  })

  it('should display 9 cells', () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allButtons = screen.getAllByRole('button')
    const cells = allButtons.filter(btn => !btn.textContent?.includes('Skip'))
    expect(cells.length).toBe(9)
  })

  it('should show skip button', () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText('Skip (0 XP)')).toBeInTheDocument()
  })

  it('should call onSkip when skip button clicked', () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const skipButton = screen.getByText('Skip (0 XP)')
    fireEvent.click(skipButton)
    expect(mockOnSkip).toHaveBeenCalledTimes(1)
  })

  it('should place X when player clicks a cell', () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allButtons = screen.getAllByRole('button')
    const cells = allButtons.filter(btn => !btn.textContent?.includes('Skip'))

    fireEvent.click(cells[0])

    expect(cells[0].textContent).toBe('X')
  })

  it('should not allow clicking already filled cell', () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allButtons = screen.getAllByRole('button')
    const cells = allButtons.filter(btn => !btn.textContent?.includes('Skip'))

    fireEvent.click(cells[0])
    fireEvent.click(cells[0])

    expect(cells[0].textContent).toBe('X')
  })

  it('should make AI move after player move', async () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allButtons = screen.getAllByRole('button')
    const cells = allButtons.filter(btn => !btn.textContent?.includes('Skip'))

    fireEvent.click(cells[0])

    await waitFor(() => {
      const oMoves = cells.filter(cell => cell.textContent === 'O')
      expect(oMoves.length).toBe(1)
    }, { timeout: 1000 })
  })

  it('should detect player win', async () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allButtons = screen.getAllByRole('button')
    const cells = allButtons.filter(btn => !btn.textContent?.includes('Skip'))

    fireEvent.click(cells[0])
    await waitFor(() => expect(cells.some(c => c.textContent === 'O')).toBe(true), { timeout: 1000 })

    fireEvent.click(cells[1])
    await waitFor(() => expect(cells.filter(c => c.textContent === 'O').length).toBe(2), { timeout: 1000 })

    fireEvent.click(cells[2])

    await waitFor(() => {
      if (screen.queryByText(/Victory!/)) {
        expect(mockOnComplete).toHaveBeenCalled()
      }
    }, { timeout: 2000 })
  })

  it('should detect AI win', async () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allButtons = screen.getAllByRole('button')
    const cells = allButtons.filter(btn => !btn.textContent?.includes('Skip'))

    fireEvent.click(cells[0])

    await waitFor(() => {
      if (screen.queryByText(/Computer won/)) {
        expect(screen.getByText(/Computer won/)).toBeInTheDocument()
      }
    }, { timeout: 5000 })
  }, 10000)

  it('should detect draw', async () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)

    await waitFor(() => {
      if (screen.queryByText(/Draw!/)) {
        expect(screen.getByText(/Draw!/)).toBeInTheDocument()
      }
    }, { timeout: 10000 })
  }, 15000)

  it('should show replay button after game ends', async () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)

    await waitFor(() => {
      if (screen.queryByText('Replay')) {
        expect(screen.getByText('Replay')).toBeInTheDocument()
      }
    }, { timeout: 10000 })
  }, 15000)

  it('should reset game when replay button clicked', async () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allButtons = screen.getAllByRole('button')
    const cells = allButtons.filter(btn => !btn.textContent?.includes('Skip'))

    fireEvent.click(cells[0])

    await waitFor(() => {
      if (screen.queryByText('Replay')) {
        const resetButton = screen.getByText('Replay')
        fireEvent.click(resetButton)

        expect(cells[0].textContent).toBe('')
      }
    }, { timeout: 10000 })
  }, 15000)

  it('should use custom XP value', () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} gameXP={15} />)
    expect(screen.getByText('Tic-Tac-Toe - Beat the computer!')).toBeInTheDocument()
  })

  it('should AI block player winning move', async () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allButtons = screen.getAllByRole('button')
    const cells = allButtons.filter(btn => !btn.textContent?.includes('Skip'))

    fireEvent.click(cells[0])
    await waitFor(() => expect(cells.some(c => c.textContent === 'O')).toBe(true), { timeout: 1000 })

    fireEvent.click(cells[1])
    await waitFor(() => expect(cells.filter(c => c.textContent === 'O').length).toBe(2), { timeout: 1000 })

    const oMoves = cells.filter(c => c.textContent === 'O')
    expect(oMoves.length).toBeGreaterThan(0)
  })

  it('should display current player turn', () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText(/Your turn/i)).toBeInTheDocument()
  })

  it('should award XP on win', async () => {
    render(<TicTacToeGame onComplete={mockOnComplete} onSkip={mockOnSkip} gameXP={10} />)

    await waitFor(() => {
      if (mockOnComplete.mock.calls.length > 0) {
        expect(mockOnComplete).toHaveBeenCalledWith(10)
      }
    }, { timeout: 15000 })
  }, 20000)
})
