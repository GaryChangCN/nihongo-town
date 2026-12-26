// 生成 Finder 可双击的版本，避免依赖本机服务器、跨文件模块加载或网络。
import { readFileSync, readdirSync, writeFileSync, renameSync } from 'node:fs'
const read = (path) => readFileSync('dist/' + path, 'utf8')
const voices = Object.fromEntries(
  readdirSync('dist/voice')
    .filter((file) => file.endsWith('.mp3'))
    .map((file) => [
      file,
      'data:audio/mpeg;base64,' + readFileSync('dist/voice/' + file).toString('base64'),
    ]),
)
let script
const shell = read('index.html')
  .replace(/<script[^>]+src="\.\/([^"]+)"[^>]*><\/script>/, (_, file) => {
    script = read(file)
    return ''
  })
  .replace(
    /<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/,
    (_, file) => '<style>' + read(file) + '</style>',
  )
if (!script || shell.includes('/assets/')) throw Error('请检查生产包资源路径')
const page = shell.replace(
  '</body>',
  () => `<script type="application/json" id="voicePack">${JSON.stringify(voices)}</script>
<script type="module">${script.replaceAll('</script', '<\\/script')}</script></body>`,
)
const dest = '双击试玩日语小镇.html'
writeFileSync(dest + '.tmp', page)
renameSync(dest + '.tmp', dest)
console.log(dest, Object.keys(voices).length, '段本地语音')
