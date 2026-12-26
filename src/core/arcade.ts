// 小镇游戏只保留动作及题目编号。画面从动作推导，撤回与重载走同一套规则。
export const titles = [
  ['假名气球', '听清顺序，点亮假名气球', '放飞', 'あ'],
  ['居民卡密码', '听数字，按顺序输入取卡码', '取卡', '卡'],
  ['猫咪收纳屋', '按顺序，把物品放到房间里', '放好了', '家'],
  ['早餐便当铺', '把要吃的装进餐盒，别放忌口食物', '开饭', '饭'],
  ['猫爪钟表店', '拨动时针和分针，调好闹钟', '上发条', '時'],
  ['东京便利店', '听顾客点单，配齐商品和数量', '交付', '店'],
  ['街角零钱铺', '凑出刚好的金额，留意半价牌', '付款', '円'],
  ['小猫带路', '从车站出发，每条指令走一格', '到站', '駅'],
  ['樱花咖啡馆', '按杯接饮料，再选堂食或外带', '出餐', '茶'],
  ['野餐背包', '按天气和活动装好两件装备', '出发', '晴'],
  ['时光邮局', '为明信片盖上月份、日期和图章', '寄出', '〒'],
  ['花火点灯夜', '选颜色，再点灯笼，全部点亮', '放烟花', '祭'],
] as const
export type Card = {
  jp: string
  spoken: string
  zh: string
  tip: string
  word: string
  target: number[]
  clip: string
  prop?: string
}
export const packs: Card[][] = titles.map(() => [])
function card(
  i: number,
  word: string,
  target: number[],
  jp: string,
  spoken: string,
  zh: string,
  tip: string,
  prop?: string,
) {
  packs[i].push({
    jp,
    spoken,
    zh,
    tip,
    word,
    target,
    prop,
    clip: 'play-' + i + '-' + packs[i].length + '.mp3',
  })
}
const kana = 'あいうえお',
  sounds = 'aiueo'
for (const code of [
  '01',
  '32',
  '40',
  '12',
  '03',
  '241',
  '310',
  '432',
  '021',
  '143',
  '3142',
  '4013',
  '2301',
  '1204',
  '0341',
]) {
  const tokens = [...code].map(Number)
  const sequence = tokens.map((i) => kana[i])
  card(
    0,
    'hira0-' + tokens[0],
    tokens,
    sequence.join(' · '),
    sequence.join(''),
    tokens.map((i) => sounds[i]).join(' → '),
    '短短一拍，听完跟读。' + tokens.map((i) => kana[i] + ' ' + sounds[i]).join('　'),
  )
}
const digits = ['ゼロ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう']
for (const pin of [
  '13',
  '50',
  '47',
  '38',
  '96',
  '307',
  '542',
  '218',
  '689',
  '043',
  '8275',
  '1059',
  '3620',
  '9746',
  '4918',
]) {
  const ns = [...pin].map(Number)
  card(
    1,
    numberItem(ns[0]),
    ns,
    ns.map((n) => digits[n]).join('・'),
    ns.map((n) => (n === 8 ? 'ハチ' : digits[n])).join('、'),
    '取卡码 ' + pin,
    ns.map((n) => digits[n] + ' = ' + n).join('　'),
  )
}
export function numberItem(n: number) {
  return n < 5 ? 'digits-' + n : 'numbers-' + (n - 5)
}
const places = ['机の上', '椅子の下', 'かばんの中', 'ベッドの横']
const where = ['つくえのうえ', 'いすのした', 'かばんのなか', 'べっどのよこ']
export const roomNames = ['桌上', '椅子下', '包里', '床边']
export const objects = ['钥匙', '书', '手机']
for (const [p, q] of [
  [0],
  [1],
  [2],
  [3],
  [0, 2],
  [2, 0],
  [1, 3],
  [3, 2],
  [2, 3],
  [1, 0],
  [3, 1],
  [0, 1],
]) {
  const first = p % 3,
    second = (first + 1) % 3
  const pieces = q === undefined ? [first] : [first, second],
    spots = q === undefined ? [p] : [p, q]
  const noun = ['鍵', '本', '携帯'],
    read = ['かぎ', 'ほん', 'けいたい']
  card(
    2,
    'locate-' + p,
    spots,
    pieces.map((n, j) => noun[n] + 'は' + places[spots[j]] + 'です。').join(''),
    pieces.map((n, j) => read[n] + 'わ、' + where[spots[j]] + 'です。').join(''),
    pieces.map((n, j) => objects[n] + '放' + roomNames[spots[j]]).join('，'),
    'の 前面是参照物，上、下、中、横 分别是上面、下面、里面、旁边。',
    pieces.join(''),
  )
}
export const foods = ['饭团', '面包', '苹果', '鸡蛋', '鱼', '牛奶']
const menu = ['おにぎり', 'パン', 'りんご', '卵', '魚', '牛乳'],
  foodVoice = ['おにぎり', 'パン', 'りんご', 'たまご', 'さかな', 'ぎゅうにゅう']
