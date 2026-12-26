self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      try {
        await cache.addAll(files)
        const pending = packs.slice()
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
            const bytes = await getPack(
              file,
              entries.reduce((sum, [, size]) => sum + size, 0),
            )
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
      const cache = await caches.open(cacheName)
      const response = await cache.match(request.mode === 'navigate' ? './index.html' : request)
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
