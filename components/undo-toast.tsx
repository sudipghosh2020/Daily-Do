"use client"

interface UndoToastProps {
  visible: boolean
  animKey: number
  message: string
  actionLabel: string | null
  onAction: () => void
}

export function UndoToast({
  visible,
  animKey,
  message,
  actionLabel,
  onAction,
}: UndoToastProps) {
  if (!visible) return null

  return (
    <div
      key={animKey}
      className="toast show"
      role="status"
      aria-live="polite"
    >
      <span>{message}</span>
      {actionLabel && (
        <button type="button" className="toast-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
