// 整数扫描线让低分辨率精灵的轮廓在高倍缩放时仍然清晰。
export function pixels(canvas: HTMLCanvasElement, width: number, height = width) {
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  function box(c: string, x: number, y: number, w = 1, h = 1) {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  function rect(c: string, x: number, y: number, w: number, h: number, r = 1) {
    box(c, x + r, y, w - r * 2, h)
    box(c, x, y + r, w, h - 2 * r)
  }
  function oval(c: string, x: number, y: number, rx: number, ry = rx) {
    for (let i = -ry; i <= ry; i++) {
      const n = Math.floor((rx + 0.4) * Math.sqrt(1 - (i / (ry + 0.35)) ** 2))
      box(c, x - n, y + i, 2 * n + 1)
    }
  }
  function poly(c: string, ...p: number[]) {
    const ys = p.filter((_, i) => i % 2)
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const xs: number[] = []
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length
        const a = p[i + 1],
          b = p[j + 1]
        if (a > y !== b > y) xs.push(Math.round(p[i] + ((p[j] - p[i]) * (y + 0.5 - a)) / (b - a)))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) box(c, xs[i], y, xs[i + 1] - xs[i])
    }
  }
  return { box, rect, oval, poly }
}
