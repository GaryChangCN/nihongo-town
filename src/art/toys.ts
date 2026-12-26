import { goods } from './goods.ts'
import { customer } from './customer.ts'
import { pixels } from './pixels.ts'

export const tokens = [
  ['balloon'],
  ['pass'],
  ['key', 'book', 'phone'],
  ['rice', 'bread', 'apple', 'egg', 'fish', 'milk'],
  ['clock'],
  ['rice'],
  ['coin'],
  ['train'],
  ['cup', 'redtea', 'glass', 'table', 'paper'],
  ['umbrella', 'scarf', 'hat', 'camera', 'headset', 'ball'],
  ['post', 'post', 'post', 'post', 'post', 'post', 'movie', 'garden', 'spring'],
  ['lamp', 'blue', 'white'],
]
export const icons = [
  'balloon',
  'pass',
  'key',
  'egg',
  'clock',
  'rice',
  'coin',
  'train',
  'cup',
  'umbrella',
  'post',
  'lamp',
]
export const palette = ['#fc594b', '#4294f1', '#fff7de', '#ffb82f', '#a883ee']
export const ink = '#4c2f37',
  milk = '#fff6d8',
  shadow = '#d89b68',
  teal = '#239684',
  red = '#e3453b',
  gold = '#ffbf37'
