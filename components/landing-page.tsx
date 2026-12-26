"use client"

import { useEffect, useState, type FormEvent } from "react"
import { motion } from "framer-motion"
import { ArrowRight, Check, Plus, Sparkles } from "lucide-react"
import { CelestialThemeToggle } from "@/components/ui/celestial-theme-toggle"
import { LandingScene } from "@/components/landing-scene"
import { PRIORITIES, type Todo } from "@/lib/todos"

interface LandingPageProps {
  todos: Todo[]
  dateLabel: string
  onExplore: () => void
  onQuickAdd: (text: string) => void
  onQuickToggle: (id: string) => void
}

export function LandingPage({
  todos,
  dateLabel,
  onExplore,
  onQuickAdd,
  onQuickToggle,
}: LandingPageProps) {
  const [darkMode, setDarkMode] = useState(false)
  const [quickText, setQuickText] = useState("")
  const [burstTrigger, setBurstTrigger] = useState(0)

  useEffect(() => {
    const sync = () =>
      setDarkMode(document.documentElement.classList.contains("dark"))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })
    return () => observer.disconnect()
  }, [])

  const activeCount = todos.filter((t) => !t.completed).length
  const completedCount = todos.length - activeCount
  const previewTodos = todos.slice(0, 3)

  const handleQuickSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = quickText.trim()
    if (!trimmed) return
    onQuickAdd(trimmed)
    setQuickText("")
    setBurstTrigger((n) => n + 1)
  }

  const handleExploreClick = () => {
    setBurstTrigger((n) => n + 1)
    onExplore()
  }

  return (
    <div className="landing-shell">
      {/* Oversized kinetic background typography */}
      <div className="landing-bg-type" aria-hidden="true">
        <span>DAILY DO / FOCUS</span>
        <span>TASKS / TODAY</span>
        <span>CREATE / COMPLETE</span>
      </div>

      {/* Interactive 3D Three.js Mascot + Cube Tunnel */}
      <LandingScene darkMode={darkMode} burstTrigger={burstTrigger} />

      {/* Top Studio Bar */}
      <header className="landing-topbar">
        <div className="landing-brand">
          <span className="brand-mark" aria-hidden="true">
            ✓
          </span>
          <div className="landing-brand-copy">
            <strong>daily.do</strong>
            <span>OFFLINE TASK STUDIO</span>
          </div>
        </div>

        <div className="landing-topbar-right">
          {dateLabel && <span className="landing-date">{dateLabel}</span>}
          <CelestialThemeToggle />
        </div>
      </header>

      {/* Main To-Do Landing Content */}
      <main className="landing-main">
        <motion.div
          className="landing-hero-col"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="landing-eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            FOCUS · PRIORITIES · NOTES
          </p>
          <h1 className="landing-title">
            Plan your day,
            <br />
            <em>get things done.</em>
          </h1>
          <p className="landing-sub">
            A playful, offline-first to-do workspace with priorities, due dates,
            drag reordering, and a quick scratchpad.
          </p>

          <div className="landing-cta-row">
            <button
              type="button"
              className="landing-explore-pill"
              onClick={handleExploreClick}
            >
              Open Task Board
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="landing-stat-pill">
              {todos.length === 0
                ? "Fresh list ready"
                : `${activeCount} active · ${completedCount} done`}
            </span>
          </div>
        </motion.div>

        {/* Interactive To-Do Preview Card */}
        <motion.section
          className="landing-todo-card"
          aria-label="Quick task preview"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="landing-card-head">
            <span>TODAY&rsquo;S LIST</span>
            <button
              type="button"
              className="landing-card-link"
              onClick={handleExploreClick}
            >
              View all →
            </button>
          </div>

          <form className="landing-quick-form" onSubmit={handleQuickSubmit}>
            <label className="sr-only" htmlFor="landingQuickInput">
              Quick add task
            </label>
            <input
              id="landingQuickInput"
              type="text"
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              placeholder="Quick add a task…"
              maxLength={240}
              autoComplete="off"
            />
            <button type="submit" aria-label="Add task">
              <Plus className="h-4 w-4" strokeWidth={2.6} />
            </button>
          </form>

          <ul className="landing-preview-list">
            {previewTodos.length > 0 ? (
              previewTodos.map((todo) => (
                <li
                  key={todo.id}
                  className={
                    todo.completed
                      ? "landing-preview-item done"
                      : "landing-preview-item"
                  }
                >
                  <button
                    type="button"
                    className="landing-preview-check"
                    aria-label={`Mark "${todo.text}" as ${todo.completed ? "not done" : "done"}`}
                    onClick={() => onQuickToggle(todo.id)}
                  >
                    {todo.completed && <Check className="h-3 w-3" strokeWidth={3} />}
                  </button>
                  <span className="landing-preview-text">{todo.text}</span>
                  <span
                    className="landing-preview-dot"
                    style={{ background: PRIORITIES[todo.priority].color }}
                    title={`${PRIORITIES[todo.priority].label} priority`}
                  />
                </li>
              ))
            ) : (
              <>
                <li className="landing-preview-item placeholder">
                  <span className="landing-preview-check" aria-hidden="true" />
                  <span className="landing-preview-text">
                    Capture your top 3 priorities
                  </span>
                  <span
                    className="landing-preview-dot"
                    style={{ background: "var(--tomato)" }}
                  />
                </li>
                <li className="landing-preview-item placeholder">
                  <span className="landing-preview-check" aria-hidden="true" />
                  <span className="landing-preview-text">
                    Set due dates &amp; drag to reorder
                  </span>
                  <span
                    className="landing-preview-dot"
                    style={{ background: "var(--mustard)" }}
                  />
                </li>
                <li className="landing-preview-item placeholder">
                  <span className="landing-preview-check" aria-hidden="true" />
                  <span className="landing-preview-text">
                    Jot quick ideas on the scratchpad
                  </span>
                  <span
                    className="landing-preview-dot"
                    style={{ background: "var(--mint)" }}
                  />
                </li>
              </>
            )}
          </ul>
        </motion.section>
      </main>

      {/* Signature Circular EXPLORE Button */}
      <div className="landing-explore-wrap">
        <button
          type="button"
          className="landing-explore-circle"
          onClick={handleExploreClick}
          aria-label="Explore task board"
        >
          <span>EXPLORE</span>
        </button>
      </div>
    </div>
  )
}
