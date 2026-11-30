import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { act, render, screen } from '@testing-library/react'
import { RelativeTime } from './RelativeTime'

describe('RelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-05T12:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  it('renders a machine-readable relative time', () => {
    render(<RelativeTime iso="2026-07-05T11:41:00Z" />)
    expect(screen.getByText('19m ago')).toHaveAttribute('datetime', '2026-07-05T11:41:00Z')
  })

  it('hydrates prerendered HTML that has gone stale without a mismatch, then corrects it', async () => {
    const html = renderToString(<RelativeTime iso="2026-07-05T11:41:00Z" />)
    vi.setSystemTime(new Date('2026-07-05T12:03:00Z')) // page served 3 minutes after the prerender
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const onRecoverableError = vi.fn()
    await act(async () => {
      hydrateRoot(container, <RelativeTime iso="2026-07-05T11:41:00Z" />, { onRecoverableError })
    })
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(container.textContent).toBe('22m ago')
    container.remove()
  })

  it('refreshes every minute', () => {
    render(<RelativeTime iso="2026-07-05T11:41:00Z" />)
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(screen.getByText('20m ago')).toBeInTheDocument()
  })
})
