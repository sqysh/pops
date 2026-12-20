'use client'

import { useEffect, useState } from 'react'

/**
 * How much of the screen the on-screen keyboard covers. iOS Safari leaves
 * fixed elements behind the keyboard, but the visual viewport shrinks to the
 * part still showing, so the difference is the keyboard.
 */
export function useKeyboardInset(active: boolean) {
  const [state, setState] = useState({ inset: 0, height: 0 })

  useEffect(() => {
    const vv = window.visualViewport
    if (!active || !vv) return
    const update = () => {
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
      // small differences are browser toolbars sliding, not a keyboard
      setState(inset > 80 ? { inset, height: vv.height } : { inset: 0, height: 0 })
    }
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
      setState({ inset: 0, height: 0 })
    }
  }, [active])

  return state
}
