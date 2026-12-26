import { reviewSummary } from '../core/reviews.ts'
import { people, meetings } from '../core/neighbors.ts'
import { practiceTalks, memoriesOf, needsTalk } from '../core/friends.ts'
import { neighbors } from './neighbors.ts'
import {
  scripts,
  arrivals,
  departures,
  souvenirs,
  request,
  taskName,
  chapter,
  done,
  pathAt,
  nextBeat,
  cues,
} from '../core/story.ts'
import { icons, toy } from '../art/toys.ts'

import { byItem, byLesson, type Lesson } from '../core/course.ts'
import { stops, missions, examples, mainLessons, type Mission } from '../core/journey.ts'
import {
  dueStops,
  visit,
  scheduled,
  startVisit,
  submitVisit,
  forwardVisit,
  qualified,
} from '../core/passport.ts'
import { today, shuffled, type Study } from '../core/study.ts'
import { postcard } from '../art/postcard.ts'
import { customer } from '../art/customer.ts'
import { icon } from './icons.ts'
import './adventure.css'
const el = (id: string) => document.getElementById(id)!
const on = (id: string, fn: () => void) => {
  el(id).onclick = fn
}
const pad = (i: number) => String(i + 1).padStart(2, '0')
const stamp = (i: number, lit: boolean) =>
  `<span class="seal ${lit ? 'lit' : ''}">${stops[i].stamp}</span>`
