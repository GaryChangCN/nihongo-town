import { byItem, byLesson, lessons } from './course.ts'

export interface Stop {
  key: string
  title: string
  stamp: string
  story: string
  goal: string
  ids: string[]
  oral: string
  model: string
}
const stop = (
  key: string,
  title: string,
  stamp: string,
  story: string,
  goal: string,
  ids: string,
  oral: string,
  model: string,
): Stop => ({ key, title, stamp, story, goal, ids: ids.split(' '), oral, model })
export const stops = [
  stop(
    'gate',
    '你好，小镇',
    '朝',
    '你刚搬到小镇。邻居小麦来送樱花节的集章册。',
    '分清五个元音，按时间问候和道谢。',
    'hira0 hello',
    '现在是傍晚。向小麦问好，谢谢她送你集章册。',
    'こんばんは。ありがとうございます。',
  ),
  stop(
    'name',
    '办一张居民卡',
    '名',
    '小麦陪你到居民中心。填一张卡，听不懂就请对方慢一点。',
    '自我介绍，辨认表格，听写号码。',
    'meet hira1 repair digits hira2 numbers profile hira3 family forms',
    '用自己的名字介绍身份，没听清时请再说一遍。',
    'リンです。学生です。もう一度お願いします。',
  ),
  stop(
    'flat',
    '搬进猫咪公寓',
    '家',
    '房东在等你。选房、找钥匙，再和室友打招呼。',
    '定位人和物，描述房间，回应室友。',
    'bye hira4 twenty room hira5 locate hira6 home',
    '告诉室友房间很安静，钥匙在桌上。',
    '静かな部屋です。鍵は机の上です。',
  ),
  stop(
    'breakfast',
    '第一顿早餐',
    '食',
    '室友邀你共进早餐。听清他的喜好，帮忙端对食物。',
    '说清吃什么、不能吃什么，听出长短音。',
    'food hira7 sounds like hira8 meal hira9 rhythm',
    '向室友说明喜欢鱼，不能吃鸡蛋。',
    '魚が好きです。卵は食べられません。',
  ),
  stop(
    'studio',
    '工坊初体验',
    '時',
    '到工坊制作樱花灯笼。确认排班，按老师傅的指令做事。',
    '听懂时间和指令，借东西、问许可。',
    'clock hira10 day week hira11 work hira12 borrow',
    '询问现在几点，再向师傅借一支笔。',
    '今、何時ですか。ペンを貸してください。',
  ),
  stop(
    'store',
    '便利店实习',
    '店',
    '帮忙值班，再换到柜台另一侧，自己买一份补给。',
    '辨别数量，听单配货，回答收银员。',
    'drink hira13 more counter hira14 count shop pay checkout',
    '点两瓶茶，不要袋子，用现金付。',
    'お茶を二本ください。袋はいりません。現金でお願いします。',
  ),
  stop(
    'market',
    '逛街买礼物',
    '傘',
    '天色暗下来。先挑午餐，再替小麦买把伞。',
    '听懂价格，读折扣牌，指定商品。',
    'kata0 lunch price kata1 labels buy',
    '询问蓝色雨伞的价格，再决定购买。',
    '青い傘はいくらですか。この傘をください。',
  ),
  stop(
    'rail',
    '去公园的路',
    '駅',
    '听路人的指引，找到车站，再搭车去公园。',
    '问路、辨别站牌和出口，听懂方向。',
    'where kata2 sign ride kata3 platform kata4 turn',
    '问车站在哪里，再确认公交去不去公园。',
    '駅はどこですか。このバスは公園に行きますか。',
  ),
  stop(
    'table',
    '咖啡馆碰头',
    '茶',
    '公园旁的咖啡馆有新菜单。帮朋友们安排座位和饮料。',
    '读菜单，说明人数和用餐方式，结账。',
    'kata5 menu cafe kata6 request',
    '两位，在店里喝两杯咖啡，不加糖。',
    '二人です。店内でお願いします。コーヒーを二杯ください。砂糖なしでお願いします。',
  ),
  stop(
    'friends',
    '约个好天气',
    '友',
    '和新朋友聊爱好。看看天气，约好下次去公园。',
    '聊兴趣，回应邀请，换时间。',
    'hobby kata7 weather kata8 plan',
    '告诉对方今天不方便，邀请明天一起去公园。',
    '今日はちょっと…。明日、一緒に公園に行きませんか。',
  ),
  stop(
    'post',
    '寄给未来的信',
    '旅',
    '小镇邮局可以寄一张给未来自己的明信片。',
    '写日期，描述过去，表达愿望。',
    'kata9 dates kata10 weekend kata11 wish',
    '写两句明信片。昨天做了什么？下次想去哪？',
    '昨日、映画を見ました。今度、温泉に行きたいです。',
  ),
  stop(
    'sakura',
    '樱花节之约',
    '桜',
    '樱花节到了！读海报，买补给，找出口，发消息和小麦会合。',
    '综合使用时间、点单、问路和短消息。',
    'kata12 festival kata13 message kata14',
    '不看例句发一条消息。你已到车站，在东出口等朋友。再口头邀请她去公园。',
    '駅に着きました。東口で待っています。一緒に公園に行きませんか。',
  ),
]
export const mainLessons = stops.flatMap((s) => s.ids.map((id) => byLesson.get(id)!))
export const courseOrder = [...mainLessons, ...lessons.filter((l) => !mainLessons.includes(l))]

