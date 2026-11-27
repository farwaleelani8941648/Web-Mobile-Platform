import { render, screen, cleanup, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LadderXp from '../../../pages/player/ladderXpPage';
import { useAuth } from '../../../hooks/useAuth';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../../../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

describe('LadderXp Component', () => {
  const mockFetch = vi.fn();
  const mockUser = { id: 'u123', email: 'test@test.com' };

  const mockLeaderboardData = {
    top10: [
      { id: 1, avatarName: 'Champion', xp: 5000, userId: 'u1', userName: 'User1', characterName: 'Mage1', rank: 1 },
      { id: 2, avatarName: 'RunnerUp', xp: 4000, userId: 'u2', userName: 'User2', characterName: 'Knight2', rank: 2 },
      { id: 3, avatarName: 'ThirdPlace', xp: 3000, userId: 'u3', userName: 'User3', characterName: 'Peasant3', rank: 3 },
      { id: 4, avatarName: 'Player4', xp: 1000, userId: 'u4', userName: 'User4', characterName: 'Citizen4', rank: 4 },
    ],
    userAvatar: { id: 50, avatarName: 'MyAvatar', xp: 500, userId: 'u123', userName: 'Me', characterName: 'MyChar', rank: 50 }
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    (useAuth as any).mockReturnValue({ user: mockUser });

    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockLeaderboardData,
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('affiche l’état de chargement puis les données du classement', async () => {
    render(
      <MemoryRouter>
        <LadderXp />
      </MemoryRouter>
    );

    expect(screen.getByText(/Loading leaderboard.../i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Champion')).toBeInTheDocument();
      expect(screen.getByText('#1')).toBeInTheDocument();
      expect(screen.getByText('5,000')).toBeInTheDocument();
    });
  });

  it('affiche les icônes de médailles pour les trois premiers', async () => {
    render(
      <MemoryRouter>
        <LadderXp />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('🥇')).toBeInTheDocument();
      expect(screen.getByText('🥈')).toBeInTheDocument();
      expect(screen.getByText('🥉')).toBeInTheDocument();
    });
  });

  it('affiche la section du rang personnel de l’utilisateur', async () => {
    render(
      <MemoryRouter>
        <LadderXp />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Your Rank')).toBeInTheDocument();
      expect(screen.getByText('#50')).toBeInTheDocument();
      expect(screen.getByText('MyAvatar')).toBeInTheDocument();
    });
  });

  it('navigue vers le dashboard au clic sur le bouton', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LadderXp />
      </MemoryRouter>
    );

    const dashboardBtn = screen.getByRole('button', { name: /Dashboard/i });
    await user.click(dashboardBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('affiche un message si aucun avatar n’est trouvé', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ top10: [], userAvatar: null }),
    });

    render(
      <MemoryRouter>
        <LadderXp />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/No avatars found/i)).toBeInTheDocument();
    });
  });

  it('gère les erreurs de fetch gracieusement', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockFetch.mockRejectedValueOnce(new Error('API Down'));

    render(
      <MemoryRouter>
        <LadderXp />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching leaderboard:', expect.any(Error));
    });
    
    consoleSpy.mockRestore();
  });
});