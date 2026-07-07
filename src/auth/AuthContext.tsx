import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { login as apiLogin } from '../api/auth'
import { tokenStore } from '../api/client'

interface AuthContextValue {
  isAuthed: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthed, setIsAuthed] = useState(() => tokenStore.get() !== null)

  const login = useCallback(async (username: string, password: string) => {
    const res = await apiLogin(username, password)
    tokenStore.set(res.access_token, res.expires_in)
    setIsAuthed(true)
  }, [])

  const logout = useCallback(() => {
    tokenStore.clear()
    setIsAuthed(false)
  }, [])

  return <AuthContext.Provider value={{ isAuthed, login, logout }}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
