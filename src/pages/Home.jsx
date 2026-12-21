import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Sparkles, FolderOpen } from 'lucide-react'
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-14">
      {/* Hero / Studio Intro */}
      <section className="max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-3">
          {settings?.site_title || 'ZYPRUX Interactive'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
          {settings?.tagline || 'Ideas engineered into experiences.'}
        </h1>
        {settings?.intro_text && (
          <p className="mt-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {settings.intro_text}
          </p>
        )}
        {!isConfigured && (
          <div className="mt-6 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-obsidian-900 p-4 text-xs text-zinc-600 dark:text-zinc-400">
            Backend not connected yet. Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to connect your database and dashboard.
          </div>
        )}
      </section>

      {/* Active Category Header */}
      {activeCatObj && (
        <section className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <h2 className="text-2xl font-semibold tracking-tight">{activeCatObj.name}</h2>
          {activeCatObj.description && (
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">{activeCatObj.description}</p>
          )}
        </section>
      )}

      {/* Featured Projects */}
      {featured.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            <Sparkles className="w-3.5 h-3.5" />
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
      <section className="space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          {activeCatObj ? `${activeCatObj.name} Projects` : 'Recently Published'}
        </h2>

        {recent.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 py-16 px-6 text-center">
            <FolderOpen className="w-8 h-8 mx-auto text-zinc-400 mb-3" />
            <h3 className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              No projects published yet
            </h3>
            <p className="mt-1 text-xs text-zinc-500 max-w-sm mx-auto">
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
