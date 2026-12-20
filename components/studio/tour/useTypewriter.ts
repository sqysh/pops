'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const CHAR_MS = 22

/** Reveals `text` a character at a time while `run` is on, starting over when the text changes (as Sqysh does on lpdr). */
export function useTypewriter(text: string, run: boolean) {
  const reduced = useReducedMotion()
  const [count, setCount] = useState(0)
  const line = run ? text : ''
  const [typed, setTyped] = useState(line)

  // a new line starts from nothing; reset while rendering rather than in an effect, so the old line never flashes
  if (typed !== line) {
    setTyped(line)
    setCount(0)
  }

  useEffect(() => {
    if (!run || reduced) return
    const timer = setInterval(() => setCount((c) => (c >= text.length ? c : c + 1)), CHAR_MS)
    return () => clearInterval(timer)
  }, [text, run, reduced])

  const shown = reduced ? text.length : count
  return { shown: text.slice(0, shown), done: shown >= text.length, finish: () => setCount(text.length) }
}
