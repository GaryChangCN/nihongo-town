import { met } from '../core/friends.ts'
import { meetings, people } from '../core/neighbors.ts'
import { arrivals, cues, taskName, nextBeat, chapter } from '../core/story.ts'
import { stops } from '../core/journey.ts'
import { customer } from '../art/customer.ts'
import { scene, floats, spots, lamps } from '../art/scenes.ts'
import { toy, tokens, icons } from '../art/toys.ts'
import { gloss } from '../core/gloss.ts'
import {
  titles,
  coins,
  objects,
  packs,
  roomNames,
  turns,
  gear,
  foods,
  drinks,
  colors,
  sides,
} from '../core/arcade.ts'
import {
  prepareStoryRound,
  solution,
  current,
  labels,
  select,
  submit,
  advanceGame,
  startGame,
  rollback,
  stars,
  describe,
  guide,
  lanterns,
  money,
  clockFace,
  count,
  type GameRun,
} from '../core/play.ts'
import { today, type Study } from '../core/study.ts'
import { icon } from './icons.ts'
import './games.css'
const get = (id: string) => document.getElementById(id)!
const on = (id: string, f: () => void) => {
  get(id).onclick = f
}
const draw = (id: string, name: string) => toy(get(id) as HTMLCanvasElement, name)
interface Host {
  shell: (title: string) => void
  save: () => void
  shop: () => void
  home: () => void
  station: (i: number) => void
  stop: () => void
  speak: (file: string, speed?: number) => void
  auto: () => boolean
  shopBest: () => number
  proceed: (i: number) => void
}
const order = [0, 2, 8, 7, 3, 4, 1, 6, 9, 10, 11, 5]
export const unfinished = (s: Study, i: number) => {
  const r = s.arcade?.games[i]?.run
  return !!r && r.phase !== 'done'
}
const largeIcons = [3, 8, 9]
const instructions = [
  '按听到的顺序点气球。每个音点一次。',
  '听数字，把取卡码输入读卡机。',
  '点房间里的虚线圈，依次放好物品。',
  '选两样装进餐盒。再点同一样就能取出。',
  '调好起床时间。半点键可在整点和半点之间切换。',
  '',
  '点钱币付款，同一面额可重复使用。',
  '红箭头是猫的朝向。每点一次，转向后走一格。',
  '每点一次接一杯，再选堂食或外带。',
  '为天气和活动各带一件。再点可取出。',
  '各选一个月份、日期和图章，点同类可替换。',
  '先选颜料，再点灯笼。选中的颜色能重复使用。',
]
export function arcade(s: Study, a: Host) {
  const sprite = document.createElement('canvas')
  const best = (i: number) => (i === 5 ? a.shopBest() : (s.arcade?.games[i]?.best ?? 0))
  function menu() {
    a.shell('自由练习')
    const main = chapter(s)
    get('paper').innerHTML =
      `${main < 0 ? '' : `<button class="mission" id="toStory">继续故事 · ${stops[main].title} →</button>`}<div class="strip"><b>选一个地方去玩</b><small>独立完成 ${order.reduce((n, k) => n + best(k), 0)} / 60 ★</small></div><p class="playNote">每站 5 轮。听不懂可以看提示，改对就能继续。</p>
 <div class="playGrid">${order.map((i) => `<button id="game${i}"><canvas id="gIcon${i}"></canvas><b>${titles[i][0]}</b><small>${titles[i][1]}</small><strong>${unfinished(s, i) ? '继续 · ' + (s.arcade!.games[i].run!.index + 1) + '/5' : best(i) ? '★ ' + best(i) + ' / 5' : '开始玩 →'}</strong></button>`).join('')}</div>`
    if (main >= 0) on('toStory', () => a.proceed(main))
    for (const i of order) {
      draw('gIcon' + i, icons[i])
      on('game' + i, () => open(i))
    }
  }
  function open(i: number, story = false) {
    if (i === 5) {
      a.shop()
      return
    }
    const r = startGame(s, i)
    if (story) prepareStoryRound(s, i, r)
    a.save()
    a.shell(titles[i][0])
    const paper = get('paper')
    paper.classList.add('inGame')
    get('direct').innerHTML = (story ? '本站' : '换游戏 ') + icon('arrow')
    on('direct', story ? () => a.station(i) : menu)
    on('back', a.home)
    function render(begin = false, fx = '', action?: number) {
      if (r.phase === 'done') {
        results(i, r, story)
        return
      }
      const q = current(i, r),
        won = r.phase === 'solved',
        wrong = r.phase === 'wrong',
        assisted = r.hint || r.missed
      const listen = s.arcade!.listen
      const conceal = !!(listen || i === 0 || i === 1) && !assisted && !won
      const step = assisted && !won ? guide(i, r) : ''
      const msg = won
        ? { star: '★ 独立完成', fix: '✓ 已改对', guide: '✓ 跟练完成' }[r.ratings.at(-1)!]
        : wrong
          ? '再试一次'
          : assisted
            ? '跟着做'
            : r.deck.indexOf(r.deck[r.index]) < r.index
              ? '再试一遍'
              : '自己试试'
      const ready = step === '确认'
      const hint =
        i === 8 && wrong && step === labels[i][q.target.at(-1)!] && r.actions.some((k) => k >= 3)
          ? '点「' + labels[i][q.target.at(-1)!] + '」可以换。'
          : ready
            ? '对啦，点「' + titles[i][2] + '」'
            : step === '撤回'
              ? '点「撤回」，再试一次'
              : '下一步，点「' + step + '」'
      const vocab = gloss(i, r)
      const note = wrong ? advice(i, r) : ''
      const memory = met(s, i)
      const who = people[meetings[i].who]
      const personal =
        story &&
        memory &&
        r.index === 1 &&
        s.arcade!.games[i].games === 0 &&
        [3, 8, 11].includes(i) &&
        q.target[0] === (i === 8 ? memory.pick + 1 : memory.pick)
      const status = won
        ? (personal ? who.name + '记得你选了' + who.things[memory.pick] + '！ ' : '') + q.tip
        : wrong
          ? note + '　' + hint
          : assisted
            ? hint
            : instructions[i]
      const line = personal
        ? i === 11
          ? '左边那盏，照你选的颜色来！'
          : '还记得你点了什么吗？听听这份订单。'
        : i === 11 && r.index === 0
          ? arrivals[i]
          : r.deck.indexOf(r.deck[r.index]) < r.index
            ? '刚才的口令又来了，试试不看提示。'
            : cues[i][r.index]
      paper.innerHTML = `${!story || won ? '' : '<div class="cue"><b>' + (personal ? who.name : '小麦') + '</b>　' + line + '</div>'}<div class="playTop"><b>第 ${r.index + 1} / ${count} 轮</b><span class="playStars">${Array.from({ length: count }, (_, j) => (r.ratings[j] === 'star' ? '★' : r.ratings[j] ? '✓' : '☆')).join(' ')}</span>${i < 2 ? '<span>听音挑战</span>' : `<button id="playMode">${listen ? '纯听模式' : '听读模式'} ⇄</button>`}</div>
 <div class="orderTalk"><canvas id="speaker"></canvas><div><small>${msg}</small><div lang="ja" id="saying">${conceal ? '♪　听一听' : q.jp}</div>${assisted || won ? '<p>' + q.zh + '</p>' : ''}</div></div>
 <div class="playTools"><button id="normal">${icon('sound')} 听一遍</button><button id="slow">慢听</button><button id="help" ${won || assisted ? 'disabled' : ''}>${won ? '已完成' : assisted ? '已提示' : '看提示'}</button></div>
 <div class="stage s${i} ${fx}"><canvas id="board"></canvas>${overlay(i, r, step)}${won ? '<div class="party" aria-hidden="true">' + Array.from({ length: 16 }, (_, n) => '<i style="--n:' + n + '">✦</i>').join('') + '</div>' : ''}</div>
 <div class="inventory" aria-live="polite">${i === 2 ? '<canvas id="moving"></canvas>' : ''}<span>${describe(i, r)}</span></div>
 ${!won ? controls(i, r, step) : ''}
 <div class="playHint ${wrong ? 'bad' : won ? 'nice' : ''}" role="status">${status}</div>
 <div class="playFoot">${won ? '<button class="go" id="nextRound">' + (r.index === 4 ? '查看战绩' : story ? '继续故事' : '下一轮') + icon('arrow') + '</button>' : '<button id="reverse" class="' + (step === '撤回' ? 'glow' : '') + '">撤回</button><button id="empty">清空</button><button id="deliverGame" class="go ' + (ready ? 'glow' : '') + '">' + titles[i][2] + icon('arrow') + '</button>'}</div>
 ${won || assisted ? '<div class="echo">' + vocab.map((w, n) => '<button id="echo' + n + '">' + icon('sound') + '<div><b lang="ja">' + w.jp + '</b><small>' + (w.jp !== w.spoken && i >= 2 ? w.spoken + ' · ' : '') + w.zh + '</small></div></button>').join('') + '</div>' : ''}
 <small class="helpRule">${won ? '点词慢听，跟着说一遍。' : '重听不限次数。看提示算跟练，独立完成得星。'}</small>`
      vocab.forEach((w, n) => {
        if (get('echo' + n))
          on('echo' + n, () => {
            a.speak(w.clip, 0.83)
            paper.querySelectorAll('.echo button').forEach((b) => b.classList.remove('current'))
            get('echo' + n).classList.add('current')
          })
      })
      customer(
        get('speaker') as HTMLCanvasElement,
        personal ? who.face : r.index,
        won ? 'correct' : wrong ? 'wrong' : 'taking',
      )
      scene(get('board') as HTMLCanvasElement, i, r, sprite)
      if (i === 2)
        draw('moving', tokens[i][Number(q.prop![Math.min(r.actions.length, q.prop!.length - 1)])])
      on('normal', () => a.speak(q.clip))
      on('slow', () => a.speak(q.clip, 0.72))
      if (i >= 2)
        on('playMode', () => {
          s.arcade!.listen = !listen
          a.save()
          render(!listen)
        })
      if (begin && a.auto() && !won) a.speak(q.clip)
      if (won) {
        on('nextRound', () => {
          advanceGame(r)
          a.save()
          if (story && r.phase !== 'done') {
            a.proceed(i)
            return
          }
          render(true)
          paper.scrollTop = 0
        })
      } else {
        on('help', () => {
          r.hint = true
          a.save()
          render()
        })
        on('reverse', () => {
          rollback(r)
          a.save()
          render()
        })
        on('empty', () => {
          rollback(r, true)
          a.save()
          render()
        })
        on('deliverGame', () => {
          if (!r.actions.length || r.phase === 'wrong') {
            get('paper').querySelector('.playHint')!.textContent = r.actions.length
              ? '请先改一下，再提交。' + hint
              : assisted
                ? hint
                : instructions[i]
            return
          }
          const ok = submit(s, i, today())
          a.save()
          render(false, ok ? 'win' : 'shake')
          if (ok && i > 1 && a.auto()) a.speak(q.clip)
        })
        labels[i].forEach((_, k) => {
          const el = get('move' + k)
          if (!el) return
          if (get('token' + k)) draw('token' + k, tokens[i][k])
          if (k === action) el.classList.add('pop')
          el.onclick = () => {
            if (!select(i, r, k)) {
              paper.querySelector('.playHint')!.textContent =
                i === 11 && lanterns(r.actions).paint < 0
                  ? '先选一种颜色。'
                  : i === 7 && r.actions.length < q.target.length
                    ? '路走到头了，先撤回一步。'
                    : '已经放满了，先撤回或清空。'
              return
            }
            a.save()
            render(false, 'act', k)
            if (a.auto() && i === 0) a.speak('hira0-' + k + '.mp3')
            if (i === 1 && a.auto()) a.speak((k < 5 ? 'digits-' + k : 'numbers-' + (k - 5)) + '.mp3')
          }
        })
      }
    }
    render(true)
  }
  function results(i: number, r: GameRun, story = false) {
    const next = nextBeat(s, i)
    const v = s.arcade!.games[i]
    get('paper').innerHTML =
      `<div class="ticket"><canvas id="prize"></canvas><div><small>${titles[i][0]} · 第 ${v.games} 局</small><h2>${stars(r) === count ? '满星过关！' : '完成 5 轮！'}</h2></div></div>
 <div class="totals">${['star', 'guide', 'fix'].map((t, j) => '<span><b>' + r.ratings.filter((x) => x === t).length + '</b>' + ['独立完成', '跟练', '改对'][j] + '</span>').join('')}</div>
 ${story || chapter(s) === i ? `<button class="go" id="storyNext">${next !== undefined ? '接下来 · ' + taskName(i, next) : '继续故事'} ${icon('arrow')}</button>` : ''}
 <button id="rolePlay" class="playLink"><canvas id="roleArt"></canvas><div><b>换你说日语</b><small>遮住台词，看图说一遍</small></div><span>试试看 →</span></button>
 <div class="block"><b>本局回听　·　最佳 ${v.best} 星</b>${r.deck.map((n, j) => `<button class="tape" id="tape${j}"><span>${r.ratings[j] === 'star' ? '★' : '✓'}</span><div lang="ja">${packs[i][n].jp}<small>${packs[i][n].zh}</small></div>${icon('sound')}</button>`).join('')}</div>
 <p>${v.pending.length ? '还剩 ' + v.pending.length + ' 条口令，再玩时优先练。' : '这局的口令都独立完成过了。'}</p>
 <button class="go" id="againGame">再玩一局</button><div class="playTools"><button id="lessonStation">去本站学习</button><button id="moreGames">换个地方</button></div>`
    customer(get('roleArt') as HTMLCanvasElement, r.index, 'taking')
    if (get('storyNext')) on('storyNext', () => a.proceed(i))
    on('rolePlay', () => reverseRoles(i, r, story))
    draw('prize', icons[i])
    r.deck.forEach((n, j) => on('tape' + j, () => a.speak(packs[i][n].clip)))
    on('againGame', () => open(i))
    on('moreGames', menu)
    on('lessonStation', () => a.station(i))
    get('paper').scrollTop = 0
  }
  // 用刚刚完成的场景做口头回忆，先展示实物，再播放示例。不收集录音。
  function reverseRoles(i: number, r: GameRun, story: boolean) {
    const record = s.arcade!.games[i]
    const deck = [...new Set(r.deck)].sort(
      (x, y) => Number(record.pending.includes(y)) - Number(record.pending.includes(x)),
    )
    const roles = [
      '按顺序读出这些音',
      '向柜员报出取卡码',
      '告诉小猫物品在哪儿',
      '换你向店员点早餐',
      '告诉朋友几点起床',
      '',
      '向顾客报出价格',
      '给小猫指路',
      '换你向店员点饮料',
      '说说天气和你的计划',
      '和朋友聊聊这一天',
      '告诉伙伴怎样给灯笼上色',
    ]
    const paper = get('paper')
    function show(n: number, reveal = false) {
      a.stop()
      const id = deck[n],
        index = r.deck.indexOf(id),
        q = packs[i][id]
      const frame: GameRun = { ...r, index, actions: solution(i, q), phase: 'solved' }
      paper.innerHTML = `<div class="strip"><b>换你说日语 · ${n + 1} / ${deck.length}</b><button class="link" id="toScore">返回战绩</button></div>
 <h3>${roles[i]}</h3>
 <div class="stage s${i}"><canvas id="board"></canvas>${overlay(i, frame, '')}</div>
 <div class="inventory">${q.zh}</div>
 ${
   reveal
     ? `<div class="block"><small>听听示例，再跟着说一遍</small><div id="saying" lang="ja">${q.jp}</div><div class="playTools"><button id="repeat">${icon('sound')} 听一遍</button><button id="saySlow">慢听</button><button id="hideLine">遮住</button></div></div>
 <div class="playTools"><button id="later">还要练</button><button class="go" id="said">说出来了</button></div>
 <small>自己判断。选「还要练」会把这句放进游戏复习。</small>`
     : `<p>先自己说，再听听小猫怎么说。</p><button class="go" id="showLine">听示例，对一下 ${icon('sound')}</button><small class="helpRule">不录音，不计星。</small>`
 }`
      scene(get('board') as HTMLCanvasElement, i, frame, sprite)
      paper.scrollTop = 0
      const finish = () => {
        a.stop()
        results(i, r, story)
      }
      on('toScore', finish)
      if (!reveal) {
        on('showLine', () => {
          show(n, true)
          a.speak(q.clip)
        })
        return
      }
      on('repeat', () => a.speak(q.clip))
      on('saySlow', () => a.speak(q.clip, 0.72))
      on('hideLine', () => show(n))
      const next = () => (n === deck.length - 1 ? finish() : show(n + 1))
      on('said', next)
      on('later', () => {
        if (!record.pending.includes(id)) record.pending.push(id)
        a.save()
        next()
      })
    }
    show(0)
  }
  return { open, menu, best }
}

