import { create } from 'zustand'

interface AppState {
  navigationDrawerOpen: boolean
  openNavigationDrawer: () => void
  closeNavigationDrawer: () => void
  toggleNavigationDrawer: () => void
  /** The visitor's own choice about moving content, or null until they make one. See useMotionPaused. */
  motionChoice: boolean | null
  setMotionChoice: (paused: boolean, remember?: boolean) => void
}

export const MOTION_STORAGE_KEY = 'motion-paused'

export const useAppStore = create<AppState>()((set) => ({
  navigationDrawerOpen: false,
  openNavigationDrawer: () => set({ navigationDrawerOpen: true }),
  closeNavigationDrawer: () => set({ navigationDrawerOpen: false }),
  toggleNavigationDrawer: () => set((state) => ({ navigationDrawerOpen: !state.navigationDrawerOpen })),
  motionChoice: null,
  setMotionChoice: (paused, remember = true) => {
    set({ motionChoice: paused })
    if (!remember) return
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, String(paused))
    } catch {
      // storage can be blocked (private windows); the choice still holds for this visit
    }
  }
}))
