"use client"

import { useCallback, useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

export interface CelestialThemeToggleProps {
  className?: string
}

export function CelestialThemeToggle({ className }: CelestialThemeToggleProps) {
  const [darkMode, setDarkMode] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const syncTheme = () =>
      setDarkMode(document.documentElement.classList.contains("dark"))

    syncTheme()

    const observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })
    return () => observer.disconnect()
  }, [])

  const onToggle = useCallback(() => {
    const nextDark = !document.documentElement.classList.contains("dark")
    setDarkMode(nextDark)
    document.documentElement.classList.toggle("dark", nextDark)
    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light")
    } catch {
      // Storage may be unavailable
    }
  }, [])

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={darkMode}
      title={darkMode ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "theme-toggle relative overflow-hidden flex items-center justify-center rounded-full cursor-pointer select-none",
        className
      )}
      style={{
        background: darkMode
          ? "linear-gradient(160deg, #101536 0%, #1e2761 58%, #2b377d 100%)"
          : "linear-gradient(180deg, #64b3ff 0%, #a5d5ff 62%, #ebf6ff 100%)",
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {darkMode ? (
          <motion.div
            key="moon-scene"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: 18, opacity: 0, scale: 0.72, rotate: -30 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { y: 0, opacity: 1, scale: 1, rotate: 0 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: 18, opacity: 0, scale: 0.72, rotate: 25 }
            }
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center w-full h-full"
          >
            {/* Twinkling stars */}
            <svg
              viewBox="0 0 44 44"
              className="w-full h-full"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="11" cy="14" r="1.15" fill="#fff7cc" opacity="0.85" />
              <circle cx="31.5" cy="12" r="1.35" fill="#fff7cc" opacity="0.95" />
              <circle cx="33.5" cy="24" r="1.05" fill="#fff7cc" opacity="0.75" />
              <circle cx="16" cy="33" r="1.1" fill="#fff7cc" opacity="0.8" />
              {/* Crescent moon */}
              <path
                d="M25.6 28.4A7.6 7.6 0 0 1 17.6 15a7.6 7.6 0 1 0 10.4 10.8 7.5 7.5 0 0 1-2.4 2.6Z"
                fill="#fde067"
              />
            </svg>
          </motion.div>
        ) : (
          <motion.div
            key="sun-scene"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: 18, opacity: 0, scale: 0.72, rotate: -35 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { y: 0, opacity: 1, scale: 1, rotate: 0 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: 18, opacity: 0, scale: 0.72, rotate: 35 }
            }
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center w-full h-full"
          >
            <svg
              viewBox="0 0 44 44"
              className="w-full h-full"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="22"
                cy="22"
                r="5.2"
                stroke="#f57c1f"
                strokeWidth="2.3"
                fill="#ffb347"
              />
              <path
                d="M22 10.5v2.6M22 30.9v2.6M10.5 22h2.6M30.9 22h2.6M13.9 13.9l1.85 1.85M28.25 28.25l1.85 1.85M30.1 13.9l-1.85 1.85M15.75 28.25l-1.85 1.85"
                stroke="#f57c1f"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  )
}
