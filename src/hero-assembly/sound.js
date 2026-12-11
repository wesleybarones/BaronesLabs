/*
  Hero assembly sound design: a short, premium "build" score. Everything is synthesised with the
  Web Audio API (no files), placed in stereo where the action happens on screen, and sent through a
  small generated room, so nothing sounds dry or "computer-like". Quiet by design: details sit
  well under the two accents (the card snap and ONLINE ✓).

    bed      — a low, slowly opening pad under the whole build; it resolves into the final chord
    trace    — the neon outline is drawn (airy swell + a faint rising tone that follows the stroke)
    key      — one soft key tick per typed letter (throttled, random pitch/pan so it never machine-guns)
    select   — selection box (small glassy blip)
    copy     — ⌘C / Ctrl+C (two muted keys)
    whoosh   — the copy is dragged across the hero (filtered air sweep, travels left→right)
    snap     — the card locks onto the photo (glassy "tink" + a soft low thump)
    pop      — a HUD chip drops in
    press    — DEPLOY is clicked (rounded tap with a tiny click on top)
    data     — the status scrambles (quiet digital chatter that speeds up)
    chime    — ONLINE ✓ (rolled FM bell chord, sub bloom and a sparkle tail)

  `pan` is -1 (left) … 1 (right). Browsers only allow sound after a click/tap, so it starts muted on
  the first visit:
    • the "som" button during the assembly turns it on (remembered: localStorage bl-sound);
    • "↻ Rever montagem" is a click, so the replay plays with sound unless the visitor turned it off.
*/
const KEY = 'bl-sound'

export const soundPref = () => {
  try {
    return localStorage.getItem(KEY) // '1' on, '0' off, null never chosen
  } catch {
    return null
  }
}

