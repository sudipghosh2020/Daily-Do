"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { loadNotes, saveNotes } from "@/lib/todos"

export function Scratchpad() {
  const [notes, setNotes] = useState("")
  const [status, setStatus] = useState("Saved ✓")
  const [saving, setSaving] = useState(false)
  const [popKey, setPopKey] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setNotes(loadNotes())
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleChange = (value: string) => {
    setNotes(value)
    setStatus("Saving…")
    setSaving(true)

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      const ok = saveNotes(value)
      setStatus(ok ? "Saved ✓" : "Not saved")
      setSaving(false)
      setPopKey((k) => k + 1)
    }, 450)
  }

  return (
    <section className="scratchpad" aria-labelledby="scratchTitle">
      <div className="scratch-head">
        <h2 id="scratchTitle">
          Scratchpad{" "}
          <span className="scratch-sub">quick notes · saved automatically</span>
        </h2>
        <span
          key={popKey}
          className={cn("save-state", saving && "saving", !saving && popKey > 0 && "pop")}
          aria-live="polite"
        >
          {status}
        </span>
      </div>
      <label className="sr-only" htmlFor="notesInput">
        Scratchpad notes
      </label>
      <textarea
        id="notesInput"
        className="notes-input"
        rows={3}
        maxLength={2000}
        value={notes}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Jot down a thought, a link, or something to remember…"
      />
    </section>
  )
}
