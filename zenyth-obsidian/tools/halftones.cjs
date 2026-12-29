/* Offline print textures for the Overview. Run with sharp installed. */
const sharp = require("sharp")
const { sin, cos, PI, exp, min, max, pow, hypot } = Math
const scale = 5
const gauss = (t) => exp(-t * t)
const mix = (a, b, t) => a + (b - a) * t
let seed = 48279
const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5

function surface(w, h) {
  const width = w * scale,
    height = h * scale
  const data = Buffer.alloc(width * height)
  function dot(x, y, r, strength) {
    if (r < 0.09 || strength < 0.01) return
    x *= scale
    y *= scale
    r *= scale
    const v = 255 * min(1, strength)
    for (let j = max(0, Math.floor(y - r - 1)); j <= min(height - 1, y + r + 1); j++) {
      for (let i = max(0, Math.floor(x - r - 1)); i <= min(width - 1, x + r + 1); i++) {
        let a = min(1, r + 0.5 - hypot(x - i, y - j))
        if (a > 0) data[j * width + i] = min(255, data[j * width + i] + v * a)
      }
    }
  }
  function ribbon(curve, light, uCount, vCount) {
    for (let v = 0; v <= vCount; v++) {
      for (let u = 0; u < uCount; u++) {
        const a = (u + 0.47 * (v % 2)) / uCount,
          b = v / vCount
        const [x, y] = curve(a, b)
        const l = light(a, b)
        dot(x + 0.12 * noise(), y + 0.12 * noise(), l * (0.84 + 0.13 * noise()), l * 1.05)
      }
    }
  }
  async function save(name) {
    await sharp(data, { raw: { width, height, channels: 1 } })
      .resize(w * 3, h * 3)
      .webp({ quality: 96, alphaQuality: 100 })
      .toFile("src/assets/" + name + ".webp")
  }
  return { dot, ribbon, save }
}

async function print() {
  const burst = surface(310, 240)
  // Rolls of dots expand away from a pinched centre.
  for (let row = -33; row <= 33; row++) {
    const t = row / 33
    for (let j = 0; j < 89; j++) {
      const s = (j + (row % 2) * 0.5) / 88,
        u = (s - 0.51) * 2
      const bend = pow(max(0, u), 1.42)
      const fan = 9 + pow(Math.abs(u), 1.38) * 123
      const x = 160 + u * 175 - bend * 140 * pow(max(0, -t), 1.45) + t * 20 + 18 * sin(t * 3.5) * bend
      const y =
        148 -
        u * 33 +
        fan * t -
        18 * sin(4 * u) * (0.6 + 0.5 * t) +
        bend * 25 * sin(4 * t) -
        120 * bend * pow(max(0, -t), 1.5)
      const ink =
        (0.58 + 0.42 * cos(row * 1.23 + u * 2.6)) * (0.57 + 0.43 * gauss(t * 2)) + 0.14 * gauss(t * 4)
      const light =
        (gauss((u - 0.46) / 0.63) * gauss(t * 1.15) + gauss((u - 0.06) / 0.18) * 0.64) *
        min(1, (1 - s) * 6)
      burst.dot(x + 0.3 * noise(), y + 0.3 * noise(), (0.58 + ink * 1.49) * light, light * ink * 1.35)
    }
  }
  const fold = surface(260, 240)
  // Three continuous surfaces fold back on one another.
  const bez = (a, b, c, d, t) =>
    a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3
  fold.ribbon(
    (u, v) => [bez(41, 100, 230, 207, u) + v * 43, bez(3, 33, 69, 97, u) - v * 48],
    (u, v) => (2.05 - 0.56 * v) * gauss((v - 0.06) * 1.9) * gauss((u - 0.75) * 2.35) * min(1, u * 5),
    64,
    21,
  )
  fold.ribbon(
    (u, v) => [bez(207, 179, 48, 16, u) + v * 43, bez(97, 125, 112, 164, u) - v * 48],
    (u, v) => (1.67 * gauss((u - 0.49) / 0.34) + 0.15) * (0.29 + 0.71 * gauss((v - 0.16) * 2.65)),
    64,
    19,
  )
  fold.ribbon(
    (u, v) => [bez(16, -10, 165, 255, u) + v * 43, bez(164, 195, 200, 254, u) - v * 48],
    (u, v) => 1.75 * gauss((u - 0.53) * 3.15) * gauss((v - 0.67) * 2.65),
    69,
    18,
  )
  const sweep = surface(277, 183)
  sweep.ribbon(
    (u, v) => [bez(39, 132, 245, 249, u) + v * 14, bez(7, 5, 35, 75, u) - v * 44],
    (u, v) => (1.75 * gauss((u - 0.69) * 3.35) + 0.36) * gauss((v - 0.06) * 2.35) * min(1, u * 3),
    63,
    17,
  )
  sweep.ribbon(
    (u, v) => [
      bez(251, 224, 80, 10, u) + v * 43 + v * 54 * sin(PI * u),
      bez(64, 63, 95, 155, u) + v * 60 + v * 24 * sin(PI * u),
    ],
    (u, v) =>
      (1.7 * gauss((u - 0.41) * 2.1) + 0.18) *
      gauss((v - 0.06) * 2.46) *
      min(1, u * 15) *
      min(1, (1 - u) * 4),
    71,
    23,
  )
  await Promise.all([burst.save("burst"), fold.save("fold"), sweep.save("sweep")])
}
print()
