import { reviewSummary } from '../core/reviews.ts'
import { practiceTalks } from '../core/friends.ts'
import { mainLessons as lessons } from '../core/journey.ts'
import { rows, readingFor, letterAt } from '../core/reading.ts'
import { replies, request, arrivals, scripts, nextBeat, taskName } from '../core/story.ts'
import { stops } from '../core/journey.ts'
import { postcard } from '../art/postcard.ts'
import { pendingGames } from '../core/play.ts'
import { titles } from '../core/arcade.ts'
import { arcade } from './games.ts'
import { coach } from '../core/coach.ts'
import { adventure } from './adventure.ts'
import { dueStops } from '../core/passport.ts'
import { newTrip, orderKey, turns, submitTrip } from '../core/trip.ts'
import { phrase } from '../core/words.ts'
import { matches } from '../core/study.ts'
import './town.css'
import { stages as levels, byLesson, byItem, type Item, type Lesson } from '../core/course.ts'
import {
  begin,
  answer,
  advance,
  passed,
  shuffled,
  due,
  today,
  path,
  recommend,
  type Study,
} from '../core/study.ts'
import { goods } from '../art/goods.ts'
import { customer } from '../art/customer.ts'
import { icon } from './icons.ts'
import { recordAttempt, type Progress } from '../core/progress.ts'

const stages = levels.slice(0, 2)
const allItems = lessons.flatMap((l) => l.items)
interface Host {
  backups: (el: HTMLElement) => void
  protected: () => boolean
  progress: () => Progress
  update: (p: Progress) => void
  save: () => void
  speak: (file: string, speed?: number, after?: () => void, progress?: (seconds: number) => void) => void
  stop: () => void
  shop: (after?: () => void, progress?: (seconds: number) => void) => void
  auto: () => boolean
}
const $ = (id: string) => document.getElementById(id)!
const on = (id: string, fn: () => void) => {
  $(id).onclick = fn
}
const tabs = ['小镇故事', '复习', '进度', '等级']
const percentage = (n: number, total: number) => Math.min(100, Math.round((n * 100) / total))
const meter = (n: number, total: number) =>
  `<div class="track"><i style="width:${percentage(n, total)}%"></i></div>`
const lessonOf = (i: Item) => lessons.find((l) => l.items.includes(i))!
const symbol = (l: Lesson) =>
  l.items[0]?.skill === 'kana'
    ? l.items[0].jp
    : l.shop
      ? '店'
      : l.place === '东京便利店'
        ? '買'
        : l.place === '小镇车站'
          ? '駅'
          : l.place === '樱花咖啡馆'
            ? '茶'
            : l.place === '向日葵诊所'
              ? '医'
              : l.place === '小镇公寓'
                ? '家'
                : l.stage === '启蒙'
                  ? '声'
                  : '話'

