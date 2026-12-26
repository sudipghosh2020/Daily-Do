"use client"

import type { RefObject } from "react"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import type { FilterMode } from "@/lib/todos"

interface TaskToolbarProps {
  filter: FilterMode
  onFilterChange: (filter: FilterMode) => void
  counts: { all: number; active: number; completed: number }
  searchQuery: string
  onSearchChange: (value: string) => void
  searchRef: RefObject<HTMLInputElement | null>
  onClearCompleted: () => void
}

const FILTERS: Array<{ value: FilterMode; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Done" },
]

export function TaskToolbar({
  filter,
  onFilterChange,
  counts,
  searchQuery,
  onSearchChange,
  searchRef,
  onClearCompleted,
}: TaskToolbarProps) {
  return (
    <div className="toolbar">
      <div className="toolbar-top">
        <div className="filters" role="group" aria-label="Filter tasks">
          {FILTERS.map((item) => {
            const active = filter === item.value
            return (
              <button
                key={item.value}
                type="button"
                className={cn("filter-btn", active && "active")}
                aria-pressed={active}
                onClick={() => onFilterChange(item.value)}
              >
                {item.label} <span className="count">{counts[item.value]}</span>
              </button>
            )
          })}
        </div>

        <div className="search-box">
          <Search
            className="h-[15px] w-[15px]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <label className="sr-only" htmlFor="searchInput">
            Search tasks
          </label>
          <input
            ref={searchRef}
            id="searchInput"
            className="search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && searchQuery) {
                e.stopPropagation()
                onSearchChange("")
              }
            }}
            placeholder="Search tasks…"
            maxLength={100}
            autoComplete="off"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              title="Clear search"
              onClick={() => {
                onSearchChange("")
                searchRef.current?.focus()
              }}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="toolbar-meta">
        <span className="items-left" aria-live="polite">
          {counts.active} {counts.active === 1 ? "item left" : "items left"}
        </span>
        <button
          type="button"
          className="clear-btn"
          disabled={counts.completed === 0}
          onClick={(e) => {
            onClearCompleted()
            e.currentTarget.blur()
          }}
        >
          Clear done
        </button>
      </div>
    </div>
  )
}
