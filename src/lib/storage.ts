import type { AppState } from '../types'
import { createDefaultState } from './defaults'

const KEY = 'fitjourney.v1'

// Read saved data. If nothing is saved, or it is damaged, start fresh.
export function loadState(): AppState {
  const fresh = createDefaultState()
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fresh
    const saved = JSON.parse(raw) as Partial<AppState>
    // Fill in anything missing from the defaults, so old saves never crash the app.
    return { ...fresh, ...saved }
  } catch {
    return fresh
  }
}

// Write data. Fails quietly if the browser blocks storage.
export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage can be full or disabled. The app keeps working for this session.
  }
}
