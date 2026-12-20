'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, ChevronRight, Loader2, Plus, RotateCcw, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { updatePageContent } from '@/lib/actions/page/updatePageContent'
import useSoundEffect from '@/lib/hooks/useSoundEffect'
import { FormField, FormInput, FormTextarea, LABEL } from '@/app/(authenticated)/admin/_components/FormField'

type Value = string | string[]

export interface EditorField {
  id: string
  type: 'text' | 'textarea' | 'array'
  label: string
  section: string
  optional: boolean
  defaultValue: Value
  value: Value
}

export interface EditorPage {
  slug: string
  name: string
  path: string | null
  fields: EditorField[]
  /** Stored on the page but not read by the website any more. */
  unused: { id: string; label: string; value: string }[]
  /** Wording on this page that has moved elsewhere, said where. */
  notice?: string | null
}

const TRAILING_SECTIONS = ['Form Labels', 'Form Messages', 'Image Descriptions', 'Screen Reader Text']

const same = (a: Value, b: Value) => JSON.stringify(a) === JSON.stringify(b)
const asText = (v: Value) => (Array.isArray(v) ? v.join('\n') : v)
const isBlank = (v: Value) => (Array.isArray(v) ? v.every((line) => !line.trim()) : !v.trim())
const placeholders = (v: Value) => Array.from(new Set(asText(v).match(/\{\w+\}/g) ?? []))

function ArrayField({ label, items, onChange }: { label: string; items: string[]; onChange: (value: string[]) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className={LABEL}>{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ''])}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blaze-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Add line
        </button>
      </div>

      {items.length === 0 ? (
        <p className="border border-dashed border-neutral-300 px-3 py-3 text-center text-neutral-500">
          Nothing here yet. Add a line to get started.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <FormInput
                type="text"
                value={item}
                onChange={(e) => onChange(items.map((v, idx) => (idx === i ? e.target.value : v)))}
                aria-label={`${label}, line ${i + 1}`}
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => onChange(items.filter((_, idx) => idx !== i))}
                aria-label={`Remove line ${i + 1}`}
                className="shrink-0 flex items-center justify-center w-9 h-9 text-neutral-400 hover:text-red-700 hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function FieldHints({ field, value }: { field: EditorField; value: Value }) {
  const names = placeholders(field.defaultValue)
  const blank = isBlank(value)

  return (
    <>
      {names.length > 0 && (
        <p className="text-neutral-500 leading-relaxed">
          Keep {names.join(', ')} exactly as written. The website fills {names.length === 1 ? 'it' : 'them'} in.
        </p>
      )}
      {field.optional && <p className="text-neutral-500 leading-relaxed">Optional. Leave it blank to hide it on the website.</p>}
      {!field.optional && blank && !isBlank(field.defaultValue) && (
        <p className="flex items-start gap-1.5 text-amber-800 leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            This can&apos;t be left blank, so the website will show the default instead: &ldquo;{asText(field.defaultValue)}
            &rdquo;
          </span>
        </p>
      )}
    </>
  )
}

function FieldInput({ field, value, onChange }: { field: EditorField; value: Value; onChange: (value: Value) => void }) {
  const changedFromDefault = !same(value, field.defaultValue)
  const reset = changedFromDefault && (
    <button
      type="button"
      onClick={() => onChange(field.defaultValue)}
      className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze rounded-sm"
    >
      <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Reset to default
    </button>
  )

  if (field.type === 'array') {
    return (
      <div className="flex flex-col gap-1.5">
        <ArrayField label={field.label} items={Array.isArray(value) ? value : []} onChange={onChange} />
        <FieldHints field={field} value={value} />
        {reset}
      </div>
    )
  }

  const text = asText(value)
  const long = field.type === 'textarea' || text.length > 80 || text.includes('\n') || asText(field.defaultValue).length > 80

  return (
    <div className="flex flex-col gap-1.5">
      <FormField label={field.label}>
        {long ? (
          <FormTextarea
            value={text}
            rows={Math.min(10, Math.max(3, Math.ceil(text.length / 90)))}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <FormInput type="text" value={text} onChange={(e) => onChange(e.target.value)} />
        )}
      </FormField>
      <FieldHints field={field} value={value} />
      {reset}
    </div>
  )
}

