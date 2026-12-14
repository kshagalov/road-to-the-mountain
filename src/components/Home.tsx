import { useEffect, useState } from 'react'
import { ACTIONS, COLD_BONUS, type ActionDef, type ActionId } from '../config'
import { countToday, daysBetween, gymThisWeek, newId, pick, summitFeet, totalFeet } from '../logic'
import type { AppState } from '../storage'
import { Mountain } from './Mountain'

interface Props {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
  today: string
  onOpenSettings: () => void
}

interface Toast {
  key: number
  text: string
  feet?: number
}

function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

function tripLine(days: number): { big: string; small: string } {
  if (days > 1) return { big: String(days), small: 'days until the trip' }
  if (days === 1) return { big: '1', small: 'day until the trip' }
  if (days === 0) return { big: '🏂', small: 'Trip day! Go shred.' }
  return { big: '❄️', small: 'Hope the trip was magical.' }
}

export function Home({ state, setState, today, onOpenSettings }: Props) {
  const settings = state.settings!
  const [toast, setToast] = useState<Toast | null>(null)
  const [popped, setPopped] = useState<ActionId | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const feet = totalFeet(state)
  const summit = summitFeet(settings)
  const toGo = Math.max(0, summit - feet)
  const progress = feet / summit
  const gymWeek = gymThisWeek(state.log, today)
  const trip = tripLine(daysBetween(today, settings.tripDate))
  const isCold = state.coldDays.includes(today)
  const gymToday = countToday(state.log, today, 'gym') > 0

  function add(def: ActionDef) {
    const leftHouseBonus = def.id === 'leftHouse' && isCold ? COLD_BONUS : 0
    setState((s) => ({
      ...s,
      log: [...s.log, { id: newId(), date: today, action: def.id, at: new Date().toISOString() }],
    }))
    setToast({ key: Date.now(), text: pick(def.cheers), feet: def.feet + leftHouseBonus })
    setPopped(def.id)
  }

  function removeOne(id: ActionId) {
    setState((s) => {
      let idx = -1
      for (let i = s.log.length - 1; i >= 0; i--) {
        if (s.log[i].date === today && s.log[i].action === id) {
          idx = i
          break
        }
      }
      if (idx === -1) return s
      return { ...s, log: s.log.filter((_, i) => i !== idx) }
    })
  }

  function toggleCold() {
    setState((s) => ({
      ...s,
      coldDays: isCold ? s.coldDays.filter((d) => d !== today) : [...s.coldDays, today],
    }))
    if (!isCold) setToast({ key: Date.now(), text: 'Brr. Bonus feet for braving the cold.' })
  }

  const visibleActions = ACTIONS.filter(
    (a) => a.when !== 'nonGym' || !gymToday || countToday(state.log, today, a.id) > 0,
  )

  return (
    <>
      {toast && (
        <div
          key={toast.key}
          role="status"
          className="toast fixed left-1/2 top-[max(0.75rem,env(safe-area-inset-top))] z-20 flex w-[min(92vw,26rem)] -translate-x-1/2 items-center gap-3 rounded-2xl bg-slate-900/90 px-4 py-3 text-white shadow-lg backdrop-blur dark:bg-white/95 dark:text-slate-900"
        >
          {toast.feet !== undefined && (
            <span className="shrink-0 rounded-full bg-ember-500 px-2.5 py-1 text-sm font-bold text-white">
              +{toast.feet} ft
            </span>
          )}
          <span className="font-medium">{toast.text}</span>
        </div>
      )}

      <header className="flex items-center justify-between">
        <p className="text-sm font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Road to the Mountain
        </p>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          className="grid size-11 place-items-center rounded-full text-xl text-slate-500 hover:bg-white/60 dark:text-slate-400 dark:hover:bg-slate-800/60"
        >
          ⚙︎
        </button>
      </header>

      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-5xl font-bold tracking-tight">{trip.big}</span>
        <span className="text-lg text-slate-600 dark:text-slate-300">{trip.small}</span>
      </div>

      <section className="mt-4 overflow-hidden rounded-3xl border border-white/70 bg-gradient-to-b from-sky-200/70 to-white/70 shadow-sm backdrop-blur dark:border-slate-700/60 dark:from-indigo-950/80 dark:to-slate-800/60">
        <Mountain progress={progress} />
        <div className="grid grid-cols-3 divide-x divide-slate-200/80 border-t border-slate-200/80 bg-white/60 text-center dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900/40">
          <Stat label="Feet climbed" value={feet.toLocaleString()} />
          <Stat label="To the summit" value={toGo === 0 ? 'Made it!' : `${toGo.toLocaleString()} ft`} />
          <Stat label="Gym this week" value={`${gymWeek} of ${settings.weeklyGymGoal}`} />
        </div>
      </section>

      {toGo === 0 && (
        <p className="mt-4 rounded-2xl bg-ember-100 px-4 py-3 text-center font-semibold text-ember-600 dark:bg-ember-500/20 dark:text-ember-300">
          🎉 You reached the summit. Every tap got you here.
        </p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-xl font-bold">Today</h2>
        <button
          type="button"
          onClick={toggleCold}
          aria-pressed={isCold}
          className={`min-h-10 rounded-full border px-4 text-sm font-medium transition ${
            isCold
              ? 'border-sky-400 bg-sky-500 text-white'
              : 'border-slate-300 bg-white/60 text-slate-600 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-300'
          }`}
        >
          ❄️ It's cold today{isCold ? ` · +${COLD_BONUS}` : ''}
        </button>
      </div>

      <ul className="mt-3 space-y-3">
        {visibleActions.map((def) => {
          const count = countToday(state.log, today, def.id)
          const done = count >= def.perDay
          const feetShown = def.feet + (def.id === 'leftHouse' && isCold ? COLD_BONUS : 0)
          const hint =
            def.id === 'outOfBed'
              ? `Target ${formatTime(settings.wakeTime)}`
              : def.id === 'homeWorkout'
                ? '15+ minutes, non-gym days'
                : def.perDay > 1
                  ? `${count} of ${def.perDay} today`
                  : undefined

          return (
            <li key={def.id} className="flex gap-2">
              <button
                type="button"
                aria-pressed={done}
                onClick={() => (done && def.perDay === 1 ? removeOne(def.id) : !done && add(def))}
                onAnimationEnd={() => setPopped(null)}
                className={`flex min-h-16 flex-1 items-center gap-4 rounded-2xl border px-4 text-left shadow-sm transition active:scale-[0.98] ${
                  popped === def.id ? 'pop' : ''
                } ${
                  done
                    ? 'border-ember-300 bg-ember-50 dark:border-ember-500/50 dark:bg-ember-500/15'
                    : 'border-white/80 bg-white/80 dark:border-slate-700 dark:bg-slate-800/70'
                } ${def.id === 'gym' && !done ? 'ring-2 ring-ember-300/70 dark:ring-ember-500/40' : ''}`}
              >
                <span className="text-2xl" aria-hidden>
                  {def.emoji}
                </span>
                <span className="flex-1">
                  <span className="block text-base font-semibold">{def.label}</span>
                  {hint && <span className="block text-sm text-slate-500 dark:text-slate-400">{hint}</span>}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-sm font-bold ${
                    done
                      ? 'bg-ember-500 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {done ? '✓' : `+${feetShown} ft`}
                </span>
              </button>
              {def.perDay > 1 && count > 0 && (
                <button
                  type="button"
                  onClick={() => removeOne(def.id)}
                  aria-label={`Remove one ${def.label.toLowerCase()}`}
                  className="min-h-16 w-14 shrink-0 rounded-2xl border border-white/80 bg-white/60 text-xl text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400"
                >
                  −
                </button>
              )}
            </li>
          )
        })}
      </ul>

      <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Tap a done item to undo it. Missed days are just blank. The mountain waits.
      </p>
    </>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-3">
      <div className="text-lg font-bold leading-tight">{value}</div>
      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  )
}
