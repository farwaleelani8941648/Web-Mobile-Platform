import { render, screen, waitFor, cleanup, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import EditCollection from '../../../pages/Editor/EditCollection';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ id: '1' }),
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: '/editCollection/1' }),
  };
});

describe('EditCollection Component', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    vi.stubGlobal('alert', vi.fn());

    mockFetch.mockImplementation((url) => {
      if (url.includes('/getCollectionBooks/1')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: {
              name: 'Collection Test',
              books: [{ id: 101, name: 'Livre Existant', author: { name: 'Auteur 1' }, minReadingAge: 10, imageUrl: null }]
            }
          }),
        });
      }
      if (url.includes('/getAvailableBooks')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: [{ id: 202, name: 'Livre Dispo', author: { name: 'Auteur 2' }, minReadingAge: 12, imageUrl: null }],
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

  it('affiche le titre de la collection et les livres charges', async () => {
    render(<MemoryRouter><EditCollection /></MemoryRouter>);
    expect(await screen.findByText('Collection Test')).toBeInTheDocument();
  });

  it('ajoute un livre a la liste de la collection', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EditCollection /></MemoryRouter>);
    const addBtn = await screen.findByTitle('Add to collection');
    await user.click(addBtn);
    await waitFor(() => {
      const books = screen.getAllByText('Livre Dispo');
      expect(books.length).toBeGreaterThan(0);
    });
  });

  it('recherche des livres avec le debounce de 500ms', async () => {
    vi.useFakeTimers();
    render(<MemoryRouter><EditCollection /></MemoryRouter>);

    const searchInput = screen.getByPlaceholderText(/Search authors or titles/i);
    
    fireEvent.change(searchInput, { target: { value: 'Dragon' } });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('search=Dragon'),
      expect.anything()
    );
    
    vi.useRealTimers();
  });

  it('appelle l API de sauvegarde avec les bons IDs', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><EditCollection /></MemoryRouter>);
    await screen.findByText('Livre Existant');
    const saveBtn = screen.getByRole('button', { name: /Save Collection/i });
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) });
    await user.click(saveBtn);
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/saveCollection/1'),
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ bookIds: [101] }) })
    );
  });
});