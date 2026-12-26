// 录音键不依赖对话顺序。每个选项都能点读，学习者的原始输入不写入存档。
export const people = [
  {
    name: '小麦',
    jp: 'こむぎ',
    role: '热心的邻居',
    trait: '见面总想先请你喝点什么。',
    face: 0,
    icon: ['redtea', 'glass'],
    things: ['红茶', '水'],
  },
  {
    name: '澪',
    jp: 'みお',
    role: '慢热的摄影爱好者',
    trait: '话不多，聊到相机和音乐就停不下来。',
    face: 1,
    icon: ['camera', 'headset'],
    things: ['拍照', '听音乐'],
  },
  {
    name: '大地',
    jp: 'だいち',
    role: '爱下厨的室友',
    trait: '一早就开火，出门也要塞给你一个餐盒。',
    face: 2,
    icon: ['rice', 'bread'],
    things: ['饭团', '面包'],
  },
  {
    name: '铃',
    jp: 'すず',
    role: '讲究配色的工匠',
    trait: '做事干脆，喜欢请你给作品挑颜色。',
    face: 4,
    icon: ['lamp', 'blue'],
    things: ['红色', '蓝色'],
  },
] as const
export interface Line {
  jp: string
  zh: string
  spoken: string
  latin: string
  clip: string
}
export const chatVoice: Line[] = []
function say(key: string, jp: string, zh: string, spoken: string, latin: string): Line {
  const line = { jp, zh, spoken, latin, clip: 'talk-' + key + '.mp3' }
  chatVoice.push(line)
  return line
}
const thanks = say(
  'thanks',
  'ありがとうございます。',
  '谢谢您。',
  'ありがとうございます',
  'arigatō gozaimasu',
)
const yes = say('yes', 'いいですね。', '好啊。', 'いいですね', 'ii desu ne')
const meal = say('meal', 'いただきます。', '我开动了。', 'いただきます', 'itadakimasu')
const more = say(
  'again',
  'もう一度お願いします。',
  '麻烦再说一遍。',
  'もういちどおねがいします',
  'mō ichido onegai shimasu',
)
const bye = say('bye', 'また明日。', '明天见。', 'またあした', 'mata ashita')
const out = say('out', 'いってきます。', '我出门了。', 'いってきます', 'itte kimasu')
const home = say('home', 'ただいま。', '我回来了。', 'ただいま', 'tadaima')
const hello = say('hello', 'おはようございます。', '早上好。', 'おはようございます', 'ohayō gozaimasu')
const pay = say(
  'pay',
  '現金でお願いします。',
  '请用现金结账。',
  'げんきんでおねがいします',
  'genkin de onegai shimasu',
)
const outside = say(
  'outside',
  '持ち帰りでお願いします。',
  '麻烦打包带走。',
  'もちかえりでおねがいします',
  'mochikaeri de onegai shimasu',
)
const cafe = say(
  'cafe',
  '店内でお願いします。',
  '在店里喝。',
  'てんないでおねがいします',
  'tennai de onegai shimasu',
)
const when = say('when', '何時ですか。', '几点？', 'なんじですか', 'nanji desu ka')
const left = say('left', '左です。', '在左边。', 'ひだりです', 'hidari desu')
const where = say('where', 'どこですか。', '在哪里？', 'どこですか', 'doko desu ka')
const welcome = say('welcome', 'おかえりなさい。', '欢迎回来。', 'おかえりなさい', 'okaeri nasai')
const no = say('no', 'いいえ、いりません。', '不用了，谢谢。', 'いいえ、いりません', 'iie, irimasen')
const please = say(
  'please',
  'はい、お願いします。',
  '好的，麻烦了。',
  'はい、おねがいします',
  'hai, onegai shimasu',
)
export const repeatLine = more
type Pair = [Line, Line]
export const tastes: Pair[] = [
  [
    say('tea', '紅茶をください。', '请给我红茶。', 'こうちゃをください', 'kōcha o kudasai'),
    say('water', '水をください。', '请给我水。', 'みずをください', 'mizu o kudasai'),
  ],
  [
    say('photo', '写真が好きです。', '我喜欢摄影。', 'しゃしんがすきです', 'shashin ga suki desu'),
    say('music', '音楽が好きです。', '我喜欢音乐。', 'おんがくがすきです', 'ongaku ga suki desu'),
  ],
  [
    say('rice', 'おにぎりがいいです。', '我想要饭团。', 'おにぎりがいいです', 'onigiri ga ii desu'),
    say('bread', 'パンがいいです。', '我想要面包。', 'パンがいいです', 'pan ga ii desu'),
  ],
  [
    say('red', '赤がいいです。', '我想选红色。', 'あかがいいです', 'aka ga ii desu'),
    say('blue', '青がいいです。', '我想选蓝色。', 'あおがいいです', 'ao ga ii desu'),
  ],
]
export const memories: Pair[] = [
  [
    say(
      'k0',
      'この前は紅茶でしたね。',
      '上次你点了红茶呢。',
      'このまえわこうちゃでしたね',
      'kono mae wa kōcha deshita ne',
    ),
    say(
      'k1',
      'この前は水でしたね。',
      '上次你点了水呢。',
      'このまえわみずでしたね',
      'kono mae wa mizu deshita ne',
    ),
  ],
  [
    say(
      'm0',
      '写真が好きなんですね。',
      '我记得你喜欢摄影。',
      'しゃしんがすきなんですね',
      'shashin ga suki nan desu ne',
    ),
    say(
      'm1',
      '音楽が好きなんですね。',
      '我记得你喜欢音乐。',
      'おんがくがすきなんですね',
      'ongaku ga suki nan desu ne',
    ),
  ],
  [
    say(
      'd0',
      '前はおにぎりだったね。',
      '你上回选的是饭团呀。',
      'まえわおにぎりだったね',
      'mae wa onigiri datta ne',
    ),
    say('d1', '前はパンだったね。', '你上回选的是面包呀。', 'まえわパンだったね', 'mae wa pan datta ne'),
  ],
  [
    say(
      's0',
      '前に赤を選びましたね。',
      '上次你选了红色。',
      'まえにあかをえらびましたね',
      'mae ni aka o erabimashita ne',
    ),
    say(
      's1',
      '前に青を選びましたね。',
      '上次你选了蓝色。',
      'まえにあおをえらびましたね',
      'mae ni ao o erabimashita ne',
    ),
  ],
]
export const same = [
  say(
    'sameDrink',
    '同じものをください。',
    '请给我和上次一样的。',
    'おなじものをください',
    'onaji mono o kudasai',
  ),
  say('sameHobby', '今も好きです。', '现在还是喜欢。', 'いまもすきです', 'ima mo suki desu'),
  say(
    'sameFood',
    '前と同じでお願いします。',
    '和上次一样就好。',
    'まえとおなじでおねがいします',
    'mae to onaji de onegai shimasu',
  ),
  say(
    'sameColor',
    '同じ色がいいです。',
    '我想选同样的颜色。',
    'おなじいろがいいです',
    'onaji iro ga ii desu',
  ),
]
export interface Meeting {
  who: number
  place: string
  scene: string
  ask: Line
  answer: Pair
  goal: string
  responses: [Line, Line, Line]
  end: Line
  tip: string
}
const pair = (l: Line): Pair => [l, l]
export const meetings: Meeting[] = [
  {
    who: 0,
    place: '欢迎小铺',
    scene: '刚下车，小麦端来了两杯迎宾饮料。',
    ask: say('ask0', '何を飲みますか。', '你想喝什么？', 'なにをのみますか', 'nani o nomimasu ka'),
    answer: [
      say(
        'tea0',
        'はい、紅茶です。どうぞ。',
        '给，红茶。请用。',
        'はい、こうちゃです。どうぞ',
        'hai, kōcha desu. dōzo',
      ),
      say(
        'water0',
        'はい、水です。どうぞ。',
        '给，水。请用。',
        'はい、みずです。どうぞ',
        'hai, mizu desu. dōzo',
      ),
    ],
    goal: '接过饮料，向小麦道谢。',
    responses: [thanks, bye, home],
    end: say('end0', 'どういたしまして。', '不客气。', 'どういたしまして', 'dō itashimashite'),
    tip: '「をください」用来要东西。接过东西时说「ありがとうございます」。',
  },
  {
    who: 1,
    place: '居民中心',
    scene: '排队时，身旁抱着相机的澪小声搭话。',
    ask: say('ask1', '趣味は何ですか。', '你有什么爱好？', 'しゅみわなんですか', 'shumi wa nan desu ka'),
    answer: [
      say(
        'photo1',
        '今度、写真を撮りませんか。',
        '下次一起拍照好吗？',
        'こんど、しゃしんをとりませんか',
        'kondo, shashin o torimasen ka',
      ),
      say(
        'music1',
        '今度、音楽を聞きませんか。',
        '下次一起听音乐好吗？',
        'こんど、おんがくをききませんか',
        'kondo, ongaku o kikimasen ka',
      ),
    ],
    goal: '欣然接受澪的邀请。',
    responses: [yes, pay, meal],
    end: say('end1', '楽しみです。', '好期待。', 'たのしみです', 'tanoshimi desu'),
    tip: '「ませんか」能发出邀请。「いいですね」表示赞同。',
  },
  {
    who: 2,
    place: '公寓门口',
    scene: '新室友大地正在写明早的采购单。',
    ask: say(
      'ask2',
      '明日の朝は何がいい？',
      '明早想吃什么？',
      'あしたのあさわなにがいい',
      'ashita no asa wa nani ga ii',
    ),
    answer: [
      say(
        'rice2',
        'おにぎりだね。朝、作るよ。',
        '饭团对吧。早上我来做。',
        'おにぎりだね。あさ、つくるよ',
        'onigiri da ne. asa, tsukuru yo',
      ),
      say(
        'bread2',
        'パンだね。朝、焼くよ。',
        '面包对吧。早上我来烤。',
        'パンだね。あさ、やくよ',
        'pan da ne. asa, yaku yo',
      ),
    ],
    goal: '问他明早几点开饭。',
    responses: [when, where, left],
    end: say('end2', '朝七時だよ。', '早上七点哦。', 'あさしちじだよ', 'asa shichi-ji da yo'),
    tip: '「何時」问时间，「どこ」问地点。熟人说话常省略「です」。',
  },
  {
    who: 2,
    place: '早餐桌',
    scene: '厨房飘来香气，大地让你挑一份早餐。',
    ask: say('ask3', '今朝は何がいい？', '今天早上想吃什么？', 'けさわなにがいい', 'kesa wa nani ga ii'),
    answer: [
      say('rice3', 'おにぎり、できたよ。', '饭团做好了！', 'おにぎり、できたよ', 'onigiri, dekita yo'),
      say('bread3', 'パン、焼けたよ。', '面包烤好啦！', 'パン、やけたよ', 'pan, yaketa yo'),
    ],
    goal: '动筷前，告诉大地你要开动了。',
    responses: [meal, home, out],
    end: say('end3', 'たくさん食べてね。', '多吃点呀。', 'たくさんたべてね', 'takusan tabete ne'),
    tip: '饭前说「いただきます」。说「ただいま」则是刚刚到家。',
  },
  {
    who: 3,
    place: '灯笼工坊',
    scene: '铃把两张色纸摊开，等你决定灯笼的颜色。',
    ask: say(
      'ask4',
      '何色がいいですか。',
      '你喜欢什么颜色？',
      'なにいろがいいですか',
      'nani iro ga ii desu ka',
    ),
    answer: [
      say(
        'red4',
        '赤ですね。紙はどこですか。',
        '红色对吧。纸在哪里？',
        'あかですね。かみわどこですか',
        'aka desu ne. kami wa doko desu ka',
      ),
      say(
        'blue4',
        '青ですね。紙はどこですか。',
        '蓝色对吧。纸在哪里？',
        'あおですね。かみわどこですか',
        'ao desu ne. kami wa doko desu ka',
      ),
    ],
    goal: '纸在左边，指给铃看。',
    responses: [left, when, yes],
    end: say('end4', 'あ、ありました！', '啊，找到了！', 'あ、ありました', 'a, arimashita'),
    tip: '「どこ」在问位置。「左」读 ひだり，「右」读 みぎ。',
  },
  {
    who: 0,
    place: '便利店门口',
    scene: '值班前，小麦跑来问你想带什么饮料。',
    ask: say(
      'ask5',
      '今日は何にしますか。',
      '今天要选什么呢？',
      'きょうわなににしますか',
      'kyō wa nani ni shimasu ka',
    ),
    answer: pair(
      say('bag5', '袋は要りますか。', '要袋子吗？', 'ふくろわいりますか', 'fukuro wa irimasu ka'),
    ),
    goal: '你带了自己的包。礼貌地谢绝袋子。',
    responses: [no, please, hello],
    end: say(
      'end5',
      'じゃあ、このままどうぞ。',
      '那就直接拿着吧。',
      'じゃあ、このままどうぞ',
      'jā, kono mama dōzo',
    ),
    tip: '「いりません」表示不需要。先说「いいえ」可以明确拒绝。',
  },
  {
    who: 3,
    place: '雨伞铺',
    scene: '铃正挑选新伞，想让你决定伞面的颜色。',
    ask: say(
      'ask6',
      '傘は何色がいいですか。',
      '伞选什么颜色好？',
      'かさわなにいろがいいですか',
      'kasa wa nani iro ga ii desu ka',
    ),
    answer: pair(say('cash6', 'お支払いは？', '怎么付款？', 'おしはらいわ', 'oshiharai wa')),
    goal: '你手里只有零钱。告诉店员用现金。',
    responses: [pay, where, bye],
    end: say('end6', 'ぴったりですね。', '刚刚好呢。', 'ぴったりですね', 'pittari desu ne'),
    tip: '「現金で」说的是用现金。「で」可以表示手段。',
  },
  {
    who: 1,
    place: '车站长椅',
    scene: '澪在看公园的活动海报。她想找个你也喜欢的活动。',
    ask: say(
      'ask7',
      '今は何が好きですか。',
      '现在喜欢什么？',
      'いまわなにがすきですか',
      'ima wa nani ga suki desu ka',
    ),
    answer: [
      say(
        'photo7',
        '写真展がありますよ。',
        '有摄影展哦。',
        'しゃしんてんがありますよ',
        'shashinten ga arimasu yo',
      ),
      say(
        'music7',
        'コンサートがありますよ。',
        '有音乐会哦。',
        'コンサートがありますよ',
        'konsāto ga arimasu yo',
      ),
    ],
    goal: '你想去，先问活动地点。',
    responses: [where, when, out],
    end: say('end7', '中央公園です。', '在中央公园。', 'ちゅうおうこうえんです', 'chūō kōen desu'),
    tip: '「どこですか」问在哪儿，熟悉的话题可以省略。',
  },
  {
    who: 0,
    place: '樱花咖啡馆',
    scene: '小麦找好了靠窗的位置。先去柜台点一杯。',
    ask: say(
      'ask8',
      '飲み物は何にしますか。',
      '饮料想要什么？',
      'のみものわなににしますか',
      'nomimono wa nani ni shimasu ka',
    ),
    answer: pair(
      say(
        'cafe8',
        '店内ですか。お持ち帰りですか。',
        '堂食，还是外带？',
        'てんないですか。おもちかえりですか',
        'tennai desu ka. omochikaeri desu ka',
      ),
    ),
    goal: '你要回到窗边和小麦一起喝。',
    responses: [cafe, outside, pay],
    end: say(
      'end8',
      '窓のそばに座りましょう。',
      '我们坐窗边吧。',
      'まどのそばにすわりましょう',
      'mado no soba ni suwarimashō',
    ),
    tip: '「店内」是在店里。「持ち帰り」是带走。',
  },
  {
    who: 2,
    place: '野餐前夜',
    scene: '大地在包便当，要给你留一份。',
    ask: say(
      'ask9',
      'お弁当は何がいい？',
      '便当想吃什么？',
      'おべんとうわなにがいい',
      'obentō wa nani ga ii',
    ),
    answer: pair(
      say(
        'pack9',
        'お弁当、持っていこうか？',
        '要我帮你带上便当吗？',
        'おべんとう、もっていこうか',
        'obentō, motte ikō ka',
      ),
    ),
    goal: '正好腾不出手，拜托大地帮你带上。',
    responses: [please, no, meal],
    end: say('end9', '任せて！', '交给我！', 'まかせて', 'makasete'),
    tip: '「はい、お願いします」用来接受对方的好意。',
  },
  {
    who: 1,
    place: '小镇邮局',
    scene: '澪想寄给你一张明信片，正在挑图案。',
    ask: say(
      'ask10',
      '好きなものを教えてください。',
      '告诉我你喜欢的东西吧。',
      'すきなものをおしえてください',
      'suki na mono o oshiete kudasai',
    ),
    answer: [
      say(
        'photo10',
        'この写真を送りますね。',
        '我会把这张照片寄给你。',
        'このしゃしんをおくりますね',
        'kono shashin o okurimasu ne',
      ),
      say(
        'music10',
        'このギターの絵を送りますね。',
        '我会把这幅吉他画寄给你。',
        'このギターのえをおくりますね',
        'kono gitā no e o okurimasu ne',
      ),
    ],
    goal: '谢谢澪为你选的明信片。',
    responses: [thanks, hello, home],
    end: say(
      'end10',
      '届いたら、教えてね。',
      '收到了告诉我哦。',
      'とどいたら、おしえてね',
      'todoitara, oshiete ne',
    ),
    tip: '「送ります」是寄送。道谢时可以用「ありがとうございます」。',
  },
  {
    who: 3,
    place: '樱花节会场',
    scene: '最后一排灯笼还没挂上。铃给你留了选颜色的机会。',
    ask: say(
      'ask11',
      '最後の色は何にしますか。',
      '最后一个颜色选什么？',
      'さいごのいろわなににしますか',
      'saigo no iro wa nani ni shimasu ka',
    ),
    answer: pair(say('back11', 'ただいま！', '我回来啦！', 'ただいま', 'tadaima')),
    goal: '铃取完颜料回来了。欢迎她回来。',
    responses: [welcome, home, out],
    end: say(
      'end11',
      'きれいですね。また明日！',
      '真漂亮啊。明天见！',
      'きれいですね。またあした',
      'kirei desu ne. mata ashita',
    ),
    tip: '回家的人说「ただいま」，在等的人回应「おかえりなさい」。',
  },
]

