import { customer } from '../art/customer.ts'
import { postcard } from '../art/postcard.ts'
import { toy } from '../art/toys.ts'
import { people, meetings, reactions, repeatLine, type Line } from '../core/neighbors.ts'
import {
  beginTalk,
  leaveTalk,
  speakBack,
  nowSaying,
  lines,
  memoriesOf,
  sharedMoment,
  met,
  recognize,
  type Memory,
} from '../core/friends.ts'
import { today, type Study } from '../core/study.ts'
import { icon } from './icons.ts'
import './neighbors.css'

interface Host {
  shell: (title: string) => void
  save: () => void
  home: () => void
  auto: () => boolean
  speak: (file: string, speed?: number, after?: () => void) => void
}
const get = (id: string) => document.getElementById(id)!
const on = (id: string, fn: () => void) => {
  get(id).onclick = fn
}
const canvas = (id: string) => get(id) as HTMLCanvasElement
const volume = icon('sound')
const dateName = (n: number) =>
  today() === n ? '今天' : today() === n + 1 ? '昨天' : new Date(n * 86400000).toISOString().slice(0, 10)
const count = (ms: Memory[]) => ms.reduce((sum, m) => sum + m.times, 0)
function memoryLine(m: Memory) {
  const place = meetings[m.place],
    t = people[place.who].things[m.pick]
  return place.place + ' · ' + ['你点了', '你喜欢', '你想吃', '你选了'][place.who] + t
}
export function neighbors(s: Study, a: Host) {
  function showBook() {
    a.shell('居民手帐')
    on('back', a.home)
    get('paper').innerHTML =
      `<div class="strip"><h2>街坊们的回忆</h2><small>已认识 ${people.filter((_, j) => memoriesOf(s, j).length).length} / 4</small></div>
 <p>共聊过 ${s.friends?.history.length ?? 0} / 12 个地方。再聊时，试试先不看中文。</p>
 ${people
   .map((p, j) => {
     const history = memoriesOf(s, j),
       last = history[0]
     const places = meetings.flatMap((m, i) => (m.who === j ? [i] : []))
     const i = places.find((n) => s.friends?.runs[n]) ?? last?.place ?? places[0]
     return `<section class="neighbor"><div class="friend"><canvas id="portrait${j}"></canvas><div><b>${p.name}　<span lang="ja">${p.jp}</span></b><small>${p.role} · ${count(history) ? '聊过 ' + count(history) + ' 次' : '初次见面'}</small></div></div>
 <p>${p.trait}</p>
 ${last ? `<div class="note">${dateName(last.day)}　${memoryLine(last)}</div>` : ''}
 <button class="go" id="chat${j}">${s.friends?.runs[i] ? '继续聊天' : last ? '再聊聊' : '去认识' + p.name} ${icon('arrow')}</button>
 ${history.length ? `<details><summary>一起去过的地方 · ${history.length}　独立回应 ${history.filter((h) => !h.practice).length} / 3</summary>${history.map((m) => `<button class="record" id="returnTo${m.place}">${memoryLine(m)}<small>${m.practice ? '再练' : '重访'} →</small></button>`).join('')}</details>` : ''}</section>`
   })
   .join('')}`
    people.forEach((p, j) => {
      const history = memoriesOf(s, j)
      const i = meetings.findIndex((m, n) => m.who === j && s.friends?.runs[n])
      customer(canvas('portrait' + j), p.face, history.length ? 'correct' : 'taking')
      on('chat' + j, () =>
        open(i >= 0 ? i : (history[0]?.place ?? meetings.findIndex((m) => m.who === j))),
      )
      history.forEach((m) => on('returnTo' + m.place, () => open(m.place)))
    })
  }
  function open(i: number, after?: () => void, review = false) {
    const m = meetings[i],
      person = people[m.who],
      r = beginTalk(s, i)
    const prior = r.prior
    const event = prior && sharedMoment(s, prior.place)
    const back = review && after ? after : after ? a.home : showBook
    a.shell(person.name + ' · ' + m.place)
    const paper = get('paper')
    paper.classList.add('atNeighbor')
    get('direct').textContent = '手帐'
    if (review) get('back').textContent = '复习'
    else if (!after) get('back').textContent = '手帐'
    if (!after) get('direct').textContent = '小镇'
    const close = () => {
      leaveTalk(s, i)
      a.save()
    }
    on('direct', () => {
      close()
      ;(after ? showBook : a.home)()
    })
    on('back', () => {
      close()
      back()
    })
    let translate = !prior || !!r.wrong,
      writing = false,
      typed = ''
    const say = (l: Line) => a.speak(l.clip, r.slow ? 0.76 : 1)
    function render(auto = false) {
      const cue = nowSaying(i, r),
        choices = lines(i, r)
      const recall = r.step === 'recall',
        choose = r.step === 'choose',
        reply = r.step === 'reply',
        done = r.step === 'done'
      const reaction = r.wrong ? reactions[i][r.wrong - 1] : undefined
      const hint = translate || done
      const listen = () =>
        recall && event ? a.speak(event.clip, r.slow ? 0.76 : 1, () => say(cue)) : say(cue)
      const rows = reply ? r.order : choose ? [0, 1] : []
      const goal = recall
        ? dateName(prior!.day) + ' · ' + memoryLine(prior!)
        : choose
          ? prior
            ? '上次选了' + person.things[prior.pick] + '。今天也可以换。'
            : '选你喜欢的，两种都可以。'
          : reply
            ? m.goal
            : memoryLine(met(s, i)!)
      const chosen = r.pick !== undefined ? person.things[r.pick] : ''
      const recap =
        prior && r.pick !== undefined
          ? prior.pick === r.pick
            ? '和上次一样 · '
            : '这次换成了 '
          : '你选了'
      paper.innerHTML = `<div class="strip"><b>${person.role}</b><small>${prior ? '第 ' + (count(memoriesOf(s, m.who)) + Number(!done)) + ' 次聊天' : '初次见面'}</small></div>
 <div class="streetChat"><canvas id="where"></canvas><canvas id="neighbor"></canvas>${r.pick !== undefined ? '<canvas id="kept"></canvas>' : ''}</div>
 <div class="chatStory">${recall ? '聊起上次在' + meetings[prior!.place].place + '的事' : choose ? (prior?.place === i ? '又见面了！这次想选什么？' : m.scene) : recap + chosen}</div>
 <section class="speech">${recall && event ? `<b lang="ja">${event.jp}</b>${hint ? '<p>' + event.zh + '</p>' : '<br>'}` : ''}<b lang="ja">${cue.jp}</b>${hint ? `<small>${cue.latin}</small><p>${cue.zh}</p>` : ''}
 <div class="talkTools"><button id="listenTo">${volume} 重听</button><button id="talkSlow">${r.slow ? '恢复原速' : '慢听'}</button>${done ? '' : `<button id="translation">${translate ? '藏中文' : '看中文'}</button>`}</div></section>
 <div class="talkGoal">${done ? '♥ 记住啦　' : ''}${goal}</div>
 ${r.wrong ? `<div class="repair" role="status">你说的是“${m.responses[r.wrong].zh}”<br><button id="react">${volume} ${person.name}　<b lang="ja">${reaction!.jp}</b></button>${hint ? '<br>' + reaction!.zh : ''}<br>${m.tip} 再试一次吧。</div>` : ''}
 ${recall ? '<button class="go" id="meetAgain">接着聊 →</button>' : ''}
 ${
   done
     ? `<p>${m.tip}</p><button class="go" id="onward">${review ? '回到复习' : after ? '继续故事' : '回到居民手帐'} ${icon('arrow')}</button>
 <div class="talkTools"><button id="againChat">再聊一次</button><button id="myReply">${volume} 听示范回答</button></div>`
     : ''
 }
 ${
   !recall && !done
     ? `<div class="strip talkHead"><small>${writing ? '试写日语，匹配后播放示范句' : '先自己说，再点一句回应'}</small><button id="typeJP" class="link">${writing ? '看选项' : '自己输入'}</button></div>
 ${
   writing
     ? `<form id="writeTalk"><input id="yourWords" autocomplete="off" lang="ja" maxlength="100" aria-label="输入日语" placeholder="写一句日语"><button class="go">发送</button></form><p id="retryTalk" role="status"></p>`
     : rows
         .map((n) => {
           const l = choices[n]
           return `<div class="sayRow"><button id="say${n}" class="lineChoice">${choose ? '<canvas id="thing' + n + '"></canvas>' : ''}<div><b lang="ja">${l.jp}</b>${hint ? `<small>${l.latin} · ${l.zh}</small>` : ''}</div></button><button class="readLine" id="hear${n}" aria-label="听读${l.jp}">${volume}</button></div>`
         })
         .join('')
 }
 <button class="repeatJP" id="askAgain">${volume}　もう一度お願いします。<small>请对方再说一遍</small></button>`
     : ''
 }`
      postcard(canvas('where'), i)
      customer(canvas('neighbor'), person.face, done ? 'correct' : 'taking')
      if (r.pick !== undefined) toy(canvas('kept'), person.icon[r.pick])
      if (reaction) on('react', () => say(reaction))
      on('listenTo', listen)
      on('talkSlow', () => {
        r.slow = !r.slow
        render()
        listen()
      })
      if (!done)
        on('translation', () => {
          translate = !translate
          render()
        })
      if (reply && hint && !writing) r.help = true
      a.save()
      if (auto && a.auto()) listen()
      if (recall) {
        on('meetAgain', () => {
          r.step = 'choose'
          render(true)
        })
      } else if (done) {
        on('onward', () => {
          close()
          ;(after ?? back)()
        })
        on('againChat', () => {
          close()
          open(i, after, review)
        })
        on('myReply', () => say(m.responses[0]))
      } else {
        const submit = (n: number) => {
          const result = speakBack(s, i, n, today())
          if (result === 'retry') translate = true
          writing = false
          typed = ''
          render()
          if (a.auto())
            a.speak(choices[n].clip, r.slow ? 0.76 : 1, () =>
              say(result === 'retry' ? reactions[i][n - 1] : nowSaying(i, r)),
            )
        }
        on('typeJP', () => {
          writing = !writing
          render()
          if (writing) get('yourWords').focus()
        })
        on('askAgain', () => {
          r.slow = true
          render()
          a.speak(repeatLine.clip, 0.85, () => say(cue))
          get('listenTo').textContent = '再听慢速'
        })
        if (writing) {
          const box = get('yourWords') as HTMLInputElement
          box.value = typed
          box.oninput = () => {
            typed = box.value
          }
          get('writeTalk').onsubmit = (e) => {
            e.preventDefault()
            const k = recognize(i, r, box.value)
            if (k < 0) {
              get('retryTalk').textContent = '还没认出这句话。可以看选项，换个说法试试。'
              return
            }
            submit(k)
          }
        } else
          for (const n of rows) {
            if (choose) toy(canvas('thing' + n), person.icon[n])
            on('hear' + n, () => say(choices[n]))
            on('say' + n, () => submit(n))
          }
      }
    }
    render(true)
  }
  return { open, showBook }
}
