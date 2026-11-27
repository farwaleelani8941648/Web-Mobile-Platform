import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, useNavigate, useParams } from 'react-router-dom';
import BookTreeView from '../../../pages/Books/bookTreeView';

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
  };
});

vi.mock('reactflow', async () => {
  const React = await import('react');
  
  // Mock des hooks d'état pour qu'ils gèrent réellement les données
  const useNodesState = (initial: any) => {
    const [nodes, setNodes] = React.useState(initial);
    const onNodesChange = React.useCallback(() => {}, []);
    return [nodes, setNodes, onNodesChange];
  };

  const useEdgesState = (initial: any) => {
    const [edges, setEdges] = React.useState(initial);
    const onEdgesChange = React.useCallback(() => {}, []);
    return [edges, setEdges, onEdgesChange];
  };

  const ReactFlowMock = ({ children, nodes, onNodeClick, onConnect }: any) => {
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
      React.createElement('button', { 
        key: 'btn',
        'data-testid': 'trigger-connect', 
        onClick: () => onConnect?.({ source: 'page-1', target: 'page-2' }) 
      }, 'Mock Connect'),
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
    addEdge: vi.fn((c, e) => [...e, c]),
  };
});

describe('BookTreeView Component', () => {
  const mockNavigate = vi.fn();
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mockFetch);
    (useParams as any).mockReturnValue({ bookId: 'b1' });
    (useNavigate as any).mockReturnValue(mockNavigate);

    mockFetch.mockImplementation((url) => {
      if (url.includes('/getPages/b1')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            { id: 101, index: 1, content: 'Page 1 Content', bookId: 1, nextLinks: [] },
            { id: 102, index: 2, content: 'Page 2 Content', bookId: 1, nextLinks: [] }
          ],
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('affiche les noeuds de pages correctement', async () => {
    render(<MemoryRouter><BookTreeView /></MemoryRouter>);
    
    // findByText attend que le fetch termine et que setNodes mette à jour le mock
    const node = await screen.findByText('Page 1');
    expect(node).toBeInTheDocument();
    expect(screen.getByText('Page 2')).toBeInTheDocument();
    expect(screen.getByText('Page 1 Content')).toBeInTheDocument();
  });

  it('cree une nouvelle page via le bouton New Page', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BookTreeView /></MemoryRouter>);

    const btn = await screen.findByRole('button', { name: /New Page/i });
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 103, index: 3 })
    });

    await user.click(btn);

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/createNewPage',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('supprime une page via l icone de suppression', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BookTreeView /></MemoryRouter>);

    // On attend que les boutons de suppression (dans les nodes) soient là
    const deleteBtns = await screen.findAllByTitle('Delete node');
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({}) });

    await user.click(deleteBtns[0]);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/deletePage/101'),
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('navigue vers l editeur lors du clic sur une page', async () => {
    render(<MemoryRouter><BookTreeView /></MemoryRouter>);

    const node = await screen.findByTestId('node-page-1');
    fireEvent.click(node);

    expect(mockNavigate).toHaveBeenCalledWith('/bookEdit/b1/1');
  });

  it('ouvre la modale et cree un lien entre deux pages', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><BookTreeView /></MemoryRouter>);

    await screen.findByText('Page 1');

    const trigger = screen.getByTestId('trigger-connect');
    await user.click(trigger);

    expect(screen.getByText('Create Connection')).toBeInTheDocument();

    const choiceInput = screen.getByPlaceholderText(/e.g., Go left/i);
    await user.type(choiceInput, 'Aller au pont');

    mockFetch.mockResolvedValue({ ok: true, json: async () => ({}) });

    const confirmBtn = screen.getByRole('button', { name: /Create Link/i });
    await user.click(confirmBtn);

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/createLinkPage',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"choice":"Aller au pont"')
      })
    );
  });
});