// 只为生产包生成离线缓存，避免开发时与 HMR 冲突。
import { voices } from './voices.mjs'
import { rmSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
for (const name of readdirSync('dist/voice'))
  if (name === 'Mei.txt' || (name.endsWith('.mp3') && !voices.includes(name)))
    rmSync('dist/voice/' + name)
writeFileSync(
  'dist/voice/CREDITS.txt',
  readFileSync('public/voice/CREDITS.txt', 'utf8').split('进阶试听')[0],
)
const pages = process.argv.includes('--pages')
if (pages) {
  // 开场与あ行不等待独立的语音请求。保留原文件供全库缓存与校验。
  const first = ['talk-ask0', 'row-0']
  const upcoming = [
    'play-0-0',
    'talk-tea',
    'talk-water',
    'talk-tea0',
    'talk-water0',
    'talk-thanks',
    'talk-end0',
  ]
  const starter = Object.fromEntries(
    first.map((key) => {
      const name = key + '.mp3'
      return [name, 'data:audio/mpeg;base64,' + readFileSync('dist/voice/' + name).toString('base64')]
    }),
  )
  const revision = process.env.GITHUB_SHA
  const source = readFileSync('dist/index.html', 'utf8')
  const shell =
    revision && /^[0-9a-f]{40}$/.test(revision)
      ? source.replace('</head>', '<meta name="build-revision" content="' + revision + '"></head>')
      : source
  const html = shell.replace(
    '</head>',
    () => upcoming.map((key) => `<link rel="prefetch" href="./voice/${key}.mp3">`).join('') + '</head>',
  )
  writeFileSync(
    'dist/index.html',
    html.replace(
      '</body>',
      () =>
        '<script type="application/json" id="voicePack">' + JSON.stringify(starter) + '</script></body>',
    ),
  )
  writeFileSync('dist/.nojekyll', '')
  writeFileSync('dist/LICENSE.txt', readFileSync('LICENSE'))
}
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js' && f.name !== '.nojekyll' && !f.name.endsWith('.bin'))
  .map((f) => f.parentPath.replace(/^dist/, '.') + '/' + f.name)
  .sort()
const hash = createHash('sha256')
for (const f of files) hash.update(f).update(readFileSync('dist/' + f))
// Pages 单独提供顺序语音包，安装前的即时听读仍可访问原 MP3。
const packs = []
if (pages) {
  for (let pos = 0; pos < voices.length; pos += 25) {
    const clips = voices.slice(pos, pos + 25)
    const buffers = clips.map((f) => readFileSync('dist/voice/' + f))
    const bytes = Buffer.concat(buffers)
    const file = 'voice-' + createHash('sha256').update(bytes).digest('hex').slice(0, 16) + '.bin'
    writeFileSync('dist/' + file, bytes)
    packs.push({ file, entries: clips.map((f, i) => ['./voice/' + f, buffers[i].length]) })
  }
}
const worker = readFileSync('scripts/sw.js', 'utf8')
const manifest =
  'const files=' +
  JSON.stringify(pages ? files.filter((f) => !f.endsWith('.mp3')) : files) +
  '\nconst packs=' +
  JSON.stringify(packs) +
  '\n'
hash.update(worker).update(manifest)
writeFileSync(
  'dist/sw.js',
  "const cacheName='nihongo-town-" + hash.digest('hex').slice(0, 16) + "'\n" + manifest + worker,
)