// 只有实际玩过对应游戏才会提起这段经历。
export const moments = [
  say('past0', '風船、飛んだね！', '气球飞起来了呢！', 'ふうせん、とんだね', 'fūsen, tonda ne'),
  say(
    'past1',
    'カード、もらえましたね。',
    '你领到卡了呢。',
    'カード、もらえましたね',
    'kādo, moraemashita ne',
  ),
  say(
    'past2',
    '部屋、きれいになったね。',
    '屋子收拾得真干净。',
    'へや、きれいになったね',
    'heya, kirei ni natta ne',
  ),
  say(
    'past3',
    '朝ご飯、ありがとう！',
    '谢谢你准备早餐！',
    'あさごはん、ありがとう',
    'asagohan, arigatō',
  ),
  say(
    'past4',
    '時計、直りましたね。',
    '钟调好了呢。',
    'とけい、なおりましたね',
    'tokei, naorimashita ne',
  ),
  say(
    'past5',
    'お店の仕事、お疲れさま！',
    '在店里帮忙辛苦啦！',
    'おみせのしごと、おつかれさま',
    'omise no shigoto, otsukaresama',
  ),
  say(
    'past6',
    'ちょうど払えましたね。',
    '钱付得刚刚好呢。',
    'ちょうどはらえましたね',
    'chōdo haraemashita ne',
  ),
  say('past7', '駅に着きましたね。', '走到车站了呢。', 'えきにつきましたね', 'eki ni tsukimashita ne'),
  say(
    'past8',
    'カフェのお手伝い、ありがとう！',
    '谢谢你在咖啡馆帮忙！',
    'カフェのおてつだい、ありがとう',
    'kafe no otetsudai, arigatō',
  ),
  say(
    'past9',
    '荷物、用意してくれたね。',
    '你帮忙把行李备好啦。',
    'にもつ、よういしてくれたね',
    'nimotsu, yōi shite kureta ne',
  ),
  say(
    'past10',
    'はがき、出せましたね。',
    '明信片寄出去了呢。',
    'はがき、だせましたね',
    'hagaki, dasemashita ne',
  ),
  say(
    'past11',
    '花火、きれいでしたね！',
    '烟花真漂亮啊！',
    'はなび、きれいでしたね',
    'hanabi, kirei deshita ne',
  ),
]

