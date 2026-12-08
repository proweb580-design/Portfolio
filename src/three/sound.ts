let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null

/** short synthesized keyboard "thock": low pitched body + filtered click. Call from a user gesture. */
export function thock() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const t = ctx.currentTime
    const pitch = 0.9 + Math.random() * 0.2

    const o = ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.setValueAtTime(210 * pitch, t)
    o.frequency.exponentialRampToValueAtTime(70 * pitch, t + 0.07)
    const og = ctx.createGain()
    og.gain.setValueAtTime(0.32, t)
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.11)
    o.connect(og).connect(ctx.destination)
    o.start(t)
    o.stop(t + 0.12)

    if (!noise) {
      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.04), ctx.sampleRate)
      const d = noise.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
    }
    const n = ctx.createBufferSource()
    n.buffer = noise
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 2200 * pitch
    f.Q.value = 0.8
    const ng = ctx.createGain()
    ng.gain.value = 0.22
    n.connect(f).connect(ng).connect(ctx.destination)
    n.start(t)
  } catch {
    // audio is decoration: ignore browsers without WebAudio
  }
}
