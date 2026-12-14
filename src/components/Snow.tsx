import { useMemo } from 'react'

/** Gentle background snowfall. Hidden when the phone asks for reduced motion. */
export function Snow({ count = 22 }: { count?: number }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        duration: 9 + Math.random() * 10,
        delay: -Math.random() * 18,
        drift: (Math.random() - 0.5) * 60,
        opacity: 0.35 + Math.random() * 0.5,
      })),
    [count],
  )

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="flake shadow-sm shadow-sky-200/60 dark:shadow-none"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
