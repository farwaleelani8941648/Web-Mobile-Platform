import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach, type Mock } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { authClient } from '../../../lib/auth-client';
import Dashboard from '../../../pages/dashboard';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../../lib/auth-client', () => ({
  authClient: { signOut: vi.fn() },
}));

vi.mock('../../../components/ActiveAvatarBadge', () => ({
  default: () => <div data-testid="avatar-badge">Badge</div>,
}));

describe('Dashboard Component', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);

    (useAuth as Mock).mockReturnValue({
      user: { name: 'Test User', email: 'test@example.com', role: 'author' }
    });

    mockFetch.mockImplementation((url) => {
      const urlString = url.toString();
      if (urlString.includes('/getPendingInvites')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: [{
              id: 'inv-1',
              editor: { name: 'Editor Name', email: 'ed@test.com' },
              createdAt: new Date().toISOString()
            }]
          })
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('affiche les informations de l utilisateur et son role', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(screen.getByText(/Welcome, Test User!/i)).toBeInTheDocument();
    expect(screen.getByText('author')).toBeInTheDocument();
  });

  it('ne montre PAS le badge avatar pour un auteur', () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(screen.queryByTestId('avatar-badge')).not.toBeInTheDocument();
  });

  it('montre le badge avatar et les options de lecture uniquement pour un player', () => {
    (useAuth as Mock).mockReturnValue({
      user: { name: 'Player User', email: 'p@test.com', role: 'player' }
    });

    render(<MemoryRouter><Dashboard /></MemoryRouter>);

    expect(screen.getByTestId('avatar-badge')).toBeInTheDocument();
    expect(screen.getByText('Resume reading')).toBeInTheDocument();
    expect(screen.getByText('Search')).toBeInTheDocument();
    expect(screen.getByText('Character')).toBeInTheDocument();
  });

  it('affiche le bouton Ladder XP pour tous les rôles (ex: Author)', () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(screen.getByText('Ladder XP')).toBeInTheDocument();
  });

  it('ouvre la modale d invitations pour un auteur', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Dashboard /></MemoryRouter>);

    const notifBtn = await screen.findByRole('button', { name: /1/ });
    await user.click(notifBtn);

    expect(screen.getByText('Editor Invitations')).toBeInTheDocument();
  });

  it('affiche les boutons spécifiques au role editor et Ladder XP', () => {
    (useAuth as Mock).mockReturnValue({
      user: { name: 'Editor User', email: 'ed@test.com', role: 'editor' }
    });

    render(<MemoryRouter><Dashboard /></MemoryRouter>);

    expect(screen.getByText('Editor Panel')).toBeInTheDocument();
    expect(screen.getByText('Ladder XP')).toBeInTheDocument();
    expect(screen.queryByText('My Books')).not.toBeInTheDocument();
  });

  it('affiche Admin Panel pour le role administrator', () => {
    (useAuth as Mock).mockReturnValue({
      user: { name: 'Admin User', email: 'admin@test.com', role: 'administrator' }
    });

    render(<MemoryRouter><Dashboard /></MemoryRouter>);

    expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    expect(screen.getByText('Ladder XP')).toBeInTheDocument();
  });

  it('navigue vers Ladder XP pour n importe quel role', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Dashboard /></MemoryRouter>);

    await user.click(screen.getByText('Ladder XP'));
    expect(mockNavigate).toHaveBeenCalledWith('/ladderxp');
  });

  it('gère la déconnexion', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Dashboard /></MemoryRouter>);

    const logoutBtn = screen.getByText(/Logout/i);
    await user.click(logoutBtn);

    expect(authClient.signOut).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});