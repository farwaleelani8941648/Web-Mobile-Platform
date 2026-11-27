import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach, type Mock } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import BooksList from '../../../pages/BooksList';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../../components/ActiveAvatarBadge', () => ({
  default: () => <div data-testid="avatar-badge">Badge</div>,
}));

class MockIntersectionObserver {
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
}
vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

describe('BooksList Component', () => {
  const mockFetch = vi.fn();

  const libraryData = {
    collections: [
      { 
        id: 'c1', 
        name: 'Epic Tales', 
        genre: 'Fantasy', 
        books: [{ id: 101, name: 'Dragon Quest', author: { name: 'Author A' }, minReadingAge: 10 }] 
      }
    ],
    allBooks: [
      { id: 201, name: 'Space Journey', author: { name: 'Author B' }, minReadingAge: 12 }
    ],
    hasMore: false
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    (useAuth as Mock).mockReturnValue({ user: { id: 'u1', name: 'Player One' } });

    mockFetch.mockImplementation((url) => {
      if (url.toString().includes('/getLibrary')) {
        return Promise.resolve({
          ok: true,
          json: async () => libraryData,
        });
      }
      if (url.toString().includes('/startReading')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ isResuming: false, startPageIndex: 1 })
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('affiche la liste des livres et collections après le chargement', async () => {
    render(<MemoryRouter><BooksList /></MemoryRouter>);
    expect(await screen.findByText(/Epic Tales/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Dragon Quest/i)[0]).toBeInTheDocument();
  });

  it('filtre les livres lors d une recherche', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BooksList /></MemoryRouter>);
    await screen.findByText(/Epic Tales/i);
    const searchInput = screen.getByPlaceholderText(/Search books/i);
    await user.type(searchInput, 'Space');
    expect(screen.queryByText(/Epic Tales/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/Space Journey/i)[0]).toBeInTheDocument();
  });

  it('ouvre la modale de reprise si une lecture est en cours', async () => {
    const user = userEvent.setup();
    mockFetch.mockImplementation((url) => {
      if (url.toString().includes('/getLibrary')) return Promise.resolve({ ok: true, json: async () => libraryData });
      if (url.toString().includes('/startReading')) return Promise.resolve({ ok: true, json: async () => ({ isResuming: true, startPageIndex: 5 }) });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });
    render(<MemoryRouter><BooksList /></MemoryRouter>);
    await screen.findByText(/Epic Tales/i);
    const targetBook = screen.getAllByText(/Dragon Quest/i)[0];
    await user.click(targetBook);
    expect(await screen.findByText(/Resume Session\?/i)).toBeInTheDocument();
    expect(screen.getByText(/Continue from page 5/i)).toBeInTheDocument();
  });

  it('navigue directement si aucune lecture n est a reprendre', async () => {
    const user = userEvent.setup();
    mockFetch.mockImplementation((url) => {
      if (url.toString().includes('/getLibrary')) return Promise.resolve({ ok: true, json: async () => libraryData });
      if (url.toString().includes('/startReading')) return Promise.resolve({ ok: true, json: async () => ({ isResuming: false, startPageIndex: 1 }) });
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });
    render(<MemoryRouter><BooksList /></MemoryRouter>);
    await screen.findByText(/Epic Tales/i);
    const targetBook = screen.getAllByText(/Dragon Quest/i)[0];
    await user.click(targetBook);
    expect(mockNavigate).toHaveBeenCalledWith('/read/101?page=1');
  });

  it('recommence la lecture au clic sur Restart dans la modale', async () => {
    const user = userEvent.setup();
    let startReadingCount = 0;
    mockFetch.mockImplementation((url) => {
      if (url.toString().includes('/getLibrary')) return Promise.resolve({ ok: true, json: async () => libraryData });
      if (url.toString().includes('/startReading')) {
        startReadingCount++;
        if (startReadingCount === 1) return Promise.resolve({ ok: true, json: async () => ({ isResuming: true, startPageIndex: 5 }) });
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });
    render(<MemoryRouter><BooksList /></MemoryRouter>);
    await screen.findByText(/Epic Tales/i);
    const targetBook = screen.getAllByText(/Dragon Quest/i)[0];
    await user.click(targetBook);
    const restartBtn = await screen.findByRole('button', { name: /Restart/i });
    await user.click(restartBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/read/101?page=1');
  });

  it('navigue vers le dashboard ou le ladder via les boutons header', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BooksList /></MemoryRouter>);
    await screen.findByText(/Epic Tales/i);
    const ladderBtn = screen.getByRole('button', { name: /Ladder XP/i });
    await user.click(ladderBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/ladderxp');
    const dashboardBtn = screen.getByRole('button', { name: /Back/i });
    await user.click(dashboardBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });
});