import { townApp } from './app.ts'
import { screen, type Panel } from './screen.ts'
import { vault } from '../core/save.ts'
import { start } from '../core/shift.ts'
import type { Save } from '../core/legacy.ts'

type Touch = { touches: { clientX: number; clientY: number }[] }
type WindowInfo = {
  windowWidth: number
  windowHeight: number
  pixelRatio: number
  statusBarHeight: number
}
declare const packages: Record<string, string>
declare const wx: {
  createCanvas(): HTMLCanvasElement
  getWindowInfo?: () => WindowInfo
  getSystemInfoSync: () => WindowInfo
  getMenuButtonBoundingClientRect?: () => { bottom: number }
  createInnerAudioContext: () => {
    src: string
    play(): void
    stop(): void
    onError(cb: () => void): void
  }
  loadSubpackage(o: { name: string; success: () => void; fail: () => void }): void
  getStorageSync(k: string): string
  setStorageSync(k: string, v: string): void
  onTouchStart(cb: (t: Touch) => void): void
  onTouchMove(cb: (t: Touch) => void): void
  onTouchCancel(cb: () => void): void
  onTouchEnd(cb: () => void): void
  onHide(cb: () => void): void
}
const info = wx.getWindowInfo?.() ?? wx.getSystemInfoSync()
const ui = screen(
  () => wx.createCanvas(),
  info.windowWidth,
  info.windowHeight,
  Math.min(info.pixelRatio, 3),
  wx.getMenuButtonBoundingClientRect?.().bottom ?? info.statusBarHeight + 38,
)
const store = vault({ get: (k) => wx.getStorageSync(k) || null, set: (k, v) => wx.setStorageSync(k, v) })
let save: Save
try {
  save = store.read()
} catch {
  save = { game: start(), muted: false }
}
const sound = wx.createInnerAudioContext()
const loaded = new Set<string>()
let current: Panel,
  token = 0,
  warning = '',
  click: (x: number, y: number) => void
function render(scroll = 0) {
  click = ui.render(current, app.home, store.notice() || warning, scroll)
}
function failed() {
  warning = '语音未就绪，请重听或使用文字提示'
  render(ui.scroll())
}
sound.onError(failed)
function stop() {
  token++
  sound.stop()
}
function speak(file: string) {
  stop()
  const id = token,
    name = packages[file]
  const play = () => {
    if (id !== token) return
    warning = ''
    render(ui.scroll())
    sound.src = (name ? name + '/' : 'voice/') + file
    sound.play()
  }
  if (!name || loaded.has(name)) play()
  else {
    warning = '正在准备语音…'
    render(ui.scroll())
    wx.loadSubpackage({
      name,
      success() {
        loaded.add(name)
        play()
      },
      fail() {
        if (id === token) failed()
      },
    })
  }
}
const app = townApp(save, {
  speak,
  show(panel) {
    if (current?.title !== panel.title || panel.audio) stop()
    current = panel
    warning = ''
    if (!store.protected()) store.write(save)
    else warning = '存档受保护 · 本次仅试玩'
    render()
    if (panel.audio && !save.muted) speak(panel.audio)
  },
})
let finger: { x: number; y: number; offset: number; moved: boolean } | undefined
wx.onTouchStart((e) => {
  const t = e.touches[0]
  if (t) finger = { x: t.clientX / ui.scale, y: t.clientY / ui.scale, offset: ui.scroll(), moved: false }
})
wx.onTouchMove((e) => {
  if (!finger || !e.touches.length) return
  const dy = finger.y - e.touches[0].clientY / ui.scale
  if (Math.abs(dy) > 7 || finger.moved) {
    finger.moved = true
    render(finger.offset + dy)
  }
})
wx.onTouchEnd(() => {
  const f = finger
  finger = undefined
  if (f && !f.moved) click(f.x, f.y)
})
wx.onTouchCancel(() => {
  finger = undefined
})
wx.onHide(() => {
  stop()
  finger = undefined
})
app.home()
