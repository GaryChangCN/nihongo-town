self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      try {
        await cache.addAll(files.map((url) => new Request(url, { cache: 'reload' })))
        const pending = packs.slice()
        // 同一批录音内容不变时，复用上版已下载的文件。以构建时包摘要校验。
        const previous = await caches
          .keys()
          .then((names) =>
            names.filter((name) => name.startsWith('nihongo-town-') && name !== cacheName),
          )
        async function reuse(file, entries) {
          for (const name of previous) {
            const old = await caches.open(name)
            const audio = await Promise.all(entries.map(([url]) => old.match(url)))
            if (audio.some((r) => !r)) continue
            const bytes = await new Blob(await Promise.all(audio.map((r) => r.blob()))).arrayBuffer()
            const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
            const id = Array.from(hash.slice(0, 8), (n) => n.toString(16).padStart(2, '0')).join('')
            if (file === 'voice-' + id + '.bin') return bytes
          }
        }
        async function getPack(file, size) {
          for (let attempt = 0; attempt < 3; attempt++) {
            try {
              const res = await fetch(file, { priority: 'low', cache: attempt ? 'reload' : 'default' })
              if (!res.ok) throw Error(file)
              const bytes = await res.arrayBuffer()
              if (bytes.byteLength === size) return bytes
            } catch (e) {
              if (attempt === 2) throw e
            }
          }
          throw Error(file)
        }
        async function load() {
          while (pending.length) {
            const { file, entries } = pending.shift()
            const bytes =
              (await reuse(file, entries).catch(() => undefined)) ??
              (await getPack(
                file,
                entries.reduce((sum, [, size]) => sum + size, 0),
              ))
            let offset = 0
            await Promise.all(
              entries.map(([url, size]) => {
                const audio = bytes.slice(offset, offset + size)
                offset += size
                return cache.put(
                  url,
                  new Response(audio, {
                    headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(size) },
                  }),
                )
              }),
            )
          }
        }
        const results = await Promise.allSettled(Array.from({ length: 4 }, load))
        const failed = results.find((r) => r.status === 'rejected')
        if (failed) throw failed.reason
        await self.skipWaiting()
      } catch (error) {
        await caches.delete(cacheName)
        throw error
      }
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('nihongo-town-') && name !== cacheName) await caches.delete(name)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      // 刷新先取最新页面。新版本的脚本和样式有独立文件名，旧版仍可离线回退。
      const navigate = request.mode === 'navigate'
      if (navigate) {
        try {
          const page = await fetch(request, { cache: 'no-store' })
          if (page.ok) return page
        } catch {
          // 断网时读取上一份完整缓存。
        }
      }
      const cache = await caches.open(cacheName)
      const response = await cache.match(navigate ? './index.html' : request)
      if (!response) return fetch(request)
      const range = request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
      if (!range) return response
      const data = await response.blob(),
        start = Number(range[1])
      const end = Math.min(data.size - 1, range[2] ? Number(range[2]) : Infinity)
      if (start > end) return new Response(null, { status: 416 })
      return new Response(data.slice(start, end + 1), {
        status: 206,
        headers: {
          'Content-Type': data.type,
          'Content-Range': 'bytes ' + start + '-' + end + '/' + data.size,
          'Content-Length': String(end - start + 1),
          'Accept-Ranges': 'bytes',
        },
      })
    })(),
  )
})
