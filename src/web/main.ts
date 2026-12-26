import { backups } from './backups.ts'
import './style.css'
import { town } from './town.ts'
import { fresh, log } from '../core/study.ts'
import './study.css'
import { report, handbook } from './panels.ts'
import { phrase, words, maxItems, wordClip, type Id } from '../core/words.ts'
import { move, start, length, streak, displayShelf, type Move } from '../core/shift.ts'
import { goods } from '../art/goods.ts'
import { customer, interior } from '../art/customer.ts'
import { street } from '../art/street.ts'
import { icon, emblems } from './icons.ts'
import { webPlatform, type Save } from './platform.ts'

const $ = (id: string) => document.getElementById(id)!
const canvas = (id: string) => $(id) as HTMLCanvasElement
const modal = document.querySelector('dialog')!
const platform = webPlatform()
let shopNext: (() => void) | undefined
let save: Save,
  timer = 0
function toast(message: string) {
  $('toast').textContent = message
  $('toast').hidden = false
  clearTimeout(timer)
  timer = window.setTimeout(() => ($('toast').hidden = true), 2600)
}
try {
  save = platform.read()
  if (platform.notice()) toast(platform.notice())
} catch {
  save = { game: start(), muted: false }
  toast('原档受保护，暂时试玩。请到进度页查看备份')
}
let g = save.game,
  muted = save.muted,
  detail: 'word' | 'quantity' | 'request' | 'full' | null = null
const study = save.study ?? fresh()
const order = () => phrase(g.line[0], g.qty)
function persist() {
  if (!platform.write({ game: g, muted, study })) toast(platform.notice())
}
function speak(
  file = order().clip,
  speed = 1,
  after?: () => void,
  progress?: (seconds: number) => void,
) {
  platform.speak(file, speed, after, progress).catch((e) => {
    if (e.name !== 'AbortError') {
      if (modal.open && $('quizHelp')) $('quizHelp').textContent = '无法播放，试试「看日文」'
      else toast('暂时无法播放，可查看文字或提示')
    }
  })
}
function act(m: Move) {
  const next = move(g, m)
  if (next === g) {
    if (m.type === 'add') toast('篮子已满，点篮内商品可移除')
    if (m.type === 'deliver') toast(g.basket.length ? '请先修改购物篮' : '先点货架上的商品')
    return
  }
  g = next
  if (m.type === 'deliver' && g.phase === 'correct') {
    log(study, 'item-' + g.line[0], g.receipts.at(-1)?.result === 'independent')
    if (g.served === length) {
      study.best.shop = Math.max(
        study.best.shop ?? 0,
        g.receipts.filter((r) => r.result === 'independent').length,
      )
      if (study.active === 'shop') delete study.active
    }
  }
  if (m.type === 'restart') study.active = 'shop'
  if (m.type === 'deliver') detail = null
  if (m.type === 'next') document.querySelectorAll('.heart').forEach((el) => el.remove())
  if (m.type === 'next' || m.type === 'restart') {
    detail = null
    platform.stop()
    if (!muted) {
      if (g.phase !== 'done') speak()
      else if (g.challenge) speak(wordClip(g.challenge.target))
    }
  }
  persist()
  render()
  if (m.type === 'add') fly(m.id)
  if (m.type === 'deliver' && g.phase === 'correct') cheer()
}
document.querySelector('.awning')!.innerHTML = '<i></i>'.repeat(13)
street(canvas('town'))
interior(canvas('inside'))
emblems(canvas('logo'), canvas('coin'))
$('book').innerHTML = icon('book')
$('sound').onclick = () => {
  muted = !muted
  if (muted) platform.stop()
  else speak()
  persist()
  render()
}
$('listen').innerHTML = icon('sound') + '听整句'
$('listen').onclick = () => speak()
$('slow').onclick = () => speak(order().clip, 0.72)
$('hint').innerHTML = icon('bulb') + '翻译'
$('hint').onclick = () => {
  detail = detail === 'full' ? null : 'full'
  if (detail) act({ type: 'help', kind: 'translation' })
  explain()
}
$('submit').onclick = () => act({ type: g.phase === 'correct' ? 'next' : 'deliver' })