export function town(s: Study, host: Host) {
  const root = $('campus')
  const games = arcade(s, {
    ...host,
    shell,
    shop: openShop,
    home: () => {
      group = '推荐'
      home()
    },
    station: (i) => {
      group = '推荐'
      page = 0
      journey.station(i)
    },
    proceed: (i) => journey.go(i),
    shopBest: () => s.best.shop ?? 0,
  })
  const journey = adventure(s, {
    games,
    ...host,
    shell,
    home,
    lesson,
    trip,
    reading: () => readingRoom(),
    library: () => {
      group = 'A1'
      home()
    },
  })
  let group = '推荐',
    page = 0
  function shell(title?: string, preserveAudio = false) {
    if (!preserveAudio) host.stop()
    root.hidden = false
    document.querySelector('main')!.hidden = true
    root.innerHTML = `<div class="bar">
    ${title ? `<button id="back">${icon('undo')} 小镇</button><b>${title}</b>` : `<div class="brand"><canvas id="face"></canvas>日语小镇</div>`}
    <button id="direct">便利店 ${icon('arrow')}</button></div>
    ${title ? '' : `<nav>${[0, 4, 1, 2, 3].map((i) => (i === 4 ? '<button class="gamesTab" id="playMap">自由练习</button>' : `<button id="tab${i}" class="${page === i ? 'active' : ''}">${tabs[i]}${i === 1 && (due(s, host.progress()).length || dueStops(s, today()).length || pendingGames(s).length || practiceTalks(s, today()).length) ? '<i></i>' : ''}</button>`)).join('')}</nav>`}
    ${host.protected() ? '<small>原档受保护 · 仅试玩。请到进度页查看备份。</small>' : ''}<div id="paper"></div>`
    if (title) on('back', () => home(page))
    else {
      on('playMap', games.menu)
      customer($('face') as HTMLCanvasElement, 0, 'taking')
      tabs.forEach((_, i) =>
        on('tab' + i, () => {
          if (!i) group = '推荐'
          home(i)
        }),
      )
    }
    on('direct', () => openShop())
  }
  function openShop(story?: number) {
    host.stop()
    s.active = 'shop'
    host.save()
    root.hidden = true
    host.shop(story === undefined ? undefined : () => journey.go(story))
  }
  function home(index = 0) {
    page = index
    shell()
    if (page === 0) route()
    if (page === 1) review()
    if (page === 2) stats()
    if (page === 3) guide()
  }
  function route() {
    if (group === '推荐') {
      journey.home(due(s, host.progress()).length)
      return
    }
    const items = path.filter((l) => l.stage === group)
    const next = recommend(s, items)
    const count = lessons.filter((l) => Object.hasOwn(s.best, l.id)).length
    const pending = due(s, host.progress()).length
    const goal = stages.find((a) => a[0] === group)
    const value = s.day === today() ? s.today : 0
    $('paper').innerHTML =
      `<section class="hero"><div><small>今日 ${value}/${s.target} 题　·　已练 ${count}/${lessons.length} 课</small>
     <h2>${next.title}</h2><p>${next.stage}　·　${next.place}</p>
     <button class="go" id="continue">${s.active === next.id || s.runs[next.id] ? '继续学习' : passed(s, next) ? '再练一次' : count ? '下一课' : '开始学习'} ${icon('arrow')}</button></div>
     <canvas id="mascot"></canvas><span class="spark">✦</span></section>
     <div class="picker">${['推荐', ...stages.map((a) => a[0])].map((t, i) => `<button class="${group === t ? 'chosen' : ''}" id="filter${i}">${t === '推荐' ? '主线' : t}</button>`).join('')}</div>
     <p class="intro">${goal ? goal[2] + (stages.indexOf(goal) >= 3 ? ' 本阶段为体验课。' : '') : '假名和生活任务穿插练习。点任意一课都可以开始。'}</p>
     ${pending ? '<button class="mission" id="dueNow">先复习 · ' + pending + ' 项待练 <small>去复习 →</small></button>' : ''}
     ${group === 'A1' ? '<button class="mission" id="trip">✦　换你来买 · 便利店对话 <small>' + (s.trips?.confirmed ? '已复测' : s.trips?.current ? '继续' : s.trips?.firstDay ? '换单复测' : 'A1 挑战') + '</small></button>' : ''}
     <div class="road">${items
       .map((l, i) => {
         const mark = s.best[l.id],
           run = s.runs[l.id]
         const label = run
           ? '继续'
           : passed(s, l)
             ? '达标'
             : mark !== undefined
               ? '再练'
               : l === next
                 ? '推荐'
                 : ''
         return `<button id="le${i}" class="lesson ${l === next ? 'current' : ''}"><span class="badge ${l.stage === '启蒙' ? 'orange' : ''}">${symbol(l)}</span><span><small>${l.stage} · ${l.place}</small><b>${l.title}</b></span><em>${label}</em>${icon('arrow')}</button>`
       })
       .join('')}</div>`
    customer($('mascot') as HTMLCanvasElement, 1, 'correct')
    if ($('dueNow')) on('dueNow', () => home(1))
    if ($('trip')) on('trip', trip)
    on('continue', () => lesson(next))
    items.forEach((l, i) => on('le' + i, () => lesson(l)))
    ;['推荐', ...stages.map((a) => a[0])].forEach((t, i) =>
      on('filter' + i, () => {
        group = t
        route()
        $('paper').scrollTop = 0
      }),
    )
  }
  function trip() {
    const history = (s.trips ??= {})
    const t = (history.current ??= newTrip(history.firstOrder))
    host.save()
    shell('东京便利店')
    const steps = turns(t)
    const pos = t.answers.length
    const status = history.confirmed
      ? '已在不同日期独立完成两种订单。'
      : history.firstDay !== undefined
        ? '首次独立完成已记录。隔天换一张清单再试。'
        : '三句都选对且没用翻译，才记录独立完成。'
    const header = `<div class="block"><b>购物清单 · 你是顾客</b><p>${phrase(t.product, t.qty).translation.slice(3, -1)}　·　${t.bag ? '要袋子' : '不用袋子'}　·　${t.card ? '刷卡' : '付现金'}</p></div>`
    if (pos === steps.length) {
      $('paper').innerHTML =
        header +
        `<h2>答对 ${t.answers.filter((n) => n === 0).length} / 3 ${t.help ? '· 看过翻译' : ''}</h2><p>${status}</p>` +
        steps
          .map(
            (
              q,
              i,
            ) => `<div class="block"><b>${t.answers[i] === 0 ? '✓' : '再练'}　${q.cue}</b><p>${q.meaning}</p>
      ${t.answers[i] !== 0 ? '<p>你选了 ' + q.options[t.answers[i]] + '</p>' : ''}
      <button class="example" id="reply${i}" lang="ja">${icon('sound')}${q.options[0]}</button><p>${q.tip}</p></div>`,
          )
          .join('') +
        '<button class="go" id="another">换一张清单</button><button class="go" id="return">回到小镇</button>'
      steps.forEach((q, i) => on('reply' + i, () => host.speak(q.model)))
      on('another', () => {
        history.current = newTrip(orderKey(t), Math.random, history.firstOrder)
        trip()
      })
      on('return', () => {
        delete history.current
        host.save()
        home(page)
      })
      $('back').onclick = $('return').onclick
      return
    }
    const q = steps[pos]
    $('paper').innerHTML =
      header +
      `<small>第 ${pos + 1} / 3 句　·　先试着说，再选日语回答</small>
    <section class="ask"><canvas id="teacher"></canvas><div><small>店员</small><h2 lang="ja">${q.cue}</h2></div></section>
    <div class="aids"><button id="soundJP">${icon('sound')} 听读</button><button id="translate">看翻译</button></div>
    <p id="meaning"></p><div class="answers" lang="ja">${q.choices.map((n) => `<button id="opt${n}">${q.options[n]}</button>`).join('')}</div>
    <p>看翻译算跟练。结账后一起核对这段对话。</p>`
    customer($('teacher') as HTMLCanvasElement, 1, 'taking')
    on('soundJP', () => host.speak(q.voice))
    if (host.auto()) host.speak(q.voice)
    on('translate', () => {
      t.help = true
      host.save()
      $('meaning').textContent = q.meaning
    })
    q.choices.forEach((n) =>
      on('opt' + n, () => {
        submitTrip(history, n, today())
        trip()
      }),
    )
  }
  function stats() {
    const done = lessons.filter((l) => Object.hasOwn(s.best, l.id)).length
    const ok = lessons.filter((l) => passed(s, l)).length
    const value = s.day === today() ? s.today : 0
    const checked = lessons.filter((l) => s.output[l.id]).length
    const p = host.progress()
    $('paper').innerHTML = `<h2>我的学习进度</h2><div class="totals">
    <span><b>${done}</b>练完单元</span><span><b>${ok}</b>独立达标</span><span><b>${checked}</b>表达自评通过</span></div>
    <details id="backups"></details><div class="block"><b>今日 ${value} 题 · 目标 ${s.target} 题</b>${meter(value, s.target)}<div class="targets">每日目标 ${[5, 10, 15, 20].map((n) => `<button id="target${n}" class="${s.target === n ? 'chosen' : ''}">${n} 题</button>`).join('')}</div></div>
    ${journey.progress()}<button class="mission" id="gameStats">小镇游戏　★ ${Array.from({ length: 12 }, (_, i) => games.best(i)).reduce((n, v) => n + v, 0)} / 60 <span>去玩 →</span></button><div class="block"><b>便利店对话 · 换你来买</b><p>${s.trips?.confirmed ? '已跨日独立完成不同订单' : s.trips?.firstDay ? '已独立完成，隔天换单再测' : '点单、答复店员、付款。在两个不同日期分别独立完成不同订单，记录复测。'}</p><button class="go" id="testTrip">去挑战</button></div>
    <h3>阶段记录</h3><p>一轮中至少 80% 的题首次独立答对，记为本课达标。表达自评单独统计。每日题数包括课程、情境挑战、复习与游戏。游戏星数按各站单局最佳独立完成数累计。</p>
    ${stages
      .map(([name, title]) => {
        const list = lessons.filter((l) => l.stage === name)
        const n = list.filter((l) => passed(s, l)).length
        return `<details><summary>${name} · ${title} <span>${n} / ${list.length} 达标</span></summary>
      ${list.map((l) => `<button class="record" id="record${l.id}">${l.title}<small>${s.runs[l.id] ? '练习中' : s.best[l.id] === undefined ? '未练' : '最佳 ' + s.best[l.id] + '/' + (l.shop ? 5 : l.items.length)}${s.output[l.id] === undefined ? '' : s.output[l.id] ? ' · 已自评' : ' · 再表达'}</small></button>`).join('')}</details>`
      })
      .join('')}
    <h3>练习记录</h3><p>到期后再次独立答对 ${allItems.filter((i) => s.records[i.id]?.interval >= 3).length} 项。只统计从上次失误或跟练后，至少在两个日期独立答对的题。</p>
    ${(['kana', 'listen', 'build', 'read'] as const)
      .map((k, i) => {
        const entries = allItems.filter((v) => v.skill === k)
        const n = entries.filter((v) => s.records[v.id]?.right).length
        return `<p>${['辨认假名', '听读理解', '拼句', '阅读'][i]}　独立答对过 ${n} / ${entries.length}</p>${meter(n, entries.length)}`
      })
      .join('')}
    <p>便利店累计 ${p.shifts} 班 · ${p.coins} 金币 · ${p.stamps?.length ?? 0} 枚印章</p>
    <button id="toDue" class="go">查看复习清单 ${icon('arrow')}</button>
    <p class="voiceCredit">启蒙与 A1 语音　VOICEVOX:四国めたん<br>
    <a href="https://github.com/GaryChangCN/nihongo-town" rel="noopener noreferrer" target="_blank">游戏源码</a> · <a href="https://github.com/GaryChangCN/nihongo-town/blob/main/LICENSE" rel="noopener noreferrer" target="_blank">AGPL-3.0-only</a> · <a href="https://github.com/GaryChangCN/nihongo-town/blob/main/public/voice/CREDITS.txt" rel="noopener noreferrer" target="_blank">语音授权</a></p>`
    host.backups($('backups'))
    for (const n of [5, 10, 15, 20])
      on('target' + n, () => {
        s.target = n
        host.save()
        stats()
      })
    lessons.forEach((l) => on('record' + l.id, () => lesson(l)))
    journey.bindProgress()
    on('gameStats', games.menu)
    on('testTrip', trip)
    on('toDue', () => home(1))
  }
  function guide() {
    $('paper').innerHTML = `<h2>樱花节篇 · 从零开始到 A1</h2>
   <p>参考日本国际交流基金 JF 标准。启蒙是小镇的准备阶段。A1 围绕日常交流。每次学一小段，隔天不看中文再试一次。游戏成绩不能认证等级。</p>
   <div class="block"><b>估算学习节奏</b><div class="targets">${[15, 30, 60].map((n) => `<button id="mins${n}">每天 ${n} 分钟</button>`).join('')}</div><p id="estimate"></p>
   <small>按《彩》典型课程总投入估算，包含课外听说读写。实际进度因人而异。</small></div>
   ${stages.map(([name, title, goal, note], i) => `<section class="level"><h3>${name} · ${title}</h3><p>${goal}</p><small>${note}</small><button id="stage${i}">查看${i >= 3 ? '体验课' : '课程'} ${icon('arrow')}</button></section>`).join('')}
   <h3>与 JLPT 的关系</h3><p>自 2025 年 12 月起，JLPT 合格成绩的 CEFR 参考只涵盖语言知识、读和听，不含口语、写作及互动。</p>
   <p>N5 → A1　·　N4 → A2<br>N3 → A2 或 B1（104 分起）<br>N2 → B1 或 B2（112 分起）<br>N1 → B2 或 C1（142 分起）</p>
   <small>参考资料：JF 日本语教育标准、《彩》常见问题第 14 题、JLPT 成绩说明。本篇只开放启蒙和 A1，仍需真实对话和写作反馈。</small>`
    const estimate = (n: number) => {
      for (const m of [15, 30, 60]) $('mins' + m).classList.toggle('chosen', n === m)
      const days = (hours: number) => Math.ceil((hours * 60) / n)
      $('estimate').textContent =
        `学完入门一册（A1）约 ${days(80)}–${days(100)} 天。包含游戏之外的真实交流练习。`
    }
    estimate(30)
    for (const m of [15, 30, 60]) on('mins' + m, () => estimate(m))
    stages.forEach(([name], i) =>
      on('stage' + i, () => {
        group = name
        home()
      }),
    )
  }
  function review() {
    const list = due(s, host.progress())
    const soon = allItems
      .filter((i) => s.records[i.id]?.due > today() && !list.includes(i))
      .sort((a, b) => s.records[a.id].due - s.records[b.id].due)
    const paused = s.runs.review
    const gamesDue = pendingGames(s)
    const retry = gamesDue.length
      ? `<div class="block"><b>游戏口令 · ${gamesDue.reduce((n, i) => n + s.arcade!.games[i].pending.length, 0)} 条</b><p>继续这局或重玩，独立做对就能划掉。</p>${gamesDue.map((i) => `<button class="mission" id="retryGame${i}">${titles[i][0]} · ${s.arcade!.games[i].pending.length} 条 <span>去练 →</span></button>`).join('')}</div>`
      : ''
    $('paper').innerHTML =
      `<h2>今日复习</h2><p>${reviewSummary(s, list.length) || '今天的复习已完成'}</p>${journey.reviews()}${retry}
   <p>词句独立答对后，依次隔 1、3、7、14 天再见。和居民再聊时，试试先不看中文。</p>
   ${list.length || paused ? `<button class="go" id="doReview">${paused ? '继续本轮复习' : '开始复习 · ' + Math.min(5, list.length) + ' 题'} ${icon('arrow')}</button>` : '<div class="block"><button class="go" id="learnMore">去学下一课</button></div>'}
   <details ${list.length ? '' : 'hidden'}><summary>查看复习清单与答案</summary><div id="dueList"></div></details>${soon.length ? '<h3>接下来</h3>' : ''}${soon
     .slice(0, 12)
     .map((i) => `<p class="record">${i.jp}<small>${s.records[i.id].due - today()} 天后</small></p>`)
     .join('')}`
    if (list.length || paused)
      on('doReview', () => {
        begin(s, 'review', list.slice(0, 5))
        host.save()
        play('review', true)
      })
    else
      on('learnMore', () => {
        group = '推荐'
        home()
      })
    gamesDue.forEach((i) => on('retryGame' + i, () => games.open(i)))
    journey.bindReviews()
    cards(list, $('dueList'))
  }
  function cards(items: Item[], node: HTMLElement) {
    node.innerHTML = items
      .map(
        (i, n) => `<button class="card" id="card${n}">
    ${i.product ? '<canvas></canvas>' : ''}<span lang="ja">${i.jp}${i.latin && i.skill !== 'kana' ? '<small>' + i.latin + '</small>' : ''}</span><strong>${i.zh}</strong>${icon('sound')}</button>`,
      )
      .join('')
    items.forEach((i, n) => {
      const el = $('card' + n)
      if (i.product) goods(el.querySelector('canvas')!, i.product)
      el.onclick = () => {
        const focus = () => {
          if (!node.isConnected || el.classList.contains('focus')) return
          node.querySelectorAll('.focus').forEach((b) => b.classList.remove('focus'))
          el.classList.add('focus')
          if ($('note')) $('note').textContent = i.tip
        }
        if (i.skill === 'kana') host.speak(i.clip, 1, undefined, focus)
        else {
          focus()
          host.speak(i.clip)
        }
      }
    })
  }
  const rowTools = `<div class="readRow"><button id="whole">${icon('sound')} 整行跟读</button><button id="slowRow">慢速跟读</button></div>`
  function showCards(l: Lesson, auto: boolean) {
    const row = readingFor(l.id)
    cards(l.items, $('cards'))
    if (row) {
      const letters = Array.from($('cards').querySelectorAll('button'))
      const listenRow = (rate: number) => {
        const help = '跟着亮起的字读一遍。点单个字，听它的发音。'
        $('note').textContent = help
        let current = -1
        const clear = () => letters.forEach((b) => b.classList.remove('focus'))
        host.speak(row.clip, rate, clear, (seconds) => {
          const index = letterAt(row, seconds)
          if (current === index) return
          clear()
          letters[index].classList.add('focus')
          current = index
        })
      }
      on('whole', () => listenRow(1))
      on('slowRow', () => listenRow(0.77))
      if (auto) listenRow(1)
    } else if (auto) $('cards').querySelector('button')?.click()
  }
  function readingRoom(script = 'hira', index = 0) {
    shell('假名跟读')
    const l = byLesson.get(script + index)!
    const paper = $('paper')
    paper.innerHTML = `<div class="rowTabs"><button id="hiragana" aria-pressed="${script === 'hira'}">平假名</button><button id="katakana" aria-pressed="${script === 'kata'}">片假名</button></div>
    <div class="strip"><h2>${l.title}</h2><small>一字一拍 · 点字听读</small></div>
    <div id="cards" class="letters"></div>${rowTools}
    <div class="block" id="note">先听整行，再跟着读。点字可以听单个音。</div>
    <div class="strip"><b>换一行听听</b><small>${index + 1} / ${rows.length}</small></div>
    <div class="rowGrid">${rows.map((_, i) => `<button lang="ja" aria-pressed="${i === index}" id="pickRow${i}">${byLesson.get(script + i)!.items[0].jp}</button>`).join('')}</div>
    <div class="coach">${coach(l)}</div>
    <small>语音　VOICEVOX:四国めたん</small>`
    showCards(l, host.auto())
    on('hiragana', () => readingRoom('hira', index))
    on('katakana', () => readingRoom('kata', index))
    rows.forEach((_, i) => on('pickRow' + i, () => readingRoom(script, i)))
  }
  function lessonShell(title: string, story?: number, preserveAudio = false) {
    shell(story === undefined ? title : stops[story].title, preserveAudio)
    if (story !== undefined) {
      $('direct').textContent = '本站 →'
      on('direct', () => journey.station(story))
    }
  }
  function lesson(l: Lesson, story?: number) {
    if (story !== undefined) {
      group = '推荐'
      page = 0
    }
    if (l.shop) {
      openShop(story)
      return
    }
    s.active = l.id
    host.save()
    if (s.runs[l.id]) {
      play(l.id, true, story)
      return
    }
    lessonShell(l.place, story)
    const row = readingFor(l.id)
    if (story !== undefined) $('paper').classList.add('briefing')
    $('paper').innerHTML =
      `${story === undefined ? '<small>' + l.stage + '　·　先听一遍</small>' : `<div class="postScene"><canvas id="storyPlace"></canvas><canvas id="wheat"></canvas></div><div class="storyTalk"><b>小麦</b>　${scripts[story][0] === l.id ? arrivals[story] : request(story, l.id)}</div>`}<h2>${l.title}</h2>${row ? '' : '<p>' + l.goal + '</p><div class="coach">' + coach(l) + '</div>'}${row ? rowTools : ''}<div id="cards" class="${l.items[0].skill === 'kana' ? 'letters' : ''}"></div>
   <div class="block" id="note">${l.items[0].skill === 'kana' ? '先听一遍。点选的字会在这里显示发音提示。' : '点击卡片查看解释。挑战中看提示或在拼句时听原句算跟练。'}</div>
   ${row ? '<div class="coach">' + coach(l) + '</div>' : ''}
   <button class="go" id="begin">${story === undefined ? '开始挑战' : l.items[0].skill === 'kana' ? '点亮假名灯' : '接受任务'} · ${l.items.length} 题 ${icon('arrow')}</button>`
    if (story !== undefined) {
      postcard($('storyPlace') as HTMLCanvasElement, story)
      customer($('wheat') as HTMLCanvasElement, 0, 'taking')
    }
    showCards(l, story !== undefined && host.auto())
    on('begin', () => {
      begin(s, l.id, l.items)
      host.save()
      play(l.id, true, story)
    })
  }
  function play(id: string, auto = false, story?: number) {
    const run = s.runs[id]
    const review = id === 'review'
    if (run.pos === run.ids.length) {
      finish(id, story)
      return
    }
    const item = byItem.get(run.ids[run.pos])!
    const l = lessonOf(item)
    lessonShell(review ? '小镇复习' : l.place, story, !auto && item.skill === 'kana')
    const reply = story !== undefined && !item.parts ? replies[item.id] : undefined
    const kana = item.skill === 'kana',
      build = !!item.parts,
      read = item.skill === 'read'
    const blind =
      kana && !run.result && !run.help && host.auto() && (review || !!s.records[item.id]?.right)
    const action = reply
      ? '轮到你了 · 用日语回应'
      : kana
        ? story !== undefined
          ? '听一听，点亮读这个音的灯笼'
          : '选出对应的假名'
        : build
          ? '点词块，拼出日语句子'
          : read
            ? '读一读，选出正确意思'
            : '听日语，选出正确意思'
    $('paper').innerHTML =
      `<div class="question-head"><b>${l.title}</b><small>${run.pos + 1} / ${run.ids.length}</small></div>${meter(run.pos + Number(!!run.result), run.ids.length)}
   <section class="ask"><canvas id="teacher"></canvas><div><small>${action}</small><h2 id="prompt" lang="ja"></h2></div></section>
   <div class="aids"><button id="soundJP">${icon('sound')} 听读</button><button id="slower">慢听</button><button id="assist">提示</button></div>
   <div id="answer"></div><div id="response" role="status"></div>`
    customer(
      $('teacher') as HTMLCanvasElement,
      story === undefined ? run.pos : story,
      run.result === 'pass' ? 'correct' : run.result === 'miss' ? 'wrong' : 'taking',
    )
    const prompt = () => {
      $('prompt').textContent =
        reply ??
        (blind && !run.help
          ? '♪  听音选字'
          : kana
            ? item.zh
            : build
              ? item.zh
              : read || run.help || run.result
                ? item.jp
                : '♪  听一听')
      if (run.help && !run.result)
        $('response').textContent = kana
          ? item.zh + ' · ' + item.tip
          : build || reply
            ? item.jp
            : item.tip
      else if (reply && !run.result) $('response').textContent = '先试着说出来，再选一句。听答案算跟练。'
      else if (build && !run.result) $('response').textContent = '拼句时听原句或查看提示算跟练。'
    }
    prompt()
    const speak = (speed = 1) => {
      if ((build || reply) && !run.result) assist()
      host.speak(item.clip, speed)
    }
    const assist = () => {
      run.help = true
      host.save()
      prompt()
    }
    on('assist', assist)
    if (reply && !run.result) $('soundJP').textContent = '听答案'
    on('soundJP', () => speak())
    on('slower', () => speak(0.72))
    $('assist').hidden = !!run.result
    if (!reply && !build && !read && !run.result && auto && host.auto()) speak()
    if (!reply && !build && !read && !kana && !run.result && !run.help && !host.auto())
      $('prompt').textContent = '点听读，或点提示看原文'
    const check = (ok: boolean) => {
      if (!answer(s, id, ok)) return
      if (item.product)
        host.update(
          recordAttempt(
            host.progress(),
            item.product,
            run.result === 'pass' ? 'correct' : ok ? 'assisted' : 'miss',
          ),
        )
      host.save()
      play(id, false, story)
    }
    if (run.result) {
      const good = run.result === 'pass'
      const other = byItem.get(run.confusion ?? '')
      $('response').innerHTML =
        `<div class="block explanation"><b>${good ? '✓ 独立答对' : run.result === 'miss' ? '再看一眼，下次再练' : '跟练完成'}</b><h3 lang="ja">${item.jp}</h3><p>${item.zh}</p><small>${item.tip}</small>${other ? '<button class="example" id="contrast">' + icon('sound') + '你选的是 ' + other.jp + ' · ' + other.zh + '</button>' : ''}</div>
     <button class="go" id="forward">${run.pos + 1 === run.ids.length ? (review ? '复习结算' : story === undefined ? '开口练习' : '完成任务') : '下一题'} ${icon('arrow')}</button>`
      if (other) on('contrast', () => host.speak(other.clip))
      const last = run.pos + 1 === run.ids.length
      const fast = story !== undefined && last && run.hits >= Math.ceil(run.ids.length * 0.8)
      const advanceLesson = (skipSummary: boolean) => {
        advance(s, id)
        if (skipSummary && story !== undefined) {
          delete s.runs[id]
          if (s.active === id) delete s.active
          host.save()
          journey.go(story)
          return
        }
        host.save()
        play(id, true, story)
      }
      if (fast) {
        const upcoming = nextBeat({ ...s, best: { ...s.best, [id]: run.hits } }, story)
        $('forward').innerHTML =
          (upcoming === undefined ? '继续故事' : '接下来 · ' + taskName(story, upcoming)) +
          ' ' +
          icon('arrow')
        $('forward').insertAdjacentHTML(
          'beforebegin',
          `<small>✓ 本段达标 · 独立答对 ${run.hits} / ${run.ids.length}${run.hits < run.ids.length ? ' · 待练内容已记下' : ''}</small>`,
        )
        $('forward').insertAdjacentHTML(
          'afterend',
          '<button id="extra" class="link">多练一下 · 开口或短写 →</button>',
        )
        on('extra', () => advanceLesson(false))
      }
      on('forward', () => advanceLesson(fast))
      if ((build || reply) && host.auto() && auto === false) host.speak(item.clip)
    } else if (item.parts) {
      const parts = shuffled(item.parts)
      if (parts.join('') === item.jp) parts.push(parts.shift()!)
      const chosen: number[] = []
      const assemble = () => {
        $('answer').innerHTML =
          `<div class="built">${chosen.map((k, j) => `<button id="remove${j}">${parts[k]}</button>`).join('') || '<small>点下面的词块，点这里的词可撤回</small>'}</div>
      <div class="pieces">${parts.map((v, k) => `<button id="piece${k}" ${chosen.includes(k) ? 'disabled' : ''}>${v}</button>`).join('')}</div>
      <button class="go" id="verify" ${chosen.length < parts.length ? 'disabled' : ''}>确认句子</button>`
        chosen.forEach((_, j) =>
          on('remove' + j, () => {
            chosen.splice(j, 1)
            assemble()
          }),
        )
        parts.forEach((_, k) =>
          on('piece' + k, () => {
            chosen.push(k)
            assemble()
          }),
        )
        on('verify', () =>
          check(
            matches(
              item,
              chosen.map((k) => parts[k]),
            ),
          ),
        )
      }
      assemble()
    } else {
      const choices = shuffled([item, ...shuffled(l.items.filter((a) => a.id !== item.id)).slice(0, 2)])
      $('answer').className = kana ? 'kana' + (story === undefined ? '' : ' letterLamps') : 'answers'
      choices.forEach((option) => {
        const btn = document.createElement('button')
        btn.textContent = kana || reply ? option.jp : option.zh
        if (reply || kana) btn.lang = 'ja'
        btn.onclick = () => {
          if (item !== option) run.confusion = option.id
          check(item === option)
        }
        $('answer').append(btn)
      })
    }
  }
  function finish(id: string, story?: number) {
    const run = s.runs[id],
      l = byLesson.get(id)
    lessonShell(l?.place ?? '小镇复习', story)
    const next = story === undefined ? undefined : nextBeat(s, story)
    const retry = next === id
    const focus = retry ? l!.items.filter((i) => s.records[i.id]?.interval === 0) : []
    const onward =
      next === undefined
        ? '继续故事'
        : retry
          ? '再试一次 · ' + l!.title
          : '接下来 · ' + taskName(story!, next)
    const exit = (self?: boolean, continueStory = false) => {
      if (self !== undefined) s.output[id] = self
      delete s.runs[id]
      if (s.active === id) delete s.active
      host.save()
      if (l && group !== '推荐' && group !== l.stage) group = '推荐'
      if (continueStory && story !== undefined) journey.go(story)
      else home(l ? 0 : 1)
    }
    $('paper').innerHTML =
      `<div class="ticket"><canvas id="graduate"></canvas><div><small>${l?.title ?? '本轮复习'}</small><h2>独立答对 ${run.hits} / ${run.ids.length}</h2></div></div>
    <p>${l ? (run.hits >= Math.ceil(run.ids.length * 0.8) ? '本轮达标。' : '本轮未达标。') : ''}${run.ids.length === run.hits ? '全部独立完成。' : '跟练和错题已加入复习。'}</p>
    ${focus.length ? `<div class="storyTalk"><b>小麦</b>　这几个再听一遍吧。下一轮独立答对 ${Math.ceil(run.ids.length * 0.8)} 题就能继续。</div><div id="focus"></div>` : ''}
    ${story === undefined ? '' : `<button class="go" id="storyNext">${onward} ${icon('arrow')}</button>`}
    ${
      l
        ? `<section class="block"><h3>换你来说或写</h3><p>${l.task}</p>
      <textarea maxlength="400" placeholder="可直接说出来，也可在这里练习书写。文字不会保存。" aria-label="练习书写"></textarea>
      <button class="go" id="compare">我试过了，查看示例</button><div id="sample"></div></section>`
        : ''
    }
    <button class="go" id="return">${l ? '先回路线' : '回到复习清单'}</button>`
    if (focus.length) cards(focus, $('focus'))
    if (story !== undefined) on('storyNext', () => exit(undefined, true))
    customer($('graduate') as HTMLCanvasElement, 0, 'correct')
    on('return', () => exit())
    on('back', () => exit())
    if (!l) {
      on('back', () => exit())
      on('direct', () => {
        delete s.runs[id]
        openShop()
      })
    }
    if (l)
      on('compare', () => {
        $('compare').hidden = true
        $('sample').innerHTML =
          `<p lang="ja">${l.sample}</p><small>示例只是一种说法。意思说全了吗？是否依赖提示？请自评，系统不判发音和自由写作。</small>
     <div class="aids"><button id="retry">还需练习</button><button id="can">我能做到</button></div>`
        on('retry', () => exit(false, true))
        on('can', () => exit(true, true))
      })
  }
  return () => {
    group = '推荐'
    home()
  }
}
