import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import EditorBooksPanel from '../../../pages/Editor/EditorBooksPanel';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('EditorBooksPanel Component', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    
    mockFetch.mockImplementation((url) => {
      if (url.toString().includes('/getAvailableBooks')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: [
              { id: 1, name: 'Test Book 1', author: { name: 'Author A' }, minReadingAge: 8, imageUrl: '/img1.jpg' },
              { id: 2, name: 'Test Book 2', author: { name: 'Author B' }, minReadingAge: 12, imageUrl: null }
            ],
            meta: { totalPages: 2, page: 1 }
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('displays the list of books after loading', async () => {
    render(
      <MemoryRouter>
        <EditorBooksPanel />
      </MemoryRouter>
    );

    const bookTitle = await screen.findByText('Test Book 1');
    expect(bookTitle).toBeInTheDocument();
    expect(screen.getByText('By Author B')).toBeInTheDocument();
  });

  it('searches for books with a 500ms debounce', async () => {
    vi.useFakeTimers();
    render(
      <MemoryRouter>
        <EditorBooksPanel />
      </MemoryRouter>
    );

    const searchInput = screen.getByPlaceholderText(/Search by title or author/i);
    
    fireEvent.change(searchInput, { target: { value: 'Mystery' } });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('search=Mystery'),
      expect.anything()
    );
  });

  it('navigates to book activity when clicking the button', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EditorBooksPanel />
      </MemoryRouter>
    );

    const activityBtns = await screen.findAllByTitle('View activities');
    await user.click(activityBtns[0]);

    expect(mockNavigate).toHaveBeenCalledWith('/bookActivity/1');
  });

  it('navigates to the editor panel when clicking the back button', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EditorBooksPanel />
      </MemoryRouter>
    );

    const backBtn = screen.getByText(/Back to Editor Panel/i);
    await user.click(backBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/editorPanel');
  });
});