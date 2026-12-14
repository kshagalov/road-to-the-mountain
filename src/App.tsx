import { useEffect, useState } from 'react'
import { Home } from './components/Home'
import { Setup } from './components/Setup'
import { Snow } from './components/Snow'
import { toDateStr } from './logic'
import { clearState, emptyState, loadState, saveState, type AppState } from './storage'

/** Today's date, kept fresh if the app stays open past midnight. */
function useToday(): string {
  const [today, setToday] = useState(() => toDateStr(new Date()))
  useEffect(() => {
    const refresh = () => setToday(toDateStr(new Date()))
    const timer = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}

export default function App() {
  const [state, setState] = useState<AppState>(loadState)
  const [editing, setEditing] = useState(false)
  const today = useToday()

  useEffect(() => saveState(state), [state])

  const showSetup = !state.settings || editing

  return (
    <div className="relative min-h-[100dvh] overflow-hidden">
      <Snow />
      <div className="relative mx-auto max-w-md px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
        {showSetup ? (
          <Setup
            today={today}
            initial={state.settings}
            onSave={(settings) => {
              setState((s) => ({ ...s, settings }))
              setEditing(false)
            }}
            onCancel={state.settings ? () => setEditing(false) : undefined}
            onReset={
              state.settings
                ? () => {
                    clearState()
                    setState(emptyState)
                    setEditing(false)
                  }
                : undefined
            }
          />
        ) : (
          <Home state={state} setState={setState} today={today} onOpenSettings={() => setEditing(true)} />
        )}
      </div>
    </div>
  )
}
