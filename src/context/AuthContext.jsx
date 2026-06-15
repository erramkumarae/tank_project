import { createContext, useContext, useState } from 'react'

const STORAGE_KEY = 'tank-register-user'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => sessionStorage.getItem(STORAGE_KEY))

  const login = (username) => {
    sessionStorage.setItem(STORAGE_KEY, username)
    setUser(username)
  }

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
