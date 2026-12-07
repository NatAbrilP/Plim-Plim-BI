import { useEffect, useState } from 'react'
import { SECTIONS } from './config/sections'
import { AGE_BAND_LABELS } from './lib/age'
import { exportDashboard } from './lib/export'
import { Header } from './components/Header'
import { OfficeModeBar } from './components/OfficeModeBar'
import { SectionCard } from './components/SectionCard'
import { SectionSidebar } from './components/SectionSidebar'

const initialFilters = { fecha: '', edad: 'all', pais: 'all', evento: 'all', canal: 'all', categoria: 'all', producto: 'all' }
const filterOptions = { edad: AGE_BAND_LABELS, pais: [], evento: [], canal: [], categoria: [], producto: [] }
const OFFICE_ROTATION_MS = 10000

function getSectionFromHash() {
  const hash = window.location.hash.replace('#', '')
  return Math.max(0, SECTIONS.findIndex((section) => section.id === hash))
}

function App() {
  const [filters, setFilters] = useState(initialFilters)
  const [officeMode, setOfficeMode] = useState(false)
  const [officePaused, setOfficePaused] = useState(false)
  const [officeProgress, setOfficeProgress] = useState(0)
  const [activeSection, setActiveSection] = useState(getSectionFromHash)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const goToSection = (index, replace = true) => {
    const nextIndex = (index + SECTIONS.length) % SECTIONS.length
    setActiveSection(nextIndex)
    setOfficeProgress(0)
    const nextHash = `#${SECTIONS[nextIndex].id}`
    if (window.location.hash !== nextHash) {
      if (replace) window.history.replaceState(null, '', nextHash)
      else window.history.pushState(null, '', nextHash)
    }
  }

  useEffect(() => {
    const syncFromHash = () => setActiveSection(getSectionFromHash())
    window.addEventListener('hashchange', syncFromHash)
    window.addEventListener('popstate', syncFromHash)
    if (!window.location.hash) window.history.replaceState(null, '', `#${SECTIONS[0].id}`)
    return () => {
      window.removeEventListener('hashchange', syncFromHash)
      window.removeEventListener('popstate', syncFromHash)
    }
  }, [])

  useEffect(() => {
    if (!officeMode || officePaused) return undefined
    const timer = window.setInterval(() => {
      setActiveSection((current) => {
        const next = (current + 1) % SECTIONS.length
        window.history.replaceState(null, '', `#${SECTIONS[next].id}`)
        return next
      })
      setOfficeProgress(0)
    }, OFFICE_ROTATION_MS)
    return () => window.clearInterval(timer)
  }, [officeMode, officePaused, activeSection])

  useEffect(() => {
    if (!officeMode || officePaused) return undefined
    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      setOfficeProgress(Math.min(100, ((Date.now() - startedAt) / OFFICE_ROTATION_MS) * 100))
    }, 100)
    return () => window.clearInterval(timer)
  }, [officeMode, officePaused, activeSection])

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))
  const startOfficeMode = () => {
    setOfficeMode(true)
    setOfficePaused(false)
    setOfficeProgress(0)
    goToSection(0)
  }
  const exitOfficeMode = () => {
    setOfficeMode(false)
    setOfficePaused(false)
    setOfficeProgress(0)
  }
  const toggleOfficePause = () => {
    if (officePaused) setOfficeProgress(0)
    setOfficePaused((current) => !current)
  }
  const previousSection = () => goToSection(activeSection - 1)
  const nextSection = () => goToSection(activeSection + 1)

  return (
    <div className="flex min-h-screen lg:h-screen lg:overflow-hidden">
      <SectionSidebar
        activeSection={activeSection}
        onSelect={(index) => {
          goToSection(index, false)
          setSidebarOpen(false)
        }}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:overflow-hidden">
        <Header
          filters={filters}
          filterOptions={filterOptions}
          onFilterChange={updateFilter}
          onExport={() => exportDashboard(filters, SECTIONS)}
          lastUpdate={null}
          officeMode={officeMode}
          onToggleOffice={officeMode ? exitOfficeMode : startOfficeMode}
          onToggleSidebar={() => setSidebarOpen((current) => !current)}
        />

        <main className="min-w-0 flex-1 px-3 py-3 sm:px-4 lg:overflow-hidden lg:px-5 lg:py-4">
          <div className="mx-auto flex h-full min-h-0 max-w-[1800px] flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-100 bg-white/80 px-3 py-2 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Estructura base · Sin datos suficientes en cada sección</p>
              <div className="flex items-center gap-1.5">
                {['#0072CE', '#E61C24', '#FFD200', '#6CB33F'].map((color) => <span key={color} className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />)}
              </div>
            </div>

            <SectionCard
              key={SECTIONS[activeSection].id}
              section={SECTIONS[activeSection]}
              index={activeSection}
              active
              officeMode={officeMode}
              filters={filters}
            />
          </div>
        </main>
      </div>

      {officeMode ? (
        <OfficeModeBar
          activeSection={activeSection}
          paused={officePaused}
          progress={officeProgress}
          onPause={toggleOfficePause}
          onPrev={previousSection}
          onNext={nextSection}
          onExit={exitOfficeMode}
        />
      ) : null}
    </div>
  )
}

export default App
