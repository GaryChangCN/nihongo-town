import { pixels } from './pixels.ts'

// 同一粒随机种子保持窗口缩放时街景稳定。
export function street(canvas: HTMLCanvasElement) {
  const W = 520,
    H = 320
  const { box: b, oval: o, poly: p } = pixels(canvas, W, H)
  let seed = 7
  const rnd = (n: number) => {
    seed = (seed * 16807) % 2147483647
    return Math.floor((seed / 2147483647) * n)
  }
  const sky = ['#89d6f4', '#94dcfa', '#9edff9', '#abe5fa', '#baeafb', '#c6ecfb', '#d3f2fc', '#e2f6fa']
  sky.forEach((color, i) => b(color, 0, i * 25, W, i === 7 ? 145 : 25))
  function line(c: string, x: number, y: number, X: number, Y: number, w = 1) {
    const n = Math.max(Math.abs(X - x), Math.abs(Y - y))
    for (let i = 0; i <= n; i++)
      b(c, Math.round(x + ((X - x) * i) / n), Math.round(y + ((Y - y) * i) / n), w, w)
  }
  for (const [x, y, size] of [
    [1, 65, 30],
    [154, 49, 16],
    [74, 24, 6],
    [410, 83, 33],
    [510, 29, 12],
    [46, 137, 29],
    [347, 119, 30],
    [454, 138, 16],
  ]) {
    for (let j = 0; j < 14; j++) {
      const h = 3 + rnd(size),
        cx = x + rnd(4 * size) - size * 2
      o('#ddf3ff', cx, y - h, h + 5, h)
      o('#fffdf3', cx - 3, y - h - 4, h + 3, h - 2)
      b('#f8fffd', cx - 8, y + rnd(6), rnd(40), 1 + rnd(3))
    }
  }
  for (const [x, y] of [
    [85, 47],
    [96, 42],
    [102, 49],
    [390, 35],
  ]) {
    b('#5285ac', x, y, 2)
    b('#5285ac', x + 2, y + 1, 2)
    b('#5285ac', x + 4, y, 2)
  }
  for (let i = 0; i < 2; i++) {
    for (let x = -4; x < W;) {
      const w = 9 + rnd(21),
        y = 133 + i * 46 + rnd(55)
      const c = i ? '#94b4d3' : '#b2d4e7'
      b(c, x, y, w, 110)
      b(c, x + 4, y - 4, 5, 5)
      b(c, x + 7, y - 11, 1, 10)
      b(i ? '#c3ddec' : '#d3ebf3', x, y, w - 6, 99)
      for (let Y = y + 4; Y < 217; Y += 6) for (let X = x + 2; X < x + w - 7; X += 4) b(c, X, Y, 2, 3)
      x += w + 2
    }
  }
  // 东京塔钢架
  const t = 73,
    red = '#e7695b',
    sun = '#ff9574',
    white = '#fff9ed'
  for (let i = 0; i < 14; i++) b(i % 2 ? white : red, t - 1, 51 + i * 4, 3, 4)
  b(red, t, 46, 1, 9)
  b(red, t - 2, 69, 5, 3)
  b('#af6264', t - 5, 88, 11, 6)
  b(white, t - 5, 88, 11, 2)
  for (let i = 0; i < 12; i++) {
    const y = 94 + 8 * i,
      a = 3 + Math.floor((i * i) / 5),
      d = 3 + Math.floor((i + 1) ** 2 / 5)
    const c = [2, 3, 6, 7].includes(i) ? white : red
    line(c, t - a, y, t + d, y + 8)
    line(c, t + a, y, t - d, y + 8)
    b(c, t - a, y, 2 * a, 1)
    for (const side of [-1, 1]) {
      line(c, t + a * side - 1, y, t + d * side - 1, y + 8, 3)
      line(c === red ? sun : white, t + a * side - 1, y, t + d * side - 1, y + 8)
    }
  }
  b('#a85454', t - 13, 133, 27, 9)
  b(red, t - 14, 132, 29, 4)
  b(white, t - 13, 135, 27)
  for (let i = 0; i < 6; i++) b('#7b7080', t - 11 + 4 * i, 137, 3, 3)
  function house(x: number, y: number, w: number) {
    b('#e4bda8', x, y, w, 85)
    b('#fff3d5', x + 4, y, w - 14, 85)
    for (let i = x + 7; i < x + w - 14; i += 17) {
      b('#9e8390', i, y + 9, 13, 22)
      b('#587fa2', i + 1, y + 10, 11, 18)
      b('#b6e6ed', i + 2, y + 11, 9, 12)
      b(white, i + 6, y + 10, 1, 18)
      b('#ab9393', i - 1, y + 28, 15, 2)
    }
    p('#526587', x - 6, y + 3, x + 5, y - 13, x + w - 5, y - 13, x + w + 6, y + 3)
    for (let k = 1; k < 13; k += 3) b('#7398b0', x + 4 - k, y - 13 + k, w - 8 + 2 * k, 2)
    b('#445574', x - 6, y + 2, w + 12, 3)
  }
  house(62, 211, 66)
  house(9, 189, 58)
  house(383, 199, 47)
  house(427, 174, 67)
  house(470, 202, 70)
  for (let x = 0; x < W; x += 11) {
    const y = 229 - rnd(13)
    o('#628f8f', x, y, 12)
    o('#83b67e', x - 3, y - 4, 9)
    o('#b4d681', x - 4, y - 7, 6)
  }
  // 列车、轨道、路边护栏
  b('#68718a', 0, 263, W, 18)
  for (let x = -40; x < W; x += 105) {
    b('#52617b', x, 222, 103, 41)
    b('#e1dfda', x + 2, 223, 99, 38)
    b('#fff8df', x + 2, 225, 99, 26)
    b('#f8b24e', x + 2, 229, 99, 2)
    b('#f19247', x + 2, 249, 99, 5)
    for (let i = 5; i < 96; i += 16) {
      b('#66708a', x + i, 232, 13, 15)
      b('#81c3da', x + i + 1, 233, 11, 11)
      p('#beedeb', x + i + 1, 233, x + i + 9, 233, x + i + 1, 241)
      if (i % 32 === 5) {
        b('#727993', x + i + 6, 231, 1, 30)
        b('#727993', x + i - 1, 231, 1, 30)
        b('#727993', x + i + 13, 231, 1, 30)
      }
    }
  }
  b('#8093a6', 0, 269, W, 30)
  b('#f9dcb8', 0, 292, W, 28)
  for (let x = 1; x < W; x += 20) {
    b('#657792', x, 269, 3, 22)
    b('#fff7dd', x, 269, 2, 21)
  }
  for (const y of [269, 282]) {
    b('#657792', 0, y, W, 4)
    b('#fffbef', 0, y, W, 2)
  }
  // 电线有垂度
  for (const [x, y] of [
    [453, 37],
    [408, 127],
    [108, 146],
  ]) {
    b('#586380', x, y, 5, 250)
    b('#9b8b92', x, y, 2, 250)
    for (let j = 0; j < 2; j++) {
      b('#55667d', x - 14, y + 7 + j * 16, 34, 2)
      for (const dx of [-12, -7, 10, 16]) b('#55667d', x + dx, y + 3 + j * 16, 2, 5)
    }
    b('#536481', x + 6, y + 30, 8, 18)
    b('#8c97ac', x + 7, y + 31, 5, 14)
    for (const k of [0, 6, 17, 27]) {
      for (let i = -154; i < 155; i++) {
        const v = Math.abs(i) / 155
        b('#5e6784', x + i, y + k + Math.round(59 * v - 41 * v * v - i * 0.13))
      }
    }
  }
  function foliage(x: number, y: number, s: number, palette: string[]) {
    for (let i = 0; i < 38; i++) {
      const X = x + rnd(s * 2) - s,
        Y = (y + rnd(s) - s / 2) | 0,
        radius = 4 + rnd(12)
      o(palette[0], X, Y, radius)
      o(palette[1], X - 2, Y - 4, radius - 2)
      o(palette[2], X - 3, Y - 7, radius - 3)
      for (let j = 0; j < 26; j++)
        b(palette[rnd(4)], X - 12 + rnd(24), Y - 16 + rnd(20), 1 + rnd(4), 1 + rnd(3))
    }
  }
  for (const [x, d] of [
    [10, 1],
    [511, -1],
  ]) {
    line('#694b62', x, 302, x - d * 9, 142, 10)
    line('#694b62', x, 213, x + d * 37, 146, 6)
    line('#694b62', x, 177, x + d * 61, 140, 4)
    const pink = ['#c17393', '#f694ae', '#ffbed0', '#ffeddf']
    foliage(x, 116, 46, pink)
    foliage(x + 43 * d, 151, 26, pink)
    foliage(x, 165, 34, pink)
    for (let i = 0; i < 95; i++) b(pink[1 + rnd(3)], x + d * rnd(134), 70 + rnd(220), 1 + rnd(3), 2)
    foliage(x, 294, 48, ['#3e7673', '#5c9c73', '#99ce71', '#d2e77c'])
    foliage(x + d * 65, 329, 50, ['#407f77', '#72ac65', '#a3cb72', '#f7e987'])
  }
}
