import nextEnv from '@next/env'

// This app has one database, and it is the live one, so `npm run dev` works on
// real data: loading pages in dev writes to it (error logs, form submissions)
// and anything saved in the admin is saved for real. This does not stop the dev
// server, it just says so each time it starts.

nextEnv.loadEnvConfig(process.cwd(), true, { info() {}, error: console.error })

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])

const hostOf = (url) => {
  try {
    return new URL(url).hostname
  } catch {
    return null
  }
}

const remote = ['DATABASE_URL', 'DIRECT_URL']
  .map((name) => [name, hostOf(process.env[name] ?? '')])
  .filter(([, host]) => host && !LOCAL_HOSTS.has(host))

if (remote.length > 0) {
  console.warn(`
Heads up: the dev server is using the LIVE database (${remote[0][1]}).
Pages you open write to it, and anything you save in the admin is saved for real.
`)
}
