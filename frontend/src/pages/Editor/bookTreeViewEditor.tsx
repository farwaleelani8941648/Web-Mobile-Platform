import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Position,
} from 'reactflow'
import type { Node, Edge } from 'reactflow'
// @ts-ignore - CSS import handled by Vite
import 'reactflow/dist/style.css'
import { getApiUrl, getImageUrl } from '../../lib/apiConfig'

interface PageLink {
  pageId: number
  nextPageId: number
  choice: string
  xp: number
  nextPage: {
    index: number
  }
  classes?: string[]
}

interface Page {
  id: number
  index: number
  content: string | null
  imageUrl?: string | null
  bookId: number
  gameId: number | null
  nextLinks: PageLink[]
}

const CLASS_COLORS: Record<string, string> = {
  mage: '#9333ea',
  knight: '#dc2626',
  king: '#ca8a04',
  peasant: '#16a34a',
  citizen: '#2563eb',
  multi: '#f849e1ff',
  '*': '#2e4063', 
}

const getLinkColor = (classes?: string[]) => {
  if (!classes || classes.length === 0 || (classes.length === 1 && classes[0] === '*')) {
    return CLASS_COLORS['*']
  }
  const specificClasses = classes.filter(c => c !== '*')
  if (specificClasses.length > 1) {
    return CLASS_COLORS['multi']
  }
  return specificClasses.length === 1 ? (CLASS_COLORS[specificClasses[0]] || CLASS_COLORS['*']) : CLASS_COLORS['*']
}

const layoutTree = (nodes: Node[], edges: Edge[]) => {
  const nodeMap = new Map<string, Node>()
  nodes.forEach(node => nodeMap.set(node.id, node))
  
  const children = new Map<string, string[]>()
  const parents = new Map<string, string[]>()
  
  edges.forEach(edge => {
    if (!children.has(edge.source)) children.set(edge.source, [])
    if (!parents.has(edge.target)) parents.set(edge.target, [])
    children.get(edge.source)!.push(edge.target)
    parents.get(edge.target)!.push(edge.source)
  })
  
  const roots = nodes.filter(node => !parents.has(node.id))
  
  const getSubtreeSize = (nodeId: string): number => {
    const childIds = children.get(nodeId) || []
    return 1 + childIds.reduce((sum, childId) => sum + getSubtreeSize(childId), 0)
  }

  roots.sort((a, b) => getSubtreeSize(b.id) - getSubtreeSize(a.id))
  
  const positioned = new Map<string, { x: number; y: number }>()
  const verticalSpacing = 220
  const horizontalSpacing = 300
  
  const getTreeWidth = (nodeId: string, memo = new Map<string, number>()): number => {
    if (memo.has(nodeId)) return memo.get(nodeId)!
    const childNodes = children.get(nodeId) || []
    if (childNodes.length === 0) {
      memo.set(nodeId, 1)
      return 1
    }
    const totalWidth = childNodes.reduce((sum, childId) => sum + getTreeWidth(childId, memo), 0)
    memo.set(nodeId, Math.max(1, totalWidth))
    return Math.max(1, totalWidth)
  }
  
  const positionNode = (nodeId: string, x: number, y: number, memo = new Map<string, number>()) => {
    const node = nodeMap.get(nodeId)
    if (!node) return
    positioned.set(nodeId, { x, y })
    const childNodes = children.get(nodeId) || []
    if (childNodes.length === 0) return
    const childrenWidths = childNodes.map(childId => getTreeWidth(childId, memo))
    const totalWidth = childrenWidths.reduce((sum, w) => sum + w, 0)
    let currentX = x - ((totalWidth - 1) * horizontalSpacing) / 2
    childNodes.forEach((childId, idx) => {
      const childWidth = childrenWidths[idx]
      const childCenterOffset = ((childWidth - 1) * horizontalSpacing) / 2
      positionNode(childId, currentX + childCenterOffset, y + verticalSpacing, memo)
      currentX += childWidth * horizontalSpacing
    })
  }
  
  const widthMemo = new Map<string, number>()
  let currentRootX = 0
  if (roots.length > 0) {
    roots.forEach(root => {
      const treeWidth = getTreeWidth(root.id, widthMemo)
      const effectiveWidth = treeWidth * horizontalSpacing
      const rootCenterOffset = (effectiveWidth - horizontalSpacing) / 2
      const rootX = currentRootX + rootCenterOffset
      positionNode(root.id, rootX, 0, widthMemo)
      currentRootX += effectiveWidth + (horizontalSpacing * 0.5)
    })
  } else if (nodes.length > 0) {
    nodes.forEach((node, i) => {
        positioned.set(node.id, { x: i * horizontalSpacing, y: 0 })
    })
  }
  return nodes.map(node => ({
    ...node,
    position: positioned.get(node.id) || node.position
  }))
}