for (const [a, b, c] of [
  [0, 2],
  [1, 5],
  [4, 0],
  [3, 1],
  [2, 5],
  [0, 5, 3],
  [1, 2, 4],
  [3, 0, 4],
  [4, 5, 3],
  [4, 2, 1],
  [0, 1, 3],
  [2, 4, 3],
]) {
  const avoid = c === undefined ? '' : menu[c] + 'は食べません。'
  card(
    3,
    c === undefined
      ? ['item-rice', 'item-bread', 'item-apple', 'like-2', 'like-0', 'item-milk'][a]
      : 'like-1',
    [a, b],
    avoid + menu[a] + 'と' + menu[b] + 'をください。',
    (c === undefined ? '' : foodVoice[c] + 'わ、たべません。') +
      foodVoice[a] +
      'と' +
      foodVoice[b] +
      'をください。',
    (c === undefined ? '' : '不吃' + foods[c] + '，') + '要' + foods[a] + '和' + foods[b] + '。',
    'と 连接两样东西。食べません 是“不吃”，听到 ません 要留意否定。',
  )
}
const hours = ['十二', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一']
const hr = [
  'じゅうに',
  'いち',
  'に',
  'さん',
  'よ',
  'ご',
  'ろく',
  'しち',
  'はち',
  'く',
  'じゅう',
  'じゅういち',
]
for (const t of [4, 8, 14, 18, 10, 15, 9, 5, 19, 23, 21, 3, 13, 17, 7, 11]) {
  const h = Math.floor(t / 2)
  card(
    4,
    t % 2 ? 'clock-2' : h === 4 ? 'clock-1' : h === 2 ? 'clock-4' : 'clock-3',
    [t],
    hours[h] + '時' + (t % 2 ? '半' : '') + 'に起きます。',
    hr[h] + 'じ' + (t % 2 ? 'はん' : '') + 'におきます。',
    h + ' 点' + (t % 2 ? '半' : '整') + '起床。',
    '半 是 30 分钟。四点读 よじ，七点读 しちじ，九点读 くじ。',
  )
}
export const coins = [50, 100, 500, 1000]
for (const [cost, num, phonetic] of [
  [300, '三百', 'さんびゃく'],
  [500, '五百', 'ごひゃく'],
  [800, '八百', 'はっぴゃく'],
  [1000, '千', 'せん'],
  [1200, '千二百', 'せんにひゃく'],
  [600, '六百', 'ろっぴゃく'],
  [700, '七百', 'ななひゃく'],
  [1500, '千五百', 'せんごひゃく'],
] as const) {
  for (const half of [false, true]) {
    card(
      6,
      half
        ? 'labels-3'
        : cost === 300
          ? 'price-1'
          : cost === 1000
            ? 'price-2'
            : cost === 800
              ? 'labels-1'
              : cost === 1200
                ? 'labels-2'
                : 'labels-0',
      [cost / (half ? 2 : 1)],
      num + '円' + (half ? 'の半額' : '') + 'です。',
      phonetic + 'えん' + (half ? 'のはんがく' : '') + 'です。',
      cost + ' 日元' + (half ? '打五折，付 ' + cost / 2 : '') + '。',
      num + '円 读 ' + phonetic + 'えん。' + (half ? '半額 表示只付一半。' : '刚好付清就不用找零。'),
      half ? 'half' : '',
    )
  }
}
// 带路以小猫朝向为参照。动作 0 前进，1 右转并前进，2 左转并前进。
export const turns = ['直走', '右转', '左转']
const turnJP = ['まっすぐ進んでください。', '右に曲がってください。', '左に曲がってください。']
for (const seq of [
  '01',
  '02',
  '10',
  '20',
  '010',
  '020',
  '012',
  '021',
  '102',
  '201',
  '120',
  '210',
  '011',
  '022',
]) {
  const ns = [...seq].map(Number)
  card(
    7,
    'turn-' + ns.find((n) => n !== 0),
    ns,
    ns.map((n) => turnJP[n]).join(''),
    ns
      .map(
        (n) =>
          ['まっすぐすすんでください。', 'みぎにまがってください。', 'ひだりにまがってください。'][n],
      )
      .join(''),
    ns.map((n) => turns[n]).join(' → '),
    '右读 みぎ，左读 ひだり。以猫咪的朝向为准，转弯后自动前进一格。',
  )
}
export const drinks = ['咖啡', '红茶', '水']
for (const [d, n, out] of [
  [0, 1, 0],
  [1, 1, 1],
  [2, 1, 0],
  [0, 2, 1],
  [1, 2, 0],
  [2, 2, 1],
  [1, 3, 1],
  [0, 3, 0],
  [2, 3, 0],
  [1, 1, 0],
  [0, 1, 1],
  [2, 2, 0],
  [0, 2, 0],
  [1, 2, 1],
  [2, 1, 1],
]) {
  const cups = ['', '一杯', '二杯', '三杯'][n]
  card(
    8,
    out ? 'cafe-3' : n === 2 ? 'cafe-4' : 'cafe-2',
    [...Array<number>(n).fill(d), 3 + out],
    ['コーヒー', '紅茶', '水'][d] +
      'を' +
      cups +
      '。' +
      (out ? '持ち帰り' : '店内') +
      'でお願いします。',
    ['コーヒー', 'こうちゃ', 'みず'][d] +
      'を、' +
      ['', 'いっぱい', 'にはい', 'さんばい'][n] +
      '。' +
      (out ? 'もちかえり' : 'てんない') +
      'でおねがいします。',
    n + ' 杯' + drinks[d] + '，' + (out ? '打包带走' : '在店里喝') + '。',
    '杯装饮料用 杯。' +
      cups +
      ' 读 ' +
      ['', 'いっぱい', 'にはい', 'さんばい'][n] +
      '。店内 是堂食，持ち帰り 是外带。',
  )
}
export const gear = ['雨伞', '围巾', '太阳帽', '相机', '耳机', '足球']
for (const [w, h] of [
  [0, 3],
  [1, 4],
  [2, 5],
  [0, 4],
  [1, 5],
  [2, 3],
  [0, 5],
  [1, 3],
  [2, 4],
]) {
  card(
    9,
    ['weather-1', 'weather-2', 'weather-3'][w],
    [w, h],
    ['午後は雨です。', '明日は寒いです。', '今日は暑いです。'][w] +
      ['写真を撮ります。', '音楽を聞きます。', 'サッカーをします。'][h - 3],
    ['ごごわあめです。', 'あしたわさむいです。', 'きょうわあついです。'][w] +
      ['しゃしんをとります。', 'おんがくをききます。', 'サッカーをします。'][h - 3],
    ['下午下雨', '明天冷', '今天热'][w] +
      '，要' +
      ['拍照', '听音乐', '踢球'][h - 3] +
      '。带' +
      gear[w] +
      '和' +
      gear[h] +
      '。',
    '先听天气，再听活动。雨、寒い、暑い 对应雨伞、围巾、太阳帽。',
  )
}
export const mail = ['4 月', '5 月', '2 日', '3 日', '8 日', '10 日', '电影', '公园', '温泉']
for (const [m, d, h] of [
  [0, 4, 6],
  [1, 5, 7],
  [0, 2, 8],
  [1, 3, 6],
  [0, 3, 7],
  [1, 2, 8],
  [0, 5, 6],
  [1, 4, 7],
  [0, 4, 8],
  [1, 3, 7],
  [1, 5, 8],
  [0, 2, 6],
]) {
  card(
    10,
    'dates-' + (d - 1),
    [m, d, h],
    (m ? '五月' : '四月') +
      ['二日', '三日', '八日', '十日'][d - 2] +
      '。' +
      ['映画を見ました。', '公園に行きました。', '温泉に行きました。'][h - 6],
    (m ? 'ごがつ' : 'しがつ') +
      ['ふつか', 'みっか', '八日', 'とおか'][d - 2] +
      '。' +
      ['えいがをみました。', 'こうえんにいきました。', 'おんせんにいきました。'][h - 6],
    mail[m] + mail[d] + '，' + ['看了电影', '去了公园', '去了温泉'][h - 6] + '。',
    '月在前，日在后。二日、三日、八日、十日 分别读 ふつか、みっか、ようか、とおか。',
  )
}
export const colors = ['红', '蓝', '白'],
  sides = ['左', '中', '右']
for (const layout of [
  '021',
  '102',
  '210',
  '201',
  '120',
  '012',
  '001',
  '110',
  '220',
  '100',
  '112',
  '211',
]) {
  const order = packs[11].length < 3 ? [0, 1, 2] : packs[11].length % 2 ? [2, 0, 1] : [1, 2, 0]
  const ns = [...layout].map(Number)
  card(
    11,
    order[0] === 2 ? 'turn-1' : 'turn-2',
    ns,
    order.map((i) => ['左', '真ん中', '右'][i] + 'は' + ['赤', '青', '白'][ns[i]]).join('、') + 'です。',
    order
      .map((i) => ['ひだり', 'まんなか', 'みぎ'][i] + 'わ' + ['あか', 'あお', 'しろ'][ns[i]])
      .join('、') + 'です。',
    ns.map((n, i) => ['左边', '中间', '右边'][i] + colors[n] + '色').join('，') + '。',
    '左 ひだり，真ん中 まんなか，右 みぎ。听方向再点灯，日语顺序可能会变。',
  )
}
export const arcadeVoice = packs.flat()
