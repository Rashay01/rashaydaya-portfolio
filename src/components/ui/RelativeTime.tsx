'use client'

import { useEffect, useState } from 'react'
import { formatRelativeTime } from '@/lib/format-relative-time'

/**
 * "19m ago" style timestamp that is safe to prerender.
 *
 * The home page HTML is generated ahead of time, so the server's "19m ago" is
 * already stale when the browser hydrates and computes "22m ago". A plain text
 * node then fails hydration (React #418). This keeps the server text during
 * hydration (suppressHydrationWarning), then swaps in a fresh <time> node with
 * the real value right after mount, and refreshes every minute. The key swap is
 * needed: React records the client value during hydration, so a plain
 * re-render with the same text would leave the stale server text in place.
 */
export function RelativeTime({ iso }: { iso: string }) {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    setTick(1)
    const id = setInterval(() => setTick((n) => n + 1), 60_000)
    return () => clearInterval(id)
  }, [])

  return (
    <time key={tick === 0 ? 'prerendered' : 'live'} dateTime={iso} suppressHydrationWarning>
      {formatRelativeTime(iso)}
    </time>
  )
}
