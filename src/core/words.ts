// ID 是跨情景的存档键。这里的量词对应便利店出售的包装。
export const words = {
  rice: { jp: 'おにぎり', kana: 'おにぎり', romaji: 'onigiri', zh: '饭团', unit: '个' },
  sandwich: { jp: 'サンドイッチ', kana: 'さんどいっち', romaji: 'sandoitchi', zh: '三明治', unit: '份' },
  pudding: { jp: 'プリン', kana: 'ぷりん', romaji: 'purin', zh: '布丁', unit: '个' },
  apple: { jp: 'りんご', kana: 'りんご', romaji: 'ringo', zh: '苹果', unit: '个' },
  milk: { jp: '牛乳', kana: 'ぎゅうにゅう', romaji: 'gyūnyū', zh: '牛奶', unit: '盒' },
  tea: { jp: 'お茶', kana: 'おちゃ', romaji: 'ocha', zh: '茶', unit: '瓶' },
  juice: { jp: 'ジュース', kana: 'じゅーす', romaji: 'jūsu', zh: '果汁', unit: '瓶' },
  coffee: { jp: 'コーヒー', kana: 'こーひー', romaji: 'kōhī', zh: '咖啡', unit: '罐' },
  bento: { jp: '弁当', kana: 'べんとう', romaji: 'bentō', zh: '便当', unit: '盒' },
  bread: { jp: 'パン', kana: 'ぱん', romaji: 'pan', zh: '面包', unit: '个' },
  donut: { jp: 'ドーナツ', kana: 'どーなつ', romaji: 'dōnatsu', zh: '甜甜圈', unit: '个' },
  ice: { jp: 'アイス', kana: 'あいす', romaji: 'aisu', zh: '冰淇淋', unit: '个' },
  water: { jp: '水', kana: 'みず', romaji: 'mizu', zh: '水', unit: '瓶' },
  orange: { jp: 'みかん', kana: 'みかん', romaji: 'mikan', zh: '橘子', unit: '个' },
  peach: { jp: '桃', kana: 'もも', romaji: 'momo', zh: '桃子', unit: '个' },
  banana: { jp: 'バナナ', kana: 'ばなな', romaji: 'banana', zh: '香蕉', unit: '根' },
} as const
export type Id = keyof typeof words
export const shelf = Object.keys(words) as Id[]
export const maxItems = 3
export const counters = [
  ['一つ', 'ひとつ', 'hitotsu'],
  ['二つ', 'ふたつ', 'futatsu'],
  ['三つ', 'みっつ', 'mittsu'],
  ['一本', 'いっぽん', 'ippon'],
  ['二本', 'にほん', 'nihon'],
  ['三本', 'さんぼん', 'sanbon'],
] as const
export const wordClip = (id: Id) => id + '.mp3'
export const fragments = [
  ...shelf.map((id) => ({ clip: wordClip(id), spoken: words[id].kana })),
  ...counters.map(([, spoken, key]) => ({ clip: key + '.mp3', spoken })),
  { clip: 'kudasai.mp3', spoken: 'ください' },
]
export function phrase(id: Id, qty: number) {
  const w = words[id]
  const bottle = w.unit === '瓶' || w.unit === '罐' || w.unit === '根'
  const [count, reading, numberSound] = counters[qty - 1 + (bottle ? 3 : 0)]
  return {
    ...w,
    count,
    reading,
    numberSound,
    jpLine: w.jp + 'を' + count + 'ください。',
    spoken: w.kana + 'を、' + reading + 'ください。',
    translation: '请给我' + '一两三'[qty - 1] + w.unit + w.zh + '。',
    clip: id + '-' + qty + '.mp3',
  }
}
