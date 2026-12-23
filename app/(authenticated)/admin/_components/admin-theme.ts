/* The admin's light / dark choice: a cookie, so the server draws the admin in it from the first paint. */

export const ADMIN_THEME_COOKIE = 'admin-theme'

export function saveAdminTheme(dark: boolean) {
  document.cookie = `${ADMIN_THEME_COOKIE}=${dark ? 'dark' : 'light'}; path=/admin; max-age=${60 * 60 * 24 * 365}; samesite=lax`
}
