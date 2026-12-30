import { current, update, save } from './state'

type Clip = 'drawer' | 'match' | 'flare'
const buffers = new Map<Clip, Promise<AudioBuffer | undefined>>()
let context: AudioContext | undefined
const voices = new Set<AudioBufferSourceNode>()

// Fetch on demand, resume inside the initiating gesture (before the delayed strike).
function sample(ctx: AudioContext, clip: Clip) {
  if (!buffers.has(clip)) {
    buffers.set(
      clip,
      fetch('/sounds/' + clip + '.wav')
        .then((response) => response.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes))
        .catch(() => {
          buffers.delete(clip)
          return undefined
        }),
    )
  }
  return buffers.get(clip)!
}
export function unlock() {
  if (!current().sound || !window.AudioContext) return
  try {
    const ctx = (context ??= new AudioContext({ latencyHint: 'interactive' }))
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    for (const clip of ['drawer', 'match', 'flare'] as const) sample(ctx, clip)
    return ctx
  } catch {
    return
  }
}
export function setSound(on: boolean) {
  update({ sound: on })
  save('sound', String(on))
  if (on) sound('tap')
  else for (const source of voices) source.stop()
}
export function sound(kind: 'slide' | 'close' | 'tap' | 'strike' | 'fire' | 'lift') {
  const ctx = unlock()
  if (!ctx) return
  const cues: Record<typeof kind, [Clip, number, number, number, number]> = {
    slide: ['drawer', 0, 0.56, 0.93, 0.76],
    close: ['drawer', 0.065, 0.48, 1.13, 0.62],
    tap: ['drawer', 0.393, 0.145, 1.28, 0.42],
    lift: ['drawer', 0.21, 0.18, 1.44, 0.85],
    strike: ['match', 0, 1.44, 0.97, 0.87],
    fire: ['flare', 0.065, 1.24, 0.94, 0.21],
  }
  const [clip, offset, duration, speed, level] = cues[kind]
  const when = ctx.currentTime
  sample(ctx, clip).then((buffer) => {
    if (!buffer || !current().sound || ctx.currentTime - when > 0.25) return
    const node = ctx.createBufferSource()
    node.buffer = buffer
    const rate = speed * (0.986 + Math.random() * 0.028)
    node.playbackRate.value = rate
    const volume = ctx.createGain()
    const t = ctx.currentTime,
      end = t + duration / rate
    volume.gain.setValueAtTime(0, t)
    volume.gain.linearRampToValueAtTime(level, t + 0.005)
    volume.gain.setValueAtTime(level, end - 0.036)
    volume.gain.linearRampToValueAtTime(0, end)
    node.connect(volume).connect(ctx.destination)
    voices.add(node)
    node.onended = () => {
      voices.delete(node)
      node.disconnect()
      volume.disconnect()
    }
    node.start(t, offset, duration)
  })
}
