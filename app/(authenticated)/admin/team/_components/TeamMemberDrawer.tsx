'use client'

import { TeamMember } from '@prisma/client'
import { TEAM_MEMBER_ROLES } from '@/app/lib/constants/team-member.constants'
import { DrawerShell } from '../../_components/DrawerShell'
import { DrawerBody } from '../../_components/drawer'
import { DrawerFormFooter } from '../../_components/DrawerFormFooter'
import { DangerZone } from '../../_components/DangerZone'
import {
  FormError,
  FormField,
  FormInput,
  FormSelect,
  FormTextarea,
  FormToggle
} from '@/app/(authenticated)/admin/_components/FormField'
import { MediaUpload } from '../../_components/MediaUpload'
import { useTeamMemberForm } from './useTeamMemberForm'
export function TeamMemberDrawer({ open, onClose, member }: { open: boolean; onClose: () => void; member: TeamMember | null }) {
  const {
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
  } = useTeamMemberForm({ onClose, member })
  return (
    <DrawerShell
      open={open}
      onClose={handleClose}
      label={isEdit ? `${member.firstName} ${member.lastName}` : 'New member'}
      width="w-[36rem]"
    >
      <form onSubmit={handleSubmit} noValidate className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white text-sm">
        <DrawerBody>
          <MediaUpload
            label="Photo"
            file={imageFile}
            preview={imagePreview}
            uploading={uploading}
            uploadProgress={uploadProgress}
            onFileChange={(f, p) => {
              setImageFile(f)
              setImagePreview(p)
            }}
            onRemove={() => {
              setImageFile(null)
              setImagePreview(null)
            }}
          />

          <MediaUpload
            kind="video"
            label="Video"
            file={videoFile}
            preview={videoPreview}
            uploading={uploading}
            uploadProgress={uploadProgress}
            onFileChange={(f, p) => {
              setVideoFile(f)
              setVideoPreview(p)
            }}
            onRemove={() => {
              setVideoFile(null)
              setVideoPreview(null)
            }}
          />

          <div className="grid grid-cols-2 gap-3">
            <FormField label="First name" required error={fieldErrors.firstName}>
              <FormInput
                type="text"
                value={form.firstName}
                onChange={(e) => update('firstName', e.target.value)}
                placeholder="Nikki"
                autoComplete="off"
              />
            </FormField>

            <FormField label="Last name">
              <FormInput
                type="text"
                value={form.lastName}
                onChange={(e) => update('lastName', e.target.value)}
                placeholder="Rinsema"
                autoComplete="off"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Position" required error={fieldErrors.position}>
              <FormInput
                type="text"
                value={form.position}
                onChange={(e) => update('position', e.target.value)}
                placeholder="Concertmaster"
                autoComplete="off"
              />
            </FormField>

            <FormField label="Group">
              <FormSelect value={form.role} onChange={(e) => update('role', e.target.value)}>
                {TEAM_MEMBER_ROLES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </FormSelect>
            </FormField>
          </div>

          <div className="border-t border-neutral-200" />

          <FormField
            label="Bio"
            required
            hint="Add a pipe ( | ) after a sentence to turn it into a bullet point."
            error={fieldErrors.bio}
          >
            <FormTextarea
              value={form.bio}
              onChange={(e) => update('bio', e.target.value)}
              placeholder="Where they trained, what they play, what they have done with The Pops"
              rows={6}
            />
          </FormField>

          <FormToggle
            label="Published"
            description="Show this person on the public team page."
            value={form.isPublished}
            onChange={(val) => update('isPublished', val)}
          />

          <FormError error={error} />

          {isEdit && member && (
            <DangerZone label="Delete member" name={`${member.firstName} ${member.lastName}`} onConfirm={handleDelete} />
          )}
        </DrawerBody>

        <DrawerFormFooter
          onCancel={handleClose}
          busy={busy}
          uploading={uploading}
          uploadProgress={uploadProgress}
          saving={saving}
          isEdit={isEdit}
          submitLabel="Create member"
          editLabel="Save changes"
        />
      </form>
    </DrawerShell>
  )
}
