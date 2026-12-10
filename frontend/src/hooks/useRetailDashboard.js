import { useEffect, useState } from 'react'
import { loadRetailDashboard } from '../lib/retailDashboard'

export function useRetailDashboard() {
  const [state, setState] = useState({ data: null, loading: true, error: null })

  useEffect(() => {
    let active = true
    loadRetailDashboard()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (active) setState({ data: null, loading: false, error })
      })
    return () => {
      active = false
    }
  }, [])

  return state
}
