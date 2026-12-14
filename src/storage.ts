import type { ActionId } from './config'

export interface Settings {
  /** YYYY-MM-DD */
  tripDate: string
  /** YYYY-MM-DD: the day you started climbing. Sets the mountain's height. */
  startDate: string
  /** HH:MM */
  wakeTime: string
  weeklyGymGoal: number
}

export interface LogEntry {
  id: string
  /** YYYY-MM-DD, local time */
  date: string
  action: ActionId
  /** ISO timestamp */
  at: string
}

export interface AppState {
  settings: Settings | null
  log: LogEntry[]
  /** Days marked "It's cold today" (YYYY-MM-DD). */
  coldDays: string[]
}

const KEY = 'road-to-the-mountain:v1'

export const emptyState: AppState = { settings: null, log: [], coldDays: [] }

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      settings: parsed.settings ?? null,
      log: Array.isArray(parsed.log) ? parsed.log : [],
      coldDays: Array.isArray(parsed.coldDays) ? parsed.coldDays : [],
    }
  } catch {
    return emptyState
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (e.g. private mode). Nothing kind to do but carry on.
  }
}

export function clearState() {
  localStorage.removeItem(KEY)
}
