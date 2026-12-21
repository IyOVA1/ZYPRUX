import { ArrowUpRight, Heart } from 'lucide-react'

export default function JoinUs({ settings, links }) {
  const joinLink = (links || []).find((l) => l.link_type === 'join')
  const supportLink = (links || []).find((l) => l.link_type === 'support')

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-14 space-y-12">
      <section className="space-y-4">
        <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">Join ZYPRUX</p>
        <h1 className="text-3xl font-semibold tracking-tight">Build with us.</h1>
        <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-wrap">
          {settings?.about_text ||
            'ZYPRUX Interactive is an independent technology and digital product studio. If you enjoy engineering thoughtful software, interfaces, and experiments, we would love to hear from you.'}
        </p>
        <div className="pt-2">
          {joinLink ? (
            <a href={joinLink.url} target="_blank" rel="noreferrer" className="btn-primary">
              {joinLink.label || 'Apply / Get in Touch'}
              <ArrowUpRight className="w-4 h-4" />
            </a>
          ) : (
            <span className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs text-zinc-500">
              Applications opening soon
            </span>
          )}
        </div>
      </section>

      <section className="border-t border-zinc-200 dark:border-zinc-800 pt-10 space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Heart className="w-4 h-4 text-zinc-500" />
          Support Us
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Support independent development and future experiments from ZYPRUX Interactive.
        </p>
        <div className="pt-1">
          {supportLink ? (
            <a href={supportLink.url} target="_blank" rel="noreferrer" className="btn-secondary">
              {supportLink.label || 'Support on Ko-fi'}
              <ArrowUpRight className="w-4 h-4" />
            </a>
          ) : (
            <span className="inline-flex items-center rounded-md border border-dashed border-zinc-300 dark:border-zinc-800 px-3 py-1 text-xs text-zinc-500">
              Coming Soon
            </span>
          )}
        </div>
      </section>
    </div>
  )
}
