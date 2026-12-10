import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../services/authService'

// Fallback definition to prevent runtime ReferenceErrors if notification setup is optional/pending
const initPushNotifications = window.initPushNotifications || (() => Promise.resolve())

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('movietime_token')
    const stored = localStorage.getItem('movietime_user')
    if (!token || !stored) return null
    try {
      return JSON.parse(stored)
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('movietime_token')
    if (!token) {
      localStorage.removeItem('movietime_user')
      setUser(null)
      setLoading(false)
      return
    }

    authService
      .getCurrentUser()
      .then((u) => {
        setUser(u)
        localStorage.setItem('movietime_user', JSON.stringify(u))
      })
      .catch(() => {
        localStorage.removeItem('movietime_token')
        localStorage.removeItem('movietime_user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const persistSession = ({ token, user: newUser }) => {
    localStorage.setItem('movietime_token', token)
    localStorage.setItem('movietime_user', JSON.stringify(newUser))
    setUser(newUser)

    if (typeof initPushNotifications === 'function') {
      try {
        Promise.resolve(initPushNotifications()).catch(() => {})
      } catch {
        // Suppress notification initialization failures during login
      }
    }
  }

  const login = async (email, password) => {
    const data = await authService.login({ email, password })
    persistSession(data)
    return data
  }

  const register = async (displayName, email, password) => {
    const data = await authService.register({ displayName, email, password })
    persistSession(data)
    return data
  }

  const loginWithGoogle = async (idToken) => {
    const data = await authService.loginWithGoogle(idToken)
    persistSession(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('movietime_token')
    localStorage.removeItem('movietime_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        loginWithGoogle,
        logout,
        isAuthenticated: Boolean(user && localStorage.getItem('movietime_token')),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)