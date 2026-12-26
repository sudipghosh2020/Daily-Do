import type { FilterMode } from "@/lib/todos"

interface EmptyStateProps {
  total: number
  filter: FilterMode
  hasActive: boolean
  hasCompleted: boolean
  searchQuery: string
}

export function EmptyState({
  total,
  filter,
  hasActive,
  hasCompleted,
  searchQuery,
}: EmptyStateProps) {
  const q = searchQuery.trim()
  let title = "No tasks to show"
  let text = "Try another filter or add a fresh task."

  if (total === 0) {
    title = "Nothing here yet"
    text = "Add your first task above and let’s get rolling."
  } else if (filter === "active" && !hasActive) {
    title = "All caught up"
    text = "No active tasks left. Take a breather — you’ve earned it."
  } else if (filter === "completed" && !hasCompleted) {
    title = "No done tasks yet"
    text = "Tick something off and it’ll land here."
  } else if (q) {
    title = "No matches"
    text = `Nothing found for “${q}”. Try a different search or clear it.`
  }

  return (
    <div className="empty-state">
      <svg
        className="empty-art"
        width="128"
        height="118"
        viewBox="0 0 128 118"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="16"
          y="18"
          width="80"
          height="90"
          rx="12"
          fill="var(--card)"
          stroke="var(--ink)"
          strokeWidth="3.5"
        />
        <rect
          x="40"
          y="9"
          width="32"
          height="18"
          rx="7"
          fill="var(--mustard)"
          stroke="var(--ink)"
          strokeWidth="3.5"
        />
        <path
          d="M31 47l6 6 11-12"
          stroke="var(--ink)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M58 46h22"
          stroke="var(--ink)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M31 68h49M31 84h30"
          stroke="var(--muted)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle
          cx="96"
          cy="82"
          r="24"
          fill="var(--tomato)"
          stroke="var(--ink)"
          strokeWidth="3.5"
        />
        <path
          d="M86 82l7 7 13-14"
          stroke="#ffffff"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M108 20l4 8 8 4-8 4-4 8-4-8-8-4 8-4 4-8z"
          fill="var(--mustard)"
          stroke="var(--ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}
