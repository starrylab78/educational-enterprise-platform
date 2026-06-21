import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [token,   setToken]   = useState(localStorage.getItem('accessToken'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored && token) {
      try { setUser(JSON.parse(stored)) } catch { logout() }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message || 'Login failed')
    }
    const data = await res.json()
    _persist(data)
    return data
  }

  const registerStudent = async (payload) => {
    const res = await fetch('/api/auth/register/student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (!res.ok) { const e = await res.json(); throw new Error(e.message || 'Registration failed') }
    const data = await res.json()
    _persist(data)
    return data
  }

  const registerTrainer = async (payload) => {
    const res = await fetch('/api/auth/register/trainer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (!res.ok) { const e = await res.json(); throw new Error(e.message || 'Registration failed') }
    const data = await res.json()
    _persist(data)
    return data
  }

  const _persist = (data) => {
    localStorage.setItem('accessToken',  data.accessToken)
    localStorage.setItem('refreshToken', data.refreshToken)
    const u = {
      id: data.id, name: data.name, email: data.email,
      firstName: data.firstName, lastName: data.lastName,
      role: data.role, status: data.status, approvalStatus: data.approvalStatus
    }
    localStorage.setItem('user', JSON.stringify(u))
    setToken(data.accessToken)
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{
      user, token, loading, login, logout,
      registerStudent, registerTrainer,
      isAuthenticated: !!user,
      isAdmin:   user?.role === 'ADMIN',
      isTrainer: user?.role === 'TRAINER',
      isStudent: user?.role === 'STUDENT',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
