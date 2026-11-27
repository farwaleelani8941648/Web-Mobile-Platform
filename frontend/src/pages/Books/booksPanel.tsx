import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getApiUrl, getImageUrl } from "../../lib/apiConfig";

interface Book {
  id: number;
  name: string;
  minReadingAge: number;
  imageUrl?: string;
  authorId: string;
  author?: { name: string };
  status: string;
  isPlayable: boolean;
}

interface UserToInvite {
  id: string;
  name: string;
  email: string;
}

const BooksPanel = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [invitedBooks, setInvitedBooks] = useState<Book[]>([]);
  
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [authorsToInvite, setAuthorsToInvite] = useState<UserToInvite[]>([]);
  const [searchAuthor, setSearchAuthor] = useState("");
  const [authorPage, setAuthorPage] = useState(1);
  const [totalAuthorPages, setTotalAuthorPages] = useState(1);

  const getFullImageUrl = (path?: string) => {
    if (!path) return undefined;
    if (path.startsWith('http')) return path;
    return getImageUrl(path);
  };

  const handleCreate = () => navigate("/bookCreation");

  const handleEdit = (book: Book, pageIndex: Number) => {
    if (book.status === "PUBLISHED") return; 
    navigate(`/bookEdit/${book.id}/${pageIndex}`);
  };

  const handleDelete = async (bookId: number) => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;
    try {
      const response = await fetch(getApiUrl(`/api/deleteBook/${bookId}`), {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (response.ok) {
        setBooks(books.filter(book => book.id !== bookId));
      }
    } catch (error) {
      alert('Error deleting book.');
    }
  };

  const handleStatusUpdate = async (book: Book, newStatus: string) => {
    const isPlayable = true; 

    try {
      const response = await fetch(getApiUrl(`/api/updateBookStatus`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          bookId: book.id,
          status: newStatus,
          isPlayable: isPlayable
        })
      });

      if (response.ok) {
        setBooks(books.map(b => 
          b.id === book.id ? { ...b, status: newStatus, isPlayable } : b
        ));
      } else {
        const errorData = await response.json();
        alert(errorData.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Error updating book status");
    }
  };

  const fetchAuthors = async (page: number, search: string, bookId: number | null) => {
    if (!bookId) return;
    try {
      const res = await fetch(getApiUrl(`/api/getAuthorsBook?page=${page}&search=${search}&bookId=${bookId}`), {
        credentials: "include"
      });
      const data = await res.json();
      setAuthorsToInvite(data.users);
      setTotalAuthorPages(data.totalPages);
    } catch (e) {
      console.error("Failed to fetch authors");
    }
  };

  const openInviteModal = (bookId: number) => {
    setSelectedBookId(bookId);
    setAuthorPage(1);
    setSearchAuthor("");
    setIsInviteModalOpen(true);
    fetchAuthors(1, "", bookId);
  };

  const sendInvite = async (userId: string) => {
    if (!selectedBookId) return;
    try {
      const res = await fetch(getApiUrl(`/api/inviteAuthorBook`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ bookId: selectedBookId, userId })
      });
      if (res.ok) {
        alert("Author invited successfully!");
        fetchAuthors(authorPage, searchAuthor, selectedBookId);
      } else {
        const d = await res.json();
        alert(d.error || "Failed to invite");
      }
    } catch (e) {
      alert("Error sending invite");
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      const resBooks = await fetch(getApiUrl('/api/getBooks'), { credentials: "include" });
      const dataBooks = await resBooks.json();
      setBooks(dataBooks);

      const resInvited = await fetch(getApiUrl('/api/getInvitedBooks'), { credentials: "include" });
      const dataInvited = await resInvited.json();
      setInvitedBooks(dataInvited);
    };
    fetchAllData();
  }, []);

  useEffect(() => {
    if (isInviteModalOpen && selectedBookId) {
      const delayDebounce = setTimeout(() => {
        fetchAuthors(authorPage, searchAuthor, selectedBookId);
      }, 500);
      return () => clearTimeout(delayDebounce);
    }
  }, [searchAuthor, authorPage, isInviteModalOpen, selectedBookId]);

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col selection:bg-[#8aa1bf] selection:text-[#2e4063] relative">
      
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-10">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold hover:bg-[#aec4e3] transition-colors shadow-sm text-sm"
        >
          Dashboard
        </button>
      </div>

      <div className="flex-1 p-8 md:p-12 max-w-7xl mx-auto w-full space-y-12">
        
        <section>
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-4xl font-bold text-[#2e4063] tracking-tight">Your Books</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <button
              onClick={handleCreate}
              className="bg-gradient-to-br from-[#4b6383] to-[#2e4063] rounded-2xl p-8 shadow-lg shadow-[#2e4063]/20 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left group min-h-[200px] flex flex-col justify-between"
            >
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">Create Book</h3>
                <p className="text-[#aec4e3] font-medium text-sm">Start a new interactive story</p>
              </div>
            </button>

            {books.map((book) => (
              <div
                key={book.id}
                className="bg-white rounded-2xl p-6 border border-[#8aa1bf] shadow-sm hover:shadow-xl hover:shadow-[#2e4063]/10 hover:-translate-y-1 transition-all duration-300 relative flex flex-col justify-between group"
              >
                <div>
                  <div className="flex justify-between items-start mb-2 pr-20">
                    <h3 className="text-xl font-bold text-[#2e4063] leading-tight line-clamp-2">
                      {book.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-2 items-center">
                    <span className="text-xs font-bold text-[#4b6383] uppercase tracking-wider bg-[#aec4e3]/30 px-2 py-1 rounded-md">
                      Age: {book.minReadingAge}+
                    </span>

                    {book.status === "PUBLISHED" ? (
                       <span className="text-xs font-bold text-[#2e4063] bg-[#aec4e3]/30 uppercase tracking-wider px-2 py-1 rounded-md border border-[#2e4063]/20">
                         Published
                       </span>
                    ) : book.status === "DRAFT_READY" ? (
                        <span className="text-xs font-bold text-[#4b6383] bg-[#aec4e3]/20 uppercase tracking-wider px-2 py-1 rounded-md border border-[#4b6383]/20">
                          Ready
                        </span>
                    ) : (
                        <span className="text-xs font-bold text-gray-500 bg-gray-100 uppercase tracking-wider px-2 py-1 rounded-md border border-gray-200">
                          Draft
                        </span>
                    )}
                  </div>
                  
                  {book.imageUrl ? (
                    <img 
                      src={getFullImageUrl(book.imageUrl)} 
                      alt={book.name}
                      crossOrigin="use-credentials"
                      className="mt-4 w-full h-40 object-cover rounded-xl border border-[#aec4e3] grayscale-[0.1]"
                    />
                  ) : (
                    <div className="mt-4 w-full h-40 bg-[#aec4e3]/20 rounded-xl border border-[#aec4e3] border-dashed flex items-center justify-center">
                      <span className="text-[#8aa1bf] font-bold text-sm">No Cover</span>
                    </div>
                  )}

                  <div className="mt-4 flex gap-2">
                        {book.status === "DRAFT_READY" && (
                            <button
                                onClick={() => handleStatusUpdate(book, "PUBLISHED")}
                                className="w-full py-2 bg-[#2e4063] hover:bg-[#1a253a] text-white text-xs font-bold uppercase tracking-wide rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Publish
                            </button>
                        )}
                        
                        {book.status === "PUBLISHED" && (
                             <button
                                onClick={() => handleStatusUpdate(book, "DRAFT_READY")}
                                className="w-full py-2 bg-transparent border border-[#2e4063] text-[#2e4063] hover:bg-[#2e4063]/5 text-xs font-bold uppercase tracking-wide rounded-lg transition-colors flex items-center justify-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Unpublish
                            </button>
                        )}

                        {(book.status === "DRAFT" || !book.status) && (
                            <div className="w-full py-2 bg-gray-50 text-gray-400 text-xs font-bold uppercase tracking-wide rounded-lg text-center border border-gray-100 cursor-not-allowed">
                                Not Ready
                            </div>
                        )}
                  </div>
                </div>

                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={() => navigate(`/bookActivity/${book.id}`)}
                    className="p-2 bg-white border border-[#8aa1bf] text-[#4b6383] rounded-lg hover:bg-[#aec4e3]/30 hover:text-[#2e4063] transition-colors shadow-sm"
                    title="View Activity"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </button>

                  <button
                    onClick={() => openInviteModal(book.id)}
                    className="p-2 bg-white border border-[#8aa1bf] text-[#4b6383] rounded-lg hover:bg-[#aec4e3]/30 hover:text-[#2e4063] transition-colors shadow-sm"
                    title="Invite Author"
                  >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                      </svg>
                  </button>

                  <button
                    onClick={() => handleDelete(book.id)}
                    className="p-2 bg-white border border-[#8aa1bf] text-[#4b6383] rounded-lg hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-colors shadow-sm"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>

                  <button
                    onClick={() => handleEdit(book, 1)}
                    disabled={book.status === "PUBLISHED"}
                    className={`px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors ${
                      book.status === "PUBLISHED"
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                        : "bg-[#4b6383] text-white hover:bg-[#2e4063]"
                    }`}
                    title={book.status === "PUBLISHED" ? "Unpublish book to edit" : "Edit book"}
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {invitedBooks.length > 0 && (
          <section>
              <div className="flex items-center gap-4 mb-8 pt-8 border-t border-[#8aa1bf]/30">
                <h2 className="text-4xl font-bold text-[#2e4063] tracking-tight">Invited Books</h2>
                <span className="bg-[#2e4063] text-white text-xs px-3 py-1 rounded-full font-bold">
                    Collaboration
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {invitedBooks.map((book) => (
                <div
                  key={book.id}
                  className="bg-white/80 rounded-2xl p-6 border border-[#8aa1bf] shadow-sm relative flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-1 pr-16">
                      <h3 className="text-xl font-bold text-[#2e4063] leading-tight line-clamp-2">
                        {book.name}
                      </h3>
                    </div>
                    {book.author && (
                          <p className="text-xs text-[#4b6383] font-medium mb-2 italic">
                            By {book.author.name}
                        </p>
                    )}
                    <span className="text-xs font-bold text-[#4b6383] uppercase tracking-wider bg-[#aec4e3]/30 px-2 py-1 rounded-md">
                      Age: {book.minReadingAge}+
                    </span>

                    <div className="mt-2">
                       {book.status === "PUBLISHED" ? (
                           <span className="text-xs font-bold text-[#2e4063] bg-[#aec4e3]/30 px-2 py-1 rounded-md border border-[#2e4063]/20">Published</span>
                       ) : (
                           <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-md border border-gray-200">Draft Mode</span>
                       )}
                    </div>
                    
                    {book.imageUrl ? (
                      <img 
                        src={getFullImageUrl(book.imageUrl)} 
                        alt={book.name}
                        crossOrigin="use-credentials"
                        className="mt-4 w-full h-40 object-cover rounded-xl border border-[#aec4e3] opacity-90 grayscale-[0.1]"
                      />
                    ) : (
                      <div className="mt-4 w-full h-40 bg-[#aec4e3]/20 rounded-xl border border-[#aec4e3] border-dashed flex items-center justify-center">
                        <span className="text-[#8aa1bf] font-bold text-sm">No Cover</span>
                      </div>
                    )}
                  </div>

                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={() => navigate(`/bookActivity/${book.id}`)}
                      className="p-2 bg-white border border-[#8aa1bf] text-[#4b6383] rounded-lg hover:bg-[#aec4e3]/30 hover:text-[#2e4063] transition-colors shadow-sm"
                      title="View Activity"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                      </svg>
                    </button>

                    <button
                      onClick={() => handleEdit(book, 1)}
                      disabled={book.status === "PUBLISHED"}
                      className={`px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors ${
                        book.status === "PUBLISHED"
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                          : "bg-[#4b6383] text-white hover:bg-[#2e4063]"
                      }`}
                      title={book.status === "PUBLISHED" ? "Book is published" : "Edit book"}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-[#2e4063]/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsInviteModalOpen(false)}
          ></div>

          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg z-10 overflow-hidden transform transition-all">
            <div className="p-6 bg-[#2e4063] text-white flex justify-between items-center">
                <h3 className="text-xl font-bold">Invite a Co-Author</h3>
                <button onClick={() => setIsInviteModalOpen(false)} className="hover:text-[#aec4e3]">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="p-6">
                <input 
                    type="text" 
                    placeholder="Search by name or email..." 
                    className="w-full p-3 border border-[#8aa1bf] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4b6383] mb-4 text-[#2e4063]"
                    value={searchAuthor}
                    onChange={(e) => setSearchAuthor(e.target.value)}
                />

                <div className="max-h-60 overflow-y-auto space-y-2 mb-4">
                    {authorsToInvite.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">No new authors found.</p>
                    ) : (
                        authorsToInvite.map(user => (
                            <div key={user.id} className="flex items-center justify-between p-3 bg-[#aec4e3]/20 rounded-xl hover:bg-[#aec4e3]/40 transition-colors">
                                <div>
                                    <p className="font-bold text-[#2e4063]">{user.name || "Unknown"}</p>
                                    <p className="text-xs text-[#4b6383]">{user.email}</p>
                                </div>
                                <button 
                                    onClick={() => sendInvite(user.id)}
                                    className="px-3 py-1 bg-[#4b6383] text-white text-sm rounded-lg hover:bg-[#2e4063]"
                                >
                                    Invite
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {totalAuthorPages > 1 && (
                    <div className="flex justify-center gap-2 mt-4">
                        <button 
                            disabled={authorPage === 1}
                            onClick={() => setAuthorPage(p => p - 1)}
                            className="px-3 py-1 text-sm bg-gray-100 rounded disabled:opacity-50 hover:bg-gray-200"
                        >
                            Prev
                        </button>
                        <span className="text-sm font-medium py-1 text-[#2e4063]">{authorPage} / {totalAuthorPages}</span>
                        <button 
                            disabled={authorPage === totalAuthorPages}
                            onClick={() => setAuthorPage(p => p + 1)}
                            className="px-3 py-1 text-sm bg-gray-100 rounded disabled:opacity-50 hover:bg-gray-200"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BooksPanel;