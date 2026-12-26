import { maxSize, pack, unpack, type vault } from '../core/save.ts'
import type { Save } from '../core/legacy.ts'
import { mainLessons } from '../core/journey.ts'
function summary(data: Save) {
  const s = data.study
  return (
    mainLessons.filter((l) => s?.awards?.courses[l.id]).length +
    ' 课达标 · ' +
    (s?.awards?.stations.length ?? 0) +
    ' 件纪念品 · ' +
    (s?.friends?.history.length ?? 0) +
    ' 段回忆 · ' +
    data.game.progress.coins +
    ' 金币'
  )
}
export function backups(el: HTMLElement, store: ReturnType<typeof vault>, current: () => Save) {
  const locked = store.protected()
  el.innerHTML = `<summary>存档与备份 · 1.0 候选版</summary>
 <p>进度保存在当前浏览器。换设备、移动试玩文件或清理数据前，请先导出。</p>
 <div class="aids"><button id="exportSave">导出${locked ? '原档' : '进度'}</button><button id="importSave">导入文件</button></div>
 <input type="file" accept=".json,application/json" hidden>
 <p id="saveInfo" role="status"></p>
 <div id="recover"></div><div id="previewSave"></div>`
  const info = el.querySelector('#saveInfo')!
  const note = current().study?.archived?.length
  info.textContent =
    (locked ? '原档受保护。若版本过新，请用新版打开。' : store.notice()) +
    (note ? ' 已隔离 ' + note + ' 条失效记录。' : '')
  const file = el.querySelector('input')!,
    preview = el.querySelector<HTMLElement>('#previewSave')!
  const fail = (e: unknown) => {
    preview.textContent =
      e instanceof Error && !(e instanceof SyntaxError) ? e.message : '无法识别备份文件，进度未更改。'
  }
  const button = (id: string, fn: () => void) =>
    (el.querySelector<HTMLButtonElement>('#' + id)!.onclick = fn)
  button('exportSave', () => {
    try {
      const raw = locked ? store.snapshot('original') : pack(current())
      if (!raw) throw Error('没有可导出的存档')
      const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = '日语小镇-' + Date.now() + '.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch (e) {
      fail(e)
    }
  })
  function check(raw: string) {
    const data = unpack(raw)
    preview.innerHTML =
      '<div class="block"><b>恢复前核对</b><p></p><p></p><small>确认后将替换进度并重新打开。替换前会另存一份原档。</small><div class="aids"><button id="restoreSave">确认恢复</button><button id="cancelSave">取消</button></div></div>'
    const [from, to] = preview.querySelectorAll('p')
    from.textContent = locked ? '当前原档受保护' : '当前 · ' + summary(current())
    to.textContent = '备份 · ' + summary(data) + (data.study?.archived?.length ? ' · 含失效记录' : '')
    button('cancelSave', () => preview.replaceChildren())
    button('restoreSave', () => {
      try {
        store.restore(raw, current())
        location.reload()
      } catch (e) {
        fail(e)
      }
    })
  }
  button('importSave', () => file.click())
  file.onchange = async () => {
    try {
      const f = file.files?.[0]
      if (!f) return
      if (f.size > maxSize * 4) throw Error('文件太大')
      check(await f.text())
    } catch (e) {
      fail(e)
    } finally {
      file.value = ''
    }
  }
  for (const slot of ['previous', 'undo', 'legacy'] as const) {
    try {
      const raw = store.snapshot(slot)
      if (!raw) continue
      const b = document.createElement('button')
      b.className = 'mission'
      b.textContent =
        slot === 'previous'
          ? '查看上一次自动备份'
          : slot === 'legacy'
            ? '查看 0.8 旧版进度'
            : '查看上次恢复前的进度'
      b.onclick = () => {
        try {
          check(raw)
        } catch (e) {
          fail(e)
        }
      }
      el.querySelector('#recover')!.append(b)
    } catch {
      info.textContent = '本地存储不可用，请导出进度。'
    }
  }
}