export function createSound() {
  let ctx = null
  let dry = null
  let wet = null
  let on = false
  let noiseBuf = null
  let bedNodes = null
  let lastKey = 0

  const init = () => {
    if (ctx) return true
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return false
    ctx = window.__blAC || new AC() // may already exist: unlocked synchronously in the click (iPhone)
    window.__blAC = ctx
    const out = ctx.createGain()
    out.gain.value = 1.2
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -10
    comp.knee.value = 8
    comp.ratio.value = 4
    out.connect(comp).connect(ctx.destination)
    // room: stereo noise decaying over ~2.2s, a touch of pre-delay, darkened
    const len = Math.floor(ctx.sampleRate * 2.2)
    const pre = Math.floor(ctx.sampleRate * 0.012)
    const ir = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch)
      for (let i = pre; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    }
    const verb = ctx.createConvolver()
    verb.buffer = ir
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 4800
    const lowCut = ctx.createBiquadFilter()
    lowCut.type = 'highpass'
    lowCut.frequency.value = 160 // keeps the low end of the room from getting muddy
    const wetGain = ctx.createGain()
    wetGain.gain.value = 0.34
    wet = ctx.createGain()
    wet.connect(verb).connect(tone).connect(lowCut).connect(wetGain).connect(out)
    dry = ctx.createGain()
    dry.connect(out)
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const n = noiseBuf.getChannelData(0)
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
    return true
  }

  const ready = () => on && ctx && ctx.state === 'running'
  const clamp = (v) => Math.max(-1, Math.min(1, v || 0))
  // route a node to the dry bus (panned) and a little to the reverb
  const send = (node, wetAmt = 0.6, pan = 0) => {
    let src = node
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner()
      p.pan.value = clamp(pan) * 0.85
      node.connect(p)
      src = p
    }
    src.connect(dry)
    const g = ctx.createGain()
    g.gain.value = wetAmt
    src.connect(g).connect(wet)
  }
  const adsr = (param, t, a, peak, d, sustain = 0.0001) => {
    param.setValueAtTime(0.0001, t)
    param.exponentialRampToValueAtTime(peak, t + a)
    param.exponentialRampToValueAtTime(Math.max(sustain, 0.0001), t + a + d)
  }
  const noise = (t, dur, offset = Math.random()) => {
    const src = ctx.createBufferSource()
    src.buffer = noiseBuf
    src.start(t, offset * 0.9)
    src.stop(t + dur)
    return src
  }

  // FM bell voice: carrier + modulator whose brightness fades as the note rings
  const bell = (f, { t = ctx.currentTime, gain = 0.12, decay = 1.6, ratio = 2, index = 1.4, wetAmt = 0.7, pan = 0 } = {}) => {
    const car = ctx.createOscillator()
    const mod = ctx.createOscillator()
    const modGain = ctx.createGain()
    const amp = ctx.createGain()
    const lp = ctx.createBiquadFilter()
    car.frequency.value = f
    mod.frequency.value = f * ratio
    modGain.gain.setValueAtTime(f * index, t)
    modGain.gain.exponentialRampToValueAtTime(f * 0.02, t + decay * 0.6)
    lp.type = 'lowpass'
    lp.frequency.value = 7000
    adsr(amp.gain, t, 0.006, gain, decay)
    mod.connect(modGain).connect(car.frequency)
    car.connect(lp).connect(amp)
    send(amp, wetAmt, pan)
    car.start(t)
    mod.start(t)
    car.stop(t + decay + 0.1)
    mod.stop(t + decay + 0.1)
  }
  // short sine blip with a pitch flick
  const blip = (f0, f1, { t = ctx.currentTime, gain = 0.05, d = 0.09, wetAmt = 0.4, pan = 0, type = 'sine' } = {}) => {
    const o = ctx.createOscillator()
    const a = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + d * 0.7)
    adsr(a.gain, t, 0.003, gain, d)
    o.connect(a)
    send(a, wetAmt, pan)
    o.start(t)
    o.stop(t + d + 0.05)
  }
  // filtered noise click (keys, taps)
  const tick = ({ t = ctx.currentTime, f = 3200, q = 2.5, gain = 0.05, d = 0.035, pan = 0, wetAmt = 0.25 } = {}) => {
    const src = noise(t, d + 0.02)
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = f
    bp.Q.value = q
    const a = ctx.createGain()
    adsr(a.gain, t, 0.0015, gain, d)
    src.connect(bp).connect(a)
    send(a, wetAmt, pan)
  }

  const stopBed = (fade = 0.6) => {
    if (!bedNodes || !ctx) return
    const { amp, oscs } = bedNodes
    const t = ctx.currentTime
    amp.gain.cancelScheduledValues(t)
    amp.gain.setValueAtTime(Math.max(amp.gain.value, 0.0001), t)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + fade)
    oscs.forEach((o) => o.stop(t + fade + 0.05))
    bedNodes = null
  }

  return {
    get on() {
      return on
    },
    /** call from a click/tap; `remember` stores the choice */
    enable(remember = true) {
      if (!init()) return false
      on = true
      ctx.resume?.()
      if (remember)
        try {
          localStorage.setItem(KEY, '1')
        } catch {}
      return true
    },
    disable(remember = true) {
      on = false
      stopBed(0.25)
      if (remember)
        try {
          localStorage.setItem(KEY, '0')
        } catch {}
    },

    // a low pad under the build: D + A, slightly detuned, the filter opens slowly as the page assembles
    bed(dur = 6) {
      if (!ready() || bedNodes) return
      const t = ctx.currentTime
      const amp = ctx.createGain()
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.Q.value = 0.7
      lp.frequency.setValueAtTime(260, t)
      lp.frequency.exponentialRampToValueAtTime(1300, t + dur)
      amp.gain.setValueAtTime(0.0001, t)
      amp.gain.exponentialRampToValueAtTime(0.03, t + 1.2)
      const oscs = []
      for (const [f, det, type] of [
        [73.4, -6, 'sawtooth'],
        [73.4, 6, 'sawtooth'],
        [110, 0, 'triangle'],
        [146.8, 3, 'sine'],
      ]) {
        const o = ctx.createOscillator()
        o.type = type
        o.frequency.value = f
        o.detune.value = det
        o.connect(lp)
        o.start(t)
        oscs.push(o)
      }
      // slow breathing on the filter so the pad is alive, not static
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.35
      lfoGain.gain.value = 120
      lfo.connect(lfoGain).connect(lp.frequency)
      lfo.start(t)
      oscs.push(lfo)
      lp.connect(amp)
      send(amp, 0.55)
      bedNodes = { amp, oscs }
      // safety: never outlives the build by much
      amp.gain.setValueAtTime(0.03, t + dur + 2)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + dur + 3.5)
      oscs.forEach((o) => o.stop(t + dur + 3.6))
    },
    stopBed,

    // the neon outline is drawn: airy swell + a faint tone rising with the stroke
    trace(d = 0.95, pan = 0) {
      if (!ready()) return
      const t = ctx.currentTime
      const src = noise(t, d + 0.5)
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.Q.value = 0.9
      bp.frequency.setValueAtTime(1600, t)
      bp.frequency.exponentialRampToValueAtTime(7000, t + d)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.06, t + d * 0.4)
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.4)
      src.connect(bp).connect(g)
      send(g, 0.9, pan)
      const o = ctx.createOscillator()
      const a = ctx.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(440, t)
      o.frequency.exponentialRampToValueAtTime(880, t + d)
      a.gain.setValueAtTime(0.0001, t)
      a.gain.exponentialRampToValueAtTime(0.022, t + d * 0.5)
      a.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5)
      o.connect(a)
      send(a, 0.95, pan)
      o.start(t)
      o.stop(t + d + 0.6)
      // the open fifth that settles when the outline closes
      for (const f of [440, 659.3]) {
        const s = ctx.createOscillator()
        const sa = ctx.createGain()
        s.type = 'sine'
        s.frequency.value = f
        sa.gain.setValueAtTime(0.0001, t + d * 0.6)
        sa.gain.exponentialRampToValueAtTime(0.026, t + d + 0.1)
        sa.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.2)
        s.connect(sa)
        send(sa, 0.9, pan)
        s.start(t + d * 0.6)
        s.stop(t + d + 1.3)
      }
    },
    // one soft key per typed letter (at most one every 38ms)
    key(pan = 0) {
      if (!ready()) return
      const now = ctx.currentTime
      if (now - lastKey < 0.038) return
      lastKey = now
      const f = 2600 + Math.random() * 1800
      tick({ f, q: 3, gain: 0.03 + Math.random() * 0.015, d: 0.028, pan: clamp(pan + (Math.random() - 0.5) * 0.2), wetAmt: 0.18 })
      // tiny body under the click
      blip(420 + Math.random() * 60, 300, { gain: 0.012, d: 0.035, wetAmt: 0.1, pan })
    },

    // selection box appears
    select(pan = 0) {
      if (!ready()) return
      blip(1320, 1760, { gain: 0.04, d: 0.1, wetAmt: 0.5, pan })
    },

    // ⌘C / Ctrl+C: two muted keys
    copy(pan = 0) {
      if (!ready()) return
      const t = ctx.currentTime
      tick({ t, f: 1900, q: 2, gain: 0.05, d: 0.04, pan })
      tick({ t: t + 0.075, f: 2300, q: 2, gain: 0.045, d: 0.04, pan })
      blip(988, 1175, { t: t + 0.08, gain: 0.025, d: 0.12, wetAmt: 0.6, pan })
    },

    // the copy travels across the hero: filtered air that sweeps up and across the stereo field
    whoosh(d = 0.7, from = -0.6, to = 0.6) {
      if (!ready()) return
      const t = ctx.currentTime
      const src = noise(t, d + 0.3)
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.Q.value = 1.4
      bp.frequency.setValueAtTime(500, t)
      bp.frequency.exponentialRampToValueAtTime(2600, t + d * 0.75)
      bp.frequency.exponentialRampToValueAtTime(1500, t + d)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.055, t + d * 0.6)
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.15)
      src.connect(bp).connect(g)
      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner()
        p.pan.setValueAtTime(clamp(from) * 0.85, t)
        p.pan.linearRampToValueAtTime(clamp(to) * 0.85, t + d)
        g.connect(p)
        send(p, 0.5)
      } else send(g, 0.5)
    },

    // the card snaps onto the photo: glassy "tink" + soft low thump
    snap(pan = 0) {
      if (!ready()) return
      bell(2093, { gain: 0.1, decay: 0.5, ratio: 3.01, index: 0.9, wetAmt: 0.55, pan })
      bell(3136, { gain: 0.045, decay: 0.32, ratio: 2, index: 0.5, wetAmt: 0.55, pan })
      blip(150, 70, { gain: 0.09, d: 0.16, wetAmt: 0.15, pan })
    },

    // a HUD chip drops in
    pop(pan = 0, i = 0) {
      if (!ready()) return
      const f = [1046.5, 1318.5, 1568][i % 3]
      blip(f * 0.8, f, { gain: 0.032, d: 0.09, wetAmt: 0.55, pan })
    },

    // DEPLOY is clicked: soft, low, rounded tap with a tiny click on top
    press(pan = 0) {
      if (!ready()) return
      const t = ctx.currentTime
      const o = ctx.createOscillator()
      const a = ctx.createGain()
      const lp = ctx.createBiquadFilter()
      o.type = 'sine'
      o.frequency.setValueAtTime(200, t)
      o.frequency.exponentialRampToValueAtTime(90, t + 0.13)
      lp.type = 'lowpass'
      lp.frequency.value = 900
      adsr(a.gain, t, 0.004, 0.17, 0.17)
      o.connect(lp).connect(a)
      send(a, 0.25, pan)
      o.start(t)
      o.stop(t + 0.26)
      tick({ t, f: 4200, q: 1.5, gain: 0.04, d: 0.02, pan })
    },

    // the status scrambles: quiet digital chatter that speeds up, then stops for the chord
    data(d = 0.56, pan = 0) {
      if (!ready()) return
      const t0 = ctx.currentTime
      const notes = [1760, 2093, 2349, 2637, 3136, 3520]
      let t = 0
      let step = 0.055
      while (t < d - 0.02) {
        const nf = notes[(Math.random() * notes.length) | 0]
        blip(nf, nf, { t: t0 + t, gain: 0.014, d: 0.03, wetAmt: 0.35, pan: clamp(pan + (Math.random() - 0.5) * 0.5), type: 'square' })
        t += step
        step = Math.max(0.028, step * 0.9)
      }
      // a rising sweep that hands over to the chime
      const o = ctx.createOscillator()
      const a = ctx.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(330, t0)
      o.frequency.exponentialRampToValueAtTime(1175, t0 + d)
      a.gain.setValueAtTime(0.0001, t0)
      a.gain.exponentialRampToValueAtTime(0.02, t0 + d * 0.8)
      a.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.08)
      o.connect(a)
      send(a, 0.6, pan)
      o.start(t0)
      o.stop(t0 + d + 0.1)
    },

    // ONLINE ✓: a warm, bell-like Dmaj9 chord, rolled across the stereo field, with a sub bloom
    // and a high sparkle tail; the pad underneath resolves into it
    chime() {
      if (!ready()) return
      const t = ctx.currentTime + 0.02
      const notes = [587.3, 740, 880, 1318.5]
      notes.forEach((f, i) => bell(f, { t: t + i * 0.055, gain: 0.1 - i * 0.012, decay: 2.2, ratio: 2, index: 1.1, pan: -0.45 + i * 0.3 }))
      bell(293.7, { t, gain: 0.07, decay: 1.9, ratio: 1, index: 0.6 })
      // sub bloom
      const o = ctx.createOscillator()
      const a = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = 73.4
      a.gain.setValueAtTime(0.0001, t)
      a.gain.exponentialRampToValueAtTime(0.11, t + 0.08)
      a.gain.exponentialRampToValueAtTime(0.0001, t + 1.4)
      o.connect(a)
      send(a, 0.1)
      o.start(t)
      o.stop(t + 1.5)
      // sparkle: a few high glints that fall into the reverb
      ;[2637, 3520, 2960, 4186].forEach((f, i) => bell(f, { t: t + 0.28 + i * 0.09, gain: 0.022, decay: 0.7, ratio: 3.01, index: 0.4, wetAmt: 1, pan: i % 2 ? 0.6 : -0.6 }))
      stopBed(1.6)
    },
  }
}