// 与每站的两个错答一一对应，让居民按听到的意思接话，给玩家改口的机会。
export const reactions: Pair[] = [
  [
    say('oops0a', 'えっ、もう帰るの？', '咦，这就要回去了？', 'えっ、もうかえるの', 'e, mō kaeru no'),
    say(
      'oops0b',
      'おかえり！おうちみたい？',
      '欢迎回来！像在家一样吗？',
      'おかえり、おうちみたい',
      'okaeri! ouchi mitai',
    ),
  ],
  [
    say(
      'oops1a',
      'お金は要りませんよ。',
      '不用花钱哦。',
      'おかねわいりませんよ',
      'okane wa irimasen yo',
    ),
    say(
      'oops1b',
      'えっと、食事はまた今度。',
      '那个，吃饭就下次吧。',
      'えっと、しょくじわまたこんど',
      'etto, shokuji wa mata kondo',
    ),
  ],
  [
    say('oops2a', 'ここで食べるよ。', '就在这里吃呀。', 'ここでたべるよ', 'koko de taberu yo'),
    say('oops2b', '左？何が？', '左边？什么东西？', 'ひだり、なにが', 'hidari? nani ga'),
  ],
  [
    say(
      'oops3a',
      'おかえり！さあ、食べよう。',
      '欢迎回来！来，吃吧。',
      'おかえり、さあ、たべよう',
      'okaeri! sā, tabeyō',
    ),
    say('oops3b', '待って！朝ご飯は？', '等等！早餐呢？', 'まって、あさごはんわ', 'matte! asagohan wa'),
  ],
  [
    say(
      'oops4a',
      '時間じゃなくて、場所です。',
      '我问的是地方呀。',
      'じかんじゃなくて、ばしょです',
      'jikan ja nakute, basho desu',
    ),
    say('oops4b', 'で、紙はどこ？', '那，纸在哪里？', 'で、かみわどこ', 'de, kami wa doko'),
  ],
  [
    say(
      'oops5a',
      'あれ？かばん、あるよね？',
      '咦？你带了包对吧？',
      'あれ、かばん、あるよね',
      'are? kaban, aru yo ne',
    ),
    say(
      'oops5b',
      'おはよう！袋、どうする？',
      '早啊！袋子怎么办？',
      'おはよう、ふくろ、どうする',
      'ohayō! fukuro, dō suru',
    ),
  ],
  [
    say('oops6a', 'ここで払います。', '在这里付钱。', 'ここではらいます', 'koko de haraimasu'),
    say(
      'oops6b',
      'あ、お会計がまだです。',
      '啊，还没付款呢。',
      'あ、おかいけいがまだです',
      'a, okaikei ga mada desu',
    ),
  ],
  [
    say(
      'oops7a',
      '午後二時です。場所は？',
      '下午两点。地点知道吗？',
      'ごごにじです。ばしょわ',
      'gogo niji desu. basho wa',
    ),
    say(
      'oops7b',
      '場所、わかりますか？',
      '你知道在哪儿吗？',
      'ばしょ、わかりますか',
      'basho, wakarimasu ka',
    ),
  ],
  [
    say(
      'oops8a',
      'あれ？ここで飲まないの？',
      '咦？不在这里喝吗？',
      'あれ、ここでのまないの',
      'are? koko de nomanai no',
    ),
    say(
      'oops8b',
      '先に、席を決めましょう。',
      '先决定座位吧。',
      'さきに、せきをきめましょう',
      'saki ni, seki o kimemashō',
    ),
  ],
  [
    say('oops9a', '一人で大丈夫？', '你一个人拿得了吗？', 'ひとりでだいじょうぶ', 'hitori de daijōbu'),
    say('oops9b', '今、食べるの？', '现在就要吃啦？', 'いま、たべるの', 'ima, taberu no'),
  ],
  [
    say('oops10a', 'もう夕方ですよ。', '已经傍晚了哦。', 'もうゆうがたですよ', 'mō yūgata desu yo'),
    say(
      'oops10b',
      'あれ、ここは郵便局ですよ。',
      '咦，这里是邮局哦。',
      'あれ、ここわゆうびんきょくですよ',
      'are, koko wa yūbinkyoku desu yo',
    ),
  ],
  [
    say('oops11a', 'あ、あなたも？', '啊，你也刚回来？', 'あ、あなたも', 'a, anata mo'),
    say(
      'oops11b',
      'えっ、どこに行くの？',
      '咦，你要去哪儿？',
      'えっ、どこにいくの',
      'e, doko ni iku no',
    ),
  ],
]
