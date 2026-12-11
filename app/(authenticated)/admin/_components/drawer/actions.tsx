'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { TONES, type Tone } from './badges'
import { FieldLabel } from './fields'

/* A drawer's action buttons, including ones that ask for confirmation first. */

export const DrawerActions = ({ label = 'Other actions', children }: { label?: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-2 pt-3 border-t border-neutral-200">
    <FieldLabel>{label}</FieldLabel>
    {children}
  </div>
)

export const DrawerActionButton = ({
  tone = 'neutral',
  icon: Icon,
  busy = false,
  busyLabel,
  onClick,
  children
}: {
  tone?: Tone
  icon?: React.ElementType
  busy?: boolean
  busyLabel?: string
  onClick: () => void
  children: React.ReactNode
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={busy}
    aria-busy={busy}
    className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 border font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze ${TONES[tone].button}`}
  >
    {busy ? (
      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
    ) : (
      Icon && <Icon className="w-4 h-4" aria-hidden="true" />
    )}
    {busy ? (busyLabel ?? 'Working...') : children}
  </button>
)

/**
 * Destructive action with an inline confirm step. Deliberately not a native
 * confirm() or a second modal: the drawer is already a dialog, and swapping
 * the button in place keeps the decision where the action is.
 */
export const ConfirmActionButton = ({
  tone = 'red',
  icon: Icon,
  busy = false,
  busyLabel,
  question = 'Are you sure?',
  detail,
  confirmLabel = 'Yes, delete',
  onConfirm,
  children
}: {
  tone?: Tone
  icon?: React.ElementType
  busy?: boolean
  busyLabel?: string
  question?: string
  detail?: string
  confirmLabel?: string
  onConfirm: () => void
  children: React.ReactNode
}) => {
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <DrawerActionButton tone={tone} icon={Icon} onClick={() => setConfirming(true)}>
        {children}
      </DrawerActionButton>
    )
  }

  return (
    <div className={`flex flex-col gap-2 px-3 py-3 border ${TONES[tone].panel}`}>
      <span className={`font-semibold ${TONES[tone].heading}`}>{question}</span>
      {detail && <span className={`leading-relaxed ${TONES[tone].body}`}>{detail}</span>}
      <div className="flex items-center gap-2 mt-1">
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          aria-busy={busy}
          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 border font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze ${TONES[tone].button}`}
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {busy ? (busyLabel ?? 'Working...') : confirmLabel}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={busy}
          className="px-4 py-2.5 border border-neutral-300 bg-white font-medium text-neutral-700 hover:bg-neutral-100 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

/** Footer for a drawer that has nothing left to submit. */
export const DrawerCloseFooter = ({ onClose, label = 'Close' }: { onClose: () => void; label?: string }) => (
  <div className="shrink-0 flex items-center justify-end px-4 py-3 border-t border-neutral-200 bg-neutral-50">
    <button
      type="button"
      onClick={onClose}
      className="px-4 py-2 border border-neutral-300 bg-white font-medium text-neutral-700 hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
    >
      {label}
    </button>
  </div>
)
