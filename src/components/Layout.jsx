import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, PanelLeftClose, PanelLeftOpen, Layers, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import DynamicBackground from './DynamicBackground'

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
    <div className="min-h-screen flex flex-col text-zinc-100 relative">
      <DynamicBackground />

      {/* Top Navbar — frosted glass */}
      <header className="sticky top-0 z-30 h-14 border-b border-white/5 glass-panel-strong px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isHome && (
            <>
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-1.5 rounded-md hover:bg-white/5 transition"
                aria-label="Open categories"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                onClick={() => setSidebarOpen((v) => !v)}
                className="hidden lg:inline-flex p-1.5 rounded-md hover:bg-white/5 text-zinc-400 hover:text-zinc-100 transition"
                aria-label="Toggle sidebar"
              >
                {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
              </button>
            </>
          )}
          <Link
            to="/"
            onClick={() => onSelectCategory?.(null)}
            className="flex items-center gap-2.5 font-semibold tracking-tight"
          >
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt={siteTitle} className="w-6 h-6 rounded object-contain" />
            ) : (
              <span className="w-6 h-6 rounded bg-gradient-to-br from-zyprux-pink to-zyprux-violet text-white text-xs font-bold flex items-center justify-center shadow-glow-pink">
                Z
              </span>
            )}
            <span className="text-sm sm:text-base">{siteTitle}</span>
          </Link>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/join"
            className="text-sm text-zinc-400 hover:text-zinc-100 px-2 py-1 transition"
          >
            Join Us
          </Link>
          <Link
            to={profile ? '/dashboard' : '/members'}
            className="text-sm font-medium border border-white/10 rounded-md px-3 py-1.5 hover:bg-white/5 hover:border-zyprux-pink/40 transition"
          >
            {profile ? 'Dashboard' : 'Members'}
          </Link>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-md border border-white/10 hover:bg-white/5 transition"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>
      </header>

      <div className="flex-1 flex relative z-10">
        {/* Desktop Collapsible Sidebar */}
        {isHome && sidebarOpen && (
          <aside className="hidden lg:block w-60 shrink-0 border-r border-white/5 glass-panel p-4">
            <div className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-3 px-2 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" />
              Categories
            </div>
            <div className="space-y-1">
              <button
                onClick={() => onSelectCategory?.(null)}
                className={`w-full text-left px-2.5 py-2 rounded-md text-sm transition ${
                  !selectedCategory
                    ? 'category-active'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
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
                      ? 'category-active'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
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
            <div className="relative w-64 max-w-[80vw] glass-panel-strong border-r border-white/10 p-4 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">Categories</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 hover:bg-white/5 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => {
                    onSelectCategory?.(null)
                    setMobileMenuOpen(false)
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-md text-sm transition ${
                    !selectedCategory ? 'category-active' : 'text-zinc-400'
                  }`}
                >
                  All Projects
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      onSelectCategory?.(cat.slug)
                      setMobileMenuOpen(false)
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-md text-sm transition ${
                      selectedCategory === cat.slug ? 'category-active' : 'text-zinc-400'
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
        <main className="flex-1 min-w-0 relative z-10">{children}</main>
      </div>

      {/* Footer — frosted */}
      <footer className="relative z-10 border-t border-white/5 glass-panel py-6 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>{settings?.footer_text || '© ZYPRUX Interactive. All rights reserved.'}</div>
          <div className="flex flex-wrap items-center gap-4">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-zyprux-pink transition"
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
