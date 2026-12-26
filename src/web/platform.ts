import { voicePlayer } from './voicePlayer.ts'
import { vault } from '../core/save.ts'
export { decode, type Save } from '../core/legacy.ts'
export function webPlatform() {
  const storage = vault(
    { get: (key) => localStorage.getItem(key), set: (key, value) => localStorage.setItem(key, value) },
    location.protocol === 'file:' ? ':' + location.pathname : '',
  )
  const pack = document.getElementById('voicePack')
  const voices: Record<string, string> | undefined = pack ? JSON.parse(pack.textContent!) : undefined
  pack?.remove()
  const audio = new Audio()
  audio.hidden = true
  document.body.append(audio)
  return {
    ...storage,
    ...voicePlayer(audio, (file) => voices?.[file] ?? './voice/' + file),
  }
}
