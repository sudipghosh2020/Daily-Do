"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

export interface FlipTextHingeProps {
  /** Phrases to cycle through on the 3D vertical hinge. */
  words: string[]
  /** Delay between flips in milliseconds (default: 2400). */
  interval?: number
  className?: string
  textClassName?: string
}

export function FlipTextHinge({
  words,
  interval = 2400,
  className,
  textClassName,
}: FlipTextHingeProps) {
  const [index, setIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (words.length <= 1) return
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length)
    }, interval)
    return () => window.clearInterval(id)
  }, [words.length, interval])

  const safeIndex = words.length > 0 ? index % words.length : 0
  const activeWord = words[safeIndex] ?? ""

  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden",
        className
      )}
      style={{
        perspective: "820px",
        perspectiveOrigin: "50% 50%",
      }}
      aria-live="polite"
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.span
          key={`${safeIndex}-${activeWord}`}
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : {
                  rotateX: -90,
                  y: "46%",
                  z: -24,
                  opacity: 0.25,
                }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : {
                  rotateX: 0,
                  y: "0%",
                  z: 0,
                  opacity: 1,
                }
          }
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : {
                  rotateX: 90,
                  y: "-46%",
                  z: -24,
                  opacity: 0.15,
                }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0.25 }
              : {
                  duration: 0.62,
                  ease: [0.22, 1, 0.36, 1],
                }
          }
          style={{
            transformStyle: "preserve-3d",
            backfaceVisibility: "hidden",
            transformOrigin: "50% 50%",
          }}
          className={cn(
            "col-start-1 row-start-1 block select-none whitespace-nowrap font-bold tracking-tight",
            textClassName
          )}
        >
          {activeWord}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}
