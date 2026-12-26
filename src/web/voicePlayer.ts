// 短音共用一个音轨。连点卡片时排队，气球和密码键的回声不能盖住题目。
type Track = Pick<
  HTMLAudioElement,
  | 'src'
  | 'currentTime'
  | 'play'
  | 'pause'
  | 'onended'
  | 'onerror'
  | 'defaultPlaybackRate'
  | 'playbackRate'
>
export type Playback = (seconds: number) => void
type Request = {
  file: string
  speed: number
  after?: () => void
  progress?: Playback
  resolve: () => void
  reject: (e: unknown) => void
}
const keySound = (file: string) => /^(?:hira\d+|kata\d+|digits|numbers)-\d+\.mp3$/.test(file)
const prompt = (file: string) => /^play-[01]-/.test(file)

export function voicePlayer(track: Track, source: (file: string) => string) {
  let active: Request | undefined
  let frame: number | undefined
  const waiting: Request[] = []
  function cleanup() {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
    track.onended = null
    track.onerror = null
    active = undefined
  }
  function stop() {
    for (const r of waiting.splice(0)) r.resolve()
    active?.resolve()
    cleanup()
    track.pause()
  }
  function start(r: Request) {
    active = r
    const finish = (error?: unknown) => {
      if (active !== r) return
      cleanup()
      if (error) r.reject(error)
      else {
        r.resolve()
        r.after?.()
      }
      if (!active && waiting.length) start(waiting.shift()!)
    }
    track.onended = () => finish()
    track.onerror = () => finish(new Error('音频无法加载'))
    track.defaultPlaybackRate = r.speed
    track.src = source(r.file)
    track.playbackRate = r.speed
    track
      .play()
      .then(() => {
        if (!r.progress || active !== r) return
        const tick = () => {
          if (active !== r) return
          r.progress!(track.currentTime)
          frame = requestAnimationFrame(tick)
        }
        tick()
      })
      .catch(finish)
  }
  function speak(file: string, speed = 1, after?: () => void, progress?: Playback) {
    return new Promise<void>((resolve, reject) => {
      const next = { file, speed, after, progress, resolve, reject }
      if (active && keySound(file)) {
        if (prompt(active.file)) {
          resolve()
          return
        }
        if (keySound(active.file) || active.file.startsWith('row-')) {
          // 一行最多五拍，避免反复连点后一直积压。
          if (waiting.length === 5) waiting.shift()!.resolve()
          waiting.push(next)
          return
        }
      }
      stop()
      start(next)
    })
  }
  return { speak, stop }
}
