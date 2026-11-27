
import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Position,
} from 'reactflow'
import type { Node, Edge, Connection } from 'reactflow'
// @ts-ignore - CSS import handled by Vite
import 'reactflow/dist/style.css'
import { getApiUrl } from '../../lib/apiConfig'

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
  bookId: number
  gameId: number | null
  nextLinks: PageLink[]
}

interface LinkDialogData {
  sourcePageIndex: number
  targetPageIndex: number
  connection: Connection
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

const BookTreeView = () => {
  const { bookId } = useParams<{ bookId: string }>()
  const navigate = useNavigate()
  
  const [pages, setPages] = useState<Page[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [_error, setError] = useState<string | null>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkDialogData, setLinkDialogData] = useState<LinkDialogData | null>(null)
  const [linkChoice, setLinkChoice] = useState('')
  const [linkXp, setLinkXp] = useState(0)
  const [selectedClasses, setSelectedClasses] = useState<string[]>([])
  
  const [hasValidStartPage, setHasValidStartPage] = useState(true)

  const pagesRef = useRef<Page[]>([])
  const edgesRef = useRef<Edge[]>([])
  const nodesRef = useRef<Node[]>([])

  const classesList = ['*', 'mage', 'knight', 'king', 'peasant', 'citizen']

  useEffect(() => {
    pagesRef.current = pages
  }, [pages])

  useEffect(() => {
    edgesRef.current = edges
  }, [edges])

  useEffect(() => {
    nodesRef.current = nodes
  }, [nodes])

  const toggleClass = (cls: string) => {
    setSelectedClasses(prev => 
      prev.includes(cls) 
        ? prev.filter(c => c !== cls)
        : [...prev, cls]
    )
  }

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
            label: `${link.choice}\n(+${link.xp} XP)`,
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
              strokeDasharray: '0',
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
            if (adj.has(p.id)) {
                adj.get(p.id)!.push(link.nextPageId)
            }
            if (incomingCount.has(link.nextPageId)) {
                incomingCount.set(link.nextPageId, incomingCount.get(link.nextPageId)! + 1)
            }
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
        const children = childrenIds
            .map(id => pageMap.get(id))
            .filter((p): p is Page => !!p)
        
        children.sort((a, b) => a.id - b.id)
        queue.push(...children)
    }

    currentPages.forEach(p => {
        if (!visited.has(p.id)) {
            newIndexMap.set(p.id, currentIndex++)
        }
    })

    const updatedPages = currentPages.map(p => ({
        ...p,
        index: newIndexMap.get(p.id) || p.index
    }))