interface Actions {
  games: { open: (i: number, story?: boolean) => void; menu: () => void; best: (i: number) => number }
  shell: (title: string) => void
  save: () => void
  speak: (file: string, speed?: number, after?: () => void) => void
  auto: () => boolean
  home: (page?: number) => void
  lesson: (l: Lesson, story?: number) => void
  reading: () => void
  library: () => void
  trip: () => void
}
export function adventure(s: Study, a: Actions) {
  const friends = neighbors(s, a)
  const wins = () => stops.filter((_, i) => visit(s, i)?.dates.length).length
  const cleared = () => mainLessons.filter((l) => qualified(s, l.id)).length
  const label = (i: number, summary = false) => {
    const v = visit(s, i)
    if (v?.run && !summary) return '继续任务'
    if (!v?.dates.length) return '情境挑战'
    if (v.dates.length === 3) return '复测完成'
    const delta = scheduled(v) - today()
    return delta <= 0 ? '到期复测' : delta + ' 天后复测'
  }
  function steps(i: number) {
    const path = pathAt(i),
      b = nextBeat(s, i)
    return `<div class="trail" aria-label="本站进度">${path.map((x) => `<span class="${done(s, i, x) ? 'past' : x === b ? 'here' : ''}" title="${taskName(i, x)}">${x === 'seal' ? '章' : typeof x === 'number' || x === 'shop' ? '★' : '●'}</span>`).join('')}</div>`
  }
  function shelf() {
    return `<div class="keepsakes">${stops.map((t, j) => `<button id="gift${j}" aria-label="${souvenirs[j]} · ${t.title}" class="${nextBeat(s, j) === undefined ? 'earned' : chapter(s) === j ? 'active' : ''}"><canvas></canvas></button>`).join('')}</div>`
  }
  function gifts() {
    icons.forEach((id, j) => {
      toy(el('gift' + j).querySelector('canvas')!, id)
      on('gift' + j, () => station(j))
    })
  }
  function banner(i: number, title: string, button: string) {
    return `<section class="vista"><canvas id="view"></canvas><canvas id="guideCat"></canvas><div><small>第 ${pad(i)} 站 · ${stops[i].title}</small><h2>${title}</h2><button id="continue" class="go">${button} ${icon('arrow')}</button></div></section>`
  }
  function paint(i: number, fn: () => void) {
    postcard(el('view') as HTMLCanvasElement, i)
    customer(el('guideCat') as HTMLCanvasElement, 0, 'taking')
    on('continue', fn)
  }
  function ending() {
    a.shell('樱花节 · 灯火满街')
    el('paper').innerHTML =
      banner(11, '小麦在灯下等你', '查看成长记录') +
      `<div class="block"><b>小麦　また明日。</b><p>${departures[11]}</p><p>12 件纪念品 · 12 枚印章 · 80 课达标</p></div>${shelf()}
    <button id="revisit" class="mission">听小麦说「明天见」 ${icon('sound')}</button>
    <p>明天再回来，换个情境试试。点纪念品可以重访每一站。</p>`
    paint(11, () => a.home(2))
    gifts()
    const bye = byItem.get('message-4')!.clip
    on('revisit', () => a.speak(bye))
    if (a.auto()) a.speak(bye)
    el('guideCat').insertAdjacentHTML(
      'afterend',
      '<section class="finale" aria-hidden="true">' +
        Array.from({ length: 20 }, (_, n) => '<i style="--angle:' + n * 18 + 'deg">✦</i>').join('') +
        '</section>',
    )
  }
  function resumeReward() {
    return stops.findIndex((_, i) => {
      const r = visit(s, i)?.run
      return r?.story && !r.version && !r.practice && nextBeat(s, i) === undefined
    })
  }
  function go(i = chapter(s)) {
    if (i < 0) {
      ending()
      return
    }
    const b = nextBeat(s, i)
    if (b === undefined) {
      go()
      return
    }
    if (needsTalk(s, i)) {
      friends.open(i, () => go(i))
      return
    }
    if (b === 'seal') play(i, true)
    else if (typeof b === 'number') a.games.open(i, true)
    else a.lesson(byLesson.get(b)!, i)
  }
  function home(pending: number) {
    const reward = resumeReward(),
      n = reward >= 0 ? reward : chapter(s),
      i = n === -1 ? 11 : n,
      t = stops[i],
      b = nextBeat(s, i)
    const summary = reviewSummary(s, pending)
    const practiced = s.day === today() ? s.today : 0
    const meeting = meetings[i],
      meetNow = reward < 0 && b !== undefined && needsTalk(s, i)
    const started =
      !!s.friends?.runs[i] ||
      !needsTalk(s, i) ||
      pathAt(i).some((x) => done(s, i, x)) ||
      !!s.arcade?.games[i]?.run ||
      t.ids.some((id) => s.runs[id] || s.active === id)
    const line =
      reward >= 0
        ? departures[i]
        : b === undefined
          ? departures[11]
          : meetNow
            ? i === 0
              ? '我是小麦！樱花节前，陪我把小镇的灯笼点亮吧。先来喝一杯！'
              : meeting.scene
            : !started
              ? arrivals[i]
              : typeof b === 'number'
                ? cues[i][b - 1]
                : b === 'seal'
                  ? t.story + ' 现在由你独立完成。'
                  : request(i, b)
    el('paper').innerHTML =
      `<div class="strip"><b>樱花节之约 · A1</b><small>今日 ${practiced >= s.target ? practiced + ' 题 ✓' : practiced + '/' + s.target + ' 题'}　·　${wins()}/12 枚章</small></div>
    ${banner(i, reward >= 0 ? souvenirs[i] : b === undefined ? '灯火满街' : meetNow ? '和' + people[meeting.who].name + '聊聊' : taskName(i, b), reward >= 0 ? '领取纪念品' : b === undefined ? '重温结局' : started ? '继续故事' : i ? '前往本站' : '跟小麦出发')}
    <section class="storyTalk"><b>${meetNow && i ? '偶遇' : '小麦'}</b>　${line}${steps(i)}</section>
    <button class="locals" id="seeFriends"><span>${people.map((_, j) => '<canvas id="local' + j + '"></canvas>').join('')}</span><div><b>居民手帐</b><small>已认识 ${people.filter((_, j) => memoriesOf(s, j).length).length}/4 · 去串门</small></div>${icon('arrow')}</button>
    <div class="strip"><h3>旅行纪念品 · ${stops.filter((_, j) => nextBeat(s, j) === undefined).length}/12</h3><button class="link" id="listenKana">假名跟读</button><button class="link" id="library">全部课程 →</button></div>
    ${shelf()}
    ${summary ? '<button id="dueNow" class="mission">今日复习 · ' + summary + ' <span>→</span></button>' : ''}
    <div class="road tour">${stops
      .map((st, j) => {
        const p = pathAt(j),
          k = p.filter((x) => done(s, j, x)).length
        return `<button id="stop${j}" class="lesson ${n === j ? 'current' : ''}">${stamp(j, !!visit(s, j)?.dates.length)}<span><b>${pad(j)}　${st.title}</b><small>${k}/${p.length} 步 · ${k === p.length ? '已获得' + souvenirs[j] : j === n ? '正在这里' : st.goal.split(/[，。]/)[0]}</small></span>${icon('arrow')}</button>`
      })
      .join('')}</div><button class="go" id="trip">换你来买 · 便利店对话</button>`
    paint(i, () => (reward >= 0 ? play(reward, true) : go()))
    gifts()
    people.forEach((p, j) =>
      customer(
        el('local' + j) as HTMLCanvasElement,
        p.face,
        memoriesOf(s, j).length ? 'correct' : 'taking',
      ),
    )
    on('seeFriends', friends.showBook)
    if (meetNow) customer(el('guideCat') as HTMLCanvasElement, people[meeting.who].face, 'taking')
    on('listenKana', a.reading)
    on('library', a.library)
    on('trip', a.trip)
    if (el('dueNow')) on('dueNow', () => a.home(1))
    stops.forEach((_, j) => on('stop' + j, () => station(j)))
  }
  function station(i: number) {
    const t = stops[i],
      v = visit(s, i),
      b = nextBeat(s, i)
    a.shell('第 ' + pad(i) + ' 站')
    el('paper').innerHTML = `<div class="strip"><h2>${t.title}</h2>${stamp(i, !!v?.dates.length)}</div>
    <div class="storyTalk"><b>小麦</b>　${b === undefined ? departures[i] : arrivals[i]}${steps(i)}</div>
    <button class="go" id="jump">${b === undefined ? '继续小镇故事' : '出发 · ' + taskName(i, b)} ${icon('arrow')}</button>
    <button id="visitFriend" class="mission">找${people[meetings[i].who].name}聊聊 · ${meetings[i].place} →</button>
    <div class="strip"><h3>${b === undefined ? '已获得' : '本站纪念品'} · ${souvenirs[i]}</h3><small>★ 实战　● 学习</small></div>
    <p>${t.goal}</p>
    ${scripts[i].map((x, j) => `<button id="unit${j}" class="record"><b>${typeof x === 'number' || x === 'shop' ? '★' : '●'}　${taskName(i, x)}</b><small>${done(s, i, x) ? '✓' : b === x ? '当前 →' : typeof x === 'number' ? '同局练习' : '去练'}</small></button>`).join('')}
    <button class="mission" id="challenge">✦　${label(i)} <span>去挑战 →</span></button>
    <p>全程不用提示、全部答对可盖章。完成所有步骤领取纪念品。</p>
    <div class="block"><b>开口与短写 · ${v?.oral === true ? '已自评通过' : v?.oral === false ? '还要练' : '未自评'}</b><p>${t.oral}</p>
    <button class="go" id="show">我试过了，看示例</button><div id="sample"></div></div>
    ${i === 5 ? '<button class="go" id="trip">加练 · 换你来买</button>' : ''}`
    bindExample(i, (oral) => {
      const entry = ((s.passport ??= {})[t.key] ??= { tries: 0, dates: [] })
      entry.oral = oral
      a.save()
      station(i)
    })
    on('visitFriend', () => friends.open(i, b !== undefined ? () => go(i) : undefined))
    on('jump', () => (resumeReward() === i ? play(i, true) : go(i)))
    on('challenge', () => play(i, b === 'seal'))
    if (i === 5) on('trip', a.trip)
    scripts[i].forEach((x, j) =>
      on('unit' + j, () =>
        x === b ? go(i) : typeof x === 'number' ? a.games.open(i) : a.lesson(byLesson.get(x)!),
      ),
    )
  }
  function progress() {
    const n = wins(),
      ok = cleared()
    const complete = chapter(s) === -1
    return `<section class="block"><div class="strip"><b>${complete ? '樱花节通关纪念册' : 'A1 主线集章册'}</b><small>${n} / 12 枚</small></div>
 <div class="collection">${stops.map((t, i) => `<button id="seal${i}" aria-label="${t.title}">${stamp(i, !!visit(s, i)?.dates.length)}</button>`).join('')}</div>
 <p>纪念品 ${stops.filter((_, i) => nextBeat(s, i) === undefined).length}/12　·　基础课达标 ${ok}/${mainLessons.length}　·　跨日复测完成 ${stops.filter((_, i) => visit(s, i)?.dates.length === 3).length}/12</p>
 <p>表达自评通过 ${stops.filter((_, i) => visit(s, i)?.oral).length}/12。点章查看本站任务。</p>
 <small>${complete ? '你完成了小镇主线。真实交流还需要和人对话，游戏不认证等级。' : '每站完成游戏、基础课达标并盖章，集齐 12 件纪念品就能看到结局。表达与复测单独记录。'}</small></section>`
  }
  function bindProgress() {
    stops.forEach((_, i) => on('seal' + i, () => station(i)))
  }
  function reviews() {
    return (
      practiceTalks(s, today())
        .map(
          (i) =>
            `<button class="mission" id="chatAgain${i}">${people[meetings[i].who].name} · 再聊一次 <span>${meetings[i].place} →</span></button>`,
        )
        .join('') +
      dueStops(s, today())
        .map(
          (i) =>
            `<button class="mission" id="revisit${i}">${stops[i].title} · 第 ${visit(s, i)!.dates.length} 次复测 →</button>`,
        )
        .join('')
    )
  }
  function bindReviews() {
    practiceTalks(s, today()).forEach((i) =>
      on('chatAgain' + i, () => friends.open(i, () => a.home(1), true)),
    )
    dueStops(s, today()).forEach((i) => on('revisit' + i, () => play(i)))
  }
  function play(i: number, story = false) {
    const t = stops[i],
      run = startVisit(s, i, today()),
      qs = missions[i][run.version],
      pos = run.pos,
      q = qs[pos]
    if (story) run.story = true
    a.save()
    a.shell(t.title)
    if (story) {
      el('direct').textContent = '本站 →'
      on('direct', () => station(i))
    }
    if (!q) {
      finish(i, story)
      return
    }
    const result = run.scores[pos],
      listening = q.mode === '听音'
    const show = result || run.hint || !listening
    const model = byItem.get(q.item)!
    el('paper').innerHTML =
      `<div class="strip"><b>${run.practice ? '重温任务' : ['盖章挑战', '隔天复测', '一周复测'][run.version]} · ${q.mode}</b><small>${pos + 1} / ${qs.length}</small></div>
 <div class="track"><i style="width:${((pos + Number(!!result)) * 100) / qs.length}%"></i></div>
 <div class="ask"><canvas id="teacher"></canvas><div><small>${q.task}</small><h2 id="prompt" lang="ja">${show ? q.cue : '♪  听一听'}</h2></div></div>
 ${result ? '' : `<div class="aids">${q.audio ? '<button id="soundJP">听读</button><button id="slower">慢听</button>' : ''}<button id="assist">提示 · 算跟练</button></div>`}
 <div id="response" role="status"></div><div id="answer"></div>`
    customer(
      el('teacher') as HTMLCanvasElement,
      i,
      result === 'miss' ? 'wrong' : result ? 'correct' : 'taking',
    )
    if (result) {
      const ok = result === 'pass'
      el('response').innerHTML =
        `<div class="block explanation"><b>${ok ? '✓ 独立完成' : result === 'help' ? '跟练完成' : '下次再试'}</b><h3>${q.solution}</h3><p>${q.why}</p>${q.audio ? '<button class="example" id="replay">' + icon('sound') + '再听一次</button>' : ''}${ok ? '' : '<small>已加入复习 · ' + model.jp + '</small>'}</div><button class="go" id="forward">${pos + 1 === qs.length ? '查看结果' : '下一步'}</button>`
      if (q.audio) on('replay', () => a.speak(q.audio!))
      on('forward', () => {
        forwardVisit(run)
        play(i, story)
      })
      return
    }
    const hint = () => {
      run.hint = true
      a.save()
      el('prompt').textContent = q.cue
      el('response').textContent = q.why + '　示例：' + q.solution
    }
    if (run.hint) hint()
    on('assist', hint)
    if (q.audio) {
      on('soundJP', () => a.speak(q.audio!))
      on('slower', () => a.speak(q.audio!, 0.72))
      if (a.auto()) a.speak(q.audio)
    }
    const submit = (input: string) => {
      if (submitVisit(s, i, input, today())) play(i, story)
    }
    if (q.tiles) compose(q, submit)
    else {
      el('answer').className = 'answers'
      shuffled(q.options).forEach((option) => {
        const b = document.createElement('button')
        b.textContent = option
        b.onclick = () => submit(option)
        el('answer').append(b)
      })
    }
  }
  function compose(q: Mission, submit: (input: string) => void) {
    const tiles = shuffled(q.tiles!)
    const selected: number[] = []
    el('answer').innerHTML = `<small>选出需要的词块，或按给出的写法输入。多余的词不用选。</small>
 <input id="message" aria-label="写下答案" lang="ja" autocomplete="off" maxlength="80" placeholder="写在这里"><div class="pieces"></div>
 <div class="aids"><button id="undo">撤回</button><button id="clearText">清空</button><button id="sendAnswer">提交</button></div>`
    const box = el('message') as HTMLInputElement
    const update = () => {
      ;(el('sendAnswer') as HTMLButtonElement).disabled = !box.value.trim()
      el('answer').querySelector('.pieces')!.innerHTML = tiles
        .map(
          (str, j) => `<button id="word${j}" ${selected.includes(j) ? 'disabled' : ''}>${str}</button>`,
        )
        .join('')
      tiles.forEach((str, j) =>
        on('word' + j, () => {
          selected.push(j)
          box.value += str
          update()
        }),
      )
    }
    box.oninput = () => {
      selected.length = 0
      update()
    }
    on('clearText', () => {
      selected.length = 0
      box.value = ''
      update()
    })
    on('undo', () => {
      const j = selected.pop()
      box.value = box.value.slice(0, j === undefined ? -1 : -tiles[j].length)
      update()
    })
    on('sendAnswer', () => submit(box.value))
    update()
  }
  function finish(i: number, story: boolean) {
    const t = stops[i],
      v = visit(s, i)!,
      r = v.run!,
      hits = r.scores.filter((n) => n === 'pass').length,
      ok = hits === r.scores.length
    const repeated = r.practice
    const earned = story && ok && nextBeat(s, i) === undefined
    const next = chapter(s)
    const onward = next < 0 ? '点亮樱花节' : '前往 · ' + stops[next].title
    const weak = t.ids.find((id) => !qualified(s, id))
    const leave = (oral?: boolean) => {
      if (oral !== undefined) v.oral = oral
      delete v.run
      a.save()
    }
    el('paper').innerHTML =
      `<div class="ticket">${stamp(i, ok)}<div><small>独立完成 ${hits} / ${r.scores.length}</small>
 <h2>${ok ? (repeated ? '本轮练习完成' : r.version ? '复测成功' : '获得「' + t.stamp + '」章') : '再练一次'}</h2></div></div>
 ${earned ? `<div class="storyTalk reward"><canvas id="souvenir"></canvas><div><b>获得纪念品 · ${souvenirs[i]}</b><p>${departures[i]}</p></div></div><button class="go" id="proceed">${onward} ${icon('arrow')}</button>` : ''}
 <p>${ok ? label(i, true) + (weak ? '。还可巩固「' + byLesson.get(weak)!.title + '」。' : '。') : '未独立完成的题已加入复习。' + (r.version && !r.practice ? '明天再做复测。' : '全对且不看提示即可盖章。')}</p>
 <div class="block"><b>换你说或写</b><p>${t.oral}</p><textarea aria-label="自由表达" placeholder="先说出来或写下来。文字不保存。" maxlength="300"></textarea>
 <button class="go" id="show">我试过了，看示例</button><div id="sample"></div></div>
 ${!ok ? '<button class="go" id="again">再练一轮</button>' : ''}
 ${weak ? '<button id="fix" class="mission">巩固 · ' + byLesson.get(weak)!.title + ' →</button>' : ''}<button id="return" class="go">回到主线</button>`
    if (earned) {
      toy(el('souvenir') as HTMLCanvasElement, icons[i])
      on('proceed', () => {
        leave()
        go()
      })
    }
    const exit = (oral?: boolean) => {
      leave(oral)
      if (earned && oral !== undefined) go()
      else a.home()
    }
    on('back', () => exit())
    on('return', () => exit())
    if (weak)
      on('fix', () => {
        leave()
        a.lesson(byLesson.get(weak)!)
      })
    if (!ok)
      on('again', () => {
        leave()
        play(i, story)
      })
    bindExample(i, exit)
  }
  function bindExample(i: number, exit: (oral: boolean) => void) {
    const t = stops[i]
    on('show', () => {
      el('show').hidden = true
      el('sample').innerHTML =
        `<p lang="ja">${t.model}</p><div class="aids"><button id="hearModel">听示例</button><button id="slowModel">慢听</button><button id="cover">遮住原文</button></div><small>信息说全了吗？遮住示例再说一次，自己评估表达。</small><div class="aids"><button id="can">我能做到</button><button id="later">还要练</button></div>`
      on('hearModel', () => a.speak(examples[i].clip))
      on('slowModel', () => a.speak(examples[i].clip, 0.72))
      on('cover', () => {
        const text = el('sample').querySelector('p')!
        text.hidden = !text.hidden
        el('cover').textContent = text.hidden ? '看原文' : '遮住原文'
      })
      el('sample').scrollIntoView({ block: 'nearest' })
      on('can', () => exit(true))
      on('later', () => exit(false))
    })
  }
  return { home, station, go, progress, bindProgress, reviews, bindReviews }
}
