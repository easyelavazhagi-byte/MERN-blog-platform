import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  PenSquare,
  User,
  BookOpen,
  LogOut,
  Menu,
  X,
  Feather,
} from 'lucide-react';
import { useAuth } from '../context/UserContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed) {
      navigate(`/?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/');
    }
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-stone-900 transition-opacity hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm">
            <Feather className="h-4 w-4" />
          </span>
          <span className="font-editorial text-xl font-bold tracking-tight">
            Inkwell
          </span>
        </Link>

        {location.pathname === '/' && (
          <form
            onSubmit={handleSearch}
            className="hidden max-w-md flex-1 items-center sm:flex"
          >
            <div className="relative w-full">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Search articles, topics, or authors..."
                className="w-full rounded-full border border-stone-200 bg-stone-100/70 py-2 pr-4 pl-10 text-sm text-stone-800 placeholder-stone-400 transition focus:border-stone-400 focus:bg-white focus:outline-none"
              />
            </div>
          </form>
        )}

        <nav className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/write"
                className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-stone-800"
              >
                <PenSquare className="h-4 w-4" />
                Write
              </Link>
              <Link
                to={`/myblogs/${user._id}`}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
              >
                <BookOpen className="h-4 w-4" />
                My Blogs
              </Link>
              <Link
                to={`/profile/${user._id}`}
                className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm font-medium text-stone-800 transition hover:border-stone-300 hover:bg-stone-100"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white uppercase">
                  {user.username?.[0] || 'U'}
                </span>
                <span>{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1 rounded-full p-2 text-stone-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-900"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-stone-800"
              >
                Get started
              </Link>
            </>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg p-2 text-stone-600 hover:bg-stone-100 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          {location.pathname === '/' && (
            <form onSubmit={handleSearch} className="mb-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full rounded-full border border-stone-200 bg-stone-100 py-2 pr-4 pl-10 text-sm focus:border-stone-400 focus:bg-white focus:outline-none"
                />
              </div>
            </form>
          )}
          <div className="flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/write"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg bg-stone-900 px-3 py-2 text-sm font-medium text-white"
                >
                  <PenSquare className="h-4 w-4" />
                  Write a Post
                </Link>
                <Link
                  to={`/myblogs/${user._id}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <BookOpen className="h-4 w-4" />
                  My Blogs
                </Link>
                <Link
                  to={`/profile/${user._id}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <User className="h-4 w-4" />
                  Profile ({user.username})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg bg-stone-900 px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
