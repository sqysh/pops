import type { Transition } from 'framer-motion'

export const drawerVariants = {
  initial: { x: '100%' },
  animate: { x: 0 },
  exit: { x: '100%' }
}

export const backdropVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
}

export const itemVariants: any = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 12,
      delay: i * 0.03
    }
  }),
  exit: {
    opacity: 0,
    x: -100,
    transition: { duration: 0.2 }
  }
}

export const searchBoxVariants: any = {
  initial: { opacity: 0, x: 50 },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  }
}

export const cardVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6
    }
  }
}

export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1
  }
}

export const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 }
  }
}

export const sectionVariants = (shouldReduceMotion: boolean) => ({
  initial: { opacity: shouldReduceMotion ? 1 : 0 },
  animate: { opacity: 1 }
})

export const seatInfoVariants = {
  hidden: { opacity: 0, y: 4 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2 } }
}

/* Entrance animations. They only slide (no fade from opacity 0) so content is visible in the
   server HTML before JS loads and never sits blank while someone scrolls. They stay short and
   scroll reveals fire a little before the element reaches the screen. */
export const REVEAL_VIEWPORT = { once: true, margin: '0px 0px 160px 0px' }

export const enter = (delay = 0): Transition => ({ duration: 0.35, ease: [0.16, 1, 0.3, 1], delay })

/** Delay for the nth item in a list, capped so long lists don't trail behind. */
export const stagger = (index: number, step = 0.04) => Math.min(index * step, 0.2)
