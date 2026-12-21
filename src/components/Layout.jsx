import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, PanelLeftClose, PanelLeftOpen, Layers, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

export default function Layout({
  children,
  settings,
  categories,
  links,
  selectedCategory,
  onSelectCategory,
}) {
  const { theme, toggleTheme } = useTheme()
  const { profile } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const siteTitle = settings?.site_title || 'ZYPRUX Interactive'
  const socialLinks = (links || []).filter((l) => l.link_type === 'social' || l.link_type === 'other')

  const isHome = location.pathname === '/' || location.pathname.startsWith('/explore/')

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-zinc-900 dark:text-zinc-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 h-14 border-b border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-[#050508]/60 backdrop-blur-md px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isHome && (
            <>
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-white/10"
                aria-label="Open categories"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                onClick={() => setSidebarOpen((v) => !v)}
                className="hidden lg:inline-flex p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-white/10 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                aria-label="Toggle sidebar"
              >
                {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
              </button>
            </>
          )}
          <Link to="/" onClick={() => onSelectCategory?.(null)} className="flex items-center gap-2.5 font-semibold tracking-tight">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt={siteTitle} className="w-6 h-6 rounded object-contain" />
            ) : (
              <span className="w-6 h-6 rounded bg-gradient-to-br from-[#FF2E97] via-[#9B51E0] to-[#38BDF8] text-white text-xs font-bold flex items-center justify-center">
                Z
              </span>
            )}
            <span className="text-sm sm:text-base">{siteTitle}</span>
          </Link>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link to="/join" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 px-2 py-1">
            Join Us
          </Link>
          <Link
            to={profile ? '/dashboard' : '/members'}
            className="text-sm font-medium border border-zinc-200 dark:border-white/15 rounded-md px-3 py-1.5 hover:bg-zinc-100 dark:hover:bg-white/10 transition"
          >
            {profile ? 'Dashboard' : 'Members'}
          </Link>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-md border border-zinc-200 dark:border-white/15 hover:bg-zinc-100 dark:hover:bg-white/10 transition"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>
      </header>

      <div className="flex-1 flex">
        {/* Desktop Collapsible Sidebar (only on Homepage / Project detail) */}
        {isHome && sidebarOpen && (
          <aside className="hidden lg:block w-60 shrink-0 border-r border-zinc-200 dark:border-white/10 bg-white/60 dark:bg-[#050508]/40 backdrop-blur-md p-4">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-3 px-2 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" />
              Categories
            </div>
            <div className="space-y-1">
              <button
                onClick={() => onSelectCategory?.(null)}
                className={`w-full text-left px-2.5 py-2 rounded-md text-sm transition ${
                  !selectedCategory
                    ? 'bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white font-medium border border-transparent dark:border-[#FF2E97]/40'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-white/5'
                }`}
              >
                All Projects
              </button>
              {categories.length === 0 && (
                <p className="text-xs text-zinc-500 px-2.5 py-2">No categories added yet.</p>
              )}
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory?.(cat.slug)}
                  className={`w-full text-left px-2.5 py-2 rounded-md text-sm transition flex items-center justify-between ${
                    selectedCategory === cat.slug
                      ? 'bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white font-medium border border-transparent dark:border-[#FF2E97]/40'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-white/5'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                </button>
              ))}
            </div>
          </aside>
        )}

        {/* Mobile Drawer */}
        {isHome && mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative w-64 max-w-[80vw] bg-white dark:bg-[#0b0b12]/95 border-r border-zinc-200 dark:border-white/10 p-4 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">Categories</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => { onSelectCategory?.(null); setMobileMenuOpen(false) }}
                  className={`w-full text-left px-2.5 py-2 rounded-md text-sm ${
                    !selectedCategory ? 'bg-zinc-100 dark:bg-white/10 font-medium' : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  All Projects
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => { onSelectCategory?.(cat.slug); setMobileMenuOpen(false) }}
                    className={`w-full text-left px-2.5 py-2 rounded-md text-sm ${
                      selectedCategory === cat.slug ? 'bg-zinc-100 dark:bg-white/10 font-medium' : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-white/10 bg-white/60 dark:bg-[#050508]/40 backdrop-blur-md py-6 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>{settings?.footer_text || '© ZYPRUX Interactive. All rights reserved.'}</div>
          <div className="flex flex-wrap items-center gap-4">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-900 dark:hover:text-zinc-200 transition"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}