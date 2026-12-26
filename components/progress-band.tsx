"use client"

import { cn } from "@/lib/utils"

interface ProgressBandProps {
  total: number
  completedCount: number
}

export function ProgressBand({ total, completedCount }: ProgressBandProps) {
  const percent = total === 0 ? 0 : Math.round((completedCount / total) * 100)
  const allDone = total > 0 && completedCount === total

  let caption: string
  if (total === 0) {
    caption = "Nothing on the list yet"
  } else if (allDone) {
    caption = "All done — go treat yourself!"
  } else if (completedCount === 0) {
    caption = `Fresh start — ${total} ${total === 1 ? "task" : "tasks"} to go`
  } else {
    caption = `${completedCount} of ${total} done`
  }

  return (
    <section
      className={cn("progress-band", allDone && "all-done")}
      aria-label="Progress overview"
    >
      <div className="progress-left">
        <p className="progress-eyebrow">Your progress</p>
        <p className="progress-figure">
          <span>{percent}</span>
          <span className="pct">%</span>
        </p>
      </div>
      <div className="progress-right">
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Task completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <p className="progress-caption" aria-live="polite">
          {caption}
        </p>
      </div>
    </section>
  )
}
