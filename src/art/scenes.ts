import { pixels } from './pixels.ts'
import { clockFace, current, lanterns, pathFor, type GameRun } from '../core/play.ts'
import { stampSprite, tokens, ink, palette, milk, shadow, gold, red, teal } from './toys.ts'
export const spots = [
  [36, 35],
  [84, 80],
  [131, 73],
  [154, 35],
]
export const floats = [
  [19, 42],
  [54, 26],
  [89, 45],
  [124, 25],
  [160, 42],
]
export const lamps = [
  [37, 48],
  [90, 58],
  [143, 48],
]
export function scene(canvas: HTMLCanvasElement, i: number, r: GameRun, tmp: HTMLCanvasElement) {
  const { box: b, rect: rect, oval: o, poly: p } = pixels(canvas, 180, 100)
  const ctx = canvas.getContext('2d')!
  const a = r.actions,
    q = current(i, r)
  const sprite = (id: string, x: number, y: number, n: number, h = n) =>
    stampSprite(canvas, id, x, y, n, h, tmp)
  const frame = (x: number, y: number, w: number, h: number, c: string, rad = 2) => {
    rect(ink, x, y, w, h, rad)
    rect(c, x + 2, y + 2, w - 4, h - 4, Math.max(0, rad - 1))
  }
  const line = (x: number, y: number, u: number, v: number, c: string, w = 1) => {
    const steps = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let k = 0; k <= steps; k++)
      b(c, Math.round(x + ((u - x) * k) / steps), Math.round(y + ((v - y) * k) / steps), w, w)
  }
  function tree(x: number, y: number, c: string) {
    b(ink, x - 2, y, 5, 17)
    b(shadow, x - 1, y, 2, 16)
    for (const [dx, dy] of [
      [-5, 1],
      [5, 1],
      [0, -5],
    ]) {
      o(ink, x + dx, y + dy, 8)
      o(c, x + dx, y + dy, 7)
      o('#ffffff62', x + dx - 2, y + dy - 3, 3, 2)
    }
  }
  function sky() {
    b('#8bd4ef', 0, 0, 180, 100)
    b('#abe7ff', 0, 32, 180, 30)
    for (const [x, y] of [
      [10, 16],
      [94, 9],
      [160, 14],
      [40, 45],
      [136, 51],
    ]) {
      rect('#fffdf0', x - 16, y, 34, 5)
      o('#fffdf0', x - 4, y, 8)
      o('#fffdf0', x + 5, y, 6)
    }
    for (let x = 0; x < 190; x += 10) {
      const h = 7 + (x % 15)
      b('#82b6c8', x, 75 - h, 9, h)
      b('#ffefbc', x + 2, 77 - h, 2, 3)
    }
    b('#83bf72', 0, 73, 180, 27)
    b('#bfe583', 0, 76, 180, 5)
    for (const x of [12, 48, 143, 169]) tree(x, 65, '#ff9ab3')
    for (let x = 0; x < 180; x += 8) b(x % 3 ? milk : '#fe92ac', x, 83 + (x % 15), 2, 1)
  }
  function wood() {
    b('#ffdc96', 0, 0, 180, 100)
    for (let y = 1; y < 100; y += 16) {
      b('#e7a568', 0, y, 180, 2)
      b('#ffeebb', 0, y + 2, 180)
      for (let x = y % 23; x < 180; x += 36) {
        b('#e9b574', x, y + 9, 16)
        b('#d59a63', x + 9, y + 5, 3)
      }
    }
  }
  function windowPane(x: number, y: number) {
    frame(x, y, 36, 37, '#81cfe8')
    b(milk, x + 2, y + 12, 32, 2)
    b(milk, x + 17, y + 2, 2, 32)
    b('#a2d17a', x + 2, y + 28, 32, 7)
    p('#ffffff77', x + 2, y + 21, x + 18, y + 2, x + 23, y + 2, x + 2, y + 28)
    b(shadow, x - 2, y + 37, 40, 3)
  }
  switch (i) {
    case 0:
      sky()
      for (const [x, y] of floats) {
        line(x, y + 15, 90, 88, '#734457')
      }
      sprite('cat0', 70, 67, 40, 34)
      for (const [k, [x, y]] of floats.entries()) {
        const lit = a.includes(k)
        o(ink, x, y, 16, 19)
        o(palette[k], x, y, 14, 17)
        o(lit ? '#fffcc9' : '#fff6e5cd', x, y - 1, 11, 13)
        b('#fff', x - 8, y - 12, 6, 2)
        b('#fff', x - 10, y - 10, 2, 4)
        p(ink, x, y + 17, x - 4, y + 23, x + 4, y + 23)
        if (lit) {
          b(milk, x + 10, y - 17, 7, 2)
          b(milk, x + 13, y - 20, 2, 8)
        }
      }
      break
    case 1:
      wood()
      frame(17, 6, 146, 88, teal, 6)
      frame(25, 13, 130, 34, '#253949', 4)
      for (let x = 33; x < 150; x += 5) b('#ffffff17', x, 16, 1, 28)
      frame(49, 72, 82, 13, '#2c3742')
      frame(56, 50, 68, r.phase === 'solved' ? 44 : 29, milk)
      b('#f67555', 58, 53, 64, 6)
      sprite('cat1', 63, 61, 18, 15)
      b(teal, 85, 64, 28, 3)
      b(shadow, 85, 71, 23, 2)
      if (r.phase === 'solved') {
        b(teal, 64, 81, 48, 2)
        b(teal, 64, 86, 35, 2)
      } else b('#2c3742', 51, 78, 78, 5)
      for (const x of [33, 143]) o(gold, x, 65, 5)
      break
    case 2:
      b('#b9ded0', 0, 0, 180, 100)
      for (let x = 0; x < 180; x += 14) b('#ffffff44', x, 0, 3, 69)
      b('#fae3ab', 0, 57, 180, 43)
      b('#b56e49', 0, 54, 180, 4)
      for (let y = 65; y < 100; y += 11) b('#e9b678', 0, y, 180)
      windowPane(6, 3)
      frame(55, 4, 27, 25, milk)
      sprite('cat2', 58, 9, 21, 18)
      // 桌、椅、敞开的包和床，四个落点与画面重合。
      for (const x of [10, 56]) frame(x, 51, 7, 37, shadow)
      frame(4, 46, 63, 10, '#e89552')
      frame(66, 34, 36, 30, '#ee9e57', 4)
      b('#fff4c8', 70, 38, 28, 13)
      frame(62, 58, 44, 9, shadow)
      for (const x of [66, 97]) b(ink, x, 66, 4, 23)
      frame(99, 16, 35, 16, shadow)
      frame(95, 28, 43, 22, milk)
      frame(93, 34, 44, 17, '#fc9086')
      b(milk, 106, 36, 3, 13)
      b(ink, 97, 50, 4, 5)
      frame(111, 58, 39, 34, teal, 6)
      frame(116, 61, 29, 17, '#375263')
      b(gold, 127, 82, 7, 4)
      for (const [k, [x, y]] of spots.entries()) {
        o('#73514b44', x, y + 8, 14, 4)
        const choice = a.indexOf(k)
        if (choice < 0) {
          o('#ffffffac', x, y, 11, 10)
          o('#fffff198', x, y, 8)
        } else sprite(tokens[2][Number(q.prop![choice])], x - 13, y - 15, 25)
      }
      break
    case 3:
    case 9:
      if (i === 9) {
        sky()
        for (let x = 5; x < 180; x += 10) {
          b('#558e47', x, 86 + (x % 11), 2, 5)
          b('#f99467', x - 1, 84 + (x % 11), 4, 3)
        }
      } else {
        wood()
        for (let x = 0; x < 180; x += 16) {
          b('#ec654963', x, 0, 8, 100)
          b('#ff715245', 0, x, 180, 8)
        }
      }
      o('#58343755', 90, 83, 70, 12)
      if (i === 9) {
        frame(65, 3, 50, 38, '#cd7643', 7)
        rect('#accf87', 72, 10, 36, 19)
        frame(20, 17, 140, 76, '#ca6e39', 9)
      } else frame(16, 10, 148, 80, '#9b4140', 9)
      for (const x of [26, 93]) {
        frame(x, i === 3 ? 18 : 24, 61, 60, i === 3 ? '#fff4d7' : '#ffe3a1', 5)
        if (i === 3) for (let u = x + 4; u < x + 55; u += 6) b('#ffcc8e', u, 21, 3, 2)
      }
      for (const [j, n] of a.entries()) sprite(tokens[i][n], 31 + 67 * j, i === 3 ? 22 : 28, 51)
      if (i === 3) {
        b(ink, 42, 92, 101, 2)
        b(red, 40, 95, 104, 2)
      } else {
        b('#db8e41', 30, 81, 120, 7)
        for (const x of [43, 125]) frame(x, 75, 12, 14, gold)
      }
      break
    case 4:
      b('#c2e6dd', 0, 0, 180, 100)
      windowPane(6, 7)
      windowPane(138, 7)
      b(shadow, 0, 84, 180, 16)
      sprite('cat4', 128, 54, 38, 32)
      sprite('book', 6, 60, 29)
      for (const x of [59, 121]) {
        o(ink, x, 20, 16, 13)
        o(red, x, 20, 14, 11)
        b(ink, x - 3, 79, 7, 16)
      }
      o(ink, 90, 50, 43)
      o('#fa7c52', 90, 50, 41)
      o(ink, 90, 50, 37)
      o(milk, 90, 50, 35)
      for (let j = 0; j < 60; j++) {
        const angle = (Math.PI * j) / 30
        b(
          j % 5 ? shadow : ink,
          Math.round(90 + Math.sin(angle) * 32),
          Math.round(50 - Math.cos(angle) * 32),
          j % 5 ? 1 : 2,
          j % 5 ? 1 : 2,
        )
      }
      const t = clockFace(a)
      for (const [angle, h, c] of [
        [(Math.PI * t) / 12, 18, ink],
        [Math.PI * t, 26, red],
      ] as const)
        line(89, 49, Math.round(89 + h * Math.sin(angle)), Math.round(49 - h * Math.cos(angle)), c, 3)
      o(ink, 90, 50, 4)
      o(gold, 90, 50, 2)
      break
    case 6:
      wood()
      frame(5, 6, 170, 87, '#349984', 6)
      frame(16, 33, 148, 53, '#dcf5ca', 6)
      sprite('umbrella', 18, 3, 32)
      for (let k = 0; k < a.length; k++) {
        const x = 36 + (k % 5) * 27,
          y = k < 5 ? 48 : 70
        if (a[k] === 3) {
          frame(x - 13, y - 9, 26, 18, '#9ecee5')
          o('#668ab3', x, y, 6)
        } else {
          o(ink, x, y, 11)
          o(['#bdd2d9', '#e6eff4', gold][a[k]], x, y, 9)
          o('#ffffff77', x, y, 7)
        }
      }
      break
    case 7: {
      b('#97ce8b', 0, 0, 180, 100)
      for (let x = 0; x < 180; x += 6) b('#b9df91', x, (x * 7) % 99, 3, 2)
      for (let x = 18; x < 180; x += 36) b('#fce5b4', x - 6, 4, 13, 92)
      for (let y = 14; y < 100; y += 24) b('#fce5b4', 7, y - 6, 167, 13)
      for (let x = 36; x < 180; x += 36)
        for (let y = 26; y < 90; y += 24) {
          if ((x + y) % 5) {
            frame(x - 9, y - 6, 18, 13, '#fff0b6')
            p(ink, x - 12, y - 3, x, y - 12, x + 12, y - 3)
            p(y === 26 ? teal : red, x - 9, y - 4, x, y - 10, x + 9, y - 4)
            b(shadow, x - 2, y, 4, 6)
          } else {
            o(teal, x, y, 7)
            o('#ffb0b9', x - 2, y - 2, 6)
          }
        }
      const path = pathFor(a)
      path.forEach(({ x, y }, j) => {
        if (j) {
          line(90 + path[j - 1].x * 36, 86 - path[j - 1].y * 24, 90 + x * 36, 86 - y * 24, '#f3844c', 3)
        }
      })
      const end = path.at(-1)!
      sprite('train', 78, 76, 25)
      const x = 90 + end.x * 36,
        y = 86 - end.y * 24
      sprite('cat0', x - 11, y - 9, 22, 19)
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate((Math.PI * end.dir) / 2)
      p(milk, 0, -17, -8, -8, 8, -8)
      p('#ce3935', 0, -15, -5, -9, 5, -9)
      ctx.restore()
      break
    }
    case 8:
      b('#b1e0d1', 0, 0, 180, 100)
      for (let x = 6; x < 180; x += 42) windowPane(x, 3)
      for (let x = 0; x < 180; x += 18) {
        b(x % 36 ? milk : '#f67d6a', x, 0, 18, 10)
        o(x % 36 ? milk : '#f67d6a', x + 9, 10, 9, 5)
      }
      b('#b66d43', 0, 43, 180, 57)
      b('#fdd795', 0, 46, 180, 54)
      for (const x of [12, 62, 112]) {
        o('#af6a46', x + 27, 75, 23, 8)
        o(milk, x + 27, 73, 22, 7)
      }
      a.filter((n) => n < 3).forEach((k, j) => sprite(tokens[8][k], 18 + j * 50, 34, 44))
      if (a.includes(4)) sprite('paper', 148, 18, 31)
      if (a.includes(3)) sprite('table', 148, 18, 31)
      break
    case 10:
      wood()
      for (let y = 6; y < 92; y += 12) for (let x = 6; x < 175; x += 15) rect('#c57c4f', x, y, 7, 2)
      frame(12, 7, 156, 86, milk, 4)
      for (let x = 16; x < 161; x += 10) {
        b(x % 20 === 6 ? red : '#458bae', x, 11, 6, 3)
        b(x % 20 === 6 ? red : '#458bae', x, 86, 6, 3)
      }
      b(shadow, 93, 17, 1, 64)
      for (let y = 56; y < 84; y += 10) b(shadow, 21, y, 62, 1)
      frame(102, 19, 55, 57, '#e6f2dc', 3)
      for (let x = 104; x < 156; x += 6) {
        b(milk, x, 20, 3, 3)
        b(milk, x, 72, 3, 3)
      }
      for (const n of a) if (n >= 6) sprite(tokens[10][n], 109, 27, 41)
      break
    case 11:
      b('#253354', 0, 0, 180, 100)
      for (let x = 1; x < 180; x += 3) b(x % 2 ? '#fff6b9' : '#9595c3', x, (x * 29) % 84, 1)
      o(milk, 149, 12, 8)
      o('#253354', 145, 10, 7)
      for (let x = 0; x < 180; x += 12) {
        b('#191f3c', x, 82 - (x % 17), 11, 35)
        b(gold, x + 4, 85 - (x % 17), 2, 3)
      }
      line(0, 9, 90, 26, ink, 3)
      line(90, 26, 180, 9, ink, 3)
      for (const [j, [x, y]] of lamps.entries()) {
        const color = palette[lanterns(a).lamps[j]]
        if (color) o(color + '55', x, y, 27, 34)
        b(ink, x - 2, y - 34, 5, 70)
        b(gold, x - 1, y + 28, 3, 9)
        frame(x - 11, y - 28, 22, 56, '#815051')
        frame(x - 19, y - 23, 38, 46, color ?? '#817790', 9)
        for (let z = -15; z <= 16; z += 6) b('#532c493f', x - 17, y + z, 34, 2)
        b('#ffffff88', x - 13, y - 16, 3, 27)
      }
      break
  }
}
