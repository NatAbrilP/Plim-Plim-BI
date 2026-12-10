import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'plimplim-theme'

const CHART_LIGHT = {
  grid: '#e2e8f0',
  axis: '#94a3b8',
  tick: '#64748b',
  cursor: 'rgba(2, 132, 199, 0.08)',
  blue: '#0284c7',
  blueStrong: '#0369a1',
  green: '#15803d',
  yellow: '#ca8a04',
  pink: '#db2777',
  teal: '#0891b2',
  red: '#dc2626',
  slate: '#94a3b8',
  white: '#ffffff',
}

const CHART_DARK = {
  grid: '#1e293b',
  axis: '#475569',
  tick: '#93a4bd',
  cursor: 'rgba(56, 189, 248, 0.10)',
  blue: '#38bdf8',
  blueStrong: '#7dd3fc',
  green: '#4ade80',
  yellow: '#facc15',
  pink: '#f472b6',
  teal: '#22d3ee',
  red: '#f87171',
  slate: '#8fa2ba',
  white: '#162033',
}

const ThemeContext = createContext(null)

function readInitialTheme() {
  if (typeof window === 'undefined') return 'light'
  return window.localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.colorScheme = theme
    window.localStorage.setItem(STORAGE_KEY, theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b111e' : '#f8fafc')
  }, [theme])

  const value = useMemo(() => ({
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
    chart: theme === 'dark' ? CHART_DARK : CHART_LIGHT,
  }), [theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme debe usarse dentro de ThemeProvider')
  return context
}
