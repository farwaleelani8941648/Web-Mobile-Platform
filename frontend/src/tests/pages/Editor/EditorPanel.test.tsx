import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import EditorPanel from '../../../pages/Editor/EditorPanel';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('EditorPanel Component', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    vi.stubGlobal('confirm', vi.fn(() => true));
    
    mockFetch.mockImplementation((url) => {
      if (url.includes('/getCollections')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: [{ id: 'c1', name: 'Collection Alpha', minAge: 10, genre: 'Fantasy', imageUrl: null, _count: { books: 5 } }]
          }),
        });
      }
      if (url.includes('/getAllAuthors')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: [{ id: 'a1', name: 'John Doe', email: 'john@test.com', status: null, booksAuthored: [] }],
            meta: { totalPages: 1, page: 1 }
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('affiche les collections chargées au démarrage', async () => {
    render(<MemoryRouter><EditorPanel /></MemoryRouter>);
    const collectionName = await screen.findByText('Collection Alpha');
    expect(collectionName).toBeInTheDocument();
  });

  it('navigue vers la création de collection au clic', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EditorPanel /></MemoryRouter>);
    const btn = screen.getByText('New Collection');
    await user.click(btn);
    expect(mockNavigate).toHaveBeenCalledWith('/collectionCreation');
  });

  it('ouvre la modale d’invitation et effectue une recherche avec debounce', async () => {
    vi.useFakeTimers();
    render(<MemoryRouter><EditorPanel /></MemoryRouter>);

    // Ouvrir la modale
    const inviteBtn = screen.getByText('Invite Author');
    fireEvent.click(inviteBtn);
    expect(screen.getByText('Invite Authors')).toBeInTheDocument();

    // Saisir la recherche
    const searchInput = screen.getByPlaceholderText(/Search by name or email/i);
    fireEvent.change(searchInput, { target: { value: 'John' } });

    // Avancer manuellement le temps de 500ms
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Vérifier l'appel immédiat
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('search=John'),
      expect.anything()
    );

    vi.useRealTimers();
  });

  it('envoie une invitation à un auteur', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EditorPanel /></MemoryRouter>);

    fireEvent.click(screen.getByText('Invite Author'));
    const inviteActionBtn = await screen.findByRole('button', { name: 'Invite' });
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true })
    });

    await user.click(inviteActionBtn);

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/inviteAuthor",
      expect.objectContaining({ method: "POST" })
    );
  });

  it('supprime une collection après confirmation', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EditorPanel /></MemoryRouter>);

    const deleteBtn = await screen.findByTitle('Delete Collection');
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) });

    await user.click(deleteBtn);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/deleteCollection/c1'),
      expect.objectContaining({ method: "DELETE" })
    );
  });
});