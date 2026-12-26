import { reviewSummary } from '../core/reviews.ts'
import { start, move, displayShelf, type Move } from '../core/shift.ts'
import { words, phrase } from '../core/words.ts'
import { type Save } from '../core/legacy.ts'
import { byItem, byLesson } from '../core/course.ts'
import { mainLessons, stops, missions } from '../core/journey.ts'
import { today, log, shuffled, begin, answer, advance, matches, due, fresh } from '../core/study.ts'
import { recordAttempt } from '../core/progress.ts'
import { startVisit, visit, dueStops, submitVisit, forwardVisit, qualified } from '../core/passport.ts'
import {
  startGame,
  current,
  labels,
  prepareStoryRound,
  guide,
  select,
  rollback,
  describe,
  submit,
  advanceGame,
  pendingGames,
} from '../core/play.ts'
import { titles } from '../core/arcade.ts'
import {
  beginTalk,
  nowSaying,
  lines,
  speakBack,
  leaveTalk,
  needsTalk,
  practiceTalks,
} from '../core/friends.ts'
import { meetings, people } from '../core/neighbors.ts'
import { chapter, nextBeat, taskName, souvenirs, replies } from '../core/story.ts'
import { readingFor } from '../core/reading.ts'
import { postcard } from '../art/postcard.ts'
import { customer } from '../art/customer.ts'
import { scene } from '../art/scenes.ts'
import type { Panel, Action, Tile } from './screen.ts'
type Host = { show: (panel: Panel) => void; speak: (file: string) => void }
export function townApp(data: Save, host: Host) {
  const s = (data.study ??= fresh())
  const show = host.show
  const hear = (clip: string): Tile => ['再听一遍', () => host.speak(clip)]
  const grid = (buttons: Tile[], n = 2) =>
    Array.from({ length: Math.ceil(buttons.length / n) }, (_, i) => buttons.slice(i * n, (i + 1) * n))
  function home() {
    const n = chapter(s),
      i = n < 0 ? 11 : n,
      b = nextBeat(s, i),
      a = s.awards
    show({
      title: '日语小镇　·　樱花节之约',
      image: (c) => postcard(c, i),
      lines: [
        n < 0 ? '灯火满街 · 恭喜通关' : '第 ' + (i + 1) + ' 站　' + stops[i].title,
        b === undefined
          ? '继续复测，把日语用在生活中。'
          : needsTalk(s, i)
            ? meetings[i].scene
            : taskName(i, b),
        '今日 ' +
          (s.day === today() ? s.today : 0) +
          ' 题　·　纪念品 ' +
          (a?.stations.length ?? 0) +
          '/12',
      ],
      rows: [
        [
          ['今日复习', review],
          ['旅行纪念册', album],
        ],
        [
          ['便利店', () => store(false)],
          [
            data.muted ? '开启自动朗读' : '关闭自动朗读',
            () => {
              data.muted = !data.muted
              home()
            },
          ],
        ],
        [[n < 0 ? '重温樱花节' : '继续故事', n < 0 ? ending : go]],
      ],
    })
  }
  function album() {
    show({
      title: '我的进度　·　自由练习',
      lines: [
        'A1 独立达标 ' + mainLessons.filter((l) => qualified(s, l.id)).length + '/80 课',
        '点站名重玩，点居民再次对话。',
      ],
      rows: stops.map((t, i) => [
        [(!nextBeat(s, i) ? '✓ ' : '') + t.title, () => (i === 5 ? store(false) : game(i, false))],
        [people[meetings[i].who].name + ' · 聊聊', () => talk(i, false)],
      ]),
    })
  }
  function review() {
    const items = due(s, data.game.progress)
    const rows: Tile[][] = [
      ...practiceTalks(s, today()).map((i): Tile[] => [
        [meetings[i].place + ' · 再聊一次', () => talk(i, false)],
      ]),
      ...dueStops(s, today()).map((i): Tile[] => [[stops[i].title + ' · 复测', () => seal(i, false)]]),
      ...pendingGames(s).map((i): Tile[] => [[titles[i][0] + ' · 重练', () => game(i, false)]]),
    ]
    if (items.length || s.runs.review)
      rows.unshift([
        [
          '复习词句',
          () => {
            begin(s, 'review', items.slice(0, 5))
            lesson('review')
          },
        ],
      ])
    show({
      title: '今日复习',
      lines: [
        reviewSummary(s, items.length) || '没有待练任务',
        rows.length ? '独立完成后间隔复习。' : '今天的复习已完成！',
      ],
      rows: [...rows, [['回小镇', home]]],
    })
  }
  function ending() {
    show({
      title: '樱花节之夜',
      image: (c) => postcard(c, 11),
      lines: ['12 站的灯笼都亮了！', '你和四位居民用日语度过了春天。', '明天回来，换个情境再挑战吧。'],
      rows: [[['查看纪念册', album]]],
    })
  }
  function go() {
    const i = chapter(s)
    if (i < 0) return ending()
    const b = nextBeat(s, i)!
    if (needsTalk(s, i)) return talk(i, true)
    if (typeof b === 'number') return game(i, true)
    if (b === 'seal') return seal(i, true)
    if (b === 'shop') return store(true)
    lesson(b)
  }
  function talk(i: number, story: boolean) {
    const m = meetings[i],
      p = people[m.who],
      r = beginTalk(s, i)
    let hint = !s.friends?.history.length && r.step === 'choose'
    function draw() {
      const l = nowSaying(i, r),
        list = lines(i, r),
        done = r.step === 'done',
        reply = r.step === 'reply'
      const rows: Tile[][] = [
        [
          hear(l.clip),
          [
            '中文提示',
            () => {
              hint = true
              if (reply) r.help = true
              draw()
            },
          ],
        ],
      ]
      if (list.length) {
        for (const k of reply ? r.order : [0, 1]) {
          const v = list[k]
          rows.push([
            [
              v.jp + (hint ? ' · ' + v.zh : ''),
              () => {
                speakBack(s, i, k, today())
                hint = false
                draw()
              },
            ],
          ])
        }
      } else
        rows.push([
          [
            done ? '收下回忆' : '接着聊',
            () => {
              if (done) {
                leaveTalk(s, i)
                ;(story ? go : home)()
              } else {
                r.step = 'choose'
                hint = false
                draw()
              }
            },
          ],
        ])
      show({
        title: p.name + ' · ' + m.place,
        image: (c) => customer(c, p.face, done ? 'correct' : 'taking'),
        lines: [
          l.jp,
          hint ? l.zh : l.latin,
          done ? m.tip : reply ? m.goal : m.scene,
          ...(r.wrong ? ['再试一次 · 你选的是「' + list[r.wrong].zh + '」'] : []),
        ],
        audio: l.clip,
        rows,
      })
    }
    draw()
  }
  function pieces(tiles: string[], check: (v: string[]) => void) {
    const options = shuffled(tiles),
      picks: number[] = []
    return (draw: Action): Tile[][] => [
      ...grid(
        options.flatMap((v, k): Tile[] =>
          picks.includes(k)
            ? []
            : [
                [
                  v,
                  () => {
                    picks.push(k)
                    draw()
                  },
                ],
              ],
        ),
      ),
      [
        [
          '撤回',
          () => {
            picks.pop()
            draw()
          },
        ],
        [
          '提交 · ' + picks.map((k) => options[k]).join(''),
          () => {
            if (picks.length) check(picks.map((k) => options[k]))
          },
        ],
      ],
    ]
  }
  function lesson(id: string) {
    const l = byLesson.get(id),
      r = s.runs[id]
    if (!r && l) {
      const row = readingFor(id)
      show({
        title: l.title,
        lines: [l.goal, '点词卡听读，再独立挑战。'],
        rows: [
          ...(row ? [[hear(row.clip)]] : []),
          ...l.items.map((x): Tile[] => [[x.jp + ' · ' + x.zh, () => host.speak(x.clip)]]),
          [
            [
              '开始挑战',
              () => {
                begin(s, id, l.items)
                lesson(id)
              },
            ],
          ],
        ],
        audio: row?.clip,
      })
      return
    }
    if (!r) return home()
    if (r.pos === r.ids.length) {
      show({
        title: l?.title ?? '本轮复习',
        lines: ['独立完成 ' + r.hits + '/' + r.ids.length, l?.task ?? '跟练与错题会再次出现。'],
        rows: [
          [
            [
              '完成练习',
              () => {
                delete s.runs[id]
                if (s.active === id) delete s.active
                ;(l ? go : review)()
              },
            ],
          ],
        ],
      })
      return
    }
    const item = byItem.get(r.ids[r.pos])!
    const unit = l ?? mainLessons.find((a) => a.items.includes(item))!
    const reply = l && !item.parts ? replies[item.id] : undefined
    const build = !!item.parts,
      kana = item.skill === 'kana',
      listen = !reply && !build && item.skill !== 'read'
    const opts = shuffled([item, ...shuffled(unit.items.filter((x) => x !== item)).slice(0, 2)])
    const check = (ok: boolean) => {
      answer(s, id, ok)
      if (item.product)
        data.game.progress = recordAttempt(
          data.game.progress,
          item.product,
          r.result === 'pass' ? 'correct' : ok ? 'assisted' : 'miss',
        )
      draw()
    }
    const assemble = pieces(item.parts ?? [], (v) => check(matches(item, v)))
    function draw() {
      const result = r!.result
      const prompt =
        reply ??
        (build
          ? item.zh
          : listen && !r!.help
            ? kana && !s.records[item.id]?.right && id !== 'review'
              ? '听一听 · ' + item.zh
              : '听一听，选出' + (kana ? '假名' : '意思')
            : item.jp)
      const help = () => {
        r!.help = true
        draw()
      }
      const rows: Tile[][] = result
        ? [
            [hear(item.clip)],
            [
              [
                '下一题',
                () => {
                  advance(s, id)
                  lesson(id)
                },
              ],
            ],
          ]
        : [
            [
              [
                build || reply ? '听答案' : '听读',
                () => {
                  if (reply || build) help()
                  host.speak(item.clip)
                },
              ],
              ['提示', help],
            ],
            ...(build
              ? assemble(draw)
              : opts.map((v): Tile[] => [[kana || reply ? v.jp : v.zh, () => check(v === item)]])),
          ]
      show({
        title: unit.title + '　' + (r!.pos + 1) + '/' + r!.ids.length,
        lines: result
          ? [
              result === 'pass' ? '✓ 独立答对' : result === 'help' ? '跟练完成' : '再记一次',
              item.jp,
              item.zh,
              item.tip,
            ]
          : [
              prompt,
              r!.help
                ? item.jp + ' · ' + item.zh
                : build
                  ? '按顺序点词块再提交'
                  : reply
                    ? '试着先说，再选一句'
                    : '',
            ],
        rows,
        audio: result || listen ? item.clip : undefined,
      })
    }
    draw()
  }
  function game(i: number, story: boolean) {
    const r = startGame(s, i)
    if (story) prepareStoryRound(s, i, r)
    const q = current(i, r),
      [name, task, send] = titles[i]
    function draw(auto = false) {
      const solved = r.phase === 'solved',
        hint = r.hint || r.missed
      const rows: Tile[][] = solved
        ? [
            [hear(q.clip)],
            [
              [
                '继续',
                () => {
                  advanceGame(r)
                  if (story) go()
                  else if (r.phase === 'done') home()
                  else game(i, false)
                },
              ],
            ],
          ]
        : [
            [
              hear(q.clip),
              [
                '提示',
                () => {
                  r.hint = true
                  draw()
                },
              ],
            ],
            ...grid(
              labels[i].map((t, k) => [
                t,
                () => {
                  select(i, r, k)
                  draw()
                },
              ]),
              i === 1 ? 5 : 3,
            ),
            [
              [
                '撤回',
                () => {
                  rollback(r)
                  draw()
                },
              ],
              [
                send,
                () => {
                  submit(s, i, today())
                  draw()
                },
              ],
            ],
          ]
      show({
        title: name + '　' + (r.index + 1) + '/5',
        image: (c, tmp) => scene(c, i, r, tmp),
        lines: [
          solved ? '✓ ' + q.jp : describe(i, r),
          solved || hint ? q.zh : task,
          solved
            ? q.tip
            : hint
              ? (r.phase === 'wrong' ? '再试试 · ' : '') + '下一步　' + guide(i, r)
              : '听口令，按顺序操作。',
        ],
        rows,
        audio: auto ? q.clip : undefined,
      })
    }
    draw(true)
  }
  function store(story: boolean) {
    if (story && data.game.phase === 'done') data.game = start(data.game.progress)
    function act(m: Move) {
      const before = data.game,
        g = (data.game = move(before, m))
      if (g !== before && m.type === 'deliver' && g.phase === 'correct') {
        log(s, 'item-' + g.line[0], g.receipts.at(-1)?.result === 'independent')
        if (g.served === 5)
          s.best.shop = Math.max(
            s.best.shop ?? 0,
            g.receipts.filter((v) => v.result === 'independent').length,
          )
      }
      draw(m.type === 'next' || m.type === 'restart')
    }
    function draw(auto = false) {
      const g = data.game,
        q = phrase(g.line[0], g.qty),
        ok = g.phase === 'correct'
      if (g.phase === 'done') {
        show({
          title: '下班啦',
          lines: [
            '本班赚到 ' + g.earned + ' 金币',
            '独立交付 ' + g.receipts.filter((r) => r.result === 'independent').length + '/5 单',
            '独立完成 4 单即可达标。',
          ],
          rows: [[['再来一班', () => act({ type: 'restart' })]], [['继续故事', go]]],
        })
        return
      }
      const rows: Tile[][] = ok
        ? [[['下一位', () => act({ type: 'next' })]]]
        : [
            [hear(q.clip), ['看翻译', () => act({ type: 'help', kind: 'translation' })]],
            ...grid(
              displayShelf(g).map((id) => [
                words[id].jp + ' · ' + words[id].zh,
                () => act({ type: 'add', id }),
              ]),
            ),
            [
              ['撤回', () => act({ type: 'remove', index: g.basket.length - 1 })],
              ['交付', () => act({ type: 'deliver' })],
            ],
          ]
      show({
        title: '东京便利店　' + g.served + '/5',
        image: (c) => customer(c, g.served, g.phase),
        lines: [
          q.jpLine,
          ok
            ? '✓ ' + q.translation
            : g.phase === 'wrong'
              ? '再看看 · ' + q.translation
              : g.help
                ? q.translation
                : '点商品，买几个就点几次。',
          '篮子　' + (g.basket.map((id) => words[id].zh).join('、') || '空'),
        ],
        audio: auto ? q.clip : undefined,
        rows,
      })
    }
    draw(true)
  }
  function seal(i: number, story: boolean) {
    const t = stops[i],
      r = startVisit(s, i, today()),
      q = missions[i][r.version][r.pos]
    if (!q) {
      const ok = r.scores.every((v) => v === 'pass')
      show({
        title: t.title,
        lines: [
          ok ? (story ? '获得 · ' + souvenirs[i] : '挑战成功') : '错题已加入复习',
          t.oral,
          '示例　' + t.model,
        ],
        rows: [
          [
            [
              ok ? '收好印章' : '再练一次',
              () => {
                delete visit(s, i)!.run
                if (!ok) seal(i, story)
                else if (story) go()
                else home()
              },
            ],
          ],
        ],
      })
      return
    }
    function check(v: string) {
      submitVisit(s, i, v, today())
      draw()
    }
    const assemble = pieces(q.tiles ?? [], (v) => check(v.join(''))),
      opts = shuffled(q.options)
    function draw() {
      const result = r.scores[r.pos]
      const rows: Tile[][] = result
        ? [
            [
              [
                '下一步',
                () => {
                  forwardVisit(r)
                  seal(i, story)
                },
              ],
            ],
          ]
        : [
            [
              ...(q.audio ? [hear(q.audio)] : []),
              [
                '提示',
                () => {
                  r.hint = true
                  draw()
                },
              ],
            ],
            ...(q.tiles ? assemble(draw) : opts.map((v): Tile[] => [[v, () => check(v)]])),
          ]
      show({
        title: t.stamp + ' · ' + ['盖章挑战', '隔天复测', '一周复测'][r.version],
        lines: result
          ? [result === 'pass' ? '✓ 正确' : '跟我再练', q.solution, q.why]
          : [q.task, q.mode === '听音' && !r.hint ? '听录音作答' : q.cue, r.hint ? q.why : ''],
        audio: result ? undefined : q.audio,
        rows,
      })
    }
    draw()
  }
  return { home }
}
