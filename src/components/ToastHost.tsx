import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useBagStore } from '../store/bagStore'
import type { NoticeTone, ToastNotice } from '../types'

const AUTO_DISMISS_MS = 5000

const toneStyles: Record<NoticeTone, { bg: string; icon: string }> = {
  info: { bg: 'bg-cream', icon: 'ℹ' },
  success: { bg: 'bg-lime', icon: '✓' },
  warning: { bg: 'bg-tangerine', icon: '⚠' },
  error: { bg: 'bg-error', icon: '✕' },
}

function ToastItem({
  notice,
  onDismiss,
}: {
  notice: ToastNotice
  onDismiss: (id: string) => void
}) {
  const tone = notice.tone ?? 'info'
  const style = toneStyles[tone]

  useEffect(() => {
    const duration = notice.durationMs ?? AUTO_DISMISS_MS
    const timer = window.setTimeout(() => onDismiss(notice.id), duration)
    return () => window.clearTimeout(timer)
  }, [notice.id, notice.durationMs, onDismiss])

  return (
    <div
      className={`pointer-events-auto flex items-center justify-between gap-3 border-[3px] border-ink px-3.5 py-2.5 text-ink shadow-brut ${style.bg}`}
    >
      <p className="flex items-start gap-2 font-mono text-xs font-medium leading-snug sm:text-sm">
        <span aria-hidden="true" className="shrink-0 font-bold">
          {style.icon}
        </span>
        <span>{notice.message}</span>
      </p>

      <div className="flex shrink-0 items-center gap-1.5">
        {notice.action ? (
          <button
            type="button"
            onClick={() => {
              notice.action?.onClick()
              onDismiss(notice.id)
            }}
            className="min-h-[44px] cursor-pointer border-2 border-ink bg-cream px-2.5 font-mono text-xs font-bold uppercase text-ink hover:bg-lime focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            {notice.action.label}
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => onDismiss(notice.id)}
          aria-label="Dismiss notification"
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-2 border-ink bg-cream font-mono text-sm font-bold text-ink hover:bg-ink hover:text-cream focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
  )
}

export function ToastHost() {
  const notices = useBagStore((state) => state.notices)
  const dismissNotice = useBagStore((state) => state.dismissNotice)
  const { pathname } = useLocation()
  const bottomClass = pathname === '/checkout' ? 'bottom-32 lg:bottom-14' : 'bottom-14'

  return (
    <div
      role="status"
      aria-live="polite"
      aria-relevant="additions text"
      className={`pointer-events-none fixed right-4 left-4 z-50 flex flex-col gap-2.5 sm:left-auto sm:w-full sm:max-w-sm ${bottomClass}`}
    >
      {notices.map((notice) => (
        <ToastItem key={notice.id} notice={notice} onDismiss={dismissNotice} />
      ))}
    </div>
  )
}
