import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '../../../hooks/useAuth';
import BookEdit from '../../../pages/Books/bookEdit';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: vi.fn(),
    useNavigate: vi.fn(),
  };
});

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

describe('BookEdit Component', () => {
  const mockNavigate = vi.fn();
  const mockFetch = vi.fn();
  const mockUser = { id: 'user-123', email: 'author@test.com' };

  beforeEach(() => {
    vi.clearAllMocks();
    
    vi.stubGlobal('fetch', mockFetch);

    (useParams as any).mockReturnValue({ bookId: 'b1', pageIndex: '0' });
    (useNavigate as any).mockReturnValue(mockNavigate);
    (useAuth as any).mockReturnValue({ user: mockUser });

    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        currentPage: { 
          id: 'p1', 
          content: 'Contenu initial', 
          index: 0, 
          gameType: null,
          gameXP: 5,
          prevLinks: [],
          nextLinks: [] 
        },
        allPages: [{ id: 'p1', index: 0 }],
      }),
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('charge et affiche le contenu de l’éditeur', async () => {
    render(
      <MemoryRouter>
        <BookEdit />
      </MemoryRouter>
    );

    const editor = await screen.findByText('Contenu initial');
    expect(editor).toBeInTheDocument();
  });

  it('ajoute une nouvelle page avec les bons paramètres', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BookEdit /></MemoryRouter>);

    await screen.findByText('Contenu initial');

    const choiceInput = screen.getByPlaceholderText(/Enter the player choice/i);
    await user.type(choiceInput, 'Aller vers la forêt');

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ newPageIndex: 1 }),
    });

    const addButton = screen.getByRole('button', { name: /Add Page/i });
    await user.click(addButton);

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/createNewPage',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"choice":"Aller vers la forêt"')
      })
    );
  });

  it('sauvegarde la page avec FormData au clic sur Save', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BookEdit /></MemoryRouter>);

    await screen.findByText('Contenu initial');

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Saved', data: { content: 'Nouveau contenu' } }),
    });

    const saveButton = screen.getByRole('button', { name: /Save Page/i });
    await user.click(saveButton);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/savePage/p1'),
      expect.objectContaining({
        method: 'PUT',
        body: expect.any(FormData)
      })
    );
  });
});