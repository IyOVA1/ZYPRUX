import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import DynamicBackground from './components/DynamicBackground'
import Layout from './components/Layout'
import Home from './pages/Home'
import JoinUs from './pages/JoinUs'
import Members from './pages/Members'
import Dashboard from './pages/Dashboard'

function AppShell() {
  const navigate = useNavigate()
  const [settings, setSettings] = useState(null)
  const [categories, setCategories] = useState([])
  const [projects, setProjects] = useState([])
  const [links, setLinks] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)

  const loadPublicData = async () => {
    if (!isSupabaseConfigured) return
    const [sRes, cRes, pRes, lRes] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('categories').select('*').order('name'),
      supabase.from('projects').select('*').eq('pub_status', 'Published').order('created_at', { ascending: false }),
      supabase.from('site_links').select('*').order('sort_order'),
    ])
    setSettings(sRes.data || null)
    setCategories(cRes.data || [])
    setProjects(pRes.data || [])
    setLinks(lRes.data || [])
  }

  useEffect(() => {
    loadPublicData()
  }, [])

  const handleSelectCategory = (slug) => {
    setSelectedCategory(slug)
    navigate('/')
  }

  return (
    <div className="relative min-h-screen">
      <DynamicBackground />
      <Layout
        settings={settings}
        categories={categories}
        links={links}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      >
        <Routes>
          <Route
            path="/"
            element={
              <Home
                settings={settings}
                categories={categories}
                projects={projects}
                selectedCategory={selectedCategory}
                isConfigured={isSupabaseConfigured}
              />
            }
          />
          <Route
            path="/explore/:slug"
            element={
              <Home
                settings={settings}
                categories={categories}
                projects={projects}
                selectedCategory={selectedCategory}
                isConfigured={isSupabaseConfigured}
              />
            }
          />
          <Route path="/join" element={<JoinUs settings={settings} links={links} />} />
          <Route path="/members" element={<Members />} />
          <Route path="/dashboard" element={<Dashboard onDataChanged={loadPublicData} />} />
        </Routes>
      </Layout>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter basename="/ZYPRUX">
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}