function sprite(id: Id) {
  const c = document.createElement('canvas')
  goods(c, id)
  c.ariaHidden = 'true'
  return c
}
let shelf = displayShelf(g)
let buttons: HTMLButtonElement[] = []
function setShelf() {
  shelf = displayShelf(g)
  $('shelf').replaceChildren()
  buttons = shelf.map((id, i) => {
    if (i % 4 === 0) {
      const row = document.createElement('div')
      row.className = 'row'
      $('shelf').append(row)
    }
    const btn = document.createElement('button')
    btn.append(sprite(id))
    const tag = document.createElement('span')
    tag.textContent = words[id].zh
    btn.append(tag, document.createElement('b'))
    btn.ariaLabel = words[id].zh
    btn.onclick = () => act({ type: 'add', id })
    $('shelf').lastElementChild!.append(btn)
    return btn
  })
}
const customerNo = () => g.served - Number(g.phase === 'correct' || g.phase === 'done')
setInterval(() => {
  if (document.querySelector('main')!.hidden || document.hidden || modal.open || g.phase !== 'taking')
    return
  customer(canvas('cat'), customerNo(), 'blink')
  setTimeout(() => customer(canvas('cat'), customerNo(), g.phase), 140)
}, 3800)
function render() {
  if (
    !buttons.length ||
    g.line.some((id) => !shelf.includes(id)) ||
    (g.served === 0 && !g.basket.length && displayShelf(g).join() != shelf.join())
  )
    setShelf()
  const right = g.phase === 'correct' || g.phase === 'done',
    wrong = g.phase === 'wrong'
  const n = customerNo(),
    q = order()
  document.body.dataset.phase = g.phase
  $('balance').textContent = String(g.progress.coins)
  $('sound').innerHTML = icon(muted ? 'muted' : 'sound')
  $('sound').ariaLabel = $('sound').title = muted ? '开启自动朗读' : '关闭自动朗读'
  $('number').textContent = `顾客 ${n + 1} / ${length}`
  $('dots').innerHTML = Array.from({ length }, (_, i) => `<i class="${i <= n ? 'lit' : ''}"></i>`).join(
    '',
  )
  const count = streak(g)
  const guide = g.help === 'guide'
  const review = g.progress.cards[g.line[0]]?.due || g.receipts.some((r) => r.id === g.line[0])
  $('review').textContent = right
    ? count >= 2
      ? count + ' 连对'
      : count
        ? '★ 独立答对'
        : g.reward === 5
          ? '已改对'
          : '跟练完成'
    : g.missed[n]
      ? '再试一次'
      : guide
        ? '跟着做'
        : review
          ? '再认一次'
          : !g.progress.cards[g.line[0]]
            ? '新词'
            : ''
  customer(canvas('cat'), n, g.phase)
  sentence()
  explain()
  buttons.forEach((btn, i) => {
    btn.disabled = right
    btn.classList.toggle('guide', guide && !right && !g.basket.length && shelf[i] === g.line[0])
    const qty = g.basket.filter((id) => id === shelf[i]).length
    btn.classList.toggle('selected', qty > 0)
    btn.querySelector('b')!.textContent = qty ? String(qty) : ''
  })
  const basket = $('basket')
  basket.innerHTML = icon('basket')
  if (!g.basket.length) basket.insertAdjacentHTML('beforeend', '<span>购物篮为空</span>')
  g.basket.forEach((id, i) => {
    const btn = document.createElement('button')
    btn.ariaLabel = '移除' + words[id].zh
    btn.append(sprite(id))
    btn.disabled = right
    btn.onclick = () => act({ type: 'remove', index: i })
    basket.append(btn)
  })
  if (g.basket.length && !right) {
    const undo = document.createElement('button')
    undo.ariaLabel = '撤回上一件'
    undo.className = 'undo'
    undo.innerHTML = icon('undo')
    undo.onclick = () => act({ type: 'remove', index: g.basket.length - 1 })
    basket.append(undo)
  }
  const submit = $('submit')
  submit.innerHTML = (right ? (g.served === length ? '结算' : '下一位') : '交付') + icon('arrow')
  const explanation = q.count + '（' + q.reading + '）'
  const matched = g.basket.length === g.qty && g.basket.every((id) => id === g.line[0])
  submit.classList.toggle('guide', guide && matched && !right)
  $('feedback').textContent = right
    ? `✓ +${g.reward} 金币　${q.jp} · ${q.zh}　${explanation}`
    : wrong
      ? g.basket.some((id) => id !== g.line[0])
        ? `要的是${q.zh}，点篮内多拿的商品移除`
        : g.basket.length < g.qty
          ? `还差 ${g.qty - g.basket.length} ${q.unit}，再点货架上的${q.zh}`
          : `多了 ${g.basket.length - g.qty} ${q.unit}，点篮内商品移除`
      : guide && !g.basket.length
        ? '第一步，点货架上的饭团'
        : guide && matched
          ? '选对了！点「交付」把饭团交给顾客'
          : !g.basket.length
            ? '点击商品，想拿几件就点几次'
            : g.basket.length === maxItems
              ? '篮子已满，点篮内商品可移除'
              : '点篮内商品可移除，选好后交付'
  if (g.phase === 'done') {
    report(modal, g, act, speak, leaveShop)
    if (shopNext) {
      const pass = (study.best.shop ?? 0) >= 4
      const primary = $('again')
      const secondary = $('toTown')
      if (pass) {
        secondary.textContent = '再来一班'
        secondary.onclick = primary.onclick
        primary.textContent = '继续故事 →'
        primary.onclick = () => {
          modal.close()
          shopNext?.()
        }
      } else {
        primary.textContent = '再接一班'
        secondary.textContent = '先回小镇'
        document.querySelector('.result .due')!.textContent = '一班独立完成 4 单就过关。可以反复听整句。'
      }
    }
  }
}

