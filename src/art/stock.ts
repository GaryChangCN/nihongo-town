import { pixels } from './pixels.ts'
import type { Id } from '../core/words.ts'
export function stock(canvas: HTMLCanvasElement, id: Id) {
  const { box: b, oval: o, poly: p, rect: r } = pixels(canvas, 40)
  const ink = '#4b3036',
    shell = '#fff4d3',
    gold = '#ffb54d',
    yellow = '#ffe75a',
    leaf = '#519657',
    red = '#f45540'
  switch (id) {
    case 'bento':
      r(ink, 1, 9, 38, 28, 3)
      r('#922f31', 3, 11, 34, 24, 2)
      r(ink, 3, 11, 34, 21, 2)
      r(shell, 5, 13, 15, 17)
      o(red, 12, 21, 3)
      b('#ebd3ad', 7, 15, 3)
      b('#ebd3ad', 14, 26, 3)
      r(gold, 22, 13, 13, 6)
      b(yellow, 23, 14, 10, 3)
      o(leaf, 25, 25, 4)
      o('#89c74e', 28, 22, 3)
      o(red, 32, 26, 3)
      b('#ffba85', 31, 24, 2, 2)
      break
    case 'bread':
      for (const x of [10, 20, 30]) {
        o(ink, x, 22, 9, 13)
        o('#ce6b30', x, 22, 7, 11)
        o(gold, x, 19, 7, 8)
        o(shell, x - 2, 16, 3, 2)
      }
      b(gold, 6, 19, 28, 7)
      b('#cb6a31', 14, 21, 2, 6)
      b('#cb6a31', 24, 21, 2, 6)
      break
    case 'donut':
      o(ink, 20, 22, 17, 15)
      o(gold, 20, 22, 15, 13)
      o('#e76d85', 20, 19, 15, 11)
      o('#ffa9b1', 20, 18, 14, 9)
      o(ink, 20, 20, 6, 5)
      o('#ffdc9c', 20, 21, 4, 3)
      for (const [x, y, c] of [
        [9, 16, shell],
        [15, 12, leaf],
        [24, 11, shell],
        [28, 19, yellow],
        [11, 22, yellow],
        [18, 26, shell],
        [28, 23, leaf],
      ] as const)
        b(c, x, y, 3, 2)
      break
    case 'ice':
      p(ink, 8, 17, 32, 17, 21, 39, 18, 39)
      p(gold, 11, 19, 29, 19, 20, 36)
      b('#b57342', 16, 26, 8, 2)
      b('#b57342', 19, 29, 3, 2)
      o(ink, 20, 14, 13, 11)
      o('#f18d8b', 20, 14, 11, 9)
      o('#ffc9a9', 18, 12, 8, 6)
      r(ink, 5, 17, 30, 7)
      r(shell, 7, 19, 26, 3)
      b(shell, 14, 10, 6, 2)
      break
    case 'water':
      r(ink, 13, 1, 14, 9)
      b('#3f99cf', 15, 3, 10, 4)
      p(ink, 9, 14, 15, 8, 25, 8, 31, 14, 31, 36, 29, 38, 11, 38, 9, 36)
      p('#7acfeb', 11, 15, 16, 10, 24, 10, 29, 15, 29, 35, 11, 35)
      b('#d9f7ff', 12, 16, 11, 19)
      b(shell, 14, 14, 3, 20)
      b('#3384bb', 11, 18, 18, 12)
      p('#d2f8ff', 15, 25, 20, 19, 25, 25, 23, 28, 17, 28)
      break
    case 'orange':
    case 'peach': {
      const pink = id === 'peach'
      o(ink, 20, 23, 16, 14)
      o(pink ? '#eb7d82' : '#ed8525', 20, 23, 14, 12)
      o(pink ? '#ffb5a4' : gold, 18, 21, 12, 10)
      p(ink, 18, 13, 21, 4, 33, 2, 30, 9, 22, 13)
      p(leaf, 21, 11, 23, 6, 30, 5, 27, 9)
      b(shell, 10, 18, 3, 4)
      b(shell, 12, 16, 3, 2)
      b('#ad6040', 17, 12, 6, 2)
      if (pink) {
        b('#f07983', 21, 14, 2, 11)
        b('#f07983', 19, 23, 2, 5)
      } else {
        b('#d97529', 23, 26, 2, 2)
        b('#d97529', 28, 23, 2, 2)
        b('#d97529', 26, 29, 2)
      }
      break
    }
    case 'banana':
      p(
        ink,
        2,
        8,
        6,
        7,
        11,
        16,
        20,
        22,
        28,
        20,
        32,
        13,
        33,
        5,
        38,
        5,
        38,
        21,
        34,
        29,
        26,
        35,
        15,
        35,
        7,
        30,
        3,
        22,
      )
      p(gold, 5, 12, 11, 19, 20, 24, 29, 22, 34, 13, 36, 8, 36, 20, 32, 28, 25, 33, 16, 33, 9, 29, 5, 21)
      p(yellow, 5, 12, 11, 19, 20, 24, 29, 22, 34, 13, 31, 23, 24, 29, 15, 29, 8, 24)
      b(shell, 10, 21, 4, 2)
      b(shell, 14, 24, 6, 2)
  }
}
