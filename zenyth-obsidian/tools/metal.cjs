/* Optional offline render of the member card's polished ridges. Run with sharp installed. */
const sharp = require("sharp")
const width = 1800,
  height = 1110
const data = Buffer.alloc(width * height * 3)
const { exp, pow, sin, cos, max, min, abs, tanh } = Math
const g = (x) => exp(-x * x)
let seed = 38382
const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5
for (let i = 0; i < height; i++) {
  for (let j = 0; j < width; j++) {
    const x = j / width,
      y = i / height
    const a = x + 0.09 * y + 0.026 * sin(7 * y + 1)
    const v = y + 1.56 * (a - 0.75) + 0.14 * sin(8 * a + 0.4) + 0.082 * sin(5 * y + 1.8)
    const offset = 0.45 + 0.07 * sin(10 * a - 1.3)
    let l = 11 + 10 * g((v - 0.23) / 0.24) + 6 * g((x - 0.25) / 0.5)
    // A family of convergent, folded bands with rounded silver edges.
    for (let n = -3; n <= 4; n++) {
      const center = offset + n * (0.248 + 0.092 * sin(9 * a + 1.2)) + 0.037 * sin(n * 2.92 + 3.2 * a)
      const d = v - center
      const k = 0.11 + 0.07 * sin(7 * a + 1.6)
      const u = d / k
      const intensity =
        (0.09 + g((a - 0.97 + n * 0.055) / 0.117) + 0.55 * g((a - 0.68 - n * 0.042) / 0.09)) *
        (n == 0 ? 1.35 : n == -1 ? 0.9 : n == 1 ? 0.8 : 0.34)
      const w = 0.43 + 0.35 * sin(11 * a + 1.2 * n)
      const light =
        113 * g((u + 0.35) / 0.53) +
        70 * g((u + 0.13) / 0.195) +
        115 * g((u + 0.038) / 0.055) +
        61 * g((u + 0.006) / 0.012)
      const shine = 110 * g((u - 0.19) / 0.036) + 42 * g((u - 0.24) / 0.095) + 75 * g((u - 0.74) / 0.27)
      const fine = sin(330 * d + 2 * n) + 0.5 * sin(790 * d)
      l += intensity * (d < 0 ? light * (0.86 + 0.14 * w) : shine * w + 9 * g(u))
      l += intensity * (fine * 4 + 10) * g((u + 0.34) / 1.55)
    }
    const fade = 0.08 + 0.92 * (0.5 + 0.5 * tanh((x - 0.705 + y * 0.18) * 6))
    l = 16 + (l - 8) * fade + 22 * g((x + 0.55 * y - 0.19) / 0.42) + 7 * (1 - y)
    l = 290 * tanh(l / 290) + (noise() + noise()) * 5
    const p = (i * width + j) * 3
    data[p] = min(255, l * 0.985)
    data[p + 1] = min(255, l)
    data[p + 2] = min(255, l * 1.022 + 1)
  }
}
sharp(data, { raw: { width, height, channels: 3 } })
  .webp({ quality: 93 })
  .toFile("src/assets/alloy.webp")
