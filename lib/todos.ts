export type Priority = "low" | "medium" | "high"

export type FilterMode = "all" | "active" | "completed"

export interface Todo {
  id: string
  text: string
  completed: boolean
  priority: Priority
  dueDate: string | null
  createdAt: number
}

export type UndoEntry =
  | { type: "delete"; todo: Todo; index: number; focusId?: string }
  | {
      type: "clear"
      removed: Array<{ todo: Todo; index: number }>
      focusId?: string
    }
  | { type: "edit"; id: string; prevText: string; focusId?: string }
  | { type: "reorder"; order: string[]; focusId?: string }

export const STORAGE_KEY = "todo-list-items-v1"
export const NOTES_KEY = "daily-do-notes-v1"
export const THEME_KEY = "theme"
export const LEGACY_THEME_KEY = "todo-theme"

export const CONFETTI_COLORS = [
  "#ff5b36",
  "#ffc53d",
  "#3f51e0",
  "#7fd4b5",
  "#b7a4ff",
] as const

export const PRIORITIES: Record<Priority, { label: string; color: string }> = {
  low: { label: "Low", color: "var(--mint)" },
  medium: { label: "Medium", color: "var(--mustard)" },
  high: { label: "High", color: "var(--tomato)" },
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function uid(): string {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9)
}

export function isPriority(value: unknown): value is Priority {
  return value === "low" || value === "medium" || value === "high"
}

export function parseDateParts(
  text: unknown
): { y: number; m: number; d: number } | null {
  if (typeof text !== "string" || !ISO_DATE_RE.test(text)) return null
  const parts = text.split("-")
  const y = Number(parts[0])
  const m = Number(parts[1])
  const d = Number(parts[2])
  const check = new Date(Date.UTC(y, m - 1, d))
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return null
  }
  return { y, m, d }
}

export function formatDueLabel(parts: { y: number; m: number; d: number }): string {
  try {
    const date = new Date(parts.y, parts.m - 1, parts.d)
    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
    }
    if (parts.y !== new Date().getFullYear()) options.year = "numeric"
    return date.toLocaleDateString(undefined, options)
  } catch {
    return ""
  }
}

export type DueState = "done" | "overdue" | "today" | "soon" | "upcoming"

export function getDueInfo(todo: Todo): { state: DueState; label: string } | null {
  const parts = parseDateParts(todo.dueDate)
  if (!parts) return null
  if (todo.completed) {
    return { state: "done", label: formatDueLabel(parts) }
  }
  const dueUTC = Date.UTC(parts.y, parts.m - 1, parts.d)
  const now = new Date()
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = Math.round((dueUTC - todayUTC) / 86400000)
  if (diff < 0) {
    return {
      state: "overdue",
      label: diff === -1 ? "1 day overdue" : `${Math.abs(diff)} days overdue`,
    }
  }
  if (diff === 0) return { state: "today", label: "Due today" }
  if (diff === 1) return { state: "soon", label: "Due tomorrow" }
  return { state: "upcoming", label: `Due ${formatDueLabel(parts)}` }
}

export function formatDate(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    })
  } catch {
    return ""
  }
}

export function loadTodos(): Todo[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (t): t is Record<string, unknown> =>
          Boolean(t) && typeof t === "object" && typeof (t as { text?: unknown }).text === "string"
      )
      .map((t) => ({
        id: typeof t.id === "string" ? t.id : uid(),
        text: t.text as string,
        completed: Boolean(t.completed),
        priority: isPriority(t.priority) ? t.priority : "medium",
        dueDate: parseDateParts(t.dueDate) ? (t.dueDate as string) : null,
        createdAt: typeof t.createdAt === "number" ? t.createdAt : Date.now(),
      }))
  } catch {
    return []
  }
}

export function saveTodos(todos: Todo[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch {
    // Storage may be unavailable; app continues to work in memory.
  }
}

export function loadNotes(): string {
  try {
    return window.localStorage.getItem(NOTES_KEY) ?? ""
  } catch {
    return ""
  }
}

export function saveNotes(value: string): boolean {
  try {
    window.localStorage.setItem(NOTES_KEY, value)
    return true
  } catch {
    return false
  }
}
