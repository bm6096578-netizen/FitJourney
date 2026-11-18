import { useCallback, useEffect, useState } from 'react'
import type { AppState } from '../types'
import { fmt } from '../lib/dates'
import { loadState, saveState } from '../lib/storage'

type Change = Partial<AppState> | ((s: AppState) => Partial<AppState>)

export function useAppState() {
  // Load saved data once, when the app opens.
  const [state, setState] = useState<AppState>(loadState)
  // Today's local date as "YYYY-MM-DD".
  const [today, setToday] = useState(() => fmt(new Date()))

  // Save after every change.
  useEffect(() => {
    saveState(state)
  }, [state])

  // Dark mode: add or remove the "dark" class on the page.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark')
  }, [state.theme])

  // Check the date every 30 seconds so the app rolls over at midnight.
  useEffect(() => {
    const id = setInterval(() => setToday(fmt(new Date())), 30000)
    return () => clearInterval(id)
  }, [])

  // Change part of the data. Pass either the new values,
  // or a function that receives the current data and returns the new values.
  const update = useCallback((change: Change) => {
    setState((prev) => ({
      ...prev,
      ...(typeof change === 'function' ? change(prev) : change),
    }))
  }, [])

  return { state, update, today }
}
