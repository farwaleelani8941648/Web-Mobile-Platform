import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getApiUrl, getImageUrl } from '../../lib/apiConfig'

const BookEdit = () => {
  const { bookId, pageIndex } = useParams<{ bookId: string; pageIndex: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [choiceText, setChoiceText] = useState('')
  const [content, setContent] = useState('')
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set())
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [_pages, setPages] = useState<any[]>([])
  const [currentPage, setCurrentPage] = useState<any>(null)
  const [_isLoading, setIsLoading] = useState(true)
  
  const [choiceXp, setChoiceXp] = useState('0')
  const [selectedClasses, setSelectedClasses] = useState<string[]>(['*'])
  const [selectedPageType, setSelectedPageType] = useState<string>('regular')
  const [gameXP, setGameXP] = useState('5')

  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null)
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const [showPrevModal, setShowPrevModal] = useState(false)

  const classesList = ['*', 'mage', 'knight', 'king', 'peasant', 'citizen']

  const getFullImageUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) {
      return path;
    }
    return getImageUrl(path);
  };

  useEffect(() => {
    const fetchPages = async () => {
      if (pageIndex && bookId) {
        setIsLoading(true)
        setContent('')
        if (editorRef.current) {
          editorRef.current.innerHTML = ''
        }
        setPendingImageFile(null)
        setBackgroundImageUrl(null)
        
        try {
          const response = await fetch(getApiUrl(`/api/getNeighboursPages/${bookId}/${pageIndex}`), { 
            credentials: 'include' 
          })
          const data = await response.json()
          setContent(data.currentPage?.content || '')
          setPages(data.allPages || [])
          setCurrentPage(data.currentPage || null)

          if (data.currentPage?.imageUrl) {
            setBackgroundImageUrl(data.currentPage.imageUrl)
          }

          if (data.currentPage?.gameXP !== undefined && data.currentPage?.gameXP !== null) {
            setGameXP(String(data.currentPage.gameXP))
          } else {
            setGameXP('5')
          }
        } catch (error) {
          console.error("Fetch error:", error)
        } finally {
          setIsLoading(false)
        }
      }
    }
    fetchPages()
  }, [pageIndex, bookId])

  useEffect(() => {
    if (!editorRef.current) return
    if (content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content
    }
  }, [content])

  const handleBack = () => {
    navigate(`/booksPanel`)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB')
      return
    }

    setPendingImageFile(file)

    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result as string
      setBackgroundImageUrl(result)
    }
    reader.readAsDataURL(file)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDeleteBackground = () => {
    setBackgroundImageUrl(null)
    setPendingImageFile(null)
  }

  const handleSavePage = async () => {
    if (!user) {
      alert('User not authenticated')
      return
    }
    try {
      setIsSaving(true)
      
      const formData = new FormData()
      formData.append('content', content)

      if (pendingImageFile) {
        formData.append('image', pendingImageFile)
      }

      formData.append('userId', user.id);
      formData.append('userEmail', user.email);

      if (currentPage?.gameType === 'tictactoe' || currentPage?.gameType === 'memory') {
        formData.append('gameXP', gameXP);
      }

      const response = await fetch(getApiUrl(`/api/savePage/${currentPage?.id}?bookId=${bookId}`), {
        method: 'PUT',
        body: formData,
        credentials: 'include',
      })

      const result = await response.json()

      if (response.ok) {
        if (result.data) {
          setContent(result.data.content)
          if (result.data.imageUrl) {
            setBackgroundImageUrl(result.data.imageUrl)
          }
        }
        setPendingImageFile(null)
        alert('Page saved!')
      } else {
        alert(`Error: ${result.error}`)
      }
    } catch (error) {
      alert('Error saving page')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePreviousPageClick = () => {
    const prevLinks = currentPage?.prevLinks || []
    if (prevLinks.length === 0) return

    if (prevLinks.length === 1) {
      navigate(`/bookEdit/${bookId}/${prevLinks[0].page.index}`)
    } else {
      setShowPrevModal(true)
    }
  }

  const handleTreeView = () => {
    navigate(`/bookTreeView/${bookId}`)
  }

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value)
    updateContent()
  }

  const updateContent = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML)
      
      const formats = new Set<string>()
      
      if (document.queryCommandState('bold')) formats.add('bold')
      if (document.queryCommandState('italic')) formats.add('italic')
      if (document.queryCommandState('underline')) formats.add('underline')
      if (document.queryCommandState('insertUnorderedList')) formats.add('ul')
      if (document.queryCommandState('insertOrderedList')) formats.add('ol')
      if (document.queryCommandState('justifyLeft')) formats.add('justifyLeft')
      if (document.queryCommandState('justifyCenter')) formats.add('justifyCenter')
      if (document.queryCommandState('justifyRight')) formats.add('justifyRight')
      
      const selection = window.getSelection()
      if (selection && selection.anchorNode) {
        let node = selection.anchorNode.parentElement
        while (node && node !== editorRef.current) {
          const tagName = node.tagName?.toLowerCase()
          if (tagName === 'h1') formats.add('h1')
          if (tagName === 'h2') formats.add('h2')
          if (tagName === 'h3') formats.add('h3')
          if (tagName === 'p') formats.add('p')
          node = node.parentElement
        }
      }
      setActiveFormats(formats)
    }
  }

  const toggleClass = (cls: string) => {
    if (cls === '*') {
      setSelectedClasses(['*'])
      return
    }

    let newClasses = selectedClasses.filter(c => c !== '*')
    
    if (newClasses.includes(cls)) {
      newClasses = newClasses.filter(c => c !== cls)
    } else {
      newClasses.push(cls)
    }

    if (newClasses.length === 0) {
      newClasses = ['*']
    }

    setSelectedClasses(newClasses)
  }

  const handleAddNextPage = async () => {
    if (!user) {
      alert('User not authenticated')
      return
    }
    if (!choiceText.trim()) {
      alert('Please enter a choice text')
      return
    }

    const xpValue = parseInt(choiceXp, 10)
    
    if (isNaN(xpValue) || xpValue < 0 || !Number.isInteger(xpValue)) {
      alert('XP must be a positive integer')
      return
    }

    try {
      const response = await fetch(getApiUrl(`/api/createNewPage`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookId: bookId,
          choice: choiceText.trim(),
          xp: xpValue,
          requiredClasses: selectedClasses,
          currentPageId: currentPage.id,
          gameType: selectedPageType === 'regular' ? null : selectedPageType,
          gameXP: (selectedPageType === 'tictactoe' || selectedPageType === 'memory') ? parseInt(gameXP, 10) : null
        }),
        credentials: 'include',
      })

      const data = await response.json()

      if (response.ok) {
        alert('New page created successfully!')
        setChoiceText('')
        setChoiceXp('0')
        setSelectedClasses(['*'])
        setSelectedPageType('regular')
        setGameXP('5')

        if (data.newPageIndex !== undefined) {
          navigate(`/bookEdit/${bookId}/${data.newPageIndex}`)
        }
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      alert('Error creating page')
    }
  }

  const prevLinks = currentPage?.prevLinks || []
  const hasPreviousPage = prevLinks.length > 0
  
  const nextPages = currentPage?.nextLinks?.map((link: any) => {
    const rawClasses = link.requiredClasses || []
    let classesArray: string[] = []

    if (rawClasses.length > 0 && typeof rawClasses[0] === 'object' && rawClasses[0].className !== undefined) {
        classesArray = rawClasses.map((rc: any) => rc.className)
    } else if (Array.isArray(rawClasses) && rawClasses.every((item: any) => typeof item === 'string')) {
        classesArray = rawClasses
    } else {
        classesArray = ['*']
    }

    if (classesArray.length === 0) {
        classesArray = ['*']
    }

    return {
        choice: link.choice,
        xp: link.xp,
        requiredClasses: classesArray,
        nextPageIndex: link.nextPage?.index,
    }
  }) || []


  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-10 sticky top-0">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <div className="flex gap-4">
          <button onClick={handleTreeView} className="px-4 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold text-sm hover:bg-[#aec4e3] transition-colors shadow-sm">Tree View</button>
          
          <button 
            onClick={handlePreviousPageClick} 
            disabled={!hasPreviousPage} 
            className="px-4 py-2 bg-[#4b6383] text-white rounded-full font-bold text-sm hover:bg-[#6a81a0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            ← Previous
          </button>

          <button onClick={handleSavePage} disabled={isSaving} className="px-4 py-2 bg-[#4b6383] text-white rounded-full font-bold text-sm hover:bg-[#6a81a0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">{isSaving ? 'Saving...' : 'Save Page'}</button>
          <button onClick={handleBack} className="px-4 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold text-sm hover:bg-[#aec4e3] transition-colors shadow-sm">Back to Books</button>
        </div>
      </div>
            
      <div className="flex-1 p-8">
        <div className="max-w-5xl mx-auto">
          
          <div className="bg-white rounded-3xl shadow-lg shadow-[#2e4063]/10 p-8 mb-6 border border-[#8aa1bf]/30">
            <h2 className="text-2xl font-bold text-[#2e4063] mb-6">Page - Editor</h2>

            {(currentPage?.gameType === 'tictactoe' || currentPage?.gameType === 'memory') && (
              <div className="mb-6 p-4 bg-gradient-to-r from-[#aec4e3]/20 to-[#8aa1bf]/20 rounded-xl border border-[#8aa1bf]/30">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {currentPage.gameType === 'tictactoe' ? '❌⭕' : '🎴'}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#2e4063] uppercase tracking-wide">
                      Mini-Game Page: {currentPage.gameType === 'tictactoe' ? 'Tic Tac Toe' : 'Memory'}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <label htmlFor="currentGameXP" className="text-xs text-[#4b6383] font-semibold">
                        Game XP:
                      </label>
                      <input
                        id="currentGameXP"
                        type="number"
                        value={gameXP}
                        onChange={(e) => setGameXP(e.target.value)}
                        min="0"
                        className="w-20 px-2 py-1 text-sm border border-[#8aa1bf] rounded focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none text-[#2e4063]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 flex-wrap mb-4 bg-[#f8fafc] p-3 rounded-xl border border-[#8aa1bf]/20">
              <button onClick={() => execCommand('bold')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 font-bold transition-colors ${activeFormats.has('bold') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>B</button>
              <button onClick={() => execCommand('italic')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 italic transition-colors ${activeFormats.has('italic') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>I</button>
              <button onClick={() => execCommand('underline')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 underline transition-colors ${activeFormats.has('underline') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>U</button>
              
              <div className="w-px h-6 bg-[#8aa1bf] mx-2"></div>
              
              <button onClick={() => execCommand('formatBlock', '<h1>')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 font-bold transition-colors ${activeFormats.has('h1') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>H1</button>
              <button onClick={() => execCommand('formatBlock', '<h2>')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 font-bold transition-colors ${activeFormats.has('h2') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>H2</button>
              <button onClick={() => execCommand('formatBlock', '<p>')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 transition-colors ${activeFormats.has('p') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>P</button>
              
              <div className="w-px h-6 bg-[#8aa1bf] mx-2"></div>
              
              <button onClick={() => execCommand('insertUnorderedList')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 transition-colors ${activeFormats.has('ul') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>• List</button>

              <div className="w-px h-6 bg-[#8aa1bf] mx-2"></div>

              <button onClick={() => execCommand('justifyLeft')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 transition-colors ${activeFormats.has('justifyLeft') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>⬅</button>
              <button onClick={() => execCommand('justifyCenter')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 transition-colors ${activeFormats.has('justifyCenter') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>↔</button>
              <button onClick={() => execCommand('justifyRight')} className={`px-3 py-2 border border-[#8aa1bf]/50 rounded hover:bg-[#aec4e3]/20 transition-colors ${activeFormats.has('justifyRight') ? 'bg-[#2e4063] text-white border-[#2e4063]' : 'bg-white text-[#2e4063]'}`}>➡</button>
              
              <div className="w-px h-6 bg-[#8aa1bf] mx-2"></div>

              <input type="color" onChange={(e) => execCommand('foreColor', e.target.value)} className="w-10 h-9 border border-[#8aa1bf]/50 rounded cursor-pointer" title="Text Color" />
              
              <div className="w-px h-6 bg-[#8aa1bf] mx-2"></div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={!!backgroundImageUrl && !pendingImageFile}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className={`px-3 py-2 border rounded-lg flex items-center gap-1 transition-colors font-medium text-sm ${
                  !!backgroundImageUrl && !pendingImageFile
                    ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-white border-[#8aa1bf]/50 hover:bg-[#aec4e3]/20 text-[#2e4063] cursor-pointer shadow-sm'
                }`}
              >
                Set Background
              </label>

              {backgroundImageUrl && (
                <button
                  onClick={handleDeleteBackground}
                  className="px-3 py-2 border border-red-200 rounded-lg hover:bg-red-50 bg-white text-red-500 font-medium text-sm transition-colors shadow-sm"
                >
                  Remove Background
                </button>
              )}
            </div>

            <div className="border border-[#8aa1bf] rounded-xl bg-white shadow-inner">
              <div
                ref={editorRef}
                contentEditable
                onInput={updateContent}
                onBlur={updateContent}
                onKeyUp={updateContent}
                onMouseUp={updateContent}
                className="min-h-[200px] p-6 focus:outline-none text-[#2e4063] text-lg leading-relaxed"
                style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}
              >
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-lg shadow-[#2e4063]/10 p-8 mb-6 border border-[#8aa1bf]/30">
            <h2 className="text-2xl font-bold text-[#2e4063] mb-4">Page - Preview</h2>
            
            <div
              className="min-h-[400px] p-8 border border-[#8aa1bf]/50 rounded-2xl preview-content relative overflow-hidden shadow-inner bg-[#f8fafc]"
            >
              {backgroundImageUrl && (
                <img 
                  src={getFullImageUrl(backgroundImageUrl) || ''} 
                  alt="Background" 
                  crossOrigin="use-credentials"
                  className="absolute inset-0 w-full h-full object-cover z-0"
                />
              )}
              <div 
                className="relative z-10"
                dangerouslySetInnerHTML={{ __html: content || '<p style="color: #94a3b8; font-style: italic;">Start writing your story above...</p>' }}
              />
            </div>
          </div>

          {nextPages.length > 0 && (
            <div className="bg-white rounded-3xl shadow-lg shadow-[#2e4063]/10 p-8 mb-6 border border-[#8aa1bf]/30">
              <h3 className="text-xl font-bold text-[#2e4063] mb-4">Next Pages</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {nextPages.map((link: any, index: number) => (
                  <button
                    key={index}
                    onClick={() => navigate(`/bookEdit/${bookId}/${link.nextPageIndex}`)}
                    className="p-4 border border-[#8aa1bf]/50 rounded-xl hover:border-[#4b6383] hover:bg-[#aec4e3]/10 transition-all text-left flex flex-col justify-start min-h-[100px] group shadow-sm hover:shadow-md bg-white"
                  >
                    <p className="font-bold text-[#2e4063] mb-2 w-full group-hover:text-[#4b6383] transition-colors">
                      {link.choice}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-[#4b6383] flex-shrink-0 mt-auto">
                      <span className="font-bold bg-[#aec4e3]/30 px-2 py-1 rounded">XP: {link.xp}</span>
                      <div className="flex flex-wrap gap-1">
                        {link.requiredClasses && link.requiredClasses.map((cls: string) => (
                           <span 
                             key={cls} 
                             className="bg-[#2e4063] text-white px-2 py-1 rounded-md text-[10px] uppercase font-bold tracking-wide"
                           >
                            {cls === '*' ? 'Any' : cls}
                           </span>
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl shadow-lg shadow-[#2e4063]/10 p-8 border border-[#8aa1bf]/30">
            <h3 className="text-xl font-bold text-[#2e4063] mb-6">Add Next Page</h3>
            
            <div className="flex flex-col gap-6">
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label htmlFor="choice" className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                    Choice Text
                  </label>
                  <input
                    id="choice"
                    type="text"
                    value={choiceText}
                    onChange={(e) => setChoiceText(e.target.value)}
                    placeholder="Enter the player choice..."
                    className="w-full px-4 py-3 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063]"
                  />
                </div>
                
                <div className="w-32">
                  <label htmlFor="xp" className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                    XP Gain
                  </label>
                  <input
                    id="xp"
                    type="number"
                    value={choiceXp}
                    onChange={(e) => setChoiceXp(e.target.value)}
                    min="0"
                    className="w-full px-4 py-3 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all text-[#2e4063]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#4b6383] mb-3 uppercase tracking-wide">
                  Page Type
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['regular', 'snake', 'tictactoe', 'memory'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedPageType(type)}
                      className={`px-4 py-3 rounded-lg text-sm font-bold transition-all border shadow-sm ${
                        selectedPageType === type
                          ? 'bg-[#2e4063] text-white border-[#2e4063] transform scale-105'
                          : 'bg-white text-[#4b6383] border-[#8aa1bf] hover:bg-[#aec4e3]/20 hover:border-[#4b6383]'
                      }`}
                    >
                      {type === 'regular' ? '📄 Regular' : type === 'snake' ? '🐍 Snake' : type === 'tictactoe' ? '❌⭕ TicTacToe' : '🎴 Memory'}
                    </button>
                  ))}
                </div>
              </div>

              {(selectedPageType === 'tictactoe' || selectedPageType === 'memory') && (
                <div>
                  <label htmlFor="gameXP" className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                    Game XP (Won on victory)
                  </label>
                  <input
                    id="gameXP"
                    type="number"
                    value={gameXP}
                    onChange={(e) => setGameXP(e.target.value)}
                    min="0"
                    className="w-full px-4 py-3 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all text-[#2e4063]"
                    placeholder="Ex: 5"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-[#4b6383] mb-3 uppercase tracking-wide">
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
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all border shadow-sm ${
                          isSelected 
                            ? 'bg-[#2e4063] text-white border-[#2e4063] transform scale-105' 
                            : 'bg-white text-[#4b6383] border-[#8aa1bf] hover:bg-[#aec4e3]/20 hover:border-[#4b6383]'
                        }`}
                      >
                        {cls === '*' ? 'Any (*)' : cls.charAt(0).toUpperCase() + cls.slice(1)}
                      </button>
                    )
                  })}
                </div>
              </div>
              
              <button
                type="button"
                onClick={handleAddNextPage}
                disabled={!choiceText.trim()}
                className={`w-full py-4 rounded-xl font-bold text-lg tracking-wide transition-all shadow-md mt-2 ${
                  choiceText.trim()
                    ? 'bg-[#4b6383] text-white hover:bg-[#2e4063] hover:shadow-lg transform hover:-translate-y-0.5'
                    : 'bg-[#aec4e3] text-white cursor-not-allowed opacity-70'
                }`}
              >
                Add Page
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPrevModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2e4063]/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md border border-[#8aa1bf]/30">
            <h3 className="text-xl font-bold text-[#2e4063] mb-4 text-center">Select Previous Page</h3>
            <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {prevLinks.map((link: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => {
                    navigate(`/bookEdit/${bookId}/${link.page.index}`)
                    setShowPrevModal(false)
                  }}
                  className="p-4 border border-[#8aa1bf]/50 rounded-xl hover:bg-[#aec4e3]/20 hover:border-[#4b6383] transition-all text-left flex items-center justify-between group"
                >
                  <span className="font-bold text-[#2e4063] group-hover:text-[#4b6383]">
                    Page {link.page.index}
                  </span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowPrevModal(false)}
              className="w-full mt-6 py-3 bg-[#f1f5f9] text-[#4b6383] font-bold rounded-xl hover:bg-[#e2e8f0] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <style>{`
        .preview-content h1 { font-size: 2em; font-weight: bold; margin: 0.67em 0; color: #2e4063; }
        .preview-content h2 { font-size: 1.5em; font-weight: bold; margin: 0.75em 0; color: #4b6383; }
        .preview-content h3 { font-size: 1.17em; font-weight: bold; margin: 0.83em 0; color: #4b6383; }
        .preview-content p { margin: 1em 0; color: #334155; line-height: 1.6; }
        .preview-content ul { list-style-type: disc; padding-left: 2em; margin: 1em 0; color: #334155; }
        .preview-content ol { list-style-type: decimal; padding-left: 2em; margin: 1em 0; color: #334155; }
        .preview-content { text-shadow: 0 0 10px rgba(255,255,255,0.8); }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  )
}

export default BookEdit;