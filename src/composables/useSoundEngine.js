import { ref } from 'vue'

export function useSoundEngine() {
  const ctx = ref(null)
  const enabled = ref(true)

  function init() {
    if (!ctx.value) {
      try { ctx.value = new (window.AudioContext || window.webkitAudioContext)() } catch (e) {}
    }
  }

  function play(type) {
    if (!enabled.value) return
    init()
    if (!ctx.value) return
    const o = ctx.value.createOscillator()
    const g = ctx.value.createGain()
    o.connect(g)
    g.connect(ctx.value.destination)
    const t = ctx.value.currentTime

    switch (type) {
      case 'feed':
        o.type = 'square'
        o.frequency.setValueAtTime(523, t)
        o.frequency.setValueAtTime(659, t + 0.1)
        o.frequency.setValueAtTime(784, t + 0.2)
        g.gain.setValueAtTime(0.15, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.3)
        o.start(t); o.stop(t + 0.3); break
      case 'clean':
        o.type = 'sine'
        o.frequency.setValueAtTime(880, t)
        o.frequency.setValueAtTime(1047, t + 0.1)
        g.gain.setValueAtTime(0.12, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.25)
        o.start(t); o.stop(t + 0.25); break
      case 'game':
        o.type = 'square'
        o.frequency.setValueAtTime(440, t)
        o.frequency.setValueAtTime(554, t + 0.08)
        o.frequency.setValueAtTime(659, t + 0.16)
        o.frequency.setValueAtTime(880, t + 0.24)
        g.gain.setValueAtTime(0.12, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.4)
        o.start(t); o.stop(t + 0.4); break
      case 'heal':
        o.type = 'sine'
        o.frequency.setValueAtTime(392, t)
        o.frequency.setValueAtTime(523, t + 0.15)
        o.frequency.setValueAtTime(659, t + 0.3)
        g.gain.setValueAtTime(0.15, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.45)
        o.start(t); o.stop(t + 0.45); break
      case 'evolve':
        o.type = 'square'
        ;[523, 659, 784, 1047].forEach((f, i) => { o.frequency.setValueAtTime(f, t + i * 0.12) })
        g.gain.setValueAtTime(0.15, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.6)
        o.start(t); o.stop(t + 0.6); break
      case 'achieve':
        o.type = 'sine'
        ;[784, 988, 1175, 1319].forEach((f, i) => { o.frequency.setValueAtTime(f, t + i * 0.1) })
        g.gain.setValueAtTime(0.12, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.5)
        o.start(t); o.stop(t + 0.5); break
      case 'click':
        o.type = 'square'
        o.frequency.setValueAtTime(800, t)
        g.gain.setValueAtTime(0.08, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.05)
        o.start(t); o.stop(t + 0.05); break
      case 'sleep':
        o.type = 'sine'
        o.frequency.setValueAtTime(330, t)
        o.frequency.setValueAtTime(262, t + 0.3)
        g.gain.setValueAtTime(0.1, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.6)
        o.start(t); o.stop(t + 0.6); break
      case 'train':
        o.type = 'square'
        o.frequency.setValueAtTime(660, t)
        o.frequency.setValueAtTime(880, t + 0.1)
        g.gain.setValueAtTime(0.12, t)
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.2)
        o.start(t); o.stop(t + 0.2); break
    }
  }

  return { play, init, enabled }
}
