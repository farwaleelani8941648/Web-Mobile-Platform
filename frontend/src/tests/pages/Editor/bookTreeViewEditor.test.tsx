import { render, screen, waitFor, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import BookReadOnlyView from '../../../pages/Editor/bookTreeViewEditor';

vi.stubGlobal('ResizeObserver', vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
})));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: vi.fn(),
    useNavigate: vi.fn(),
    useSearchParams: vi.fn(),
  };
});

vi.mock('reactflow', async () => {
  const React = await import('react');
  const useNodesState = (initial: any) => {
    const [nodes, setNodes] = React.useState(initial);
    return [nodes, setNodes, vi.fn()];
  };
  const useEdgesState = (initial: any) => {
    const [edges, setEdges] = React.useState(initial);
    return [edges, setEdges, vi.fn()];
  };

  const ReactFlowMock = ({ children, nodes, onNodeClick }: any) => {
    return React.createElement('div', { 'data-testid': 'rf-root' }, [
      React.createElement('div', { key: 'nodes', 'data-testid': 'rf-nodes' }, 
        nodes?.map((n: any) => 
          React.createElement('div', { 
            key: n.id, 
            'data-testid': `node-${n.id}`, 
            onClick: (e: any) => onNodeClick?.(e, n) 
          }, n.data.label)
        )
      ),
      children
    ]);
  };

  return {
    default: ReactFlowMock,
    Controls: () => React.createElement('div', { 'data-testid': 'rf-controls' }),
    Background: () => React.createElement('div', { 'data-testid': 'rf-background' }),
    useNodesState,
    useEdgesState,
    MarkerType: { ArrowClosed: 'arrowclosed' },
    Position: { Top: 'top', Bottom: 'bottom' },
  };
});

describe('BookReadOnlyView Component', () => {
  const mockNavigate = vi.fn();
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    (useParams as any).mockReturnValue({ bookId: 'b1' });
    (useNavigate as any).mockReturnValue(mockNavigate);
    (useSearchParams as any).mockReturnValue([new URLSearchParams()]);

    mockFetch.mockImplementation((url) => {
      if (url.toString().includes('/getPages/b1')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            {
              id: 201,
              index: 1,
              content: '<h1>Magic Story Content</h1>',
              imageUrl: '/uploads/forest.jpg',
              bookId: 1,
              nextLinks: []
            }
          ],
        });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('displays the structure after loading', async () => {
    render(<MemoryRouter><BookReadOnlyView /></MemoryRouter>);
    const node = await screen.findByText(/Page 1/i);
    expect(node).toBeInTheDocument();
  });

  it('opens the modal and displays the English preview label', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BookReadOnlyView /></MemoryRouter>);
    
    const node = await screen.findByTestId('node-page-1');
    await user.click(node);

    const previewLabel = await screen.findByText(/Preview Page 1/i);
    expect(previewLabel).toBeInTheDocument();
  });

  it('displays the HTML content correctly in the modal', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BookReadOnlyView /></MemoryRouter>);
    
    const node = await screen.findByTestId('node-page-1');
    await user.click(node);

    // On récupère le conteneur de la modale pour éviter de trouver le texte sur le nœud du graphe
    const modalBadge = await screen.findByText(/Preview Page 1/i);
    const modalContainer = modalBadge.closest('.fixed');
    
    expect(modalContainer).toBeInTheDocument();

    // On cherche le texte UNIQUEMENT dans la modale
    const modalContent = await within(modalContainer as HTMLElement).findByText(/Magic Story Content/i);
    expect(modalContent).toBeInTheDocument();
  });

  it('displays the background image in the modal preview', async () => {
    const user = userEvent.setup();
    const { container } = render(<MemoryRouter><BookReadOnlyView /></MemoryRouter>);
    
    const node = await screen.findByTestId('node-page-1');
    await user.click(node);

    await waitFor(() => {
      const img = container.querySelector('img[src*="/uploads/forest.jpg"]');
      expect(img).toBeInTheDocument();
    });
  });

  it('closes the modal when clicking the Close Preview button', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BookReadOnlyView /></MemoryRouter>);
    
    const node = await screen.findByTestId('node-page-1');
    await user.click(node);

    const closeBtn = await screen.findByText(/Close Preview/i);
    await user.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByText(/Preview Page 1/i)).not.toBeInTheDocument();
    });
  });

  it('navigates back to collection using the English button label', async () => {
    const user = userEvent.setup();
    const searchParams = new URLSearchParams('collectionId=coll-123');
    (useSearchParams as any).mockReturnValue([searchParams]);
    
    render(<MemoryRouter><BookReadOnlyView /></MemoryRouter>);

    const backBtn = await screen.findByText(/Back to Collection/i);
    await user.click(backBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/editCollection/coll-123');
  });
});