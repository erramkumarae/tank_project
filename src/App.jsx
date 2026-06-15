import { Routes, Route } from 'react-router-dom'
import { NavBar } from './components/NavBar'
import { RequireAuth } from './components/RequireAuth'
import { AuthProvider } from './context/AuthProvider'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { TankSearchPage } from './pages/TankSearchPage'
import { melurConfig } from './config/melur'
import { tmmConfig } from './config/tmm'
import { pmcConfig } from './config/pmc'

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />
      {children}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <AppLayout>
                <Home />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path={`/${melurConfig.id}`}
          element={
            <RequireAuth>
              <AppLayout>
                <TankSearchPage config={melurConfig} />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path={`/${tmmConfig.id}`}
          element={
            <RequireAuth>
              <AppLayout>
                <TankSearchPage config={tmmConfig} />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path={`/${pmcConfig.id}`}
          element={
            <RequireAuth>
              <AppLayout>
                <TankSearchPage config={pmcConfig} />
              </AppLayout>
            </RequireAuth>
          }
        />
      </Routes>
    </AuthProvider>
  )
}

export default App
