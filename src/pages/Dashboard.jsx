import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, FolderKanban, Tags, FileText, Link as LinkIcon,
  Users, LogOut, Plus, Trash2, Lock, Unlock, Star, Upload,
} from 'lucide-react'
import { supabase, slugify } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const DEV_STATUSES = ['In Development', 'Experimental', 'Prototype', 'Released', 'Discontinued']
const PUB_STATUSES = ['Draft', 'Published', 'Archived']
const LAYOUT_TYPES = ['product', 'image', 'screenshot', 'showcase', 'compact']

export default function Dashboard({ onDataChanged }) {
  const { profile, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('overview')

  const [projects, setProjects] = useState([])
  const [categories, setCategories] = useState([])
  const [links, setLinks] = useState([])
  const [members, setMembers] = useState([])
  const [activity, setActivity] = useState([])
  const [settings, setSettings] = useState(null)
  const [toast, setToast] = useState('')

  // Forms
  const [projForm, setProjForm] = useState({
    id: null, name: '', slug: '', short_description: '', full_description: '',
    category_id: '', cover_image: '', external_url: '',
    dev_status: 'In Development', pub_status: 'Draft', is_featured: false,
  })
  const [catForm, setCatForm] = useState({
    id: null, name: '', slug: '', description: '', layout_type: 'product',
  })
  const [linkForm, setLinkForm] = useState({ label: '', url: '', link_type: 'social', sort_order: 0 })

  const notify = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const logAction = async (action, details) => {
    await supabase.from('activity_logs').insert({
      actor_id: profile.id, actor_email: profile.email, action, details,
    })
  }

  const loadAll = async () => {
    const [pRes, cRes, lRes, sRes, aRes] = await Promise.all([
      supabase.from('projects').select('*').order('updated_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
      supabase.from('site_links').select('*').order('sort_order'),
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(15),
    ])
    setProjects(pRes.data || [])
    setCategories(cRes.data || [])
    setLinks(lRes.data || [])
    setSettings(sRes.data || null)
    setActivity(aRes.data || [])
    if (profile?.role === 'admin') {
      const mRes = await supabase.from('member_profiles').select('*').order('created_at')
      setMembers(mRes.data || [])
    }
    onDataChanged?.()
  }

  useEffect(() => {
    if (!loading && !profile) {
      navigate('/members')
      return
    }
    if (profile) loadAll()
  }, [profile, loading])

  if (loading || !profile) {
    return <div className="p-12 text-center text-sm text-zinc-500">Loading dashboard…</div>
  }

  const isAdmin = profile.role === 'admin'

  // Upload image to Supabase storage bucket
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const { error } = await supabase.storage.from('project-media').upload(path, file)
    if (error) { notify(error.message); return }
    const { data } = supabase.storage.from('project-media').getPublicUrl(path)
    setProjForm((f) => ({ ...f, cover_image: data.publicUrl }))
    notify('Image uploaded.')
  }

  // Project CRUD
  const saveProject = async (e) => {
    e.preventDefault()
    const payload = {
      name: projForm.name,
      slug: projForm.slug || slugify(projForm.name),
      short_description: projForm.short_description,
      full_description: projForm.full_description,
      category_id: projForm.category_id || null,
      cover_image: projForm.cover_image,
      external_url: projForm.external_url,
      dev_status: projForm.dev_status,
      pub_status: projForm.pub_status,
      is_featured: projForm.is_featured,
      updated_at: new Date().toISOString(),
    }
    if (projForm.id) {
      const { error } = await supabase.from('projects').update(payload).eq('id', projForm.id)
      if (error) return notify(error.message)
      await logAction('project.updated', payload.name)
      notify('Project updated.')
    } else {
      const { error } = await supabase.from('projects').insert({ ...payload, created_by: profile.id })
      if (error) return notify(error.message)
      await logAction('project.created', payload.name)
      notify('Project created.')
    }
    setProjForm({
      id: null, name: '', slug: '', short_description: '', full_description: '',
      category_id: '', cover_image: '', external_url: '',
      dev_status: 'In Development', pub_status: 'Draft', is_featured: false,
    })
    loadAll()
  }

  const deleteProject = async (p) => {
    if (!confirm(`Delete "${p.name}"?`)) return
    const { error } = await supabase.from('projects').delete().eq('id', p.id)
    if (error) return notify(error.message)
    await logAction('project.deleted', p.name)
    notify('Project deleted.')
    loadAll()
  }

  // Category CRUD
  const saveCategory = async (e) => {
    e.preventDefault()
    const payload = {
      name: catForm.name,
      slug: catForm.slug || slugify(catForm.name),
      description: catForm.description,
      layout_type: catForm.layout_type,
      updated_at: new Date().toISOString(),
    }
    if (catForm.id) {
      const { error } = await supabase.from('categories').update(payload).eq('id', catForm.id)
      if (error) return notify(error.message)
      await logAction('category.updated', payload.name)
      notify('Category updated.')
    } else {
      const { error } = await supabase.from('categories').insert(payload)
      if (error) return notify(error.message)
      await logAction('category.created', payload.name)
      notify('Category created.')
    }
    setCatForm({ id: null, name: '', slug: '', description: '', layout_type: 'product' })
    loadAll()
  }

  const toggleCategoryLock = async (c) => {
    const { error } = await supabase.from('categories').update({ is_locked: !c.is_locked }).eq('id', c.id)
    if (error) return notify(error.message)
    await logAction(c.is_locked ? 'category.unlocked' : 'category.locked', c.name)
    loadAll()
  }

  const deleteCategory = async (c) => {
    const { error } = await supabase.from('categories').delete().eq('id', c.id)
    if (error) return notify(error.message)
    await logAction('category.deleted', c.name)
    notify('Category deleted.')
    loadAll()
  }

  // Settings
  const saveSettings = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('site_settings').update({
      site_title: settings.site_title,
      tagline: settings.tagline,
      intro_text: settings.intro_text,
      about_text: settings.about_text,
      footer_text: settings.footer_text,
      logo_url: settings.logo_url,
      updated_at: new Date().toISOString(),
    }).eq('id', 1)
    if (error) return notify(error.message)
    await logAction('settings.updated', 'Updated website content/settings')
    notify('Settings saved.')
    loadAll()
  }

  // Links
  const addLink = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('site_links').insert(linkForm)
    if (error) return notify(error.message)
    setLinkForm({ label: '', url: '', link_type: 'social', sort_order: 0 })
    notify('Link added.')
    loadAll()
  }

  const deleteLink = async (id) => {
    await supabase.from('site_links').delete().eq('id', id)
    loadAll()
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'categories', label: 'Categories', icon: Tags },
    ...(isAdmin ? [
      { id: 'content', label: 'Content & Settings', icon: FileText },
      { id: 'links', label: 'Links', icon: LinkIcon },
      { id: 'members', label: 'Members', icon: Users },
    ] : []),
  ]

  const pubCount = projects.filter((p) => p.pub_status === 'Published').length
  const draftCount = projects.filter((p) => p.pub_status === 'Draft').length
  const archCount = projects.filter((p) => p.pub_status === 'Archived').length

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 flex flex-col md:flex-row gap-8">
      {/* Dashboard Sidebar */}
      <aside className="md:w-56 shrink-0 space-y-1">
        <div className="px-3 pb-3 mb-2 border-b border-zinc-200 dark:border-zinc-800">
          <p className="text-sm font-semibold truncate">{profile.display_name || profile.email}</p>
          <p className="text-xs text-zinc-500 capitalize">{profile.role}</p>
        </div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${
              tab === id
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-medium'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-obsidian-850'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
        <button
          onClick={() => { signOut(); navigate('/') }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-500 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-obsidian-850 mt-4"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 min-w-0 space-y-6">
        {toast && (
          <div className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-obsidian-850 px-4 py-2 text-xs font-medium">
            {toast}
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                ['Total Projects', projects.length],
                ['Published', pubCount],
                ['Drafts', draftCount],
                ['Archived', archCount],
                ['Categories', categories.length],
                ['Links', links.length],
                ['Active Members', isAdmin ? members.filter((m) => m.is_active).length : 1],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
                  <p className="text-xs text-zinc-500">{label}</p>
                  <p className="text-2xl font-semibold mt-1">{val}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-3">
              <h2 className="text-sm font-semibold">Recent Activity</h2>
              {activity.length === 0 ? (
                <p className="text-xs text-zinc-500">No activity recorded yet.</p>
              ) : (
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                  {activity.map((a) => (
                    <div key={a.id} className="py-2 flex items-center justify-between gap-4">
                      <span><strong className="font-medium">{a.action}</strong> — {a.details}</span>
                      <span className="text-zinc-500 shrink-0">{new Date(a.created_at).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'projects' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
            <form onSubmit={saveProject} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input className="input-obsidian" placeholder="Project name *" required value={projForm.name} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} />
                <input className="input-obsidian" placeholder="Slug (auto if blank)" value={projForm.slug} onChange={(e) => setProjForm({ ...projForm, slug: e.target.value })} />
                <select className="input-obsidian" value={projForm.category_id} onChange={(e) => setProjForm({ ...projForm, category_id: e.target.value })}>
                  <option value="">No Category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input className="input-obsidian" placeholder="External URL (optional)" value={projForm.external_url} onChange={(e) => setProjForm({ ...projForm, external_url: e.target.value })} />
                <select className="input-obsidian" value={projForm.dev_status} onChange={(e) => setProjForm({ ...projForm, dev_status: e.target.value })}>
                  {DEV_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <select className="input-obsidian" value={projForm.pub_status} onChange={(e) => setProjForm({ ...projForm, pub_status: e.target.value })}>
                  {PUB_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input className="input-obsidian" placeholder="Cover image URL (or upload →)" value={projForm.cover_image} onChange={(e) => setProjForm({ ...projForm, cover_image: e.target.value })} />
                <label className="btn-secondary cursor-pointer shrink-0">
                  <Upload className="w-4 h-4" />
                  Upload
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
              <input className="input-obsidian" placeholder="Short description" value={projForm.short_description} onChange={(e) => setProjForm({ ...projForm, short_description: e.target.value })} />
              <textarea className="input-obsidian min-h-[100px]" placeholder="Full description" value={projForm.full_description} onChange={(e) => setProjForm({ ...projForm, full_description: e.target.value })} />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={projForm.is_featured} onChange={(e) => setProjForm({ ...projForm, is_featured: e.target.checked })} />
                  Feature on homepage
                </label>
                <div className="flex gap-2">
                  {projForm.id && (
                    <button type="button" className="btn-secondary" onClick={() => setProjForm({ id: null, name: '', slug: '', short_description: '', full_description: '', category_id: '', cover_image: '', external_url: '', dev_status: 'In Development', pub_status: 'Draft', is_featured: false })}>
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="btn-primary">
                    <Plus className="w-4 h-4" />
                    {projForm.id ? 'Update Project' : 'Create Project'}
                  </button>
                </div>
              </div>
            </form>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-800">
              {projects.length === 0 && <p className="p-6 text-center text-xs text-zinc-500">No projects yet.</p>}
              {projects.map((p) => (
                <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">{p.name}</span>
                      {p.is_featured && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                    </div>
                    <p className="text-xs text-zinc-500">{p.pub_status} • {p.dev_status} • /explore/{p.slug}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button className="btn-secondary !py-1 !px-2.5 !text-xs" onClick={() => setProjForm(p)}>Edit</button>
                    <button className="p-1.5 text-zinc-500 hover:text-red-500" onClick={() => deleteProject(p)}><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'categories' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
            <form onSubmit={saveCategory} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input className="input-obsidian" placeholder="Category name *" required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
                <input className="input-obsidian" placeholder="Slug (auto if blank)" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} />
                <select className="input-obsidian" value={catForm.layout_type} onChange={(e) => setCatForm({ ...catForm, layout_type: e.target.value })}>
                  {LAYOUT_TYPES.map((l) => <option key={l} value={l}>Layout: {l}</option>)}
                </select>
              </div>
              <input className="input-obsidian" placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
              <div className="flex justify-end gap-2">
                {catForm.id && <button type="button" className="btn-secondary" onClick={() => setCatForm({ id: null, name: '', slug: '', description: '', layout_type: 'product' })}>Cancel</button>}
                <button type="submit" className="btn-primary">{catForm.id ? 'Update Category' : 'Add Category'}</button>
              </div>
            </form>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-800">
              {categories.length === 0 && <p className="p-6 text-center text-xs text-zinc-500">No categories yet.</p>}
              {categories.map((c) => {
                const count = projects.filter((p) => p.category_id === c.id).length
                return (
                  <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-medium">
                        {c.name}
                        {c.is_locked && <Lock className="w-3.5 h-3.5 text-amber-500" />}
                      </div>
                      <p className="text-xs text-zinc-500">/{c.slug} • {c.layout_type} • {count} projects</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isAdmin && (
                        <button onClick={() => toggleCategoryLock(c)} className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white" title={c.is_locked ? 'Unlock' : 'Lock'}>
                          {c.is_locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        </button>
                      )}
                      <button className="btn-secondary !py-1 !px-2.5 !text-xs" onClick={() => setCatForm(c)}>Edit</button>
                      <button className="p-1.5 text-zinc-500 hover:text-red-500 disabled:opacity-30" disabled={c.is_locked || count > 0} onClick={() => deleteCategory(c)}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {tab === 'content' && isAdmin && settings && (
          <form onSubmit={saveSettings} className="space-y-4 max-w-2xl">
            <h1 className="text-2xl font-semibold tracking-tight">Content & Settings</h1>
            <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
              <div><label className="text-xs text-zinc-500">Website Title</label><input className="input-obsidian mt-1" value={settings.site_title} onChange={(e) => setSettings({ ...settings, site_title: e.target.value })} /></div>
              <div><label className="text-xs text-zinc-500">Tagline</label><input className="input-obsidian mt-1" value={settings.tagline} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} /></div>
              <div><label className="text-xs text-zinc-500">Logo URL (optional)</label><input className="input-obsidian mt-1" value={settings.logo_url} onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })} /></div>
              <div><label className="text-xs text-zinc-500">Homepage Introduction</label><textarea className="input-obsidian mt-1 min-h-[80px]" value={settings.intro_text} onChange={(e) => setSettings({ ...settings, intro_text: e.target.value })} /></div>
              <div><label className="text-xs text-zinc-500">Join Us / About Content</label><textarea className="input-obsidian mt-1 min-h-[100px]" value={settings.about_text} onChange={(e) => setSettings({ ...settings, about_text: e.target.value })} /></div>
              <div><label className="text-xs text-zinc-500">Footer Text</label><input className="input-obsidian mt-1" value={settings.footer_text} onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })} /></div>
              <button type="submit" className="btn-primary">Save Changes</button>
            </div>
          </form>
        )}

        {tab === 'links' && isAdmin && (
          <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">External Links</h1>
            <form onSubmit={addLink} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input className="input-obsidian" placeholder="Label (e.g. GitHub)" required value={linkForm.label} onChange={(e) => setLinkForm({ ...linkForm, label: e.target.value })} />
              <input className="input-obsidian sm:col-span-2" placeholder="https://..." required value={linkForm.url} onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })} />
              <select className="input-obsidian" value={linkForm.link_type} onChange={(e) => setLinkForm({ ...linkForm, link_type: e.target.value })}>
                <option value="social">Social / Footer</option>
                <option value="join">Join Us CTA</option>
                <option value="support">Support Us (Ko-fi)</option>
                <option value="other">Other</option>
              </select>
              <button type="submit" className="btn-primary sm:col-span-4 justify-self-end">Add Link</button>
            </form>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-800">
              {links.length === 0 && <p className="p-6 text-center text-xs text-zinc-500">No external links configured.</p>}
              {links.map((l) => (
                <div key={l.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium">{l.label} <span className="text-xs text-zinc-500 font-normal">({l.link_type})</span></p>
                    <p className="text-xs text-zinc-500 truncate">{l.url}</p>
                  </div>
                  <button className="p-1.5 text-zinc-500 hover:text-red-500" onClick={() => deleteLink(l.id)}><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'members' && isAdmin && (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
            <p className="text-xs text-zinc-500">
              To add a new member: create their auth account in Supabase → Authentication → Users, then insert their row into <code className="font-mono">member_profiles</code> with their role and permissions.
            </p>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-800">
              {members.map((m) => (
                <div key={m.id} className="p-4 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">{m.display_name || m.email}</p>
                    <p className="text-xs text-zinc-500">{m.email} • {m.role}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${m.is_active ? 'border-emerald-500/30 text-emerald-500' : 'border-zinc-500/30 text-zinc-500'}`}>
                    {m.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
