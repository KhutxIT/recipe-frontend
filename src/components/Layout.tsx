import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function Layout() {
  const { isAuthed, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-amber-50/40 text-gray-900">
      <header className="border-b border-amber-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-bold tracking-tight text-amber-700">
            🍳 Recipe Box
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            {isAuthed ? (
              <>
                <Link
                  to="/admin/recipes/new"
                  className="rounded-md bg-amber-600 px-3 py-1.5 text-white transition hover:bg-amber-700"
                >
                  + New Recipe
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                  className="text-gray-500 transition hover:text-gray-800"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/admin/login" className="text-gray-500 transition hover:text-gray-800">
                Admin Login
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
