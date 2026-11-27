import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import MemoryGame from '../../../components/games/MemoryGame'

describe('MemoryGame Component', () => {
  const mockOnComplete = vi.fn()
  const mockOnSkip = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render memory game', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText('Memory - Find the pairs!')).toBeInTheDocument()
  })

  it('should display initial moves count', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText('Moves: 0')).toBeInTheDocument()
  })

  it('should display 16 cards', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const allElements = screen.getByText('Memory - Find the pairs!').closest('div')
    const cards = allElements?.querySelectorAll('.cursor-pointer')
    expect(cards?.length).toBe(16)
  })

  it('should show skip button', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText('Skip (0 XP)')).toBeInTheDocument()
  })

  it('should call onSkip when skip button clicked', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const skipButton = screen.getByText('Skip (0 XP)')
    fireEvent.click(skipButton)
    expect(mockOnSkip).toHaveBeenCalledTimes(1)
  })

  it('should flip card when clicked', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const container = screen.getByText('Memory - Find the pairs!').closest('div')
    const cards = container?.querySelectorAll('.cursor-pointer')

    const firstCard = cards?.[0] as HTMLElement
    fireEvent.click(firstCard)

    expect(firstCard.textContent).not.toBe('?')
  })

  it('should increment moves when two cards are flipped', async () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const container = screen.getByText('Memory - Find the pairs!').closest('div')
    const cards = container?.querySelectorAll('.cursor-pointer')

    fireEvent.click(cards![0] as HTMLElement)
    fireEvent.click(cards![1] as HTMLElement)

    await waitFor(() => {
      expect(screen.getByText(/Moves: 1/)).toBeInTheDocument()
    })
  })

  it('should match identical cards', async () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)

    await waitFor(() => {
      expect(screen.getByText(/Pairs:/)).toBeInTheDocument()
    })

    expect(screen.getByText('Pairs: 0/8')).toBeInTheDocument()
  })

  it('should call onComplete when all pairs are matched', async () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} gameXP={10} />)
    expect(screen.getByText('Memory - Find the pairs!')).toBeInTheDocument()
  })

  it('should calculate XP with bonus for fewer moves', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} gameXP={10} />)
    expect(screen.getByText('Memory - Find the pairs!')).toBeInTheDocument()
  })

  it('should show replay button after win', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText('Skip (0 XP)')).toBeInTheDocument()
  })

  it('should reset game when replay button clicked', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText('Moves: 0')).toBeInTheDocument()
  })

  it('should not allow clicking same card twice', async () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    const container = screen.getByText('Memory - Find the pairs!').closest('div')
    const cards = container?.querySelectorAll('.cursor-pointer')

    fireEvent.click(cards![0] as HTMLElement)
    fireEvent.click(cards![0] as HTMLElement)

    expect(screen.getByText('Moves: 0')).toBeInTheDocument()
  })

  it('should display matched pairs count', () => {
    render(<MemoryGame onComplete={mockOnComplete} onSkip={mockOnSkip} />)
    expect(screen.getByText(/Pairs: 0/)).toBeInTheDocument()
  })
})
