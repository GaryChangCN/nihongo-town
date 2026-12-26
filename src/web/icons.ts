import { pixels } from '../art/pixels.ts'
const paths = {
  sound: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  muted: 'M3 9h4l5-5v16l-5-5H3z M16 10l5 5m0-5-5 5',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  bulb: 'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9z M10 21h4',
  basket: 'M2 9h20l-3 11H5z M6 9l4-6m4 0 4 6M9 13v3m6-3v3',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  check: 'M3 13l6 6L21 5',
  close: 'M5 5l14 14M19 5 5 19',
  undo: 'M9 4 3 10l6 6 M3 10h11a6 6 0 0 1 5 10',
}
export function icon(name: keyof typeof paths) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
export function emblems(logo: HTMLCanvasElement, coin: HTMLCanvasElement) {
  const { box: b, poly: p, rect: r } = pixels(logo, 32)
  const ink = '#402e33'
  p(ink, 0, 22, 10, 6, 14, 4, 18, 4, 22, 6, 32, 22, 32, 26, 28, 30, 4, 30, 0, 26)
  p('#fff9de', 2, 23, 12, 7, 15, 6, 17, 6, 20, 7, 30, 23, 30, 25, 27, 28, 5, 28, 2, 25)
  r(ink, 10, 21, 12, 8)
  b('#365858', 12, 22, 8, 6)
  b('#56837b', 13, 23, 3)
  b(ink, 10, 15, 2, 4)
  b(ink, 20, 15, 2, 4)
  b('#ff9481', 6, 18, 4, 2)
  b('#ff9481', 22, 18, 4, 2)
  b(ink, 15, 18, 2)
  b(ink, 14, 17)
  b(ink, 17, 17)
  const { oval, box } = pixels(coin, 24)
  oval('#693820', 12, 12, 11)
  oval('#f29622', 12, 12, 9)
  oval('#ffe45a', 11, 11, 8)
  oval('#ec9224', 12, 12, 6)
  oval('#ffc833', 13, 13, 5)
  box('#fff096', 11, 9, 3, 7)
  box('#fff9c6', 6, 5, 4, 2)
}
