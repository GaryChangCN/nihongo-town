import { pixels } from './pixels.ts'

export function customer(canvas: HTMLCanvasElement, n: number, expression: string) {
  const { box: b, rect: r, poly: p, oval: o } = pixels(canvas, 66, 56)
  const ink = '#43292e',
    white = '#fff9e6',
    shadow = '#f0c8a4',
    pink = '#ff9987'
  const [fur, shade, scarf] = [
    ['#ffaf48', '#e67832', '#e94136'],
    ['#aba1ad', '#776a7e', '#4f9edf'],
    ['#cd8963', '#995f49', '#1fab83'],
    ['#ffdc8b', '#ea9e40', '#ed7249'],
    ['#858699', '#525467', '#ea5071'],
  ][n % 5]
  o(ink, 33, 56, 21, 20)
  o(fur, 33, 56, 19, 18)
  o(white, 33, 58, 13, 13)
  r(ink, 14, 39, 38, 10, 3)
  r(scarf, 16, 41, 34, 6, 2)
  for (const side of [0, 1]) {
    const x = (i: number) => (side ? 66 - i : i)
    p(ink, x(6), 23, x(9), 3, x(11), 1, x(15), 1, x(29), 12, x(24), 23)
    p(fur, x(8), 23, x(11), 4, x(14), 3, x(28), 14, x(23), 21)
    p(pink, x(11), 19, x(13), 7, x(22), 15)
  }
  o(ink, 33, 26, 28, 19)
  o(fur, 33, 26, 26, 17)
  b(fur, 9, 15, 6, 6)
  b(fur, 51, 15, 6, 6)
  for (const x of [23, 31, 39]) r(shade, x, x === 31 ? 9 : 11, 4, 6, 1)
  o(shadow, 33, 34, 23, 9)
  o(white, 33, 33, 23, 9)
  o(white, 33, 29, 10, 9)
  o(white, 33, 25, 6, 8)
  for (const x of [20, 46]) {
    o(pink, x + (x < 33 ? -3 : 3), 31, 4, 2)
    if (expression === 'correct') {
      b(ink, x - 2, 22, 5, 2)
      b(ink, x - 4, 24, 2, 3)
      b(ink, x + 3, 24, 2, 3)
    } else if (expression === 'blink') b(ink, x - 3, 25, 7, 2)
    else {
      r(ink, x - 3, 20, 7, 9, 2)
      b('#fff', x - 2, 21, 3, 3)
      b('#a46e49', x, 26, 2)
      if (expression === 'wrong') b(ink, x - 2, 16, 5, 2)
    }
  }
  r(ink, 31, 27, 5, 3)
  b(ink, 32, 29, 2, 3)
  if (expression === 'wrong') o(ink, 33, 34, 2, 2)
  else {
    o(ink, 33, 34, 4, 4)
    o('#f88075', 33, 35, 2, 2)
    for (const x of [28, 34]) {
      b(ink, x, 32, 5, 2)
      b(ink, x === 28 ? 27 : 38, 30, 2, 3)
    }
  }
  for (const x of [2, 55]) {
    b(ink, x, 28, 9, 2)
    b(ink, x + 2, 34, 6, 2)
  }
  o(ink, 33, 49, 5)
  o('#ffb334', 33, 49, 3)
  b('#fff785', 31, 47, 4, 2)
  b(ink, 32, 50, 3, 2)
  for (const x of [14, 52]) {
    o(ink, x, 54, 8, 6)
    o(white, x, 54, 6, 4)
    b(shadow, x - 2, 53, 1, 3)
    b(shadow, x + 2, 53, 1, 3)
  }
}

export function interior(canvas: HTMLCanvasElement) {
  const { box: b, rect: r, poly: p } = pixels(canvas, 300, 84)
  b('#ccebe7', 0, 0, 300, 84)
  for (let x = 0; x < 300; x += 45) {
    b('#92cec7', x, 0, 3, 84)
    b('#f4ffe4', x + 3, 0, 2, 84)
    p('#e0f8ed', x + 7, 28, x + 27, 0, x + 37, 0, x + 7, 42)
  }
  for (const base of [-18, 100, 233]) {
    b('#6fa7a1', base, 17, 79, 67)
    b('#ffe9bc', base + 2, 19, 75, 64)
    for (let y = 22; y < 88; y += 20) {
      b('#d1ad8b', base + 2, y + 15, 75, 2)
      for (let i = 0; i < 8; i++) {
        const color = ['#faa78a', '#9ad0ae', '#8fbdcc', '#efbd58'][Math.floor(i / 2 + y / 20) % 4],
          x = base + 5 + 9 * i
        r(color, x, y + 3, 7, 12)
        b(color, x + 2, y, 3, 4)
        b('#fff1cc', x + 1, y + 6, 5, 5)
      }
    }
  }
  b('#fff2cd50', 0, 0, 300, 84)
}
