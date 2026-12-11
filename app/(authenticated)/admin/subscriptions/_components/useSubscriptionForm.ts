'use client'

import { useState } from 'react'
import { IPricingTier, ISubscriptionInput } from '@/app/types/entities/subscription.types'
import { createSubscription, deleteSubscription, updateSubscription } from '@/app/lib/actions/subscription'
import type { SubscriptionDrawerProps } from './SubscriptionDrawer'

/** The subscription form: its fields and their errors, and saving or deleting. */
export function useSubscriptionForm({ mode, subscription, onClose, onSaved, onDeleted }: Omit<SubscriptionDrawerProps, 'open'>) {
  const isEdit = mode === 'edit'

  const [form, setForm] = useState<ISubscriptionInput>({
    name: subscription?.name ?? '',
    type: subscription?.type ?? 'SUBSCRIPTION',
    status: subscription?.status ?? 'NOT_ON_SALE',
    isVisible: subscription?.isVisible ?? false,
    publicUrl: subscription?.publicUrl ?? '',
    cueboxEditUrl: subscription?.cueboxEditUrl ?? '',
    tagline: subscription?.tagline ?? '',
    description: subscription?.description ?? '',
    pricingTiers: subscription?.pricingTiers ?? []
  })

  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [nameError, setNameError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const busy = saving || deleting

  const set = <K extends keyof ISubscriptionInput>(key: K, value: ISubscriptionInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (key === 'name') setNameError(null)
  }

  const addTier = () => setForm((f) => ({ ...f, pricingTiers: [...f.pricingTiers, { label: '', price: '' }] }))

  const updateTier = (index: number, key: keyof IPricingTier, value: string) =>
    setForm((f) => ({
      ...f,
      pricingTiers: f.pricingTiers.map((t, i) => (i === index ? { ...t, [key]: value } : t))
    }))

  const removeTier = (index: number) => setForm((f) => ({ ...f, pricingTiers: f.pricingTiers.filter((_, i) => i !== index) }))

  function handleClose() {
    if (busy) return
    setError(null)
    setNameError(null)
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!form.name.trim()) {
      setNameError('Give the subscription a name before saving.')
      return
    }

    setError(null)
    setSaving(true)

    const result = isEdit ? await updateSubscription(subscription?.id ?? '', form) : await createSubscription(form)

    setSaving(false)

    if (!result.success || !result.data) {
      setError(result.error ?? 'Something went wrong.')
      return
    }

    onSaved(result.data)
  }

  async function handleDelete() {
    if (!subscription?.id) return

    setError(null)
    setDeleting(true)

    const result = await deleteSubscription(subscription.id)
    setDeleting(false)

    if (!result.success) {
      setError(result.error ?? 'Failed to delete this subscription.')
      return
    }

    onDeleted(subscription.id)
  }

  return {
    isEdit,
    form,
    saving,
    nameError,
    error,
    busy,
    set,
    addTier,
    updateTier,
    removeTier,
    handleClose,
    handleSubmit,
    handleDelete
  }
}
