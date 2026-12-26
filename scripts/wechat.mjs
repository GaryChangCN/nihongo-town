import { build } from 'vite'
import { copyFileSync, mkdirSync, statSync, writeFileSync, rmSync, readFileSync } from 'node:fs'
import { voices } from './voices.mjs'
const dir = 'dist-wx'
rmSync(dir, { recursive: true, force: true })
const groups = [{ name: 'voice', size: 0 }],
  packages = {}
const first = (f) => /^(talk-|hira0-|row-0\.|hello-|play-0-|scene-gate-|rice|apple|tea)/.test(f)
for (const f of voices.sort((a, b) => Number(first(b)) - Number(first(a)))) {
  const bytes = statSync('public/voice/' + f).size
  let g = groups.at(-1)
  if (g.size + bytes > 2500000) {
    g = { name: 'sound' + groups.length, size: 0 }
    groups.push(g)
  }
  if (groups.length > 1) packages[f] = g.name
  mkdirSync(dir + '/' + g.name, { recursive: true })
  copyFileSync('public/voice/' + f, dir + '/' + g.name + '/' + f)
  g.size += bytes
}
const subpackages = groups.slice(1).map(({ name }) => {
  writeFileSync(dir + '/' + name + '/game.js', '// 本地语音包\n')
  return { name, root: name + '/' }
})
await build({
  configFile: false,
  publicDir: false,
  define: { packages: JSON.stringify(packages) },
  build: {
    target: 'es2020',
    outDir: dir,
    emptyOutDir: false,
    lib: { entry: 'src/wx/main.ts', formats: ['iife'], name: 'NihongoTown', fileName: () => 'game.js' },
  },
})
function json(name, obj) {
  writeFileSync(dir + '/' + name + '.json', JSON.stringify(obj, null, 2) + '\n')
}
json('game', { deviceOrientation: 'portrait', subpackages })
const appid = process.env.WX_APPID || 'touristappid'
if (!/^wx[a-f0-9]{16}$/.test(appid) && appid !== 'touristappid') throw Error('AppID 格式异常')
json('project.config', {
  appid,
  projectname: 'nihongo-town',
  compileType: 'game',
  setting: { es6: true, minified: true },
})
writeFileSync(
  dir + '/CREDITS.txt',
  readFileSync('public/voice/CREDITS.txt', 'utf8').split('进阶试听')[0],
)
groups[0].size += statSync(dir + '/game.js').size
console.log('语音', voices.length, '包大小（字节）', groups)
if (groups.some((g) => g.size > 3500000) || groups.reduce((n, g) => n + g.size, 0) > 19000000)
  throw Error('超过本地包预算')
