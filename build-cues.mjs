// Original one-shot effects, generated locally with a seeded noise source.
import fs from 'node:fs'
import { cues } from './cues.mjs'
const rate = 48000,
  tau = Math.PI * 2
for (const [name, [, duration]] of Object.entries(cues)) {
  let seed = 155,
    low = 0,
    slow = 0
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const samples = new Float32Array(Math.round(duration * rate))
  let peak = 0.001
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate,
      noise = random() * 2 - 1
    low += 0.28 * (noise - low)
    slow += 0.064 * (low - slow)
    const ping = (s, hz, d, slide = 0) =>
      s < 0
        ? 0
        : Math.min(1, s * 1800) *
          Math.exp(-s / d) *
          Math.sin(tau * (hz * s + slide * 0.026 * (1 - Math.exp(-s / 0.026))))
    const key = (s, hz) =>
      s < 0
        ? 0
        : (low - slow) * Math.exp(-s * 110) * 2 +
          0.23 * ping(s, hz, 0.012) +
          0.16 * ping(s, hz * 3.4, 0.005)
    const pop = (s, hz) =>
      ping(s, hz, 0.045, -hz * 0.84) + 0.1 * ping(s, hz * 2, 0.018)
    let x = 0
    switch (name) {
      case 'pop':
        x = pop(t, 870)
        break
      case 'click':
        x = key(t, 1240) + 0.55 * key(t - 0.044, 720)
        break
      case 'type':
        ;[
          0, 0.104, 0.189, 0.28, 0.422, 0.515, 0.69, 0.76, 0.898, 0.996, 1.108,
        ].forEach(
          (s, j) =>
            (x +=
              (key(t - s, 480 + (j % 4) * 65) +
                0.46 * key(t - s - 0.035, 820)) *
              (0.7 + 0.15 * (j % 3))),
        )
        break
      case 'sweep':
        x =
          (slow * 1.9 + (low - slow) * 0.42) *
          Math.sin((Math.PI * t) / duration) ** 3
        break
      case 'notify':
        x =
          ping(t, 1220, 0.145) +
          0.34 * ping(t, 2480, 0.082) +
          0.15 * ping(t, 3650, 0.05)
        break
      case 'stamp':
        x =
          ping(t, 70, 0.065, 180) +
          low * 2 * Math.exp(-t * 38) +
          key(t - 0.032, 310)
        break
      case 'lock':
        x =
          key(t, 1240) +
          key(t - 0.086, 450) +
          0.57 * ping(t - 0.09, 180, 0.035, 300)
        break
      case 'rush':
        ;[
          0, 0.25, 0.46, 0.61, 0.76, 0.88, 0.99, 1.08, 1.15, 1.23, 1.3, 1.38,
        ].forEach((s, j) => (x += pop(t - s, 690 + ((j * 211) % 520))))
        break
    }
    samples[i] = x * Math.min(1, (samples.length - i) / 640, i / 24)
    peak = Math.max(peak, Math.abs(samples[i]))
  }
  const wav = Buffer.alloc(44 + samples.length * 2)
  wav.write('RIFF')
  wav.writeUInt32LE(wav.length - 8, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(rate * 2, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(wav.length - 44, 40)
  samples.forEach((v, i) =>
    wav.writeInt16LE(Math.round((22500 * v) / peak), 44 + i * 2),
  )
  fs.mkdirSync('public/assets/effects',{recursive:true})
  fs.writeFileSync('public/assets/effects/nova-fx-'' + name + '.wav', wav)
}
