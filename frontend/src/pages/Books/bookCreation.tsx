import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getApiUrl } from '../../lib/apiConfig'

const BookCreation = () => {
  const [title, setTitle] = useState('')
  const [minAge, setMinAge] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const navigate = useNavigate();
  const { user } = useAuth()

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCreateBook = async () => {
    if (!title.trim()) {
      alert('Please enter a book title')
      return
    }
    if (!minAge || parseInt(minAge) < 0) {
      alert('Please enter a valid minimum age')
      return
    }
    if (!user) {
      alert('User not authenticated')
      return
    }
    try {
      const formData = new FormData()
      formData.append('title', title)
      formData.append('minAge', minAge)
      if (image) {
        formData.append('image', image)
      }

      const response = await fetch(getApiUrl('/api/createBook'), {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })

      if (!response.ok) {
        const error = await response.json()
        alert(error.error || 'Failed to create book')
        return
      }

      const data = await response.json()
      console.log('Book created:', data)
      
      navigate("/booksPanel");

    } catch (error) {
      console.error('Error creating book:', error)
      alert('Error creating book')
    }
  }

  const handleBack = () => {
    navigate("/booksPanel");
  }

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] flex items-center justify-between px-8 shadow-md z-10">
        <h1 className="text-2xl font-bold text-white tracking-tight">Cipe Studio</h1>
        <button
          onClick={handleBack}
          className="px-6 py-2 bg-[#8aa1bf] text-[#2e4063] rounded-full font-bold text-sm hover:bg-[#aec4e3] transition-colors shadow-sm"
        >
          Back to Books
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-3xl shadow-xl shadow-[#2e4063]/10 p-10 border border-[#8aa1bf]/30">
            <h2 className="text-4xl font-bold text-[#2e4063] mb-3 tracking-tight">
              Create New Book
            </h2>
            <p className="text-[#4b6383] mb-10 font-medium">Fill in the details to create your interactive story</p>

            <div className="space-y-8">
              <div>
                <label htmlFor="title" className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                  Book Title
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter book title"
                  className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063] text-lg bg-[#f8fafc]"
                />
              </div>

              <div>
                <label htmlFor="minAge" className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                  Minimum Age Required
                </label>
                <input
                  id="minAge"
                  type="number"
                  min="0"
                  value={minAge}
                  onChange={(e) => setMinAge(e.target.value)}
                  placeholder="Enter minimum age"
                  className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063] text-lg bg-[#f8fafc]"
                />
              </div>

              <div>
                <label htmlFor="image" className="block text-sm font-bold text-[#4b6383] mb-2 uppercase tracking-wide">
                  Book Cover Image (Optional)
                </label>
                <div className="relative group">
                    <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:outline-none transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#aec4e3]/30 file:text-[#2e4063] file:font-bold file:text-sm hover:file:bg-[#aec4e3]/50 text-[#4b6383] bg-[#f8fafc] cursor-pointer"
                    />
                </div>
                {imagePreview && (
                  <div className="mt-6">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-2xl border border-[#8aa1bf] shadow-md"
                    />
                  </div>
                )}
              </div>

              <button
                onClick={handleCreateBook}
                className="w-full mt-4 px-6 py-4 bg-[#4b6383] text-white rounded-xl font-bold hover:bg-[#2e4063] transition-all text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                Create Book
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookCreation