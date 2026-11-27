import { render, screen, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach, type Mock } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { authClient } from '../../../lib/auth-client';
import Home from '../../../pages/home';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { 
    ...actual, 
    useNavigate: () => mockNavigate 
  };
});

vi.mock('../../../lib/auth-client', () => ({
  authClient: {
    getSession: vi.fn(),
    signIn: { email: vi.fn() },
    signUp: { email: vi.fn() },
  },
}));

describe('Home Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('alert', vi.fn());
    
    // Mock fetch globally
    global.fetch = vi.fn();

    (authClient.getSession as Mock).mockResolvedValue({ data: null });
    (authClient.signIn.email as Mock).mockResolvedValue({ error: null });
    (authClient.signUp.email as Mock).mockResolvedValue({ error: null });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('redirige vers le dashboard si une session existe', async () => {
    (authClient.getSession as Mock).mockResolvedValue({ data: { user: { id: '1' } } });
    
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('bascule entre les onglets Login et Sign Up', async () => {
    const user = userEvent.setup();
    
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const signUpTabs = screen.getAllByRole('button', { name: /Sign Up/i });
    await user.click(signUpTabs[0]); 

    expect(screen.getByPlaceholderText('Pseudo')).toBeInTheDocument();
  });

  it('valide les champs de connexion', async () => {
    const user = userEvent.setup();
    
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const loginBtns = screen.getAllByRole('button', { name: /Login/i });
    const loginSubmitBtn = loginBtns[loginBtns.length - 1];

    // Type invalid email but leave password empty to trigger password validation
    await user.type(screen.getByPlaceholderText("Email ou nom d'utilisateur"), 'invalid-email');
    await user.click(loginSubmitBtn);

    // The component validates password first (must be at least 5 characters)
    expect(screen.getByText('Le mot de passe doit contenir au moins 5 caractères')).toBeInTheDocument();
  });

  it('se connecte avec succès et redirige', async () => {
    const user = userEvent.setup();
    
    // Mock fetch for the login API call
    (global.fetch as Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    
    // Mock getSession to return a user after successful login (called in handleLogin after success)
    (authClient.getSession as Mock).mockResolvedValueOnce({ data: null })
      .mockResolvedValueOnce({ data: { user: { id: '1' } } });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const loginBtns = screen.getAllByRole('button', { name: /Login/i });
    const loginSubmitBtn = loginBtns[loginBtns.length - 1];

    await user.type(screen.getByPlaceholderText("Email ou nom d'utilisateur"), 'test@test.com');
    await user.type(screen.getByPlaceholderText('Password'), 'password123');
    await user.click(loginSubmitBtn);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    }, { timeout: 3000 });
  });

  it('valide les champs d inscription', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const signUpTabs = screen.getAllByRole('button', { name: /Sign Up/i });
    await user.click(signUpTabs[0]);

    const signUpBtns = screen.getAllByRole('button', { name: /Sign Up/i });
    const signUpSubmitBtn = signUpBtns[signUpBtns.length - 1];

    await user.type(screen.getByPlaceholderText('Password'), '123');
    await user.click(signUpSubmitBtn);

    expect(screen.getByText('Le mot de passe doit contenir au moins 6 caractères')).toBeInTheDocument();
  });

  it('s inscrit avec succès et redirige', async () => {
    const user = userEvent.setup();
    (authClient.signUp.email as Mock).mockResolvedValue({ error: null });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const signUpTabs = screen.getAllByRole('button', { name: /Sign Up/i });
    await user.click(signUpTabs[0]);

    const signUpBtns = screen.getAllByRole('button', { name: /Sign Up/i });
    const signUpSubmitBtn = signUpBtns[signUpBtns.length - 1];

    await user.type(screen.getByPlaceholderText('Email'), 'new@test.com');
    await user.type(screen.getByPlaceholderText('Pseudo'), 'NewUser');
    await user.type(screen.getByPlaceholderText('Password'), 'password123');
    await user.type(screen.getByPlaceholderText('Confirm Password'), 'password123');
    await user.click(signUpSubmitBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });
});