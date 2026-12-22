import { ArrowUpRight } from 'lucide-react'

const STATUS_STYLES = {
  Released: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  'In Development': 'bg-blue-500/15 text-blue-400 border-blue-500/25',
  Prototype: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  Experimental: 'bg-purple-500/15 text-purple-400 border-purple-500/25',
  Discontinued: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/25',
}

export default function ProjectCard({ project, category, onOpen }) {
  const layout = category?.layout_type || 'product'
  const aspectClass =
    layout === 'showcase'
      ? 'aspect-[21/9]'
      : layout === 'image'
        ? 'aspect-[4/3]'
        : layout === 'screenshot'
          ? 'aspect-video'
          : 'aspect-[16/10]'

  return (
    <button
      onClick={() => onOpen(project)}
      className="group text-left w-full rounded-xl card-glass overflow-hidden transition-all duration-300 flex flex-col hover:shadow-glow-pink/30"
    >
      {layout !== 'compact' && (
        <div className={`w-full ${aspectClass} bg-obsidian-850 overflow-hidden`}>
          {project.cover_image ? (
            <img
              src={project.cover_image}
              alt={project.name}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
              No preview image
            </div>
          )}
        </div>
      )}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs text-zinc-500 truncate">{category?.name || 'Uncategorized'}</span>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${STATUS_STYLES[project.dev_status] || STATUS_STYLES['In Development']}`}
            >
              {project.dev_status}
            </span>
          </div>
          <h3 className="font-semibold text-zinc-100 flex items-center justify-between gap-2">
            <span className="truncate">{project.name}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0 text-zinc-500 group-hover:text-zyprux-pink transition" />
          </h3>
          {project.short_description && (
            <p className="mt-1.5 text-sm text-zinc-400 line-clamp-2">{project.short_description}</p>
          )}
        </div>
      </div>
    </button>
  )
}
