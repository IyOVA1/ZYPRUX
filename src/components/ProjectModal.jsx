import { X, ExternalLink, Calendar, Link2 } from 'lucide-react'
import { useState } from 'react'

export default function ProjectModal({ project, category, onClose }) {
  const [copied, setCopied] = useState(false)
  if (!project) return null

  const screenshots = Array.isArray(project.screenshots) ? project.screenshots : []

  const copyShareUrl = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs" onClick={onClose}>
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-obsidian-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-obsidian-950/95">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>{category?.name || 'Project'}</span>
            <span>•</span>
            <span>{project.dev_status}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={copyShareUrl} className="btn-secondary !py-1 !px-2.5 !text-xs">
              <Link2 className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Share'}
            </button>
            <button onClick={onClose} className="p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-obsidian-850">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {project.cover_image && (
          <div className="w-full aspect-video bg-zinc-100 dark:bg-obsidian-900">
            <img src={project.cover_image} alt={project.name} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{project.name}</h2>
            {project.short_description && (
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">{project.short_description}</p>
            )}
          </div>

          {project.full_description && (
            <div className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
              {project.full_description}
            </div>
          )}

          {screenshots.length > 0 && (
            <div>
              <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-3">Screenshots</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {screenshots.map((src, i) => (
                  <img key={i} src={src} alt={`${project.name} screenshot ${i + 1}`} className="rounded-lg border border-zinc-200 dark:border-zinc-800 w-full aspect-video object-cover" />
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Calendar className="w-3.5 h-3.5" />
              Updated {new Date(project.updated_at || project.created_at).toLocaleDateString()}
            </div>
            {project.external_url && (
              <a href={project.external_url} target="_blank" rel="noreferrer" className="btn-primary">
                Visit Project
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
