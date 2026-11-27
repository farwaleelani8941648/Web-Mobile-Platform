import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
// @ts-ignore - CSS import handled by Vite
import '../App.css'
import { authClient } from '../lib/auth-client'
import { getApiUrl } from '../lib/apiConfig'

const Home = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login')
  const [loginIdentifier, setLoginIdentifier] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [signupPseudo, setSignupPseudo] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('player')
  
  const [loginIdentifierError, setLoginIdentifierError] = useState('')
  const [loginPasswordError, setLoginPasswordError] = useState('')
  const [signupEmailError, setSignupEmailError] = useState('')
  const [signupPasswordError, setSignupPasswordError] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState('')

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const session = await authClient.getSession()
        if (session?.data?.user) {
          navigate('/dashboard')
        }
      } catch (error) {
        console.error('Auth check error:', error)
      }
    }
    
    checkAuth()
  }, [navigate])

  const validateIdentifier = (identifier: string) => {
    return identifier.trim().length > 0
  }

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePassword = (password: string) => {
    return password.length >= 5
  }

  const handleLogin = async () => {
    setLoginIdentifierError('')
    setLoginPasswordError('')

    let hasError = false

    if (!validateIdentifier(loginIdentifier)) {
      setLoginIdentifierError('Veuillez entrer un email ou un nom d\'utilisateur')
      hasError = true
    }

    if (!validatePassword(loginPassword)) {
      setLoginPasswordError('Le mot de passe doit contenir au moins 5 caractères')
      hasError = true
    }

    if (hasError) return

    try {
      const response = await fetch(getApiUrl('/api/auth/custom-login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          password: loginPassword,
        }),
      })

      if (!response.ok) {
        // Try to parse error message, but handle non-JSON responses
        let errorMessage = 'Une erreur est survenue'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch {
          errorMessage = `Erreur ${response.status}: ${response.statusText}`
        }
        alert(`Erreur: ${errorMessage}`)
        return
      }

      const data = await response.json()

      if (data.success) {
        // Refresh the session to get the updated user data
        await authClient.getSession()
        navigate("/dashboard")
      } else {
        alert(`Erreur: ${data.error || 'Une erreur est survenue'}`)
      }
    } catch (error) {
      console.error('Network error:', error)
      alert('Erreur de connexion au serveur')
    }
  }

  const handleSignup = async () => {
    setSignupEmailError('')
    setSignupPasswordError('')
    setConfirmPasswordError('')

    let hasError = false

    if (!validateEmail(signupEmail)) {
      setSignupEmailError('Veuillez entrer une adresse email valide')
      hasError = true
    }

    if (!validatePassword(signupPassword)) {
      setSignupPasswordError('Le mot de passe doit contenir au moins 6 caractères')
      hasError = true
    }

    if (signupPassword !== confirmPassword) {
      setConfirmPasswordError('Les mots de passe ne correspondent pas')
      hasError = true
    }

    if (hasError) return

    try {
      const response = await authClient.signUp.email({
        email: signupEmail,
        password: signupPassword,
        name: signupPseudo,
        role: role,
      } as any)

      if (!response?.error) {
        alert('Inscription réussie !')
        navigate('/dashboard')
      } else {
        alert(`Erreur: ${response?.error?.message || 'Une erreur est survenue'}`)
      }
    } catch (error) {
      console.error('Network error:', error)
      alert('Erreur de connexion au serveur')
    }
  }

  return (
    <div className="min-h-screen bg-[#aec4e3] flex flex-col selection:bg-[#8aa1bf] selection:text-[#2e4063]">
      <div className="w-full h-16 bg-[#2e4063] shadow-md"></div>
      
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <h1 className="text-5xl font-black text-center mb-12 text-[#2e4063] tracking-tight drop-shadow-sm">Cipe Studio</h1>
          
          <div className="bg-white rounded-3xl shadow-xl shadow-[#2e4063]/10 p-10 border border-[#8aa1bf]/30">
            <div className="flex gap-2 p-1 bg-[#f1f5f9] rounded-xl mb-8 border border-[#8aa1bf]/20">
              <button
                onClick={() => setActiveTab('login')}
                className={`flex-1 py-3 px-6 rounded-lg font-bold text-sm transition-all duration-200 ${
                  activeTab === 'login'
                    ? 'bg-white text-[#2e4063] shadow-sm ring-1 ring-black/5'
                    : 'text-[#4b6383] hover:text-[#2e4063] hover:bg-white/50'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setActiveTab('signup')}
                className={`flex-1 py-3 px-6 rounded-lg font-bold text-sm transition-all duration-200 ${
                  activeTab === 'signup'
                    ? 'bg-white text-[#2e4063] shadow-sm ring-1 ring-black/5'
                    : 'text-[#4b6383] hover:text-[#2e4063] hover:bg-white/50'
                }`}
              >
                Sign Up
              </button>
            </div>

            {activeTab === 'login' ? (
              <div className="space-y-5">
                <div>
                  <input
                    type="text"
                    placeholder="Email ou nom d'utilisateur"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063] bg-[#f8fafc]"
                  />
                  {loginIdentifierError && (
                    <p className="text-red-500 text-xs font-bold mt-2 ml-1">{loginIdentifierError}</p>
                  )}
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="Password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063] bg-[#f8fafc]"
                  />
                  {loginPasswordError && (
                    <p className="text-red-500 text-xs font-bold mt-2 ml-1">{loginPasswordError}</p>
                  )}
                </div>
                <button
                  onClick={handleLogin}
                  className="w-full py-4 mt-4 bg-[#4b6383] text-white rounded-xl font-bold hover:bg-[#2e4063] transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                >
                  Login
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <input
                    type="email"
                    placeholder="Email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063] bg-[#f8fafc]"
                  />
                  {signupEmailError && (
                    <p className="text-red-500 text-xs font-bold mt-2 ml-1">{signupEmailError}</p>
                  )}
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Pseudo"
                    value={signupPseudo}
                    onChange={(e) => setSignupPseudo(e.target.value)}
                    className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063] bg-[#f8fafc]"
                  />
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="Password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063] bg-[#f8fafc]"
                  />
                  {signupPasswordError && (
                    <p className="text-red-500 text-xs font-bold mt-2 ml-1">{signupPasswordError}</p>
                  )}
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all placeholder:text-gray-400 text-[#2e4063] bg-[#f8fafc]"
                  />
                  {confirmPasswordError && (
                    <p className="text-red-500 text-xs font-bold mt-2 ml-1">{confirmPasswordError}</p>
                  )}
                </div>
                <div>
                  <div className="relative">
                    <select 
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full px-5 py-4 border border-[#8aa1bf] rounded-xl focus:border-[#2e4063] focus:ring-1 focus:ring-[#2e4063] focus:outline-none transition-all text-[#2e4063] bg-[#f8fafc] appearance-none cursor-pointer"
                    >
                        <option value="player">Player</option>
                        <option value="author">Author</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-5 text-[#4b6383]">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleSignup}
                  className="w-full py-4 mt-6 bg-[#4b6383] text-white rounded-xl font-bold hover:bg-[#2e4063] transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home