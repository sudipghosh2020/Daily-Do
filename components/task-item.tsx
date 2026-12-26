"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
} from "react"
import { Calendar, Check, GripVertical, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatDate, getDueInfo, PRIORITIES, type Todo } from "@/lib/todos"

interface TaskItemProps {
  todo: Todo
  isJustAdded: boolean
  isJustChecked: boolean
  isDragging: boolean
  dropIndicator: "before" | "after" | null
  onToggle: (todo: Todo, completed: boolean, rect: DOMRect) => void
  onEdit: (todo: Todo, nextText: string) => void
  onDelete: (todo: Todo) => void
  onKeyboardReorder: (id: string, direction: -1 | 1) => void
  onDragStartItem: (id: string, e: DragEvent<HTMLLIElement>) => void
  onDragOverItem: (id: string, e: DragEvent<HTMLLIElement>) => void
  onDropItem: (id: string, e: DragEvent<HTMLLIElement>) => void
  onDragEndItem: () => void
  registerDragHandle: (id: string, el: HTMLButtonElement | null) => void
}

export function TaskItem({
  todo,
  isJustAdded,
  isJustChecked,
  isDragging,
  dropIndicator,
  onToggle,
  onEdit,
  onDelete,
  onKeyboardReorder,
  onDragStartItem,
  onDragOverItem,
  onDropItem,
  onDragEndItem,
  registerDragHandle,
}: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const [draggable, setDraggable] = useState(false)
  const editInputRef = useRef<HTMLInputElement>(null)
  const finishedRef = useRef(false)

  useEffect(() => {
    if (editing) {
      finishedRef.current = false
      editInputRef.current?.focus()
      editInputRef.current?.select()
    }
  }, [editing])

  useEffect(() => {
    if (!draggable) return
    const release = () => setDraggable(false)
    document.addEventListener("mouseup", release, { once: true })
    return () => document.removeEventListener("mouseup", release)
  }, [draggable])

  const beginEdit = () => {
    setDraft(todo.text)
    setEditing(true)
  }

  const finishEdit = (commit: boolean) => {
    if (finishedRef.current) return
    finishedRef.current = true
    const nextText = draft.trim()
    setEditing(false)
    if (commit && nextText && nextText !== todo.text) {
      onEdit(todo, nextText)
    }
  }

  const handleDragKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return
    e.preventDefault()
    onKeyboardReorder(todo.id, e.key === "ArrowUp" ? -1 : 1)
  }

  const due = getDueInfo(todo)
  const itemStyle = {
    "--tag": PRIORITIES[todo.priority].color,
  } as CSSProperties

  return (
    <li
      data-id={todo.id}
      draggable={draggable}
      style={itemStyle}
      className={cn(
        "todo-item",
        `priority-${todo.priority}`,
        todo.completed && "completed",
        isJustAdded && "just-added",
        isJustChecked && "just-checked",
        isDragging && "dragging",
        dropIndicator === "before" && "drop-before",
        dropIndicator === "after" && "drop-after",
        editing && "editing"
      )}
      onDragStart={(e) => {
        if (!draggable) {
          e.preventDefault()
          return
        }
        onDragStartItem(todo.id, e)
      }}
      onDragOver={(e) => onDragOverItem(todo.id, e)}
      onDrop={(e) => onDropItem(todo.id, e)}
      onDragEnd={() => {
        setDraggable(false)
        onDragEndItem()
      }}
    >
      <div className="todo-check">
        <input
          type="checkbox"
          checked={todo.completed}
          aria-label={`Mark "${todo.text}" as ${todo.completed ? "not done" : "done"}`}
          onChange={(e) => {
            onToggle(
              todo,
              e.target.checked,
              e.currentTarget.getBoundingClientRect()
            )
          }}
        />
        <span className="check-ui" aria-hidden="true">
          <Check strokeWidth={2.8} />
        </span>
      </div>

      <div className="todo-content">
        {editing ? (
          <input
            ref={editInputRef}
            type="text"
            className="edit-input"
            maxLength={240}
            value={draft}
            aria-label="Edit task"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                finishEdit(true)
              } else if (e.key === "Escape") {
                e.preventDefault()
                finishEdit(false)
              }
            }}
            onBlur={() => finishEdit(true)}
          />
        ) : (
          <span
            className="todo-text"
            title="Double-click to edit"
            onDoubleClick={beginEdit}
          >
            {todo.text}
          </span>
        )}

        <span className="todo-meta">
          <span className={cn("chip priority", todo.priority)}>
            <span className="chip-dot" aria-hidden="true" />
            {PRIORITIES[todo.priority].label}
          </span>

          {due && (
            <span className={cn("chip due", due.state)}>
              <Calendar className="h-[11px] w-[11px]" strokeWidth={2.4} aria-hidden="true" />
              {due.label}
            </span>
          )}

          <span className="todo-added">Added {formatDate(todo.createdAt)}</span>
        </span>
      </div>

      <div className="todo-actions">
        <button
          ref={(el) => registerDragHandle(todo.id, el)}
          type="button"
          className="icon-btn drag-handle"
          title="Drag to reorder (or use the arrow keys)"
          aria-label={`Reorder "${todo.text}"`}
          onMouseDown={() => setDraggable(true)}
          onKeyDown={handleDragKeyDown}
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          className="icon-btn edit-btn"
          title="Edit task"
          aria-label={`Edit "${todo.text}"`}
          onClick={beginEdit}
        >
          <Pencil className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="icon-btn delete-btn"
          title="Delete task"
          aria-label={`Delete "${todo.text}"`}
          onClick={() => onDelete(todo)}
        >
          <Trash2 className="h-[17px] w-[17px]" strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}
