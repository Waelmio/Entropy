import axios from 'axios'
import { reloadToSignIn } from './session'

/** Readable message from a ProblemDetails body, a plain string body, or the transport error. */
export function errorMessage(err: any): string {
  const data = err?.response?.data
  if (typeof data === 'string' && data.trim()) return data
  if (data && typeof data === 'object') {
    // Validation errors first: their title is only "One or more validation errors occurred."
    if (data.errors && typeof data.errors === 'object') {
      const first = Object.values(data.errors).flat()[0]
      if (typeof first === 'string') return first
    }
    if (typeof data.title === 'string' && data.title) return data.title
    if (typeof data.detail === 'string' && data.detail) return data.detail
  }
  return err?.message || 'Unknown error'
}

const client = axios.create({
  baseURL: '/api',
  // X-Requested-With: a login proxy then answers 401 instead of redirecting the call to its login page.
  headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      // Reload only when reading: after a failed save, what was typed stays on screen.
      const reading = err.config?.method === 'get'
      if (reading) reloadToSignIn()
      return Promise.reject(new Error(reading
        ? 'Your session has expired. Reopen the app to sign in again.'
        : 'Your session has expired, so this was not saved. Reopen the app to sign in again.'))
    }
    return Promise.reject(new Error(errorMessage(err)))
  },
)

export default client
