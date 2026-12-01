import type { UseFormRegisterReturn } from 'react-hook-form'

/**
 * A text box people never see and screen readers skip. Bots fill in every box
 * they find, so a filled one tells the server to quietly drop the submission.
 * Pass the form's own register('website').
 */
export function HoneypotField({ registration }: { registration: UseFormRegisterReturn }) {
  return (
    <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
      <input type="text" tabIndex={-1} autoComplete="off" {...registration} />
    </div>
  )
}
