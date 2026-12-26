"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from "react"
import { AnimatePresence, motion } from "framer-motion"
import { CelestialThemeToggle } from "@/components/ui/celestial-theme-toggle"
import { FlipTextHinge } from "@/components/ui/flip-text-hinge"
import { LandingPage } from "@/components/landing-page"
import { ProgressBand } from "@/components/progress-band"
import { TaskComposer } from "@/components/task-composer"
import { TaskToolbar } from "@/components/task-toolbar"
import { TaskItem } from "@/components/task-item"
import { EmptyState } from "@/components/empty-state"
import { Scratchpad } from "@/components/scratchpad"
import { UndoToast } from "@/components/undo-toast"
import {
  CONFETTI_COLORS,
  loadTodos,
  saveTodos,
  uid,
  type FilterMode,
  type Priority,
  type Todo,
  type UndoEntry,
} from "@/lib/todos"

function burstConfetti(rect: DOMRect) {
  if (
    typeof window === "undefined" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ) {
    return
  }
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const total = 12

  for (let i = 0; i < total; i++) {
    const piece = document.createElement("span")
    piece.className = "confetti"
    const size = 6 + Math.random() * 7
    piece.style.width = `${size}px`
    piece.style.height = `${size * (0.45 + Math.random() * 0.6)}px`
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length]
    piece.style.left = `${cx}px`
    piece.style.top = `${cy}px`
    document.body.appendChild(piece)

    const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.5
    const dist = 38 + Math.random() * 46
    const dx = Math.cos(angle) * dist
    const dy = Math.sin(angle) * dist - 16
    const rot = Math.round(Math.random() * 360 - 180)

    const remove = () => {
      if (piece.parentNode) piece.parentNode.removeChild(piece)
    }

    if (typeof piece.animate !== "function") {
      remove()
      continue
    }

    const anim = piece.animate(
      [
        { transform: "translate(-50%, -50%) rotate(0deg) scale(1)", opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg) scale(0.35)`,
          opacity: 0,
        },
      ],
      {
        duration: 620 + Math.random() * 260,
        easing: "cubic-bezier(0.2, 0.75, 0.3, 1)",
      }
    )
    anim.onfinish = remove
    anim.oncancel = remove
  }
}

function isEditableTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    el.isContentEditable
  )
}

export function DailyDoApp() {
  const [view, setView] = useState<"landing" | "board">("landing")
  const [todos, setTodos] = useState<Todo[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [filter, setFilter] = useState<FilterMode>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [dateLabel, setDateLabel] = useState("")
  const [justAddedId, setJustAddedId] = useState<string | null>(null)
  const [justCheckedId, setJustCheckedId] = useState<string | null>(null)

  // Drag state
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<{
    id: string
    position: "before" | "after"
  } | null>(null)

  // Toast & undo state
  const [lastUndo, setLastUndo] = useState<UndoEntry | null>(null)
  const [toastState, setToastState] = useState<{
    visible: boolean
    animKey: number
    message: string
    actionLabel: string | null
  }>({ visible: false, animKey: 0, message: "", actionLabel: null })

  const taskInputRef = useRef<HTMLInputElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dragHandlesRef = useRef<Map<string, HTMLButtonElement>>(new Map())
  const pendingFocusIdRef = useRef<string | null>(null)

  useEffect(() => {
    setTodos(loadTodos())
    setHydrated(true)
    try {
      setDateLabel(
        new Date().toLocaleDateString(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
        })
      )
    } catch {
      setDateLabel("")
    }
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (hydrated) {
      saveTodos(todos)
    }
  }, [todos, hydrated])

  useEffect(() => {
    if (pendingFocusIdRef.current) {
      const id = pendingFocusIdRef.current
      pendingFocusIdRef.current = null
      dragHandlesRef.current.get(id)?.focus()
    }
  }, [todos])

  const showToast = useCallback((message: string, actionLabel: string | null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToastState((prev) => ({
      visible: true,
      animKey: prev.animKey + 1,
      message,
      actionLabel,
    }))
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null
      setToastState((prev) => ({ ...prev, visible: false }))
    }, actionLabel ? 6000 : 2400)
  }, [])

  const hideToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current)
      toastTimerRef.current = null
    }
    setToastState((prev) => ({ ...prev, visible: false }))
  }, [])

  const applyUndo = useCallback(() => {
    if (!lastUndo) return
    const entry = lastUndo
    setLastUndo(null)
    hideToast()

    setTodos((prev) => {
      const next = [...prev]
      if (entry.type === "delete") {
        const at = Math.max(0, Math.min(entry.index, next.length))
        next.splice(at, 0, entry.todo)
      } else if (entry.type === "clear") {
        const restored = [...entry.removed].sort((a, b) => a.index - b.index)
        restored.forEach((item) => {
          const pos = Math.max(0, Math.min(item.index, next.length))
          next.splice(pos, 0, item.todo)
        })
      } else if (entry.type === "edit") {
        const idx = next.findIndex((t) => t.id === entry.id)
        if (idx !== -1) next[idx] = { ...next[idx], text: entry.prevText }
      } else if (entry.type === "reorder") {
        const byId = new Map(next.map((t) => [t.id, t]))
        const ordered: Todo[] = []
        entry.order.forEach((id) => {
          const item = byId.get(id)
          if (item) {
            ordered.push(item)
            byId.delete(id)
          }
        })
        byId.forEach((item) => ordered.push(item))
        if (entry.focusId) pendingFocusIdRef.current = entry.focusId
        return ordered
      }
      if (entry.focusId) pendingFocusIdRef.current = entry.focusId
      return next
    })

    showToast("Undone", null)
  }, [lastUndo, hideToast, showToast])

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return

      const mod = e.ctrlKey || e.metaKey
      if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "z") {
        if (lastUndo) {
          e.preventDefault()
          applyUndo()
        }
        return
      }

      if (mod || e.altKey) return

      if (e.key === "n" || e.key === "N") {
        e.preventDefault()
        taskInputRef.current?.focus()
        taskInputRef.current?.select()
      } else if (e.key === "/") {
        e.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [lastUndo, applyUndo])

  const counts = useMemo(() => {
    const active = todos.filter((t) => !t.completed).length
    return {
      all: todos.length,
      active,
      completed: todos.length - active,
    }
  }, [todos])

  const visibleTodos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return todos.filter((t) => {
      if (filter === "active" && t.completed) return false
      if (filter === "completed" && !t.completed) return false
      if (q && !t.text.toLowerCase().includes(q)) return false
      return true
    })
  }, [todos, filter, searchQuery])

  const handleAdd = (
    text: string,
    priority: Priority,
    dueDate: string | null
  ) => {
    const todo: Todo = {
      id: uid(),
      text,
      completed: false,
      priority,
      dueDate,
      createdAt: Date.now(),
    }
    setTodos((prev) => [...prev, todo])
    setJustAddedId(todo.id)
    if (filter === "completed") setFilter("all")
    setTimeout(() => {
      setJustAddedId((current) => (current === todo.id ? null : current))
    }, 300)
  }

  const handleToggle = (todo: Todo, completed: boolean, rect: DOMRect) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === todo.id ? { ...t, completed } : t))
    )
    if (completed) {
      setJustCheckedId(todo.id)
      burstConfetti(rect)
      setTimeout(() => {
        setJustCheckedId((current) => (current === todo.id ? null : current))
      }, 420)
    }
  }

  const handleEdit = (todo: Todo, nextText: string) => {
    setLastUndo({ type: "edit", id: todo.id, prevText: todo.text })
    setTodos((prev) =>
      prev.map((t) => (t.id === todo.id ? { ...t, text: nextText } : t))
    )
    showToast("Task updated", "Undo")
  }

  const handleDelete = (todo: Todo) => {
    const index = todos.findIndex((t) => t.id === todo.id)
    if (index === -1) return
    setLastUndo({ type: "delete", todo, index })
    setTodos((prev) => prev.filter((t) => t.id !== todo.id))
    showToast("Task deleted", "Undo")
  }

  const handleClearCompleted = () => {
    const removed: Array<{ todo: Todo; index: number }> = []
    todos.forEach((t, i) => {
      if (t.completed) removed.push({ todo: t, index: i })
    })
    if (removed.length === 0) return
    setLastUndo({ type: "clear", removed })
    setTodos((prev) => prev.filter((t) => !t.completed))
    showToast(
      `${removed.length} ${removed.length === 1 ? "done task cleared" : "done tasks cleared"}`,
      "Undo"
    )
  }

  const moveTodo = (fromId: string, targetId: string, placeAfter: boolean) => {
    const fromIndex = todos.findIndex((t) => t.id === fromId)
    if (fromIndex === -1) return
    const prevOrder = todos.map((t) => t.id)
    const next = [...todos]
    const [moved] = next.splice(fromIndex, 1)
    const targetIndex = next.findIndex((t) => t.id === targetId)
    if (targetIndex === -1) return
    next.splice(placeAfter ? targetIndex + 1 : targetIndex, 0, moved)

    const same =
      prevOrder.length === next.length &&
      prevOrder.every((oid, i) => oid === next[i].id)
    if (same) return

    setTodos(next)
    setLastUndo({ type: "reorder", order: prevOrder, focusId: fromId })
    showToast("Task moved", "Undo")
  }

  const handleKeyboardReorder = (id: string, direction: -1 | 1) => {
    const index = todos.findIndex((t) => t.id === id)
    if (index === -1) return
    const swapWith = index + direction
    if (swapWith < 0 || swapWith >= todos.length) return
    const prevOrder = todos.map((t) => t.id)
    const next = [...todos]
    ;[next[index], next[swapWith]] = [next[swapWith], next[index]]
    pendingFocusIdRef.current = id
    setTodos(next)
    setLastUndo({ type: "reorder", order: prevOrder, focusId: id })
    showToast("Task moved", "Undo")
  }

  const handleDragStartItem = (id: string, e: DragEvent<HTMLLIElement>) => {
    setDraggingId(id)
    setDropTarget(null)
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move"
      try {
        e.dataTransfer.setData("text/plain", id)
      } catch {
        // Ignore dataTransfer errors
      }
    }
  }

  const handleDragOverItem = (id: string, e: DragEvent<HTMLLIElement>) => {
    if (!draggingId) return
    e.preventDefault()
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move"
    if (id === draggingId) {
      setDropTarget(null)
      return
    }
    const rect = e.currentTarget.getBoundingClientRect()
    const before = e.clientY < rect.top + rect.height / 2
    setDropTarget({ id, position: before ? "before" : "after" })
  }

  const handleDropItem = (id: string, e: DragEvent<HTMLLIElement>) => {
    if (!draggingId) return
    e.preventDefault()
    const rect = e.currentTarget.getBoundingClientRect()
    const before = e.clientY < rect.top + rect.height / 2
    const fromId = draggingId
    setDraggingId(null)
    setDropTarget(null)
    if (id !== fromId) {
      moveTodo(fromId, id, !before)
    }
  }

  const handleDragEndItem = () => {
    setDraggingId(null)
    setDropTarget(null)
  }

  const registerDragHandle = useCallback(
    (id: string, el: HTMLButtonElement | null) => {
      if (el) {
        dragHandlesRef.current.set(id, el)
      } else {
        dragHandlesRef.current.delete(id)
      }
    },
    []
  )

  const handleQuickToggle = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {view === "landing" ? (
        <motion.div
          key="landing-view"
          className="w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.985 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <LandingPage
            todos={todos}
            dateLabel={dateLabel}
            onExplore={() => setView("board")}
            onQuickAdd={(text) => handleAdd(text, "medium", null)}
            onQuickToggle={handleQuickToggle}
          />
        </motion.div>
      ) : (
        <motion.div
          key="board-view"
          className="w-full flex justify-center"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="page">
            <header className="topbar">
              <button
                type="button"
                className="brand brand-btn"
                aria-label="Back to daily.do landing page"
                title="Back to landing page"
                onClick={() => setView("landing")}
              >
                <span className="brand-mark" aria-hidden="true">
                  ✓
                </span>
                daily.do
              </button>
              <div className="topbar-right">
                <span className="date-chip">{dateLabel}</span>
                <CelestialThemeToggle />
              </div>
            </header>

        <section className="hero">
          <p className="kicker">
            <span>Your daily dispatch</span>
          </p>
          <h1>
            What&rsquo;s on your plate <em>today</em>?
          </h1>
        </section>

        <main className="board" aria-labelledby="list-heading">
          <AnimatePresence mode="wait" initial={false}>
            {counts.all === 0 ? (
              <motion.section
                key="welcome-band"
                className="welcome-band"
                aria-label="Welcome banner"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <FlipTextHinge
                  words={["Welcome There!", "Add Some Task"]}
                  interval={2400}
                  className="welcome-band-stage"
                  textClassName="welcome-band-text"
                />
              </motion.section>
            ) : (
              <motion.div
                key="progress-band"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProgressBand
                  total={counts.all}
                  completedCount={counts.completed}
                />
              </motion.div>
            )}
          </AnimatePresence>
          <TaskComposer inputRef={taskInputRef} onAdd={handleAdd} />
          <TaskToolbar
            filter={filter}
            onFilterChange={setFilter}
            counts={counts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchRef={searchInputRef}
            onClearCompleted={handleClearCompleted}
          />

          <div className="list-wrap">
            <h2 id="list-heading" className="sr-only">
              Tasks
            </h2>
            <ul className="todo-list" aria-labelledby="list-heading">
              {visibleTodos.map((todo) => (
                <TaskItem
                  key={todo.id}
                  todo={todo}
                  isJustAdded={justAddedId === todo.id}
                  isJustChecked={justCheckedId === todo.id}
                  isDragging={draggingId === todo.id}
                  dropIndicator={
                    dropTarget?.id === todo.id ? dropTarget.position : null
                  }
                  onToggle={handleToggle}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onKeyboardReorder={handleKeyboardReorder}
                  onDragStartItem={handleDragStartItem}
                  onDragOverItem={handleDragOverItem}
                  onDropItem={handleDropItem}
                  onDragEndItem={handleDragEndItem}
                  registerDragHandle={registerDragHandle}
                />
              ))}
            </ul>

            {visibleTodos.length === 0 && (
              <EmptyState
                total={counts.all}
                filter={filter}
                hasActive={counts.active > 0}
                hasCompleted={counts.completed > 0}
                searchQuery={searchQuery}
              />
            )}
          </div>
        </main>

        <Scratchpad />

        <footer className="page-foot">
          <p>Saved on this device — no account, no internet needed.</p>
          <p className="foot-keys">
            <kbd>N</kbd> new task <span aria-hidden="true">·</span> <kbd>/</kbd>{" "}
            search <span aria-hidden="true">·</span> <kbd>Ctrl</kbd>+
            <kbd>Z</kbd> undo
          </p>
        </footer>
      </div>

      <UndoToast
        visible={toastState.visible}
        animKey={toastState.animKey}
        message={toastState.message}
        actionLabel={toastState.actionLabel}
        onAction={applyUndo}
      />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
