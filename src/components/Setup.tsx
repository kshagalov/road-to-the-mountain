import { useState } from 'react'
import { DEFAULT_WAKE_TIME, FEET_PER_WEEK, WEEKLY_GYM_GOAL } from '../config'
import { addDays, daysBetween, summitFeet } from '../logic'
import type { Settings } from '../storage'

interface Props {
  today: string
  initial: Settings | null
  onSave: (s: Settings) => void
  onCancel?: () => void
  onReset?: () => void
}

export function Setup({ today, initial, onSave, onCancel, onReset }: Props) {
  const [tripDate, setTripDate] = useState(initial?.tripDate ?? '')
  const [wakeTime, setWakeTime] = useState(initial?.wakeTime ?? DEFAULT_WAKE_TIME)
  const startDate = initial?.startDate ?? today

  const valid = tripDate !== '' && daysBetween(today, tripDate) >= 1
  const preview: Settings = {
    tripDate,
    startDate,
    wakeTime,
    weeklyGymGoal: initial?.weeklyGymGoal ?? WEEKLY_GYM_GOAL,
  }
  const weeks = valid ? Math.max(1, Math.ceil(daysBetween(startDate, tripDate) / 7)) : 0

  return (
    <form
      className="mt-6 space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) onSave(preview)
      }}
    >
      <div className="text-center">
        <div className="text-6xl" aria-hidden>
          🏔️
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          {initial ? 'Settings' : 'Road to the Mountain'}
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          {initial
            ? 'Adjust your climb. Your feet climbed stay put.'
            : 'Every small step moves your snowboarder up the mountain. The trip is the summit.'}
        </p>
      </div>

      <div className="space-y-4 rounded-3xl border border-white/70 bg-white/70 p-5 shadow-sm backdrop-blur dark:border-slate-700/60 dark:bg-slate-800/60">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">When's the trip?</span>
          <input
            type="date"
            required
            min={addDays(today, 1)}
            value={tripDate}
            onChange={(e) => setTripDate(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-lg text-slate-900 focus:border-ember-400 focus:outline-none focus:ring-4 focus:ring-ember-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-ember-500/20"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Target wake-up time</span>
          <input
            type="time"
            value={wakeTime}
            onChange={(e) => setWakeTime(e.target.value || DEFAULT_WAKE_TIME)}
            className="mt-1 block min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-lg text-slate-900 focus:border-ember-400 focus:outline-none focus:ring-4 focus:ring-ember-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-ember-500/20"
          />
        </label>

        {valid && (
          <p className="rounded-2xl bg-sky-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
            Your mountain: <strong className="text-slate-900 dark:text-white">{summitFeet(preview).toLocaleString()} ft</strong>{' '}
            ({weeks} {weeks === 1 ? 'week' : 'weeks'} × {FEET_PER_WEEK} ft). Reachable on a realistic week, not a perfect one.
          </p>
        )}
      </div>

      <div className="space-y-3">
        <button
          type="submit"
          disabled={!valid}
          className="min-h-14 w-full rounded-2xl bg-ember-500 text-lg font-semibold text-white shadow-md shadow-ember-500/30 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {initial ? 'Save' : 'Start climbing'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-12 w-full rounded-2xl text-base font-medium text-slate-600 dark:text-slate-300"
          >
            Back to the mountain
          </button>
        )}
      </div>

      {onReset && (
        <div className="pt-6 text-center">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Erase all your progress and start over? This can’t be undone.')) onReset()
            }}
            className="text-sm text-slate-400 underline underline-offset-4 dark:text-slate-500"
          >
            Reset all data
          </button>
        </div>
      )}
    </form>
  )
}
