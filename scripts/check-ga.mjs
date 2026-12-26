// 可选的项目内 Game-Anything 接口，只跑规则回放，不启动额外浏览器。
import { inputEvidence } from '../.local/game-anything/harness/cli/lib/creation/input-evidence.mjs'
import { designReading } from '../.local/game-anything/harness/cli/lib/creation/design-reading.mjs'
import { designCheck } from '../.local/game-anything/harness/cli/lib/creation/design-check.mjs'
import { start, move } from '../src/core/shift.ts'
import assert from 'node:assert/strict'
const options = { genre: 'point-and-click', specialty: 'qa' }
const reading = designReading(options)
console.log(JSON.parse(reading.content[0].text).readings.map((r) => r.path))
const check = designCheck(options)
const routes = ['first', 'match', 'recovery', 'translated'].map((policy) => {
  const steps = [],
    states = []
  let game = start(undefined, () => 0)
  function record() {
    states.push({
      state: JSON.stringify({
        outcome: game.phase === 'done' ? 'won' : 'playing',
        level: game.served,
        phase: game.phase,
        basket: game.basket,
        help: game.help,
        payoff: {
          coins: game.earned,
          independent: game.receipts.filter((r) => r.result === 'independent').length,
        },
      }),
    })
  }
  function act(m) {
    steps.push(JSON.stringify(m))
    game = move(game, m, () => 0)
    record()
  }
  record()
  while (game.phase !== 'done') {
    if (policy === 'translated' && !game.help) act({ type: 'help', kind: 'translation' })
    if (policy === 'recovery' && game.served === 0) {
      act({ type: 'add', id: 'apple' })
      act({ type: 'deliver' })
      act({ type: 'remove', index: 0 })
    }
    for (let i = 0; i < (policy === 'first' ? 1 : game.qty); i++)
      act({ type: 'add', id: policy === 'first' ? 'rice' : game.line[0] })
    act({ type: 'deliver' })
    if (game.phase === 'wrong') break
    act({ type: 'next' })
  }
  const report = inputEvidence({ steps, states })
  assert.deepEqual(report.unchanged, [])
  assert.deepEqual(report.warnings, [])
  const independent = game.receipts.filter((r) => r.result === 'independent').length
  if (policy === 'translated') assert.equal(independent, 0)
  if (policy === 'match') assert.equal(independent, 4)
  console.log(policy, report.outcome, game.served, game.earned, independent)
  return report
})
assert.deepEqual(
  routes.map((r) => r.outcome),
  ['playing', 'won', 'won', 'won'],
)
console.log(check.observe('shift', 'rules', 'local', routes))
