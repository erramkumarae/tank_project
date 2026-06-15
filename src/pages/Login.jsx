import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { AUTH_CREDENTIALS } from '../config/auth'
import tnwrdLogo from '../assets/tnwrd-logo.png'

export function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname ?? '/'

  const handleSubmit = (e) => {
    e.preventDefault()
    if (
      username.trim() !== AUTH_CREDENTIALS.username ||
      password !== AUTH_CREDENTIALS.password
    ) {
      setError('Invalid username or password.')
      return
    }
    setError('')
    login(username.trim())
    navigate(from, { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-600 via-sky-500 to-emerald-500 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <img
            src={tnwrdLogo}
            alt="Tamil Nadu Water Resources Department"
            className="size-20 rounded-full bg-white object-contain shadow-lg"
          />
          <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-sky-600">
            Tamil Nadu Water Resources Department
          </p>
          <p className="text-xs font-medium text-slate-500">Periyar Main Canal Division</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Tank Register</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to search the tank inventory</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="username" className="mb-1 block text-sm font-medium text-slate-700">
              Username
            </label>
            <input
              id="username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-800 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-800 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            />
          </div>
          {error && (
            <p className="text-sm font-medium text-red-600">{error}</p>
          )}
          <button
            type="submit"
            className="w-full rounded-xl bg-sky-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-600/30 transition hover:bg-sky-700"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  )
}
