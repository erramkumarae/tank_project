import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { melurConfig } from '../config/melur'
import { tmmConfig } from '../config/tmm'
import { pmcConfig } from '../config/pmc'
import tnwrdLogo from '../assets/tnwrd-logo.png'

const links = [
  { to: '/', label: 'Home' },
  { to: `/${melurConfig.id}`, label: melurConfig.navLabel },
  { to: `/${tmmConfig.id}`, label: tmmConfig.navLabel },
  { to: `/${pmcConfig.id}`, label: pmcConfig.navLabel },
]

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-slate-100'
  }`

export function NavBar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <img src={tnwrdLogo} alt="TNWRD" className="size-9 rounded-full bg-white object-contain shadow-sm" />
          <span className="hidden sm:inline">TNWRD Tank Register</span>
          <span className="sm:hidden">Tank Register</span>
        </NavLink>
        <div className="flex items-center gap-2">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end>
              {link.label}
            </NavLink>
          ))}
          {user && (
            <div className="ml-2 flex items-center gap-2 border-l border-slate-200 pl-3">
              <span className="hidden text-sm text-slate-500 sm:inline">
                Hi, <span className="font-medium text-slate-700">{user}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
