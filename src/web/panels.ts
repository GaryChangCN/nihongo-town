import { customer } from '../art/customer.ts'
import { goods } from '../art/goods.ts'
import { shelf, words, wordClip, counters, type Id } from '../core/words.ts'
import type { Move, Shift } from '../core/shift.ts'
import type { Progress } from '../core/progress.ts'
import { icon } from './icons.ts'

const $ = (id: string) => document.getElementById(id)!
type Speak = (file: string) => void

function stamp(id: Id, owned: boolean) {
  const tile = document.createElement('span')
  tile.className = 'stamp' + (owned ? ' owned' : '')
  const c = document.createElement('canvas')
  c.ariaHidden = 'true'
  goods(c, id)
  tile.append(c)
  return tile
}

export function report(
  modal: HTMLDialogElement,
  g: Shift,
  act: (m: Move) => void,
  speak: Speak,
  leave: () => void,
) {
  const c = g.challenge
  const counts = (key: string) => g.receipts.filter((r) => r.result === key).length
  const stamps = g.progress.stamps ?? []
  const next = [...new Set(g.receipts.map((r) => r.id))].filter((id) => g.progress.cards[id]?.due)
  const old = g.served !== g.receipts.length
  const recap = old
    ? '下一班继续练习'
    : next.length
      ? '下班再练 · ' + next.map((id) => words[id].jp).join('、')
      : '本班词汇都独立答对过了！'
  $('panel').innerHTML = `<div class="result">
  <div class="ticket"><canvas id="happy"></canvas><div><h2 id="heading">第 ${g.progress.shifts} 班完成</h2>
  <strong>+ ${g.earned} 金币</strong></div></div>
  <div class="scores">${old ? '接待 ' + g.served + ' 位顾客' : `<span>独立答对 <b>${counts('independent')}</b></span><span>跟练 <b>${counts('assisted')}</b></span><span>改对 <b>${counts('corrected')}</b></span>`}</div>
  <div id="bonus"></div>
  <p class="due">${c && !c.choice ? '加赛选一次，不影响金币，可直接开新班' : recap}</p>
  <button id="toTown">返回学习路线</button><button id="again">再来一班 ${icon('arrow')}</button></div>`
  customer($('happy') as HTMLCanvasElement, 0, 'correct')
  if (c) {
    const ok = c.choice === c.target
    const w = words[c.target]
    const revealed = c.choice || c.text
    $('bonus').innerHTML =
      `<div class="bonus-title">听音集章 <span>已收集 ${stamps.length} / ${shelf.length}</span></div>
    <p id="quizHelp" role="status">${c.choice ? (ok ? (stamps.length === shelf.length ? '全套印章集齐了！' : '答对了！' + w.zh + '印章已点亮') : '是' + w.zh + '，下一班再试一次') : c.text ? '选出这个日语词对应的商品' : '听单词，选出商品，答对收集印章'}</p>
    <div class="quiz-tools"><button id="quizListen">${icon('sound')}${revealed ? w.jp : '听单词'}</button>
    ${revealed ? `<span>${w.romaji}</span>` : '<button id="textMode">看日文</button>'}</div>
    <div id="choices"></div>`
    for (const id of c.options) {
      const btn = document.createElement('button')
      const win = !!c.choice && id === c.target
      btn.append(stamp(id, win), words[id].zh)
      btn.disabled = !!c.choice
      btn.classList.toggle('won', win)
      btn.classList.toggle('lost', c.choice === id && !ok)
      btn.onclick = () => act({ type: 'choose', id })
      $('choices').append(btn)
    }
    $('quizListen').onclick = () => speak(wordClip(c.target))
    if (!revealed) $('textMode').onclick = () => act({ type: 'showText' })
  }
  $('toTown').onclick = leave
  $('again').onclick = () => {
    modal.close()
    act({ type: 'restart' })
  }
  if (!modal.open) modal.showModal()
}

export function handbook(modal: HTMLDialogElement, progress: Progress, speak: Speak) {
  const stamps = progress.stamps ?? []
  $('panel').innerHTML = `<div class="bookhead"><h2 id="heading">词汇手册</h2>
    <button id="close" aria-label="关闭">${icon('close')}</button></div>
    <p>点词听发音 · 已收集 ${stamps.length} / ${shelf.length} 枚印章</p>
    <small>独立答对加星。查手册或中文算跟练，金币照拿。</small>
    <div id="entries"></div><div id="counters"></div>
    <p>「を」读作 o，标出要买的东西。「ください」表示“请给我”。瓶装饮料和罐装咖啡用「本」。</p>
    <footer>便利店语音　VOICEVOX:四国めたん</footer>`
  for (const id of shelf) {
    const w = words[id],
      card = progress.cards[id]
    const btn = document.createElement('button')
    btn.append(stamp(id, stamps.includes(id)))
    btn.insertAdjacentHTML(
      'beforeend',
      `<span lang="ja">${w.jp}<small>${w.kana} · ${w.romaji}</small></span>
      <span>${w.zh}</span><b>${card?.due ? '待复习' : '★'.repeat(card?.level ?? 0) + '☆'.repeat(3 - (card?.level ?? 0))}</b>${icon('sound')}`,
    )
    btn.onclick = () => speak(wordClip(id))
    $('entries').append(btn)
  }
  for (const [counter, kana, key] of counters) {
    const btn = document.createElement('button')
    btn.lang = 'ja'
    btn.innerHTML = counter + '<small>' + kana + '</small>'
    btn.onclick = () => speak(key + '.mp3')
    $('counters').append(btn)
  }
  $('close').onclick = () => modal.close()
  modal.showModal()
}