function sentence() {
  const q = order()
  const node = $('phrase')
  const part = (key: string, text: string, latin: string) =>
    `<button class="${key}" aria-label="听读${text}"><small>${latin}</small>${text}</button>`
  node.innerHTML =
    part('word', q.jp, q.romaji) +
    '<span><small>o</small>を</span>' +
    part('quantity', q.count, q.numberSound) +
    part('request', 'ください', 'kudasai') +
    '<span><small aria-hidden="true">&nbsp;</small>。</span>'
  const listen = (kind: 'word' | 'quantity' | 'request', file: string) => {
    detail = kind
    speak(file)
    if (kind !== 'request') act({ type: 'help', kind })
    explain()
  }
  node.querySelector<HTMLButtonElement>('.word')!.onclick = () => listen('word', wordClip(g.line[0]))
  node.querySelector<HTMLButtonElement>('.quantity')!.onclick = () =>
    listen('quantity', q.numberSound + '.mp3')
  node.querySelector<HTMLButtonElement>('.request')!.onclick = () => listen('request', 'kudasai.mp3')
}
function explain() {
  const q = order()
  const answered = !!g.missed[customerNo()] || g.phase === 'correct' || g.phase === 'done'
  const shown = detail === 'full' || answered
  $('hint').hidden = answered
  $('meaning').textContent =
    detail === 'word'
      ? q.kana + ' · ' + q.zh
      : detail === 'quantity'
        ? q.reading + ' · ' + g.qty + q.unit
        : detail === 'request'
          ? 'ください · 请给我'
          : shown
            ? q.translation
            : g.help === 'guide'
              ? '饭团　·　一个　·　请给我'
              : g.help
                ? '跟练中 · 点彩色词查中文'
                : '点彩色词听读、看中文'
  $('hint').innerHTML = icon('bulb') + (detail === 'full' ? '收起' : '翻译')
  for (const btn of $('phrase').querySelectorAll('button'))
    btn.classList.toggle('focus', !!detail && btn.classList.contains(detail))
}

function fly(id: Id) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const from = buttons[shelf.indexOf(id)].querySelector('canvas')!.getBoundingClientRect()
  const to = $('basket').querySelectorAll('canvas')[g.basket.length - 1]?.getBoundingClientRect()
  if (!to) return
  const c = sprite(id)
  Object.assign(c.style, {
    position: 'fixed',
    pointerEvents: 'none',
    left: from.x + 'px',
    top: from.y + 'px',
    width: from.width + 'px',
  })
  document.body.append(c)
  c.animate(
    [
      { transform: 'scale(.85)' },
      {
        transform: `translate(${to.x - from.x + (to.width - from.width) / 2}px,${to.y - from.y + (to.height - from.height) / 2}px) scale(.48)`,
        opacity: 0.3,
      },
    ],
    { duration: 260, easing: 'ease-in' },
  ).onfinish = () => c.remove()
}
function cheer() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const heart = document.createElement('b')
  heart.ariaHidden = 'true'
  heart.className = 'heart'
  heart.textContent = streak(g) > 1 ? '♥ ×' + streak(g) : '♥'
  $('cat').after(heart)
  heart.onanimationend = () => heart.remove()
}
modal.oncancel = (e) => {
  if (g.phase === 'done') e.preventDefault()
}
modal.onclose = () => {
  if ($('entries')) platform.stop()
}
$('book').onclick = () => {
  platform.stop()
  act({ type: 'help', kind: 'book' })
  handbook(modal, g.progress, speak)
}
const home = town(study, {
  progress: () => g.progress,
  update: (progress) => {
    g = { ...g, progress }
  },
  save: persist,
  backups: (el) => backups(el, platform, () => ({ game: g, muted, study })),
  protected: platform.protected,
  speak,
  stop: () => platform.stop(),
  auto: () => !muted,
  shop: (after) => {
    shopNext = after
    document.querySelector('main')!.hidden = false
    if (after && g.phase === 'done' && (study.best.shop ?? 0) < 4) act({ type: 'restart' })
    else render()
  },
})
function leaveShop() {
  modal.close()
  if (g.phase === 'done' && study.active === 'shop') delete study.active
  persist()
  home()
}
$('route').onclick = leaveShop
home()
if (import.meta.env.PROD && location.protocol !== 'file:' && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => toast('离线缓存不可用'))
