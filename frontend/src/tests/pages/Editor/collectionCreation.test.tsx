import { render, screen, cleanup, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CreateCollection from '../../../pages/Editor/collectionCreation';
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('CreateCollection Component', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('affiche le formulaire et permet la saisie', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><CreateCollection /></MemoryRouter>);

    const titleInput = screen.getByPlaceholderText(/The Lost Chronicles/i);
    const ageInput = screen.getByPlaceholderText('12');
    const genreSelect = screen.getByRole('combobox');

    await user.type(titleInput, 'Ma Collection');
    await user.type(ageInput, '18');
    await user.selectOptions(genreSelect, 'Horror');

    expect(titleInput).toHaveValue('Ma Collection');
    expect(ageInput).toHaveValue(18);
    expect(genreSelect).toHaveValue('Horror');
  });

  it('gère l’upload d’une image de couverture', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><CreateCollection /></MemoryRouter>);

    // On récupère l'input caché par sa balise de type file
    const file = new File(['hello'], 'test-image.png', { type: 'image/png' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;

    await user.upload(input, file);

    expect(screen.getByText('test-image.png')).toBeInTheDocument();
  });

  it('soumet les données avec succès et redirige', async () => {
    const user = userEvent.setup();
    mockFetch.mockResolvedValueOnce({ ok: true });

    render(<MemoryRouter><CreateCollection /></MemoryRouter>);

    await user.type(screen.getByPlaceholderText(/The Lost Chronicles/i), 'Titre');
    await user.type(screen.getByPlaceholderText('12'), '10');
    await user.selectOptions(screen.getByRole('combobox'), 'Fantasy');

    const submitBtn = screen.getByRole('button', { name: /Create Collection/i });
    await user.click(submitBtn);

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:3000/api/createCollection",
      expect.objectContaining({
        method: "POST",
        body: expect.any(FormData)
      })
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/editorPanel');
    });
  });

  it('affiche le message d’erreur quand l’API échoue', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({ 
      ok: false,
      status: 500
    });

    render(<MemoryRouter><CreateCollection /></MemoryRouter>);

    await user.type(screen.getByPlaceholderText(/The Lost Chronicles/i), 'Titre Erreur');
    await user.type(screen.getByPlaceholderText('12'), '10');
    await user.selectOptions(screen.getByRole('combobox'), 'Fantasy');

    const submitBtn = screen.getByRole('button', { name: /Create Collection/i });
    await user.click(submitBtn);

    const errorMsg = await screen.findByText(/An error occurred while creating the collection/i);
    expect(errorMsg).toBeInTheDocument();
  });

  it('navigue vers la page précédente au clic sur Back', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><CreateCollection /></MemoryRouter>);

    const backBtn = screen.getByText(/Back to Editor Panel/i);
    await user.click(backBtn);

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });
});