export function toy(canvas: HTMLCanvasElement, id: string) {
  if (id === 'rice' || id === 'milk' || id === 'bread' || id === 'apple') {
    goods(canvas, id)
    return
  }
  const { box: b, rect: r, oval: o, poly: p } = pixels(canvas, 32)
  const frame = (x: number, y: number, w: number, h: number, c: string, rad = 2) => {
    r(ink, x, y, w, h, rad)
    r(c, x + 2, y + 2, w - 4, h - 4, Math.max(0, rad - 1))
  }
  const disk = (x: number, y: number, d: number, c: string) => {
    o(ink, x, y, d)
    o(c, x, y, d - 2)
  }
  switch (id) {
    case 'balloon':
      for (const [x, y, c] of [
        [9, 14, teal],
        [23, 13, gold],
        [16, 9, red],
      ] as const) {
        p(ink, x, y + 7, 16, 29, 17, 29, x + 1, y + 7)
        o(ink, x, y, 8, 9)
        o(c, x, y, 6, 7)
        b(milk, x - 3, y - 4, 3, 2)
        b(ink, x - 1, y + 8, 3, 2)
      }
      break
    case 'pass':
      frame(1, 5, 30, 23, milk)
      b(teal, 3, 7, 26, 4)
      b('#92d2ef', 5, 13, 9, 10)
      o(ink, 9, 17, 3)
      o('#ef9654', 9, 17, 2)
      b(ink, 17, 14, 9, 2)
      b(shadow, 17, 18, 7, 2)
      b(red, 22, 22, 5, 2)
      break
    case 'key':
      disk(10, 10, 9, gold)
      disk(9, 9, 4, milk)
      p(ink, 16, 12, 31, 26, 26, 31, 22, 30, 22, 26, 18, 26, 18, 22, 11, 16)
      p(gold, 15, 14, 28, 26, 25, 29, 23, 24, 20, 24, 20, 21, 13, 16)
      b(milk, 6, 4, 5)
      break
    case 'phone':
      frame(7, 1, 18, 30, teal)
      b('#b8ebff', 10, 5, 12, 19)
      b(milk, 14, 26, 4, 2)
      p('#fff', 10, 13, 18, 5, 21, 5, 10, 17)
      break
    case 'book':
      frame(4, 3, 24, 27, red)
      b(ink, 9, 4, 2, 23)
      b(milk, 14, 9, 10, 5)
      b(milk, 7, 24, 19, 4)
      b(shadow, 9, 25, 17)
      break
    case 'egg':
      o(ink, 16, 17, 15, 12)
      o(milk, 16, 17, 13, 10)
      o('#fff', 17, 15, 12, 9)
      o('#ed8e30', 16, 16, 7)
      o(gold, 16, 15, 6)
      b(milk, 13, 12, 4, 2)
      break
    case 'fish':
      p(ink, 16, 13, 30, 7, 30, 25, 16, 19)
      p('#fa9962', 19, 14, 28, 10, 28, 22, 19, 18)
      o(ink, 13, 16, 12, 9)
      o('#67bad1', 13, 16, 10, 7)
      o('#baf4e6', 11, 19, 8, 3)
      b(ink, 7, 14, 3, 3)
      b(ink, 13, 12, 2, 6)
      b(milk, 17, 12, 3, 2)
      break
    case 'clock':
      disk(8, 7, 6, red)
      disk(24, 7, 6, red)
      b(ink, 7, 24, 4, 7)
      b(ink, 21, 24, 4, 7)
      disk(16, 17, 13, red)
      disk(16, 17, 10, milk)
      b(ink, 15, 10, 2, 8)
      b(red, 15, 16, 6, 2)
      break
    case 'coin':
      disk(16, 16, 14, gold)
      o('#e98a28', 16, 16, 10)
      o('#ffdb65', 16, 17, 9)
      b(ink, 11, 11, 3, 3)
      b(ink, 18, 11, 3, 3)
      b(ink, 13, 14, 6, 2)
      b(ink, 15, 16, 2, 7)
      b(ink, 11, 17, 10)
      b(ink, 11, 20, 10)
      b(milk, 8, 6, 6, 2)
      break
    case 'train':
      frame(4, 2, 24, 25, '#e5e8d8', 4)
      b('#427b93', 7, 7, 18, 9)
      b(milk, 15, 7, 2, 9)
      b(teal, 6, 17, 20, 4)
      b(gold, 8, 21, 4, 3)
      b(gold, 20, 21, 4, 3)
      b(ink, 7, 27, 4, 4)
      b(ink, 21, 27, 4, 4)
      b(ink, 1, 29, 30, 2)
      break
    case 'cup':
    case 'redtea':
      frame(20, 11, 11, 12, milk)
      b(ink, 22, 14, 5, 5)
      o(ink, 14, 26, 13, 3)
      o('#cbdccd', 14, 25, 11, 2)
      frame(3, 9, 21, 17, milk, 4)
      o(ink, 13, 10, 10, 3)
      o(id === 'cup' ? '#8e4930' : '#f59d32', 13, 10, 8, 2)
      b(shadow, 6, 16, 2, 6)
      b(ink, 10, 2, 2, 4)
      b(ink, 16, 1, 2, 4)
      break
    case 'glass':
      p(ink, 4, 3, 28, 3, 24, 30, 8, 30)
      p(milk, 6, 5, 26, 5, 22, 28, 10, 28)
      p('#6cccf5', 8, 11, 24, 11, 22, 27, 10, 27)
      b('#fff', 11, 9, 2, 11)
      b('#d3ffff', 16, 14, 5, 5)
      break
    case 'table':
      b(ink, 6, 15, 4, 15)
      b(ink, 22, 15, 4, 15)
      frame(1, 10, 30, 9, shadow)
      frame(10, 2, 12, 11, milk)
      b(teal, 13, 6, 6, 3)
      break
    case 'paper':
      frame(9, 2, 14, 13, milk)
      frame(4, 9, 24, 22, '#f1ae66')
      b('#ffda8a', 7, 11, 15, 17)
      o(red, 15, 19, 5)
      b(milk, 12, 18, 7, 2)
      break
    case 'umbrella':
      b(ink, 15, 1, 3, 26)
      b(ink, 10, 26, 8, 3)
      b(ink, 9, 23, 3, 5)
      o(ink, 16, 14, 15, 11)
      canvas.getContext('2d')!.clearRect(0, 17, 32, 5)
      b(ink, 15, 17, 3, 5)
      for (let y = 0; y < 11; y++) {
        const w = Math.floor(Math.sqrt(1 - ((10 - y) / 10) ** 2) * 13)
        b(red, 16 - w, 5 + y, w * 2 + 1)
        b('#ff9579', 15 - Math.floor(w / 3), 5 + y, Math.floor(w * 0.65) + 1)
      }
      break
    case 'scarf':
      frame(13, 6, 11, 24, red)
      frame(1, 5, 30, 12, red)
      for (const x of [7, 16, 24]) b(milk, x, 7, 3, 8)
      b(milk, 15, 21, 7, 3)
      b(ink, 14, 29, 3, 3)
      b(ink, 20, 29, 3, 3)
      break
    case 'hat':
      o(ink, 16, 21, 15, 6)
      o(gold, 16, 21, 13, 4)
      frame(6, 5, 20, 17, gold, 5)
      b(red, 8, 15, 16, 5)
      b(milk, 10, 9, 7, 2)
      break
    case 'camera':
      frame(9, 4, 13, 8, '#4b6877')
      frame(1, 8, 30, 20, '#738999')
      b(milk, 3, 10, 26, 5)
      disk(16, 18, 8, '#4ac7d8')
      o('#285879', 16, 18, 4)
      b('#fff', 13, 15, 3, 3)
      b(red, 24, 11, 3, 2)
      break
    case 'headset':
      o(ink, 16, 16, 14, 14)
      o('#5fbcc1', 16, 16, 12)
      canvas.getContext('2d')!.clearRect(1, 19, 30, 13)
      o(ink, 16, 16, 10)
      canvas.getContext('2d')!.globalCompositeOperation = 'destination-out'
      o(ink, 16, 17, 8)
      canvas.getContext('2d')!.globalCompositeOperation = 'source-over'
      frame(1, 15, 10, 14, gold)
      frame(21, 15, 10, 14, gold)
      break
    case 'ball':
      disk(16, 16, 14, '#fff')
      for (const [x, y] of [
        [16, 16],
        [8, 9],
        [24, 9],
        [10, 25],
        [22, 25],
      ])
        o(ink, x, y, 4)
      break
    case 'post':
      frame(1, 6, 30, 21, milk)
      p(red, 3, 8, 29, 8, 16, 20)
      p('#ffddaf', 6, 8, 26, 8, 16, 17)
      o(red, 16, 18, 3)
      break
    case 'movie':
      frame(2, 9, 28, 19, '#616071')
      b(milk, 6, 18, 16, 2)
      b(milk, 6, 22, 10, 2)
      p(ink, 2, 6, 29, 1, 30, 8, 3, 13)
      for (const x of [5, 12, 19, 26]) b(milk, x, 7 - Math.floor(x / 5), 3, 4)
      break
    case 'garden':
      b(ink, 14, 14, 5, 16)
      for (const [x, y] of [
        [9, 15],
        [22, 15],
        [16, 8],
      ])
        disk(x, y, 8, '#8ec758')
      b(teal, 3, 29, 26, 2)
      break
    case 'spring':
      o(ink, 16, 22, 15, 8)
      o('#ffc482', 16, 22, 13, 6)
      o('#56c9cf', 16, 20, 11, 4)
      for (const x of [9, 16, 23]) {
        b(red, x, 3, 2, 5)
        b(red, x - 2, 8, 3, 5)
        b(red, x, 13, 2, 4)
      }
      break
    case 'lamp':
    case 'blue':
    case 'white':
      b(ink, 11, 1, 10, 30)
      frame(6, 5, 20, 22, id === 'lamp' ? red : id === 'blue' ? palette[1] : milk, 5)
      for (let y = 10; y < 25; y += 5) b('#8d392b77', 8, y, 16)
      b(milk, 10, 10, 2, 9)
      break
  }
}

export function stampSprite(
  canvas: HTMLCanvasElement,
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  tmp: HTMLCanvasElement,
) {
  if (id.startsWith('cat')) customer(tmp, Number(id[3]), 'correct')
  else toy(tmp, id)
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(tmp, x, y, w, h)
}