function SectionBlock({
  title,
  count,
  defaultOpen = true,
  children
}: {
  title: string
  count: number
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border border-neutral-300 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-neutral-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-inset"
      >
        <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.15 }} className="shrink-0">
          <ChevronRight className="w-4 h-4 text-neutral-400" aria-hidden="true" />
        </motion.span>
        <span className="font-semibold text-neutral-900">{title}</span>
        <span className="text-neutral-500">
          {count} {count === 1 ? 'field' : 'fields'}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-5 border-t border-neutral-200">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/**
 * The wording around the site header's or footer's links (the Donate buttons,
 * the footer's details, labels for screen readers), in the editor's panel.
 * Saved by itself, and shown on every page as soon as it's saved.
 */
export function SiteWording({ page, onSaved }: { page: EditorPage; onSaved: () => void }) {
  const router = useRouter()
  const [draft, setDraft] = useState<Record<string, Value>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { play: savedSE } = useSoundEffect('/mp3/se-1.mp3', true)
  const dirty = Object.keys(draft).length > 0

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const update = (field: EditorField, value: Value) =>
    setDraft((prev) => {
      const next = { ...prev }
      if (same(value, field.value)) delete next[field.id]
      else next[field.id] = value
      return next
    })

  async function save() {
    if (!dirty) return
    setError(null)
    setSaving(true)
    // the wording each edited field had when this was loaded, so the server can tell if someone else changed it since
    const base = Object.fromEntries(page.fields.filter((f) => f.id in draft).map((f) => [f.id, f.value]))
    const result = await updatePageContent(page.slug, draft, base).catch(() => ({ error: 'Your changes couldn’t be saved. Check your connection and try again.' }) as const)
    setSaving(false)
    if ('error' in result) {
      setError(result.error ?? 'Your changes couldn’t be saved. Please try again.')
      // load what the other person saved; your edits stay in the boxes
      if ('conflicts' in result && result.conflicts?.length) router.refresh()
      return
    }
    savedSE()
    setDraft({})
    router.refresh()
    onSaved()
  }

  // sections in the order they appear, then the supporting ones last
  const rank = (section: string) => TRAILING_SECTIONS.indexOf(section)
  const sections = Array.from(new Set(page.fields.map((f) => f.section))).sort((a, b) => rank(a) - rank(b))

  return (
    <div className="grid grid-cols-1 gap-3 p-4">
      {sections.map((section) => {
        const fields = page.fields.filter((f) => f.section === section)
        return (
          <SectionBlock key={section} title={section} count={fields.length} defaultOpen={rank(section) === -1}>
            {fields.map((field) => (
              <FieldInput key={field.id} field={field} value={draft[field.id] ?? field.value} onChange={(value) => update(field, value)} />
            ))}
          </SectionBlock>
        )
      })}
      {error && (
        <p role="alert" className="flex items-start gap-2 border border-red-200 bg-red-50 px-3 py-2 text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
      <div className="sticky bottom-0 -mx-4 -mb-4 flex items-center gap-2 border-t border-neutral-200 bg-white px-4 py-3">
        <p className={`mr-auto text-xs ${dirty ? 'text-amber-700' : 'text-neutral-500'}`}>{dirty ? 'Unsaved changes' : 'No changes'}</p>
        {dirty && (
          <button type="button" onClick={() => setDraft({})} className="h-9 rounded px-3 font-medium text-neutral-700 hover:bg-neutral-100">
            Discard
          </button>
        )}
        <button
          type="button"
          onClick={save}
          disabled={!dirty || saving}
          className="flex h-9 items-center gap-1.5 rounded bg-emerald-600 px-4 text-xs font-semibold uppercase tracking-wide text-white hover:bg-emerald-700 disabled:opacity-40"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
          {saving ? 'Saving…' : 'Save wording'}
        </button>
      </div>
    </div>
  )
}