    return updatedPages.map(p => ({
        ...p,
        nextLinks: p.nextLinks.map(link => ({
            ...link,
            nextPage: {
                index: newIndexMap.get(link.nextPageId) || link.nextPage.index
            }
        }))
    })).sort((a, b) => a.index - b.index)
  }

  const isValidConnection = useCallback((connection: Connection) => {
    if (!connection.source || !connection.target) return false

    if (connection.source === connection.target) return false

    const isDuplicate = edgesRef.current.some(
      edge => edge.source === connection.source && edge.target === connection.target
    )
    if (isDuplicate) return false

    if (pagesRef.current.length === 0) return true

    const targetId = connection.target
    const currentEdgeTargets = new Set(edgesRef.current.map(e => e.target))
    const potentialRoots = pagesRef.current.filter(p => {
       const pId = `page-${p.index}`
       return !currentEdgeTargets.has(pId)
    })

    if (potentialRoots.length === 1 && `page-${potentialRoots[0].index}` === targetId) {
       return false
    }

    return true
  }, [])

  const generateNodes = useCallback((currentPages: Page[], currentEdges: Edge[]) => {
    const incomingEdgeTargets = new Set<string>()
    currentEdges.forEach(edge => {
      incomingEdgeTargets.add(edge.target)
    })

    const potentialStarts: string[] = []
    
    currentPages.forEach(p => {
        const pId = `page-${p.index}`
        const hasIncoming = incomingEdgeTargets.has(pId)
        const hasOutgoing = p.nextLinks && p.nextLinks.length > 0

        if (!hasIncoming && hasOutgoing) {
            potentialStarts.push(pId)
        }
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

      if (!hasIncoming && !hasOutgoing) {
        nodeState = 'ALONE'
      } else if (hasIncoming && !hasOutgoing) {
        nodeState = 'END'
      } else if (hasIncoming && hasOutgoing) {
        nodeState = 'BASIC'
      } else if (!hasIncoming && hasOutgoing) {
        if (potentialStarts.length > 1) {
            nodeState = 'MISSING_START'
        } else {
            nodeState = 'START'
        }
      }

      const getStylesForState = (state: string) => {
        switch(state) {
            case 'START': return { 
                bg: '#ffffff', border: '3px solid #10b981', shadow: '0 0 15px rgba(16, 185, 129, 0.3)', 
                badgeBg: 'bg-green-500', badgeText: 'START' 
            }
            case 'MISSING_START': return { 
                bg: '#fff7ed', border: '3px solid #f97316', shadow: '0 0 15px rgba(249, 115, 22, 0.3)', 
                badgeBg: 'bg-orange-500', badgeText: 'MISSING START' 
            }
            case 'ALONE': return { 
                bg: '#fef2f2', border: '3px solid #ef4444', shadow: '0 0 15px rgba(239, 68, 68, 0.4)', 
                badgeBg: 'bg-red-500', badgeText: 'ALONE' 
            }
            case 'END': return { 
                bg: '#fffbeb', border: '2px solid #f59e0b', shadow: '0 10px 15px -3px rgba(46, 64, 99, 0.1)', 
                badgeBg: 'bg-amber-500', badgeText: 'END' 
            }
            default: return { 
                bg: '#ffffff', border: '2px solid #2e4063', shadow: '0 10px 15px -3px rgba(46, 64, 99, 0.1)', 
                badgeBg: '', badgeText: '' 
            }
        }
      }

      const styles = getStylesForState(nodeState)

      return {
        id: nodeId,
        type: 'default',
        position: { x: 0, y: 0 },
        data: { 
          label: (
            <div className="relative p-3 group font-sans">
                <button 
                onClick={(e) => handleDeleteNode(e, nodeId)}
                className="absolute -top-4 -right-4 w-8 h-8 bg-white text-red-500 border border-red-200 rounded-full flex items-center justify-center shadow-md hover:bg-red-50 hover:border-red-400 transition-all z-50 opacity-0 group-hover:opacity-100"
                title="Delete node"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18"></path>
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                </svg>
              </button>

              <div className="flex items-center gap-2 mb-2">
                <div className="font-bold text-sm text-[#2e4063]">Page {page.index}</div>
                {styles.badgeText && (
                  <span className={`text-[10px] ${styles.badgeBg} text-white px-2 py-0.5 rounded-full font-bold shadow-sm`}>
                    {styles.badgeText}
                  </span>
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

  const updateBookStructure = async (currentPages: Page[]) => {
    const reorderedPages = recalculateIndices(currentPages)
    const reorderedEdges = generateEdgesFromPages(reorderedPages)

    setPages(reorderedPages)
    setEdges(reorderedEdges)
    setNodes(generateNodes(reorderedPages, reorderedEdges))

    try {
        await fetch(getApiUrl(`/api/updatePagesIndices`), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reorderedPages.map(p => ({ id: p.id, index: p.index }))),
            credentials: 'include'
        })

        const incomingEdgeTargets = new Set(reorderedEdges.map(e => e.target))
        let potentialStartsCount = 0
        let aloneCount = 0

        reorderedPages.forEach(p => {
            const pId = `page-${p.index}`
            const hasIncoming = incomingEdgeTargets.has(pId)
            const hasOutgoing = p.nextLinks && p.nextLinks.length > 0

            if (!hasIncoming) {
                if (hasOutgoing) {
                    potentialStartsCount++
                } else {
                    aloneCount++
                }
            }
        })

        const isPlayable = (potentialStartsCount === 1) && (aloneCount === 0)
        const status = isPlayable ? "DRAFT_READY" : "DRAFT"
        
        console.log("Is playable:", isPlayable, "Status:", status)
        
        await fetch(getApiUrl(`/api/updateBookStatus`), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookId, isPlayable, status }),
            credentials: 'include'
        })
    } catch (err) {
        console.error("Error updating book structure:", err)
    }
  }

  const onConnect = useCallback((connection: Connection) => {
    const sourceIndex = parseInt(connection.source?.replace('page-', '') || '0', 10)
    const targetIndex = parseInt(connection.target?.replace('page-', '') || '0', 10)
    
    setLinkDialogData({
      sourcePageIndex: sourceIndex,
      targetPageIndex: targetIndex,
      connection
    })
    setLinkChoice('')
    setLinkXp(0)
    setSelectedClasses([])
    setShowLinkDialog(true)
  }, [])

  useEffect(() => {
    if (pages.length === 0) {
      setHasValidStartPage(false)
      return
    }

    const incomingEdgeTargets = new Set(edges.map(e => e.target))
    let potentialStartsCount = 0
    let aloneCount = 0
    
    pages.forEach(p => {
        const pId = `page-${p.index}`
        const hasIncoming = incomingEdgeTargets.has(pId)
        const hasOutgoing = p.nextLinks && p.nextLinks.length > 0

        if (!hasIncoming) {
            if (hasOutgoing) potentialStartsCount++
            else aloneCount++
        }
    })
    
    setHasValidStartPage(potentialStartsCount === 1 && aloneCount === 0)
  }, [pages, edges])

  const handleConfirmLink = async () => {
    if (!linkDialogData) return
    if (!linkChoice.trim()) return

    const { sourcePageIndex, targetPageIndex } = linkDialogData
    const sourcePage = pages.find(p => p.index === sourcePageIndex)
    const targetPage = pages.find(p => p.index === targetPageIndex)

    if (!sourcePage || !targetPage) {
      console.error("Source or target page not found")
      return
    }

    try {
      const response = await fetch(getApiUrl(`/api/createLinkPage`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId,
          fromPageId: sourcePage.id,
          toPageId: targetPage.id,
          choice: linkChoice,
          xp: linkXp,
          classes: selectedClasses
        }),
        credentials: 'include'
      })

      if (!response.ok) throw new Error("Failed to create link")

      const updatedPages = pages.map(p => {
        if (p.id === sourcePage.id) {
          return {
            ...p,
            nextLinks: [...p.nextLinks, {
              pageId: sourcePage.id,
              nextPageId: targetPage.id,
              choice: linkChoice,
              xp: linkXp,
              classes: selectedClasses,
              nextPage: {
                index: targetPage.index
              }
            }]
          }
        }
        return p
      })

      await updateBookStructure(updatedPages)

    } catch (error) {
        console.error(error)
    }

    setShowLinkDialog(false)
    setLinkDialogData(null)
  }

  const handleCancelLink = () => {
    setShowLinkDialog(false)
    setLinkDialogData(null)
  }

  const handleDeleteNode = async (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation()
    
    const currentPages = pagesRef.current

    const pageIndex = parseInt(nodeId.replace('page-', ''), 10)
    const page = currentPages.find(p => p.index === pageIndex)
    
    if (!page) {
        console.error("Page not found in refs", nodeId, currentPages)
        return
    }

    try {
      const response = await fetch(getApiUrl(`/api/deletePage/${page.id}`), {
        method: "DELETE",
        credentials: "include",
      })

      if (!response.ok) {
        const data = await response.json()
        console.error("Error deleting page:", data.error)
        return
      }

      const newPages = currentPages
        .filter(p => p.id !== page.id)
        .map(p => ({
          ...p,
          nextLinks: p.nextLinks.filter(link => link.nextPageId !== page.id)
        }))

      await updateBookStructure(newPages)

    } catch (error) {
      console.error("Error deleting page:", error)
    }
  }

  const handleCreateNewPage = async () => {
    const nextIndex = pages.length > 0 ? Math.max(...pages.map(p => p.index)) + 1 : 1

    try {
        const response = await fetch(getApiUrl(`/api/createNewPage`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookId,
            index: nextIndex,
            content: ""
          }),
          credentials: 'include',
        })
        
        if (!response.ok) throw new Error("Failed to create page")
        const newPageData = await response.json()

        const tempPage: Page = {
          id: newPageData.id,
          index: newPageData.index, 
          content: '',
          bookId: Number(bookId),
          gameId: null,
          nextLinks: []
        }
    
        const updatedPages = [...pages, tempPage]
        await updateBookStructure(updatedPages)

    } catch (error) {
        console.error(error)
    }
  }

  const handleCreateFirstPage = async () => {
    try {
      const response = await fetch(`http://localhost:3000/createNewPage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookId: bookId,
          choice: "",
          xp: 0,
          index: 1
        }),
        credentials: 'include',
      })
      
      if (response.ok) {
        navigate(`/bookEdit/${bookId}/1`)
      }
    } catch (error) {
      console.error("Error creating first page:", error)
    }
  }

  useEffect(() => {
    const fetchPages = async () => {
      if (!bookId) return
      
      setIsLoading(true)
      setError(null)
      
      try {
        const response = await fetch(getApiUrl(`/api/getPages/${bookId}`))
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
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
            classes: link.requiredClasses 
              ? link.requiredClasses.map((rc: any) => rc.className) 
              : link.classes || []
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
        console.error("Fetch error:", error)
        setError(error instanceof Error ? error.message : "Error loading pages")
        setIsLoading(false)
      }
    }
    
    fetchPages()
  }, [bookId, generateNodes])

  const handleNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    const pageIndex = node.id.replace('page-', '')
    navigate(`/bookEdit/${bookId}/${pageIndex}`)
  }, [bookId, navigate])

  if (isLoading) {
    return (
      <div className="h-screen bg-[#aec4e3] flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-3xl shadow-xl border border-[#8aa1bf]/30">
          <div className="text-2xl text-[#2e4063] font-bold mb-2">Loading tree view...</div>
          <div className="text-sm text-[#4b6383]">Fetching pages for book {bookId}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-[#aec4e3] flex flex-col relative selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-10 sticky top-0">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio - Tree View</h1>
        <div className="flex gap-4">
          {pages.length > 0 && (
            <button
              onClick={handleCreateNewPage}
              className="px-6 py-2 bg-[#4b6383] text-white rounded-full font-bold text-sm hover:bg-[#6a81a0] transition-colors flex items-center gap-2 shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              New Page
            </button>
          )}
          <button
            onClick={() => navigate('/booksPanel')}
            className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold text-sm hover:bg-[#aec4e3] transition-colors shadow-sm"
          >
            Back to Books
          </button>
        </div>
      </div>

      <div className="flex-1 relative bg-[#f1f5f9]">
        {pages.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[#aec4e3]">
            <div className="bg-white rounded-3xl shadow-xl p-10 text-center border border-[#8aa1bf]/30 max-w-md mx-4">
              <div className="text-2xl text-[#2e4063] font-bold mb-2">No pages found</div>
              <p className="text-[#4b6383] mb-6">Start your story by creating the first page.</p>
                  <div className="flex gap-4 mt-4 justify-center">
              <button
                onClick={handleCreateFirstPage}
                className="px-8 py-3 bg-[#4b6383] text-white rounded-xl font-bold hover:bg-[#2e4063] transition-colors shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                Create the first page
              </button>
            </div>
            </div>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            onConnect={onConnect}
            isValidConnection={isValidConnection}
            fitView
            fitViewOptions={{
              padding: 0.2,
              maxZoom: 1.2,
            }}
            minZoom={0.1}
            maxZoom={2}
            attributionPosition="bottom-left"
            defaultEdgeOptions={{
              type: 'smoothstep',
            }}
          >
            <Controls 
              showInteractive={false}
              className="bg-white border border-[#8aa1bf] rounded-xl overflow-hidden shadow-lg !m-4"
            />
            <Background 
              color="#8aa1bf" 
              gap={20} 
              size={1}
              className="bg-[#f8fafc]"
            />
          </ReactFlow>
        )}
      </div>

      <div className="absolute top-20 right-4 bg-white p-5 rounded-2xl shadow-xl border border-[#8aa1bf]/30 z-10 w-56">
        <h3 className="font-bold text-[#2e4063] mb-3 text-sm uppercase tracking-wide">Class Legend</h3>
        <div className="flex flex-col gap-2.5">
          {Object.entries(CLASS_COLORS).map(([role, color]) => (
            role !== '*' && (
              <div key={role} className="flex items-center gap-3">
                <div 
                  className="w-3 h-3 rounded-full shadow-sm ring-1 ring-black/5" 
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs text-[#4b6383] font-bold capitalize">{role}</span>
              </div>
            )
          ))}
          <div className="flex items-center gap-3 mt-1 pt-2 border-t border-gray-100">
            <div 
              className="w-3 h-3 rounded-full shadow-sm ring-1 ring-black/5" 
              style={{ backgroundColor: CLASS_COLORS['*'] }}
            />
            <span className="text-xs text-[#4b6383] font-bold">Standard</span>
          </div>
        </div>
      </div>

      {!hasValidStartPage && pages.length > 0 && (
         <div className="fixed bottom-24 right-8 bg-red-50 border border-red-200 text-red-600 p-6 rounded-2xl shadow-2xl z-50 max-w-sm">
           <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-red-100 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
             </div>
             <p className="font-bold text-lg">Logic Error</p>
           </div>
           <p className="text-sm opacity-90 leading-relaxed">
             The story structure is invalid. Ensure you have exactly ONE start page (no incoming links, has outgoing links) and NO alone pages.
           </p>
         </div>
      )}

      {showLinkDialog && (
        <div className="fixed inset-0 flex items-center justify-center z-[9999] backdrop-blur-sm bg-[#2e4063]/40 p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border border-[#8aa1bf]/30 animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold text-[#2e4063] mb-6">Create Connection</h2>
            
            <div className="mb-5">
              <label className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                Choice Text
              </label>
              <input
                type="text"
                value={linkChoice}
                onChange={(e) => setLinkChoice(e.target.value)}
                className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2e4063] transition-all text-[#2e4063] ${
                    !linkChoice.trim() ? 'border-red-300 bg-red-50' : 'border-[#8aa1bf]'
                }`}
                placeholder="e.g., Go left"
              />
            </div>

            <div className="mb-5">
              <label className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                XP Points
              </label>
              <input
                type="number"
                value={linkXp}
                onChange={(e) => setLinkXp(Number(e.target.value))}
                className="w-full px-4 py-3 border border-[#8aa1bf] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2e4063] transition-all text-[#2e4063]"
                placeholder="0"
              />
            </div>

            <div className="mb-8">
              <label className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                Required Classes
              </label>
              <div className="flex flex-wrap gap-2">
                {classesList.map((cls) => {
                  const isSelected = selectedClasses.includes(cls)
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => toggleClass(cls)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                        isSelected 
                          ? 'bg-[#2e4063] text-white border-[#2e4063] shadow-md transform scale-105' 
                          : 'bg-white text-[#4b6383] border-[#8aa1bf] hover:bg-[#aec4e3]/20 hover:border-[#4b6383]'
                      }`}
                    >
                      {cls === '*' ? 'Any (*)' : cls.charAt(0).toUpperCase() + cls.slice(1)}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCancelLink}
                className="flex-1 px-6 py-3 bg-white border border-[#8aa1bf] text-[#4b6383] rounded-xl font-bold hover:bg-[#f1f5f9] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLink}
                disabled={!linkChoice.trim()}
                className={`flex-1 px-6 py-3 rounded-xl font-bold transition-all shadow-md ${
                    !linkChoice.trim() 
                    ? 'bg-[#aec4e3] text-white cursor-not-allowed' 
                    : 'bg-[#4b6383] text-white hover:bg-[#2e4063] hover:shadow-lg'
                }`}
              >
                Create Link
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border-t border-[#8aa1bf]/30 px-8 py-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between text-sm">
            <div className="flex gap-8">
              <div className="text-[#4b6383]">
                <span className="font-bold text-[#2e4063] text-lg">{pages.length}</span> <span className="text-xs uppercase font-bold tracking-wide">Pages</span>
              </div>
              <div className="text-[#4b6383]">
                <span className="font-bold text-[#2e4063] text-lg">{edges.length}</span> <span className="text-xs uppercase font-bold tracking-wide">Connections</span>
              </div>
            </div>
            <div className="flex items-center gap-6 text-[#4b6383] font-medium text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full shadow-sm"></div>
                <span>Start Point</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-orange-500 rounded-full shadow-sm"></div>
                <span>Missing Start</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-amber-500 rounded-full shadow-sm"></div>
                <span>Ending</span>
              </div>
                <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full shadow-sm"></div>
                <span>Alone</span>
              </div>
              <div className="w-px h-4 bg-[#8aa1bf]/50 mx-2"></div>
              <div>Click node to edit • Drag to connect</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookTreeView