import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AxiosError, type AxiosAdapter } from 'axios'
import client from './client'
import * as session from './session'

describe('reloadToSignIn', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.useFakeTimers({ now: new Date(2026, 10, 24) })
  })
  afterEach(() => vi.useRealTimers())

  it('reloads once, then not again within a minute', () => {
    const reload = vi.fn()
    expect(session.reloadToSignIn(reload)).toBe(true)
    expect(session.reloadToSignIn(reload)).toBe(false)
    expect(reload).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(60_000)
    expect(session.reloadToSignIn(reload)).toBe(true)
  })
})

describe('client on an error', () => {
  const failWith = (status: number): AxiosAdapter => (config) => Promise.reject(
    new AxiosError('failed', undefined, config, null, { status, data: '', statusText: '', headers: {}, config }))

  let reload: ReturnType<typeof vi.spyOn>
  beforeEach(() => { reload = vi.spyOn(session, 'reloadToSignIn').mockReturnValue(true) })
  afterEach(() => vi.restoreAllMocks())

  it('reloads when reading gets a 401', async () => {
    await expect(client.get('/x', { adapter: failWith(401) })).rejects.toThrow('session has expired')
    expect(reload).toHaveBeenCalledTimes(1)
  })
  it('does not reload when saving gets a 401: what was typed stays on screen', async () => {
    await expect(client.put('/x', {}, { adapter: failWith(401) })).rejects.toThrow('not saved')
    expect(reload).not.toHaveBeenCalled()
  })
  it('does not reload on another error', async () => {
    await expect(client.get('/x', { adapter: failWith(500) })).rejects.toThrow('failed')
    expect(reload).not.toHaveBeenCalled()
  })
})