const BookReadOnlyView = () => {
  const { bookId } = useParams<{ bookId: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const collectionId = searchParams.get('collectionId')
  
  const [pages, setPages] = useState<Page[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [_error, setError] = useState<string | null>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedPage, setSelectedPage] = useState<Page | null>(null)
  
  const pagesRef = useRef<Page[]>([])

  const getFullImageUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) {
      return path;
    }
    return getImageUrl(path);
  };

  useEffect(() => {
    pagesRef.current = pages
  }, [pages])

  const generateEdgesFromPages = (currentPages: Page[]): Edge[] => {
    const newEdges: Edge[] = []
    currentPages.forEach((page) => {
      if (page.nextLinks && page.nextLinks.length > 0) {
        page.nextLinks.forEach((link, linkIndex) => {
          const edgeColor = getLinkColor(link.classes)
          newEdges.push({
            id: `edge-${page.index}-${link.nextPage.index}-${linkIndex}`,
            source: `page-${page.index}`,
            target: `page-${link.nextPage.index}`,
            label: `${link.choice}`,
            type: 'smoothstep',
            animated: false,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: edgeColor,
              width: 20,
              height: 20,
            },
            style: {
              stroke: edgeColor,
              strokeWidth: 2,
            },
            labelStyle: {
              fill: edgeColor,
              fontWeight: 700,
              fontSize: 11,
              fontFamily: 'sans-serif'
            },
            labelBgStyle: {
              fill: '#fff',
              fillOpacity: 0.95,
            },
            labelBgPadding: [8, 4] as [number, number],
            focusable: false,
          })
        })
      }
    })
    return newEdges
  }

  const recalculateIndices = (currentPages: Page[]): Page[] => {
    if (currentPages.length === 0) return []
    const incomingCount = new Map<number, number>()
    const adj = new Map<number, number[]>()
    const pageMap = new Map<number, Page>()
    currentPages.forEach(p => {
        pageMap.set(p.id, p)
        incomingCount.set(p.id, 0)
        adj.set(p.id, [])
    })
    currentPages.forEach(p => {
        p.nextLinks.forEach(link => {
            if (adj.has(p.id)) adj.get(p.id)!.push(link.nextPageId)
            if (incomingCount.has(link.nextPageId)) incomingCount.set(link.nextPageId, incomingCount.get(link.nextPageId)! + 1)
        })
    })
    const roots = currentPages.filter(p => incomingCount.get(p.id) === 0)
    roots.sort((a, b) => a.id - b.id) 
    const queue: Page[] = [...roots]
    const visited = new Set<number>()
    const newIndexMap = new Map<number, number>()
    let currentIndex = 1
    while (queue.length > 0) {
        const page = queue.shift()!
        if (visited.has(page.id)) continue
        visited.add(page.id)
        newIndexMap.set(page.id, currentIndex++)
        const childrenIds = adj.get(page.id) || []
        const children = childrenIds.map(id => pageMap.get(id)).filter((p): p is Page => !!p)
        children.sort((a, b) => a.id - b.id)
        queue.push(...children)
    }
    currentPages.forEach(p => {
        if (!visited.has(p.id)) newIndexMap.set(p.id, currentIndex++)
    })
    const updatedPages = currentPages.map(p => ({
        ...p,
        index: newIndexMap.get(p.id) || p.index
    }))
    return updatedPages.map(p => ({
        ...p,
        nextLinks: p.nextLinks.map(link => ({
            ...link,
            nextPage: { index: newIndexMap.get(link.nextPageId) || link.nextPage.index }
        }))
    })).sort((a, b) => a.index - b.index)
  }

  const generateNodes = useCallback((currentPages: Page[], currentEdges: Edge[]) => {
    const incomingEdgeTargets = new Set<string>()
    currentEdges.forEach(edge => incomingEdgeTargets.add(edge.target))
    const potentialStarts: string[] = []
    currentPages.forEach(p => {
        const pId = `page-${p.index}`
        if (!incomingEdgeTargets.has(pId) && p.nextLinks && p.nextLinks.length > 0) potentialStarts.push(pId)
    })
    const rawNodes: Node[] = currentPages.map(page => {
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = page.content || ''
      const textContent = tempDiv.textContent || tempDiv.innerText || ''
      const preview = textContent.trim().substring(0, 60) + (textContent.length > 60 ? '...' : '')
      const nodeId = `page-${page.index}`
      const hasIncoming = incomingEdgeTargets.has(nodeId)
      const hasOutgoing = page.nextLinks && page.nextLinks.length > 0
      let nodeState: 'START' | 'MISSING_START' | 'ALONE' | 'BASIC' | 'END' = 'BASIC'
      if (!hasIncoming && !hasOutgoing) nodeState = 'ALONE'
      else if (hasIncoming && !hasOutgoing) nodeState = 'END'
      else if (hasIncoming && hasOutgoing) nodeState = 'BASIC'
      else if (!hasIncoming && hasOutgoing) nodeState = potentialStarts.length > 1 ? 'MISSING_START' : 'START'
      
      const getStylesForState = (state: string) => {
        switch(state) {
            case 'START': return { bg: '#ffffff', border: '3px solid #10b981', shadow: '0 0 15px rgba(16, 185, 129, 0.3)', badgeBg: 'bg-green-500', badgeText: 'START' }
            case 'MISSING_START': return { bg: '#fff7ed', border: '3px solid #f97316', shadow: '0 0 15px rgba(249, 115, 22, 0.3)', badgeBg: 'bg-orange-500', badgeText: 'MISSING START' }
            case 'ALONE': return { bg: '#fef2f2', border: '3px solid #ef4444', shadow: '0 0 15px rgba(239, 68, 68, 0.4)', badgeBg: 'bg-red-500', badgeText: 'ALONE' }
            case 'END': return { bg: '#fffbeb', border: '2px solid #f59e0b', shadow: '0 10px 15px -3px rgba(46, 64, 99, 0.1)', badgeBg: 'bg-amber-500', badgeText: 'END' }
            default: return { bg: '#ffffff', border: '2px solid #2e4063', shadow: '0 10px 15px -3px rgba(46, 64, 99, 0.1)', badgeBg: '', badgeText: '' }
        }
      }
      const styles = getStylesForState(nodeState)
      return {
        id: nodeId,
        type: 'default',
        position: { x: 0, y: 0 },
        draggable: true,
        connectable: false,
        data: { 
          label: (
            <div className="relative p-3 group font-sans">
              <div className="flex items-center gap-2 mb-2">
                <div className="font-bold text-sm text-[#2e4063]">Page {page.index}</div>
                {styles.badgeText && (
                  <span className={`text-[10px] ${styles.badgeBg} text-white px-2 py-0.5 rounded-full font-bold shadow-sm`}>{styles.badgeText}</span>
                )}
              </div>
              <div className="text-xs text-[#4b6383] max-w-[200px] break-words line-clamp-3 leading-relaxed">
                {preview || <span className="italic opacity-50">Empty page</span>}
              </div>
            </div>
          )
        },
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
        style: {
          background: styles.bg,
          color: '#2e4063',
          border: styles.border,
          borderRadius: '16px',
          padding: '0',
          width: 240,
          cursor: 'pointer',
          boxShadow: styles.shadow,
        },
      }
    })
    return layoutTree(rawNodes, currentEdges)
  }, []) 

  useEffect(() => {
    const fetchPages = async () => {
      if (!bookId) return
      setIsLoading(true)
      setError(null)
      try {
        const response = await fetch(getApiUrl(`/api/getPages/${bookId}`), { credentials: 'include' })
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
        const rawData = await response.json()
        if (!Array.isArray(rawData) || rawData.length === 0) {
          setError("No pages found for this book")
          setIsLoading(false)
          return
        }
        const data: Page[] = rawData.map((page: any) => ({
          ...page,
          nextLinks: page.nextLinks?.map((link: any) => ({
            ...link,
            classes: link.requiredClasses ? link.requiredClasses.map((rc: any) => rc.className) : link.classes || []
          })) || []
        }))
        const orderedPages = recalculateIndices(data)
        setPages(orderedPages)
        const newEdges = generateEdgesFromPages(orderedPages)
        setEdges(newEdges)
        const positionedNodes = generateNodes(orderedPages, newEdges)
        setNodes(positionedNodes)
        setIsLoading(false)
      } catch (error) {
        setError(error instanceof Error ? error.message : "Error loading pages")
        setIsLoading(false)
      }
    }
    fetchPages()
  }, [bookId, generateNodes])

  const handleNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    const pageIndex = parseInt(node.id.replace('page-', ''), 10)
    const page = pagesRef.current.find(p => p.index === pageIndex)
    if (page) setSelectedPage(page)
  }, [])

  if (isLoading) return (
    <div className="h-screen bg-[#aec4e3] flex items-center justify-center">
      <div className="text-center bg-white p-8 rounded-3xl shadow-xl border border-[#8aa1bf]/30">
        <div className="text-2xl text-[#2e4063] font-bold mb-2">Loading viewer...</div>
      </div>
    </div>
  )

  return (
    <div className="h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-10 sticky top-0">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio - Viewer</h1>
        <div className="flex gap-4">
          <button
            onClick={() => collectionId ? navigate(`/editCollection/${collectionId}`) : navigate(-1)}
            className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold text-sm hover:bg-[#aec4e3] transition-colors shadow-sm"
          >
            Back to Collection
          </button>
        </div>
      </div>

      <div className="flex-1 relative bg-[#f1f5f9]">
        {pages.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[#aec4e3]">
            <div className="bg-white rounded-3xl shadow-xl p-10 text-center border border-[#8aa1bf]/30">
              <div className="text-2xl text-[#2e4063] font-bold">No pages found</div>
            </div>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            nodesConnectable={false}
            nodesDraggable={true}
            fitView
            fitViewOptions={{ padding: 0.2, maxZoom: 1.2 }}
            minZoom={0.1}
            maxZoom={2}
            defaultEdgeOptions={{ type: 'smoothstep' }}
          >
            <Controls showInteractive={false} className="bg-white border border-[#8aa1bf] rounded-xl overflow-hidden shadow-lg !m-4" />
            <Background color="#8aa1bf" gap={20} size={1} className="bg-[#f8fafc]" />
          </ReactFlow>
        )}
      </div>

      <div className="absolute top-20 right-4 bg-white p-5 rounded-2xl shadow-xl border border-[#8aa1bf]/30 z-10 w-56">
        <h3 className="font-bold text-[#2e4063] mb-3 text-sm uppercase tracking-wide">Class Legend</h3>
        <div className="flex flex-col gap-2.5">
          {Object.entries(CLASS_COLORS).map(([role, color]) => (
            role !== '*' && (
              <div key={role} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full shadow-sm ring-1 ring-black/5" style={{ backgroundColor: color }} />
                <span className="text-xs text-[#4b6383] font-bold capitalize">{role}</span>
              </div>
            )
          ))}
          <div className="flex items-center gap-3 mt-1 pt-2 border-t border-gray-100">
            <div className="w-3 h-3 rounded-full shadow-sm ring-1 ring-black/5" style={{ backgroundColor: CLASS_COLORS['*'] }} />
            <span className="text-xs text-[#4b6383] font-bold">Standard</span>
          </div>
        </div>
      </div>

      {selectedPage && (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#2e4063]/80 backdrop-blur-sm p-6 animate-in fade-in duration-300" onClick={() => setSelectedPage(null)}>
          <div className="w-full max-w-4xl flex justify-start mb-4" onClick={(e) => e.stopPropagation()}>
            <span className="px-5 py-2 bg-[#2e4063] text-white rounded-full text-xs font-bold uppercase tracking-widest shadow-lg border border-white/10">
              Preview Page {selectedPage.index}
            </span>
          </div>

          <div className="relative w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[500px] max-h-[75vh] flex flex-col border border-white" onClick={(e) => e.stopPropagation()}>
            {selectedPage.imageUrl && (
              <>
                <img 
                  src={getFullImageUrl(selectedPage.imageUrl)!} 
                  alt="" 
                  className="absolute inset-0 w-full h-full object-cover z-0" 
                />
                <div className="absolute inset-0 bg-black/50 z-1"></div>
              </>
            )}

            <div className="relative z-10 flex-1 flex flex-col p-8 sm:p-12 overflow-y-auto custom-scrollbar justify-center">
              <div 
                className={`max-w-none preview-content font-medium ${selectedPage.imageUrl ? 'text-white drop-shadow-md' : 'text-[#1e293b]'}`}
                style={{ textShadow: selectedPage.imageUrl ? '0 2px 4px rgba(0,0,0,0.8)' : 'none' }}
                dangerouslySetInnerHTML={{ __html: selectedPage.content || '<p class="italic">Empty content</p>' }} 
              />
            </div>
          </div>
          
          <button 
            onClick={() => setSelectedPage(null)}
            className="mt-6 px-8 py-3 bg-white text-[#2e4063] rounded-2xl font-bold shadow-xl hover:scale-105 transition-transform"
          >
            Close Preview
          </button>
        </div>
      )}

      <style>{`
        .preview-content h1, .preview-content h2, .preview-content h3 { margin: 0.5em 0; color: inherit; }
        .preview-content p { margin: 1em 0; color: inherit; font-size: 1.3em; line-height: 1.6; }
        .preview-content ul { list-style-type: disc; padding-left: 2em; margin: 1em 0; color: inherit; }
        .preview-content ol { list-style-type: decimal; padding-left: 2em; margin: 1em 0; color: inherit; }
        .preview-content li { margin-bottom: 0.5em; }
        .preview-content strong { color: inherit; font-weight: 800; }
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0, 0, 0, 0.2); }
      `}</style>
    </div>
  )
}

export default BookReadOnlyView