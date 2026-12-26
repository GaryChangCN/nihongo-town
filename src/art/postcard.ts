import { pixels } from './pixels.ts'

// 每一站的明信片都从同一条街取景，房屋、招牌与时间随旅程改变。
export function postcard(canvas: HTMLCanvasElement, i: number) {
  const { box: b, rect: r, oval: o, poly: p } = pixels(canvas, 180, 58)
  const dusk = [2, 6, 10, 11].includes(i),
    night = i === 11
  const sky = night ? '#435375' : dusk ? '#ffc19e' : '#91dcf3'
  const ink = '#563839',
    trim = ['#de6250', '#278f90', '#6581a9', '#dd7356'][i % 4]
  b(sky, 0, 0, 180, 58)
  o('#ffec9c', 142, 13, 9)
  for (const [x, y] of [
    [11, 11],
    [54, 6],
    [114, 17],
    [168, 6],
  ]) {
    if (night) {
      b('#fff9bb', x, y, 1, 5)
      b('#fff9bb', x - 2, y + 2, 5, 1)
      continue
    }
    r('#fff7dc', x - 10, y, 20, 3)
    r('#fff7dc', x - 5, y - 2, 8, 4)
  }
  for (let x = 1; x < 180; x += 9) {
    const h = 10 + (x % 13)
    b(dusk ? '#d18a88' : '#90bccc', x, 43 - h, 8, h)
    for (let y = 45 - h; y < 40; y += 4) b('#fff3ab', x + 2, y, 2, 2)
  }
  b('#85b671', 0, 38, 180, 15)
  b('#e6c799', 0, 51, 180, 7)
  b('#fff1c3', 0, 52, 180)
  for (const x of [9, 51, 124, 170]) {
    b('#895448', x, 27, 3, 24)
    for (const [dx, dy] of [
      [0, -6],
      [-5, 0],
      [6, 1],
    ]) {
      o('#b86775', x + dx, 27 + dy, 9, 8)
      o('#fa99a6', x + dx, 25 + dy, 9, 7)
      o('#ffced2', x + dx, 23 + dy, 6, 4)
    }
  }
  if (i === 7) {
    for (let x = 71; x < 168; x += 32) {
      r(ink, x, 25, 32, 23, 2)
      r('#fff6de', x + 1, 26, 30, 20)
      for (const dx of [3, 13, 22]) b('#54899c', x + dx, 29, 7, 9)
      b('#23857a', x + 1, 40, 30, 3)
    }
    b(ink, 66, 48, 114, 3)
  } else {
    const x = 88 + (i % 3) * 3
    b(ink, x, 22, 44, 29)
    b('#ffeabe', x + 2, 23, 40, 27)
    p(ink, x - 5, 22, x + 3, 12, x + 41, 12, x + 49, 22)
    p(trim, x - 2, 21, x + 4, 13, x + 40, 13, x + 46, 21)
    b(ink, x - 5, 21, 54, 2)
    for (const dx of [4, 30]) {
      b(ink, x + dx, 31, 10, 12)
      b(night ? '#ffde7a' : '#8ecee2', x + dx + 1, 32, 8, 10)
      b(ink, x + dx + 5, 32, 1, 10)
      b(ink, x + dx, 37, 9)
    }
    b(ink, x + 16, 30, 12, 21)
    b('#a86a51', x + 17, 31, 10, 19)
    b('#ffcf6f', x + 24, 41, 2, 2)
    if ([3, 5, 6, 8].includes(i))
      for (let j = 0; j < 12; j++) r(j % 2 ? '#fff6d5' : trim, x - 2 + j * 4, 24, 4, 6)
    else {
      r(ink, x + 13, 23, 18, 6)
      b('#ffda77', x + 14, 24, 16, 4)
    }
    if (i === 4 || i === 10) {
      b(ink, x + 33, 6, 6, 7)
      b('#b9664d', x + 34, 7, 4, 6)
    }
  }
  if (night) {
    for (let x = 0; x < 180; x++) b(ink, x, Math.floor(4 + 5 * Math.sin(x / 50)), 1)
    for (let x = 7; x < 180; x += 11) {
      const y = Math.floor(9 + 5 * Math.sin(x / 50))
      r(ink, x - 3, y - 4, 7, 10)
      r(x % 2 ? '#ff7756' : '#ffd069', x - 3, y - 3, 7, 8)
      b('#fff6bf', x - 1, y - 2, 2, 5)
    }
  }
  for (let x = 0; x < 180; x += 7) b(x % 2 ? '#fc96aa' : '#fff2d0', x, 54 + (x % 4), 2)
}
