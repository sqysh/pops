'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TeamMember } from '@prisma/client'
import { createTeamMember } from '@/app/lib/actions/team/createTeamMember'
import { updateTeamMember } from '@/app/lib/actions/team/updateTeamMember'
import { deleteTeamMember } from '@/app/lib/actions/super/deleteTeamMember'
import { TEAM_MEMBER_ROLES } from '@/app/lib/constants/team-member.constants'
import uploadFileToFirebase from '@/app/utils/firebase.upload'
import useSoundEffect from '@/app/lib/hooks/useSoundEffect'

interface FormData {
  firstName: string
  lastName: string
  position: string
  role: string
  bio: string
  isPublished: boolean
}

const EMPTY_FORM: FormData = {
  firstName: '',
  lastName: '',
  position: '',
  role: TEAM_MEMBER_ROLES[0].value,
  bio: '',
  isPublished: true
}

/** The team member form: its fields and their errors, the photo and video, and saving or deleting. */
export function useTeamMemberForm({ onClose, member }: { onClose: () => void; member: TeamMember | null }) {
  const router = useRouter()

  const isEdit = !!member

  const [form, setForm] = useState<FormData>(
    member
      ? {
          firstName: member.firstName,
          lastName: member.lastName,
          position: member.position,
          role: member.role,
          bio: member.bio,
          isPublished: member.isPublished
        }
      : EMPTY_FORM
  )

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(member?.imageUrl || null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(member?.videoUrl || null)

  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormData, string>>>({})
  const [error, setError] = useState<string | null>(null)

  const { play: savedSE } = useSoundEffect('/mp3/se-1.mp3', true)
  const { play: deletedSE } = useSoundEffect('/mp3/se-2.mp3', true)

  const busy = uploading || saving || deleting

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setFieldErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }

  function handleClose() {
    if (busy) return
    setError(null)
    setFieldErrors({})
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const errors: Partial<Record<keyof FormData, string>> = {}
    if (!form.firstName.trim()) errors.firstName = 'A first name is required.'
    if (!form.position.trim()) errors.position = 'A position is required.'
    if (!form.bio.trim()) errors.bio = 'Write a short bio before saving.'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setError(null)
    setFieldErrors({})
    setSaving(true)

    // clearing a preview means the file should go, so only keep the existing
    // one while the preview is still showing it
    let imageUrl = imagePreview && !imageFile ? (member?.imageUrl ?? '') : ''
    let imageFilename = imagePreview && !imageFile ? (member?.imageFilename ?? '') : ''
    let videoUrl = videoPreview && !videoFile ? (member?.videoUrl ?? '') : ''
    let videoFilename = videoPreview && !videoFile ? (member?.videoFilename ?? '') : ''

    try {
      if (imageFile) {
        setUploading(true)
        imageUrl = await uploadFileToFirebase(imageFile, (p) => setUploadProgress(Math.round(p)), 'image')
        imageFilename = imageFile.name
        setUploading(false)
      }

      if (videoFile) {
        setUploading(true)
        videoUrl = await uploadFileToFirebase(videoFile, (p) => setUploadProgress(Math.round(p)), 'video')
        videoFilename = videoFile.name
        setUploading(false)
      }

      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        position: form.position.trim(),
        role: form.role,
        bio: form.bio.trim(),
        displayOrder: member?.displayOrder ?? 0,
        isPublished: form.isPublished,
        imageUrl,
        imageFilename,
        videoUrl,
        videoFilename
      }

      const result = isEdit && member ? await updateTeamMember(member.id, payload) : await createTeamMember(payload)

      if (result.success) {
        savedSE()
        router.refresh()
        handleClose()
      } else {
        setError(result.error ?? 'Something went wrong.')
      }
    } catch {
      // without this the drawer stays busy for good if an upload throws
      setError('The photo or video could not be uploaded. Check your connection and try again.')
    } finally {
      setUploading(false)
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!member) return

    setError(null)
    setDeleting(true)

    const result = await deleteTeamMember(member.id)
    setDeleting(false)

    if (result.success) {
      deletedSE()
      router.refresh()
      handleClose()
    } else {
      setError(result.error ?? 'Failed to delete this member.')
    }
  }

  return {
    isEdit,
    form,
    imageFile,
    setImageFile,
    imagePreview,
    setImagePreview,
    videoFile,
    setVideoFile,
    videoPreview,
    setVideoPreview,
    uploading,
    uploadProgress,
    saving,
    fieldErrors,
    error,
    busy,
    update,
    handleClose,
    handleSubmit,
    handleDelete
  }
}
