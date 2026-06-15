import { useState } from 'react'
import { AUTH_STORAGE_KEY, AuthContext } from './AuthContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => sessionStorage.getItem(AUTH_STORAGE_KEY))

  const login = (username) => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, username)
    setUser(username)
  }

  const logout = () => {
    sessionStorage.removeItem(AUTH_STORAGE_KEY)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}
