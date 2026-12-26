export type Action = () => void
export type Tile = [string, Action]
export interface Panel {
  title: string
  lines: string[]
  image?: (canvas: HTMLCanvasElement, sprite: HTMLCanvasElement) => void
  rows: Tile[][]
  audio?: string
}
export type Hit = { x: number; y: number; w: number; h: number; action: Action }
const ink = '#503335',
  teal = '#197e77',
  red = '#dc553c'
export function screen(
  create: () => HTMLCanvasElement,
  width: number,
  height: number,
  ratio: number,
  top: number,
) {
  const main = create(),
    layer = create(),
    sprite = create()
  const scale = width / 375
  const h = height / scale,
    inset = top / scale + 10
  main.width = Math.round(width * ratio)
  main.height = Math.round(height * ratio)
  const ctx = main.getContext('2d')!
  ctx.scale(scale * ratio, scale * ratio)
  ctx.imageSmoothingEnabled = false
  let hits: Hit[] = [],
    offset = 0,
    limit = 0
  function box(x: number, y: number, w: number, h: number, col: string) {
    ctx.fillStyle = col
    ctx.fillRect(x + 5, y, w - 10, h)
    ctx.fillRect(x, y + 5, w, h - 10)
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4)
  }
  function text(t: string, x: number, y: number, size: number, col = ink, max = 338) {
    ctx.font = 'bold ' + size + 'px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = col
    ctx.fillText(t, x, y, max)
  }
  function wrap(t: string, w: number, size: number) {
    ctx.font = 'bold ' + size + 'px sans-serif'
    const rows = ['']
    for (const char of t) {
      if (ctx.measureText(rows.at(-1) + char).width > w) rows.push('')
      rows[rows.length - 1] += char
    }
    return rows
  }
  function render(p: Panel, home: Action, message = '', scroll = 0) {
    hits = []
    const lines = p.lines.flatMap((t, i) => wrap(t, 335, i === 0 ? 19 : 15))
    const rows = p.rows.map((row) => {
      const w = (345 + 8) / row.length - 8
      const labels = row.map(([t]) => wrap(t, w - 16, 16))
      return { row, w, labels, height: Math.max(...labels.map((l) => l.length)) * 20 + 23 }
    })
    if (p.image) p.image(layer, sprite)
    const imgHeight = p.image ? Math.min(185, (345 * layer.height) / layer.width) : 0
    const start = inset + 50,
      area = h - start - 35
    const body = lines.length * 25 + rows.reduce((n, r) => n + r.height + 10, 0) + imgHeight + 28
    limit = Math.max(0, body - area)
    offset = Math.min(limit, Math.max(0, scroll))
    ctx.fillStyle = '#fff6df'
    ctx.fillRect(0, 0, 375, h)
    let y = start - offset
    if (p.image) {
      const w = (imgHeight * layer.width) / layer.height
      ctx.drawImage(layer, (375 - w) / 2, y, w, imgHeight)
      y += imgHeight + 10
    }
    lines.forEach((line, j) => {
      text(line, 187.5, y + 13, j ? 15 : 19, j ? ink : teal)
      y += 25
    })
    y += 12
    for (const { row, w, labels, height } of rows) {
      row.forEach(([, action], j) => {
        const x = 15 + j * (w + 8),
          primary =
            row.length === 1 &&
            row === rows.at(-1)?.row &&
            /^(继续|重温|回小镇|收下|接着聊|下一|开始挑战|完成练习|查看纪念册|收好|再练一次)/.test(
              row[0][0],
            )
        box(x, y, w, height + 3, ink)
        box(x + 2, y + 2, w - 4, height - 4, primary ? red : '#ffe2a2')
        labels[j].forEach((line, k) =>
          text(
            line,
            x + w / 2,
            y + height / 2 + 20 * (k - (labels[j].length - 1) / 2),
            16,
            primary ? '#ffffff' : ink,
            w - 12,
          ),
        )
        hits.push({ x, y, w, h: height, action })
      })
      y += height + 10
    }
    ctx.fillStyle = teal
    ctx.fillRect(0, 0, 375, start - 9)
    box(12, inset, 61, 32, '#ffedc8')
    text('小镇', 42, inset + 16, 15)
    text(p.title, 219, inset + 16, 18, 'white', 264)
    if (limit > 0) {
      ctx.fillStyle = teal
      ctx.fillRect(368, start + (offset / limit) * (area - 38), 4, 38)
    }
    ctx.fillStyle = '#fff6df'
    ctx.fillRect(0, h - 32, 375, 32)
    text(
      message || (limit > offset ? '向上滑动查看更多' : '语音　VOICEVOX:四国めたん'),
      187,
      h - 19,
      13,
      message ? red : teal,
    )
    return (x: number, y: number) => {
      if (y < start) {
        if (x < 80 && y >= inset) home()
        return
      }
      if (y >= h - 32) return
      hits.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.action()
    }
  }
  return { render, scale, scroll: () => offset }
}
