import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import BooksPanel from '../../../pages/Books/booksPanel';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('BooksPanel Component', () => {
  const mockFetch = vi.fn();
  const mockConfirm = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    vi.stubGlobal('confirm', mockConfirm);

    mockFetch.mockImplementation((url) => {
      if (url.includes('/getBooks')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            { id: 1, name: 'Mon Livre', minReadingAge: 10, status: 'DRAFT', isPlayable: false }
          ],
        });
      }
      if (url.includes('/getInvitedBooks')) {
        return Promise.resolve({
          ok: true,
          json: async () => [],
        });
      }
      if (url.includes('/getAuthorsBook')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ users: [{ id: 'u1', name: 'Jean Expert', email: 'jean@test.com' }], totalPages: 1 }),
        });
      }
      return Promise.resolve({ 
        ok: true, 
        json: async () => ({}) 
      });
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('affiche la liste des livres au chargement', async () => {
    render(
      <MemoryRouter>
        <BooksPanel />
      </MemoryRouter>
    );

    const bookTitle = await screen.findByText('Mon Livre');
    expect(bookTitle).toBeInTheDocument();
    expect(screen.getByText('Age: 10+')).toBeInTheDocument();
  });

  it('navigue vers la création de livre au clic sur le bouton de création', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <BooksPanel />
      </MemoryRouter>
    );

    const createButton = await screen.findByText('Create Book');
    await user.click(createButton);

    expect(mockNavigate).toHaveBeenCalledWith('/bookCreation');
  });

  it('supprime un livre après confirmation', async () => {
    const user = userEvent.setup();
    mockConfirm.mockReturnValue(true);
    
    mockFetch.mockImplementation((url) => {
      if (url.includes('/getBooks')) {
        return Promise.resolve({
          ok: true,
          json: async () => [{ id: 1, name: 'Mon Livre', minReadingAge: 10, status: 'DRAFT' }],
        });
      }
      if (url.includes('/deleteBook/1')) {
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    render(
      <MemoryRouter>
        <BooksPanel />
      </MemoryRouter>
    );

    const deleteButton = await screen.findByTitle('Delete');
    await user.click(deleteButton);

    expect(mockConfirm).toHaveBeenCalled();
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/deleteBook/1'),
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('met à jour le statut du livre en PUBLISHED', async () => {
    const user = userEvent.setup();
    mockFetch.mockImplementation((url) => {
      if (url.includes('/getBooks')) {
        return Promise.resolve({
          ok: true,
          json: async () => [{ id: 1, name: 'Livre Pret', minReadingAge: 8, status: 'DRAFT_READY', isPlayable: true }],
        });
      }
      if (url.includes('/updateBookStatus')) {
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    render(
      <MemoryRouter>
        <BooksPanel />
      </MemoryRouter>
    );

    const publishButton = await screen.findByRole('button', { name: /Publish/i });
    await user.click(publishButton);

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/updateBookStatus',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({
          bookId: 1,
          status: 'PUBLISHED',
          isPlayable: true
        })
      })
    );
  });

  it('envoie une invitation à un auteur', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockImplementation((url) => {
      if (url.includes('/getBooks')) {
        return Promise.resolve({
          ok: true,
          json: async () => [{ id: 1, name: 'Livre 1', minReadingAge: 10, status: 'DRAFT' }],
        });
      }
      if (url.includes('/getAuthorsBook')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            users: [{ id: 'u1', name: 'Jean Expert', email: 'jean@test.com' }],
            totalPages: 1
          }),
        });
      }
      if (url.includes('/inviteAuthorBook')) {
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    render(
      <MemoryRouter>
        <BooksPanel />
      </MemoryRouter>
    );

    const inviteModalBtn = await screen.findByTitle('Invite Author');
    await user.click(inviteModalBtn);

    const sendInviteBtn = await screen.findByRole('button', { name: 'Invite' });
    await user.click(sendInviteBtn);

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/inviteAuthorBook',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ bookId: 1, userId: 'u1' })
      })
    );
  });
});