export interface Mission {
  mode: '听音' | '对话' | '读图' | '填写'
  task: string
  cue: string
  solution: string
  options: string[]
  why: string
  item: string
  audio?: string
  tiles?: string[]
}
export const recordings: { clip: string; spoken: string }[] = []
function build(index: number, v: number) {
  const qs: Mission[] = []
  const pick = (a: string) => a.split('/')[v]
  function choose(
    item: string,
    task: string,
    cue: string,
    all: string,
    why: string,
    mode: Mission['mode'] = '对话',
    spoken?: string,
  ) {
    const options = all.split('/')
    const m: Mission = { mode, task, cue, solution: options[v], options, why, item }
    if (spoken) {
      m.audio = 'scene-' + stops[index].key + '-' + v + '-' + qs.length + '.mp3'
      recordings.push({ clip: m.audio, spoken })
    }
    qs.push(m)
  }
  function hear(keys: string, task: string, options: string, why?: string) {
    const i = byItem.get(pick(keys))!
    choose(i.id, task, i.jp, options, why ?? i.tip, '听音')
    qs.at(-1)!.audio = i.clip
  }
  function write(item: string, task: string, cue: string, parts: string, extra: string, why: string) {
    qs.push({
      mode: '填写',
      item,
      task,
      cue,
      solution: parts.replaceAll(' ', ''),
      tiles: (parts + ' ' + extra).split(' '),
      options: [],
      why,
    })
  }
  switch (index) {
    case 0:
      choose(
        'hello-' + v,
        '小麦在门口，先打声招呼',
        pick('早上 08:00/白天 13:00/晚上 19:00'),
        'おはようございます。/こんにちは。/こんばんは。',
        '早晨用 おはようございます，白天用 こんにちは，晚上用 こんばんは。',
      )
      hear('hira0-1/hira0-3/hira0-4', '听小麦念一个音，找出门牌', 'い/え/お')
      choose(
        pick('hello-3/hello-4/hello-1'),
        '轮到你开口了',
        pick('接过集章册，礼貌道谢/想向陌生人搭话，先引起注意/中午遇到另一位邻居，向她问好'),
        'ありがとうございます。/すみません。/こんにちは。',
        '道谢用 ありがとうございます，搭话用 すみません，白天问好用 こんにちは。',
      )
      write(
        'hira0-0',
        '拼好门口的假名磁贴',
        pick('a · i/e · o/u · e'),
        pick('あ い/え お/う え'),
        pick('え お/う あ/い あ'),
        'あ、い、う、え、お 分别对应 a、i、u、e、o。',
      )
      break
    case 1:
      choose(
        'profile-0',
        '你叫小林，是住在东京的学生。窗口在问什么？',
        pick('お名前は？/学生ですか。/東京に住んでいますか。'),
        'リンです。/はい、学生です。/はい、東京に住んでいます。',
        'お名前 问名字，学生 问身份，住んでいます 问住处。',
        '对话',
        pick('おなまえわ/がくせいですか/とうきょうにすんでいますか'),
      )
      choose(
        'forms-' + v,
        '该填到哪一格？',
        pick('リン/東京都/080-0000-0000'),
        '氏名/住所/電話番号',
        '姓名填氏名，住处填住所，电话填電話番号。',
        '读图',
      )
      choose(
        'repair-' + v,
        '没听清窗口的说明',
        pick('请对方再说一次/请对方说慢一点/告诉对方自己没听懂'),
        'もう一度お願いします。/ゆっくり話してください。/わかりません。',
        'もう一度 表示再一次，ゆっくり 是慢慢地，わかりません 表示不明白。',
      )
      choose(
        'digits-0',
        '听取卡号末三位',
        pick('三・ゼロ・八/六・四・一/七・五・九'),
        '308/641/759',
        '报号码时逐个听。零是 ゼロ，四是 よん，七是 なな。',
        '听音',
        pick('さん、ゼロ、はち/ろく、よん、いち/なな、ご、きゅう'),
      )
      write(
        'profile-2',
        '补完身份卡',
        pick('填“学生”/填“公司职员”/填“中国人”'),
        pick('学 生/会社 員/中国 人'),
        '私 の です',
        '名词填入资料栏，不加句尾的 です。',
      )
      break
    case 2:
      hear('home-0/home-1/home-2', '房东推荐什么房间？', '宽敞/小巧/安静')
      choose(
        'locate-0',
        '帮小麦找钥匙',
        pick('鍵は机の上です。/鍵は椅子の下です。/鍵はかばんの中です。'),
        '桌上/椅子下/包里',
        '上、下、中 说明位置，の 前是参照物。',
        '读图',
      )
      choose(
        pick('bye-1/bye-3/bye-2'),
        '到家门口了，回应室友',
        pick('室友说「いってきます」/室友说「ただいま」/你刚回到家，自己先开口'),
        'いってらっしゃい。/おかえりなさい。/ただいま。',
        '别人出门祝一路平安，别人回来欢迎他，自己回来用 ただいま。',
      )
      write(
        'room-2',
        '写便条说明房间里有什么',
        pick('有桌子/有猫/有书'),
        pick('机 が あります/猫 が います/本 が あります'),
        pick('猫 います/本 あります/机 います'),
        '物品用 あります，猫用 います。',
      )
      break
    case 3:
      hear('like-1/like-2/like-0', '选一句符合室友要求的备注', '不吃肉/不能吃鸡蛋/喜欢鱼')
      hear('rhythm-0/rhythm-1/rhythm-3', '顺路去哪里或带什么？', '美容院/医院/邮票')
      choose(
        pick('meal-2/meal-3/meal-4'),
        '餐桌上该怎么说？',
        pick('动筷前/用餐结束，谢谢款待/夸食物好吃'),
        'いただきます。/ごちそうさまでした。/おいしいです。',
        '开饭前说 いただきます，饭后说 ごちそうさまでした。',
      )
      write(
        'meal-0',
        '留张早餐便条',
        pick('吃饭团/喝水/吃苹果'),
        pick('おにぎり を 食べます/水 を 飲みます/りんご を 食べます'),
        pick('飲みます に/食べます に/飲みます に'),
        '吃喝的对象后接 を。',
      )
      break
    case 4:
      choose(
        'week-0',
        '找出自己的上班日',
        pick('担当　月曜日/担当　土曜日/担当　日曜日'),
        '周一/周六/周日',
        '月、土、日 分别表示周一、周六、周日。',
        '读图',
      )
      hear('clock-1/clock-2/clock-4', '听时间，拨好闹钟', '4:00/7:30/14:00')
      hear('work-2/work-3/work-1', '按师傅的指示行动', '开窗/关门/先等一下')
      write(
        'borrow-3',
        '拼出请求',
        pick('请借我笔/请写在这里/请稍等'),
        pick('ペン を 貸して ください/ここ に 書いて ください/ちょっと 待って ください'),
        pick('に 書いて/を 貸して/使って ペン'),
        '请求用动词的て形加 ください。',
      )
      break
    case 5:
      choose(
        'counter-' + v,
        '听单，按数量备货',
        pick('水を一本ください。/お茶を二本ください。/水を三本ください。'),
        '一瓶水/两瓶茶/三瓶水',
        '瓶子用 本，依次读 いっぽん、にほん、さんぼん。',
        '听音',
        pick('みずを、いっぽんください/おちゃを、にほんください/みずを、さんぼんください'),
      )
      choose(
        'pay-0',
        '现在你是顾客',
        pick('袋は要りますか。你想要袋子/袋は要りますか。你自带了袋子/お支払いは？你用现金'),
        'はい、お願いします。/いいえ、いりません。/現金でお願いします。',
        '袋 是袋子，いりません 表示不需要，現金 是现金。',
      )
      hear('pay-1/pay-4/pay-3', '你听到了什么？', '询问要不要加热/问多少钱/要求刷卡')
      write(
        'count-0',
        '换一家店，自己点单',
        pick('要两个饭团/要一个苹果/要三瓶茶'),
        pick('おにぎり を 二つ ください/りんご を 一つ ください/お茶 を 三本 ください'),
        pick('一本 りんご/三本 お茶/三つ りんご'),
        '食物常用 つ，瓶装饮料用 本。',
      )
      break
    case 6:
      hear('price-0/price-1/price-2', '递出刚好的现金', '100 円/300 円/1000 円')
      choose(
        'labels-3',
        '今天能买到这把伞吗？',
        pick('赤い傘　八百円　半額/赤い傘　売り切れ/赤い傘　五百円'),
        '能，400 円/不能，售罄/能，500 円',
        '半額 要把原价减半，売り切れ 表示卖完。',
        '读图',
      )
      choose(
        'buy-0',
        '向店员询问',
        pick('问有没有电池/问有没有蓝色的/询问价格'),
        '電池はありますか。/青いのはありますか。/いくらですか。',
        'ありますか 问有没有，いくらですか 问价格。',
      )
      write(
        'buy-1',
        '告诉店员你选定了',
        pick('这把伞/红色的/蓝色的'),
        pick('この 傘 を ください/赤い の を ください/青い の を ください'),
        pick('赤い の/青い に/赤い に'),
        'この 后接名词，颜色后用 の 代替物品。',
      )
      break
    case 7:
      hear('turn-0/turn-1/turn-2', '在路口按指示走', '↑ 直行/→ 右转/← 左转')
      choose(
        'platform-0',
        '找到开往东京的车',
        pick('一番線　東京行き　九時発/二番線　東京行き　十時発/一番線　東京行き　十時発'),
        '1 站台 9 点/2 站台 10 点/1 站台 10 点',
        '看 番線 前的数字找站台，発 前是发车时间。',
        '读图',
      )
      hear('ride-2/ride-3/ride-4', '朋友打算怎么走？', '下一站下车/坐电车/步行')
      write(
        'where-0',
        '向路人问位置',
        pick('车站在哪里/公园在哪里/东出口在哪里'),
        pick('駅 は どこ ですか/公園 は どこ ですか/東口 は どこ ですか'),
        'に いつ 西口',
        '要问地点用 どこ，主题后接 は。',
      )
      break
    case 8:
      choose(
        'cafe-0',
        '店员问「何名様ですか」',
        pick('你独自进店/你和小麦两人/你和两位朋友'),
        '一人です。/二人です。/三人です。',
        '一个人和两个人分别读 ひとり 和 ふたり。',
      )
      choose(
        'menu-3',
        '看套餐说明',
        pick('カレー　飲み物付き/サラダ　持ち帰りのみ/紅茶　売り切れ'),
        '咖喱含饮料/沙拉仅限外带/红茶已售罄',
        '付き 是附带，のみ 是仅限，売り切れ 是卖完了。',
        '读图',
      )
      hear('cafe-2/cafe-3/request-2', '记下小麦的要求', '堂食/外带/不加糖')
      write(
        'cafe-4',
        '替同伴点饮料',
        pick('两杯咖啡/两杯水/两杯红茶'),
        pick('コーヒー を 二杯 ください/水 を 二杯 ください/紅茶 を 二杯 ください'),
        '二本 も 三杯',
        '杯装饮料两杯是 二杯。',
      )
      break
    case 9:
      hear('weather-1/weather-2/weather-0', '根据预报选择提醒', '下午带伞/明天穿暖/今天晴天')
      hear('hobby-1/hobby-2/hobby-4', '朋友喜欢做什么？', '听音乐/看电影/拍照')
      choose(
        'plan-0',
        '公園に行きませんか。',
        pick('接受邀请/婉拒今天的邀请/提议改到明天'),
        'いいですね。/今日はちょっと…。/明日はどうですか。',
        'いいですね 表示赞同，ちょっと… 留有余地地拒绝。',
      )
      write(
        'plan-4',
        '给朋友发一句见面提议',
        pick('在车站见吧/在公园见吧/在东出口见吧'),
        pick('駅 で 会いましょう/公園 で 会いましょう/東口 で 会いましょう'),
        'に 会いました 西口',
        '见面这个动作发生的地点用 で。',
      )
      break
    case 10:
      choose(
        'dates-3',
        '明信片上的日期是？',
        pick('四月八日/五月十日/四月三日'),
        '4 月 8 日/5 月 10 日/4 月 3 日',
        '月份在前，日子在后，三日 读 みっか。',
        '读图',
      )
      hear('weekend-0/weekend-1/weekend-2', '朋友怎么形容昨天？', '看了电影/没出门/很开心')
      hear('wish-0/wish-1/wish-2', '下次有什么愿望？', '去温泉/吃寿司/买新包')
      write(
        'weekend-0',
        '写下昨天发生的事',
        pick('看了电影/去了公园/吃了寿司'),
        pick('映画 を 見ました/公園 に 行きました/すし を 食べました'),
        pick('見ます に/行きます を/食べます に'),
        '过去的动作以 ました 结尾。',
      )
      break
    case 11:
      choose(
        'festival-3',
        '读海报，记下开始时间',
        pick(
          '桜まつり　中央公園　午後三時開始/桜まつり　中央公園　午後二時開始/桜まつり　中央公園　午後四時開始',
        ),
        '15:00/14:00/16:00',
        '午後 表示下午，開始 是开始。',
        '读图',
      )
      choose(
        'festival-4',
        '小麦问你活动情况',
        pick('入場無料/雨天中止/会場　中央公園'),
        '入场不用付钱/下雨取消/地点在中央公园',
        '無料 是免费，中止 是取消，会場 是活动地点。',
        '读图',
      )
      choose(
        'count-0',
        '出发前替朋友买补给',
        pick('两个饭团/一瓶茶/两瓶水'),
        'おにぎりを二つください。/お茶を一本ください。/水を二本ください。',
        '饭团用 つ，瓶装用 本。先说商品再说数量。',
      )
      choose(
        'message-2',
        '听小麦的语音，去哪里找她？',
        pick('東口で待っています。/西口で待っています。/駅の前で待っています。'),
        '东出口/西出口/车站前',
        '東口 是东出口，西口 是西出口，前 是前面。',
        '听音',
        pick('ひがしぐちでまっています/にしぐちでまっています/えきのまえでまっています'),
      )
      write(
        'message-1',
        '给小麦报平安',
        pick('到车站了/到公园了/到东出口了'),
        pick('駅 に 着きました/公園 に 着きました/東口 に 着きました'),
        'で 行きます 西口',
        '到达地点后用 に，着きました 表示已经到达。',
      )
      write(
        'plan-4',
        '最后一句，约好会合地点',
        pick('东出口见吧/西出口见吧/车站前见吧'),
        pick('東口 で 会いましょう/西口 で 会いましょう/駅 の 前 で 会いましょう'),
        pick('西口 に 待っています/東口 に 待っています/中 に 待っています'),
        '动作发生的地点后用 で，ましょう 表达提议。',
      )
  }
  return qs
}
export const missions = stops.map((_, i) => [0, 1, 2].map((v) => build(i, v)))

// 表达范例独立于客观题计分。只在玩家尝试表达后展示。
export const examples = stops.map((t) => ({
  clip: 'model-' + t.key + '.mp3',
  spoken: t.model.replace('袋はいりません', '袋は、いりません'),
}))
