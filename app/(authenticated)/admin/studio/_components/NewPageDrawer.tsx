'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createStudioPage } from '@/lib/actions/page/createStudioPage'
import { addressFromTitle, addressProblem, MAX_ADDRESS } from '@/lib/studio/address'
import type { ThemeKey } from '@/lib/studio/registry'
import { DrawerShell } from '@/app/(authenticated)/admin/_components/DrawerShell'
import { DrawerBody } from '@/app/(authenticated)/admin/_components/drawer'
import { DrawerFormFooter } from '@/app/(authenticated)/admin/_components/DrawerFormFooter'
import { FormError, FormField, FormInput, FormSelect, LABEL } from '@/app/(authenticated)/admin/_components/FormField'
import type { CopySource } from '../StudioPagesClient'

const LOOKS: { value: ThemeKey; label: string; hint: string }[] = [
  { value: 'pops', label: 'Regular page', hint: 'Like Donate: the site’s red and white' },
  { value: 'gala', label: 'Event page', hint: 'Like Bubbles Bash: dark with gold' }
]

interface Props {
  open: boolean
  onClose: () => void
  copySources: CopySource[]
  /** Every page name and address already in use. */
  taken: string[]
  /** Those of pages in the Trash, which keep them until deleted for good. */
  trashed: string[]
  siteHost: string
}

/** Add New Page: a title, an address, a look, and blank or a copy. Opens the editor on the new draft. */
export function NewPageDrawer({ open, onClose, copySources, taken, trashed, siteHost }: Props) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [address, setAddress] = useState('')
  // the address follows the title until it's edited by hand
  const [addressEdited, setAddressEdited] = useState(false)
  const [theme, setTheme] = useState<ThemeKey>('pops')
  const [copyFrom, setCopyFrom] = useState('')
  const [errors, setErrors] = useState<{ title?: string; address?: string; form?: string }>({})
  const [saving, setSaving] = useState(false)

  const takenSet = new Set(taken)
  const trashedSet = new Set(trashed)
  // two pages can share a title; the address tells them apart in the list
  const shared = new Set(copySources.map((s) => s.title).filter((t, i, all) => all.indexOf(t) !== i))
  const source = copySources.find((s) => s.slug === copyFrom) ?? null
  const look = source ? source.theme : theme

  const reset = () => {
    setTitle('')
    setAddress('')
    setAddressEdited(false)
    setTheme('pops')
    setCopyFrom('')
    setErrors({})
  }
  const close = () => {
    if (saving) return
    reset()
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const next = {
      title: title.trim() ? undefined : 'Give the page a title.',
      address: addressProblem(address, takenSet, trashedSet) ?? undefined
    }
    if (next.title || next.address) {
      setErrors(next)
      return
    }
    setSaving(true)
    setErrors({})
    const result = await createStudioPage({ title, address, theme: look, copyFrom: copyFrom || null })
    if (result.success === false) {
      setSaving(false)
      setErrors(result.field ? { [result.field]: result.error } : { form: result.error })
      return
    }
    // the editor opens on the new page; keep the button busy until it does
    router.push(`/admin/studio/${result.slug}`)
  }

  return (
    <DrawerShell open={open} onClose={close} label="Add New Page" width="w-[32rem]">
      <form onSubmit={handleSubmit} noValidate className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white text-sm">
        <DrawerBody>
          <FormField label="Title" required error={errors.title} hint="The page’s name in Studio and in search results. You can change it later.">
            <FormInput
              value={title}
              maxLength={80}
              placeholder="Summer Gala 2027"
              autoFocus
              onChange={(e) => {
                setTitle(e.target.value)
                if (!addressEdited) setAddress(addressFromTitle(e.target.value))
                setErrors((x) => ({ ...x, title: undefined }))
              }}
            />
          </FormField>

          <FormField
            label="Address"
            required
            error={errors.address}
            hint="Where the page will live. Lowercase letters, numbers and dashes."
          >
            <div className="flex items-stretch">
              <span className="flex items-center border border-r-0 border-neutral-300 bg-neutral-50 px-2.5 text-neutral-500 whitespace-nowrap">
                {siteHost}/
              </span>
              <FormInput
                value={address}
                maxLength={MAX_ADDRESS}
                placeholder="summer-gala-2027"
                className="min-w-0 font-mono"
                onChange={(e) => {
                  setAddress(e.target.value.toLowerCase().replace(/\s+/g, '-'))
                  setAddressEdited(true)
                  setErrors((x) => ({ ...x, address: undefined }))
                }}
              />
            </div>
          </FormField>

          <FormField label="Start from" hint="A copy keeps the other page’s look and blocks, ready for new words and photos.">
            <FormSelect value={copyFrom} onChange={(e) => setCopyFrom(e.target.value)}>
              <option value="">A blank page</option>
              {copySources.length > 0 && (
                <optgroup label="A copy of">
                  {copySources.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {shared.has(s.title) ? `${s.title} (${s.path})` : s.title}
                    </option>
                  ))}
                </optgroup>
              )}
            </FormSelect>
          </FormField>

          <fieldset className="flex flex-col gap-1.5">
            <legend className={`${LABEL} mb-1.5`}>Look</legend>
            {source && <p className="text-neutral-600">Copies {source.title}’s look.</p>}
            <div className="grid grid-cols-2 gap-2">
              {LOOKS.map((option) => {
                const checked = look === option.value
                return (
                  <label
                    key={option.value}
                    className={`flex flex-col gap-0.5 border px-3 py-2.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blaze ${
                      checked ? 'border-blaze bg-blaze/5' : 'border-neutral-300'
                    } ${source ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-neutral-400'}`}
                  >
                    <input
                      type="radio"
                      name="look"
                      className="sr-only"
                      value={option.value}
                      checked={checked}
                      disabled={!!source}
                      onChange={() => setTheme(option.value)}
                    />
                    <span className="font-medium text-neutral-900">{option.label}</span>
                    <span className="text-xs text-neutral-600">{option.hint}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <p className="text-neutral-600 leading-relaxed">
            The page starts as a draft. Nobody else can see it until it’s published.
          </p>
          <FormError error={errors.form ?? null} />
        </DrawerBody>

        <DrawerFormFooter onCancel={close} busy={saving} saving={saving} submitLabel="Create page" />
      </form>
    </DrawerShell>
  )
}
