'use client'

import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel?: string
  /** Red for taking something down, green for putting it live. */
  tone: 'danger' | 'publish'
  onConfirm: () => void
  onCancel: () => void
}

const TONE = { danger: 'bg-red-600 hover:bg-red-700', publish: 'bg-emerald-600 hover:bg-emerald-700' }

/** Asks before a step visitors will notice. The browser's own modal keeps focus inside, and Escape cancels. */
export function ConfirmDialog({ title, children, confirmLabel, cancelLabel = 'Cancel', tone, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="studio-confirm-title"
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded bg-white p-0 text-sm text-neutral-900 shadow-2xl backdrop:bg-black/50"
    >
      <div className="grid gap-3 p-5">
        <h2 id="studio-confirm-title" className="text-base font-semibold">
          {title}
        </h2>
        <div className="grid gap-2 leading-relaxed text-neutral-700">{children}</div>
      </div>
      <div className="flex justify-end gap-2 border-t border-neutral-200 bg-neutral-50 px-5 py-3">
        <button type="button" onClick={onCancel} className="h-9 rounded px-4 font-medium text-neutral-700 hover:bg-neutral-200">
          {cancelLabel}
        </button>
        <button type="button" onClick={onConfirm} className={`h-9 rounded px-4 font-semibold text-white ${TONE[tone]}`}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
