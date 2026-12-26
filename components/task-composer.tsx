"use client"

import { useState, type FormEvent, type RefObject } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { parseDateParts, type Priority } from "@/lib/todos"

interface TaskComposerProps {
  inputRef: RefObject<HTMLInputElement | null>
  onAdd: (text: string, priority: Priority, dueDate: string | null) => void
}

const PRIORITY_LIST: Array<{ value: Priority; label: string }> = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]

export function TaskComposer({ inputRef, onAdd }: TaskComposerProps) {
  const [text, setText] = useState("")
  const [priority, setPriority] = useState<Priority>("medium")
  const [dueDate, setDueDate] = useState("")

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }
    onAdd(trimmed, priority, parseDateParts(dueDate) ? dueDate : null)
    setText("")
    setDueDate("")
    setPriority("medium")
    inputRef.current?.focus()
  }

  return (
    <div className="composer">
      <form onSubmit={handleSubmit} autoComplete="off">
        <div className="composer-row">
          <label className="sr-only" htmlFor="taskInput">
            New task
          </label>
          <input
            ref={inputRef}
            id="taskInput"
            className="task-input"
            type="text"
            name="task"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a new task…"
            maxLength={240}
          />
          <button type="submit" className="btn-add">
            <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
            Add task
          </button>
        </div>

        <div className="composer-extras">
          <div className="extra-group">
            <span className="extra-label" id="priorityLabel">
              Priority
            </span>
            <div
              className="priority-picker"
              role="group"
              aria-labelledby="priorityLabel"
            >
              {PRIORITY_LIST.map((item) => {
                const active = priority === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    data-priority={item.value}
                    className={cn("priority-option", active && "active")}
                    aria-pressed={active}
                    onClick={() => setPriority(item.value)}
                  >
                    <span className="dot" aria-hidden="true" />
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="extra-group">
            <label className="extra-label" htmlFor="dueInput">
              Due date
            </label>
            <span className="due-field">
              <input
                id="dueInput"
                className="due-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
              {dueDate && (
                <button
                  type="button"
                  className="clear-due"
                  aria-label="Clear due date"
                  title="Clear due date"
                  onClick={() => {
                    setDueDate("")
                    document.getElementById("dueInput")?.focus()
                  }}
                >
                  ×
                </button>
              )}
            </span>
          </div>
        </div>
      </form>
    </div>
  )
}
