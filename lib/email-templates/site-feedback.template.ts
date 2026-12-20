import { escapeHtml } from './escape'

/** A message from the Sqysh widget, as it reaches Sqysh: what kind, what it says, who to reply to, and where it was sent from. */
export const siteFeedbackTemplate = ({ label, message, email, page, userAgent }: { label: string; message: string; email: string; page: string; userAgent: string }) => `
<!DOCTYPE html>
<html lang="en">
<body style="margin: 0; padding: 24px; background-color: #f5f5f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #171717;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e5e5;">
    <tr><td style="height: 3px; background-color: #da0032;"></td></tr>
    <tr>
      <td style="padding: 24px 28px;">
        <p style="margin: 0 0 4px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: #da0032;">The Pops Orchestra · ${escapeHtml(label)}</p>
        <p style="margin: 0 0 20px 0; font-size: 13px; color: #737373;">From the Sqysh widget on ${escapeHtml(page || 'the site')}</p>
        <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.7; white-space: pre-wrap;">${escapeHtml(message)}</p>
        <p style="margin: 0; font-size: 13px; color: #525252;">Reply to: ${email ? escapeHtml(email) : '<em>no email given</em>'}</p>
        <p style="margin: 8px 0 0 0; font-size: 11px; color: #a3a3a3;">${escapeHtml(userAgent)}</p>
      </td>
    </tr>
  </table>
</body>
</html>
`
