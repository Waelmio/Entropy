const KEY = 'signInReloadAt'
const RETRY_MS = 60_000

/**
 * The app has no login: a 401 comes from a login proxy in front of it, once its session has expired.
 * Reloading the page brings up its login. An installed app has no reload button, so it is done here.
 * At most once a minute, so a 401 that a reload does not fix can't loop. Returns whether it reloads.
 */
export function reloadToSignIn(reload: () => void = () => window.location.reload()): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0)
    if (Date.now() - last < RETRY_MS) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    return false
  }
  reload()
  return true
}
