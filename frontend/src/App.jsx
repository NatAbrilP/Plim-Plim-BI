import { useEffect, useMemo, useState } from 'react'
import { SECTIONS } from './config/sections'
import { exportDashboard } from './lib/export'
import { Header } from './components/Header'
import { ExecutiveDashboard } from './components/ExecutiveDashboard'
import { MeiLiaPanel } from './components/MeiLiaPanel'
import { OfficeModeBar } from './components/OfficeModeBar'
import { SectionDashboard } from './components/SectionDashboard'
import { useRetailDashboard } from './hooks/useRetailDashboard'
import { filterDashboard, getFilterOptions } from './lib/filterDashboard'
import { SectionSidebar } from './components/SectionSidebar'

const initialFilters = { fecha: 'all', edad: 'all', pais: 'all', evento: 'all', canal: 'all', categoria: 'all', producto: 'all' }
const OFFICE_ROTATION_MS = 10000

function getSectionFromHash() {
  const hash = window.location.hash.replace('#', '')
  return Math.max(0, SECTIONS.findIndex((section) => section.id === hash))
}

function isWideScreen() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1440px)').matches
}

function App() {
  const [filters, setFilters] = useState(initialFilters)
  const [search, setSearch] = useState('')
  const [officeMode, setOfficeMode] = useState(false)
  const [officePaused, setOfficePaused] = useState(false)
  const [officeProgress, setOfficeProgress] = useState(0)
  const [activeSection, setActiveSection] = useState(getSectionFromHash)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [meiOpen, setMeiOpen] = useState(isWideScreen)
  const { data, loading, error } = useRetailDashboard()
  const filterOptions = useMemo(() => getFilterOptions(data), [data])
  const executiveData = useMemo(() => filterDashboard(data, filters), [data, filters])
  const dateRange = useMemo(() => {
    const trend = executiveData?.trend || []
    if (!trend.length) return null
    return { from: trend[0].date, to: trend[trend.length - 1].date }
  }, [executiveData])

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

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && !officeMode) return
      if (!document.fullscreenElement) setOfficeProgress(0)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [officeMode])

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))
  const clearFilters = () => {
    setFilters(initialFilters)
    setSearch('')
  }

  const startOfficeMode = async () => {
    setOfficeMode(true)
    setOfficePaused(false)
    setOfficeProgress(0)
    setSidebarCollapsed(true)
    setMeiOpen(false)
    goToSection(0)
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen()
      }
    } catch {
      /* El navegador bloqueó pantalla completa: seguimos en vista expandida. */
    }
  }

  const exitOfficeMode = () => {
    setOfficeMode(false)
    setOfficePaused(false)
    setOfficeProgress(0)
    setSidebarCollapsed(false)
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }
  }

  const toggleOfficePause = () => {
    if (officePaused) setOfficeProgress(0)
    setOfficePaused((current) => !current)
  }
  const previousSection = () => goToSection(activeSection - 1)
  const nextSection = () => goToSection(activeSection + 1)

  return (
    <div className="app-bg flex min-h-screen min-w-0 overflow-x-hidden lg:h-screen lg:overflow-hidden">
      <SectionSidebar
        activeSection={activeSection}
        onSelect={(index) => {
          goToSection(index, false)
          setSidebarOpen(false)
        }}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((current) => !current)}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:overflow-hidden">
        <Header
          filters={filters}
          filterOptions={filterOptions}
          onFilterChange={updateFilter}
          onClearFilters={clearFilters}
          onExport={() => exportDashboard(filters, SECTIONS)}
          officeMode={officeMode}
          onToggleOffice={officeMode ? exitOfficeMode : startOfficeMode}
          onToggleSidebar={() => setSidebarOpen((current) => !current)}
          onToggleMei={() => setMeiOpen((current) => !current)}
          meiOpen={meiOpen}
          search={search}
          onSearchChange={setSearch}
          dateRange={dateRange}
        />

        <main className={`min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-2 sm:px-4 lg:px-5 lg:py-3 ${officeMode ? 'pb-24' : ''}`}>
          <div className="mx-auto flex min-h-full min-w-0 max-w-[1900px] flex-col">
            {activeSection === 0 ? (
              <ExecutiveDashboard data={executiveData} loading={loading} error={error} search={search} />
            ) : (
              <SectionDashboard
                key={SECTIONS[activeSection].id}
                section={SECTIONS[activeSection]}
                index={activeSection}
                active
                officeMode={officeMode}
                data={executiveData}
                loading={loading}
                error={error}
              />
            )}
          </div>
        </main>

        <footer className="flex shrink-0 items-center justify-center border-t border-[var(--border)] px-3 py-2 text-center text-[0.7rem] font-medium text-faint sm:px-4 lg:px-5">
          <span>Sitio de estadística con datos ficticios by Natasha Pérez</span>
        </footer>
      </div>

      {meiOpen ? (
        <>
          <button
            type="button"
            aria-label="Cerrar panel de Mei lIA"
            onClick={() => setMeiOpen(false)}
            className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm xl:hidden"
          />
          <div className="fixed inset-y-0 right-0 z-50 w-[min(92vw,340px)] p-2 xl:static xl:z-auto xl:h-full xl:w-[336px] xl:shrink-0 xl:p-2 xl:pl-0">
            <MeiLiaPanel data={executiveData} onClose={() => setMeiOpen(false)} />
          </div>
        </>
      ) : null}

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
