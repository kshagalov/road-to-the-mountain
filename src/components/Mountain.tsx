import { useEffect, useRef, useState } from 'react'

// The winding trail, from the base (bottom left) to the peak.
const TRAIL =
  'M 58 282 C 140 274, 250 264, 258 238 S 118 208, 128 182 S 240 158, 234 132 S 150 108, 160 88 S 196 64, 180 42'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

/** Tweens a number toward `target`, so the climber slides along the trail instead of jumping. */
function useTween(target: number, duration = 900): number {
  const [value, setValue] = useState(target)
  const fromRef = useRef(target)
  const valueRef = useRef(target)

  useEffect(() => {
    if (prefersReducedMotion()) {
      valueRef.current = target
      setValue(target)
      return
    }
    fromRef.current = valueRef.current
    const start = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = clamp01((now - start) / duration)
      const v = fromRef.current + (target - fromRef.current) * easeOutCubic(t)
      valueRef.current = v
      setValue(v)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return value
}

export function Mountain({ progress }: { progress: number }) {
  const pathRef = useRef<SVGPathElement>(null)
  const [length, setLength] = useState(0)
  const shown = useTween(clamp01(progress))

  useEffect(() => {
    if (pathRef.current) setLength(pathRef.current.getTotalLength())
  }, [])

  let x = 58
  let y = 282
  let facing = 1
  if (pathRef.current && length) {
    const at = length * shown
    const p = pathRef.current.getPointAtLength(at)
    const ahead = pathRef.current.getPointAtLength(Math.min(length, at + 2))
    x = p.x
    y = p.y
    facing = ahead.x < p.x - 0.01 ? -1 : 1
  }

  const pct = Math.round(clamp01(progress) * 100)

  return (
    <svg
      viewBox="0 0 360 300"
      className="block h-auto w-full"
      role="img"
      aria-label={`Mountain. Your climber is ${pct}% of the way to the summit.`}
    >
      {/* Night stars (dark mode only) */}
      <g className="hidden fill-white/70 dark:block">
        {[
          [30, 30],
          [80, 60],
          [120, 20],
          [250, 25],
          [300, 70],
          [335, 35],
          [210, 60],
          [55, 110],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 1.4 : 0.9} />
        ))}
      </g>

      {/* Sun / moon */}
      <circle cx="300" cy="52" r="18" className="fill-amber-200/80 dark:fill-slate-200/80" />

      {/* Back range */}
      <polygon
        points="0,300 60,180 110,226 196,150 280,214 330,160 360,190 360,300"
        className="fill-sky-200 dark:fill-slate-800"
      />

      {/* Main mountain */}
      <polygon points="10,292 180,30 350,292" className="fill-slate-100 dark:fill-slate-600" />
      <polygon points="180,30 350,292 232,292" className="fill-slate-200/80 dark:fill-slate-700" />

      {/* Snow cap */}
      <polygon
        points="180,30 222,95 206,88 193,100 179,88 164,100 150,90 138,95"
        className="fill-white dark:fill-slate-100"
      />

      {/* Trees at the base */}
      <g className="fill-emerald-700/70 dark:fill-emerald-900">
        {[
          [24, 290, 1],
          [40, 292, 0.8],
          [300, 290, 1.1],
          [320, 293, 0.8],
          [338, 290, 0.95],
        ].map(([tx, ty, s], i) => (
          <polygon
            key={i}
            points={`${tx},${ty - 26 * s} ${tx - 9 * s},${ty} ${tx + 9 * s},${ty}`}
          />
        ))}
      </g>

      {/* Snowy ground */}
      <rect x="0" y="286" width="360" height="14" className="fill-white dark:fill-slate-300" />

      {/* Trail ahead (dashed) */}
      <path
        ref={pathRef}
        d={TRAIL}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1 7"
        className="stroke-slate-400 dark:stroke-slate-400"
      />

      {/* Trail climbed */}
      {length > 0 && (
        <path
          d={TRAIL}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${length * shown} ${length}`}
          className="stroke-ember-400"
        />
      )}

      {/* Summit flag */}
      <line x1="180" y1="40" x2="180" y2="14" strokeWidth="1.6" className="stroke-slate-500 dark:stroke-slate-300" />
      <polygon points="180,14 196,19 180,24" className="fill-ember-500" />

      {/* Climber: a little snowboarder */}
      <g transform={`translate(${x} ${y}) scale(${0.9 * facing} 0.9)`}>
        <ellipse cx="0" cy="1" rx="11" ry="2" className="fill-slate-900/15" />
        <rect x="-11" y="-3" width="22" height="3.6" rx="1.8" transform="rotate(-8)" className="fill-ember-500" />
        <path d="M -4 -3 L -2.5 -11 L 2.5 -11 L 4.5 -3 Z" className="fill-indigo-700 dark:fill-indigo-400" />
        <rect x="-4.5" y="-20" width="9" height="10" rx="3.5" className="fill-sky-500" />
        <line x1="-4" y1="-16" x2="-9" y2="-12" strokeWidth="2.4" strokeLinecap="round" className="stroke-sky-500" />
        <line x1="4" y1="-16" x2="9" y2="-19" strokeWidth="2.4" strokeLinecap="round" className="stroke-sky-500" />
        <rect x="-4.5" y="-20.5" width="9" height="2.4" rx="1.2" className="fill-ember-400" />
        <circle cx="0" cy="-24" r="4.2" fill="#fde2c8" />
        <path d="M -4.4 -24.6 A 4.4 4.4 0 0 1 4.4 -24.6 Z" className="fill-ember-600" />
        <circle cx="0" cy="-29.6" r="1.6" fill="#fff" />
      </g>
    </svg>
  )
}
