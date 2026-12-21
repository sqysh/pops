import { usePathname } from 'next/navigation'

/**
 * The page's path, with the home page always '/'. When Vercel rebuilds the cached home page it
 * renders it as '/index', so the server left out the header and footer the browser then added
 * (React error #418, and a home page with no menu until the scripts ran).
 */
const useSitePath = () => {
  const path = usePathname()
  return path === '/index' ? '/' : path
}

export default useSitePath
