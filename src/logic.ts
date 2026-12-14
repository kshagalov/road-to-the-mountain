import { ACTIONS, COLD_BONUS, FEET_PER_WEEK, type ActionDef, type ActionId } from './config'
import type { AppState, LogEntry, Settings } from './storage'

// ---- Dates (always local time, stored as YYYY-MM-DD) ----

export function toDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86_400_000)
}

export function addDays(s: string, n: number): string {
  const d = parseDate(s)
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

/** Monday of the week containing `s`. */
export function weekStart(s: string): string {
  const d = parseDate(s)
  const dow = (d.getDay() + 6) % 7
  return addDays(s, -dow)
}

// ---- Points ----

export const actionById = Object.fromEntries(ACTIONS.map((a) => [a.id, a])) as Record<ActionId, ActionDef>

export function feetFor(entry: LogEntry, coldDays: string[]): number {
  const def = actionById[entry.action]
  if (!def) return 0
  const bonus = entry.action === 'leftHouse' && coldDays.includes(entry.date) ? COLD_BONUS : 0
  return def.feet + bonus
}

export function totalFeet(state: AppState): number {
  return state.log.reduce((sum, e) => sum + feetFor(e, state.coldDays), 0)
}

export function summitFeet(settings: Settings): number {
  const weeks = Math.max(1, Math.ceil(daysBetween(settings.startDate, settings.tripDate) / 7))
  return weeks * FEET_PER_WEEK
}

export function countToday(log: LogEntry[], today: string, action: ActionId): number {
  return log.filter((e) => e.date === today && e.action === action).length
}

export function gymThisWeek(log: LogEntry[], today: string): number {
  const start = weekStart(today)
  return log.filter((e) => e.action === 'gym' && e.date >= start && e.date <= today).length
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}
