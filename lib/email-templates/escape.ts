/**
 * Makes text safe to put in an email's HTML. Names and messages come from public
 * forms, so without this anyone could put links or fake buttons into an email
 * the orchestra sends.
 */
export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
