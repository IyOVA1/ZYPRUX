import { useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Sparkles, FolderOpen, Play, Compass } from 'lucide-react'
import ProjectCard from '../components/ProjectCard'
import ProjectModal from '../components/ProjectModal'

export default function Home({
  settings,
  categories,
  projects,
  selectedCategory,
  isConfigured,
}) {
  const { slug } = useParams()
  const navigate = useNavigate()

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]))
  const activeCatObj = selectedCategory ? categories.find((c) => c.slug === selectedCategory) : null

  const filtered = activeCatObj
    ? projects.filter((p) => p.category_id === activeCatObj.id)
    : projects

  const featured = !activeCatObj ? filtered.filter((p) => p.is_featured) : []
  const recent = filtered

  const openProject = slug ? projects.find((p) => p.slug === slug) : null

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && slug) navigate('/')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [slug, navigate])

  const handleOpen = (proj) => navigate(`/explore/${proj.slug}`)

  const tagline = settings?.tagline || 'Ideas engineered into experiences.'
  // Split tagline so the second half can take the gradient (matches reference)
  const taglineParts = tagline.includes(' into ')
    ? tagline.split(/(into\s+)/i)
    : [tagline, '', '']

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-16">
      {/* Hero */}
      <section className="max-w-3xl relative">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500 mb-4">
          Crafting next-gen interactive realities // {new Date().getFullYear()}
        </p>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.1]">
          {taglineParts[0]}
          {taglineParts[1] && (
            <>
              <br className="hidden sm:block" />
              <span className="zyprux-gradient-text">{taglineParts[1]}{taglineParts[2]}</span>
            </>
          )}
          {!taglineParts[1] && (
            <span className="zyprux-gradient-text"> {tagline}</span>
          )}
        </h1>

        <p className="mt-5 text-zinc-400 leading-relaxed max-w-xl text-[15px] sm:text-base">
          {settings?.intro_text ||
            'We are Zyprux. A hyper-collaborative studio designing tactile digital ecosystems, immersive environments, and interactive software at the edge of possibility.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 px-5 py-2.5 text-sm font-medium text-zinc-100 transition backdrop-blur-sm"
            onClick={() => {
              const el = document.getElementById('projects-section')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            View Reel
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-zyprux-cyan/40 text-zyprux-cyan hover:bg-zyprux-cyan/10 px-5 py-2.5 text-sm font-medium transition"
            onClick={() => {
              const el = document.getElementById('projects-section')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <Compass className="w-3.5 h-3.5" />
            Explore Works
          </button>
        </div>

        {!isConfigured && (
          <div className="mt-8 rounded-xl border border-white/10 card-glass p-4 text-xs text-zinc-400">
            Backend not connected yet. Add <code className="font-mono text-zyprux-cyan">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono text-zyprux-cyan">VITE_SUPABASE_ANON_KEY</code> to connect your database and
            dashboard.
          </div>
        )}
      </section>

      {/* Active Category Header */}
      {activeCatObj && (
        <section className="border-b border-white/5 pb-6">
          <h2 className="text-2xl font-semibold tracking-tight">{activeCatObj.name}</h2>
          {activeCatObj.description && (
            <p className="mt-1.5 text-sm text-zinc-400">{activeCatObj.description}</p>
          )}
        </section>
      )}

      {/* Featured Projects */}
      {featured.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            <Sparkles className="w-3.5 h-3.5 text-zyprux-pink" />
            Featured
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {featured.map((proj) => (
              <ProjectCard
                key={proj.id}
                project={proj}
                category={categoryMap[proj.category_id]}
                onOpen={handleOpen}
              />
            ))}
          </div>
        </section>
      )}

      {/* All / Recently Published */}
      <section id="projects-section" className="space-y-5">
        <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          {activeCatObj ? `${activeCatObj.name} Projects` : 'Recently Published'}
        </h2>

        {recent.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 card-glass py-16 px-6 text-center">
            <FolderOpen className="w-8 h-8 mx-auto text-zinc-500 mb-3" />
            <h3 className="text-sm font-medium text-zinc-200">No projects published yet</h3>
            <p className="mt-1.5 text-xs text-zinc-500 max-w-sm mx-auto">
              {activeCatObj
                ? 'Projects assigned to this category will appear here once published.'
                : 'New products, software, and experiments from ZYPRUX Interactive will appear here.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recent.map((proj) => (
              <ProjectCard
                key={proj.id}
                project={proj}
                category={categoryMap[proj.category_id]}
                onOpen={handleOpen}
              />
            ))}
          </div>
        )}
      </section>

      {openProject && (
        <ProjectModal
          project={openProject}
          category={categoryMap[openProject.category_id]}
          onClose={() => navigate('/')}
        />
      )}
    </div>
  )
}
