import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { createHash } from 'node:crypto'
const worker = readFileSync(new URL('../scripts/sw.js', import.meta.url), 'utf8')
const scope = 'https://example.org/nihongo-town/'
function simulate(fetch: typeof globalThis.fetch, oldVoice = 'abc') {
  const audio = new Map<string, Response>()
  const events: Record<string, (e: unknown) => void> = {}
  let skipped = false,
    deleted = false
  const cache = {
    put: (url: string, response: Response) => audio.set(url, response),
    match: (url: string) => (url === './index.html' ? new Response('cached') : audio.get(url)),
    addAll: () => {},
  }
  const previous = { match: () => new Response(oldVoice) }
  runInNewContext(worker, {
    self: {
      addEventListener: (name: string, cb: (typeof events)[string]) => {
        events[name] = cb
      },
      registration: { scope },
      skipWaiting() {
        skipped = true
      },
    },
    crypto,
    Blob,
    Response,
    fetch,
    cacheName: 'current',
    files: [],
    packs: [
      {
        file: 'voice-' + createHash('sha256').update('abc').digest('hex').slice(0, 16) + '.bin',
        entries: [['./voice/demo.mp3', 3]],
      },
    ],
    caches: {
      open: (n: string) => (n === 'current' ? cache : previous),
      keys: async () => ['nihongo-town-old'],
      delete: () => {
        deleted = true
      },
    },
  })
  function invoke(name: 'install' | 'fetch') {
    let result: Promise<Response> | undefined
    const run = (promise: Promise<Response>) => {
      result = promise
    }
    events[name]({
      request: { url: scope, method: 'GET', mode: 'navigate', headers: new Headers() },
      respondWith: run,
      waitUntil: run,
    })
    assert.ok(result)
    return result
  }
  return { invoke, audio, skipped: () => skipped, deleted: () => deleted }
}
test('Pages 在线刷新优先取新版，离线或站点错误时回退', async () => {
  for (const state of ['online', 'offline', 'error']) {
    const app = simulate(async (_req, init) => {
      assert.equal(init?.cache, 'no-store')
      if (state === 'offline') throw Error()
      return new Response('fresh', { status: state === 'online' ? 200 : 503 })
    })
    assert.equal(await (await app.invoke('fetch')).text(), state === 'online' ? 'fresh' : 'cached')
  }
})
test('只有完整的同版本语音包可复用，安装完才能接管刷新', async () => {
  for (const old of ['abc', 'xyz']) {
    let requests = 0
    const app = simulate(async () => {
      requests++
      return new Response('abc')
    }, old)
    await app.invoke('install')
    assert.equal(await app.audio.get('./voice/demo.mp3')?.text(), 'abc')
    assert.equal(requests, old === 'abc' ? 0 : 1)
    assert.ok(app.skipped())
  }
})
test('不完整的语音包不会替换已有离线版', async () => {
  const app = simulate(async () => new Response('a'), 'xyz')
  await assert.rejects(app.invoke('install'))
  assert.ok(app.deleted())
  assert.ok(!app.skipped())
})