function overlay(i: number, r: GameRun, step: string) {
  const a = r.actions
  const hot = (k: number, [x, y]: number[], inside: string, css = '') =>
    `<button class="hit ${css} ${step === labels[i][k] ? 'glow' : ''}" aria-label="${labels[i][k]}" id="move${k}" style="left:${x / 1.8}%;top:${y}%" ${r.phase === 'solved' ? 'disabled' : ''}>${inside}</button>`
  if (i === 0)
    return floats.map((xy, k) => hot(k, xy, labels[i][k], a.at(-1) === k ? 'picked' : '')).join('')
  if (i === 1) return '<b class="lcd">' + describe(i, r) + '</b>'
  if (i === 2)
    return spots
      .map((xy, k) => hot(k, xy, a.includes(k) ? '' : labels[i][k], a.includes(k) ? 'filled' : ''))
      .join('')
  if (i === 4) return [12, 3, 6, 9].map((n, j) => '<b class="tick tick' + j + '">' + n + '</b>').join('')
  if (i === 6)
    return (
      '<b class="bill">' +
      (current(i, r).prop ? '半額　−50%' : 'お会計') +
      '</b>' +
      a
        .map(
          (k, j) =>
            '<span class="cash" style="left:' +
            (36 + (j % 5) * 27) / 1.8 +
            '%;top:' +
            (j < 5 ? 48 : 70) +
            '%">' +
            coins[k] +
            '</span>',
        )
        .join('')
    )
  if (i === 10)
    return (
      '<b class="date">' +
      [0, 1]
        .map(
          (j) =>
            labels[10][a.find((k) => (j ? k >= 2 && k < 6 : k < 2)) ?? -1] ?? (j ? '＿ 日' : '＿ 月'),
        )
        .join(' ') +
      '</b>'
    )
  if (i === 11) return lamps.map((xy, k) => hot(k + 3, xy, labels[i][k + 3].slice(0, 1))).join('')
  return ''
}
function controls(i: number, r: GameRun, step: string) {
  const a = r.actions
  let list = labels[i].map((_, k) => k)
  if (i === 0 || i === 2) return ''
  if (i === 1) list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]
  if (i === 11) list = [0, 1, 2]
  return (
    '<div class="gameKeys keys' +
    i +
    '">' +
    list
      .map((k) => {
        const chosen = i === 11 ? lanterns(a).paint === k : [3, 8, 9, 10].includes(i) && a.includes(k)
        const hasArt = largeIcons.includes(i) || (i === 10 && k >= 6) || i === 11
        const text = (i === 7 ? ['↑ ', '↱ ', '↰ '][k] : '') + labels[i][k]
        return `<button id="move${k}" aria-label="${labels[i][k]}" class="${chosen ? 'picked' : ''} ${step === labels[i][k] ? 'glow' : ''}">${hasArt ? '<canvas id="token' + k + '"></canvas>' : ''}${text}</button>`
      })
      .join('') +
    '</div>'
  )
}
function advice(i: number, r: GameRun) {
  const q = current(i, r),
    a = r.actions
  if (i === 6)
    return (
      (q.prop ? '半額要付一半。' : '') +
      (money(a) < q.target[0]
        ? '还差 ' + (q.target[0] - money(a))
        : '多付了 ' + (money(a) - q.target[0])) +
      ' 円。'
    )
  if (i === 4) return clockFace(a) % 2 !== q.target[0] % 2 ? '听听有没有「半」。' : '再核对小时。'
  if (i === 2) {
    const j = q.target.findIndex((k, n) => a[n] !== k)
    return objects[Number(q.prop![j])] + '应该在' + roomNames[q.target[j]] + '。'
  }
  if (i === 8) {
    const cups = a.filter((n) => n < 3)
    if (cups.some((n) => n !== q.target[0])) return '这次点的是' + drinks[q.target[0]] + '。'
    if (cups.length !== q.target.length - 1) return '杯数不对。要 ' + (q.target.length - 1) + ' 杯。'
    return q.target.at(-1) === 4 ? '持ち帰り 是外带。' : '店内 是堂食。'
  }
  if (i === 7) {
    const j = q.target.findIndex((k, n) => a[n] !== k)
    return '第 ' + (j + 1) + ' 步要' + turns[q.target[j]] + '。'
  }
  if (i === 11) {
    const j = lanterns(a).lamps.findIndex((k, n) => k !== q.target[n])
    return sides[j] + '灯笼要涂' + colors[q.target[j]] + '色。'
  }
  if (i === 3 || i === 9) {
    const missing = q.target.find((k) => !a.includes(k))!,
      extra = a.find((k) => !q.target.includes(k)),
      names = i === 3 ? foods : gear
    return (extra === undefined ? '' : '取出' + names[extra] + '，') + '放入' + names[missing] + '。'
  }

  if (i === 10) return '缺少「' + labels[i][q.target.find((k) => !a.includes(k))!] + '」章。'
  const pos = q.target.findIndex((n, j) => n !== a[j])
  return '第 ' + (pos + 1) + ' 个应是「' + labels[i][q.target[pos]] + '」。'
}
