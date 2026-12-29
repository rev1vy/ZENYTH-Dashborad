// Print the five plate illustrations offline. The site only uses the finished WebPs.
const sharp = require("sharp")
const { min, max, hypot, PI, sin, cos, abs, exp, pow, floor, ceil } = Math
const g = (x) => exp(-x * x)
const clamp = (x) => min(1, max(0, x))
const W = 600,
  H = 400,
  scale = 4,
  width = W * scale,
  height = H * scale
let seed = 240
const grain = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5
async function plate(name, draw) {
  const data = Buffer.alloc(width * height * 3)
  function mark(x, y, r, l, blue = 0, square = false) {
    if (r < 0.12 || l < 0.015) return
    x = (x + 0.18 * grain()) * scale
    y = (y + 0.18 * grain()) * scale
    r *= scale
    const light = clamp(l * (1 + 0.14 * grain())) * 255
    for (let j = max(0, floor(y - r - 1)); j <= min(height - 1, ceil(y + r + 1)); j++) {
      for (let i = max(0, floor(x - r - 1)); i <= min(width - 1, ceil(x + r + 1)); i++) {
        const d = square ? max(abs(x - i), abs(y - j)) : hypot(x - i, y - j)
        const v = light * clamp(r + 0.5 - d)
        if (v <= 0) continue
        const k = 3 * (j * width + i)
        data[k] = max(data[k], v * (1 - 0.84 * blue))
        data[k + 1] = max(data[k + 1], v * (1 - 0.64 * blue))
        data[k + 2] = max(data[k + 2], v)
      }
    }
  }
  function field(cols, rows, fn, stagger = 0.5) {
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) fn((i + stagger * (j % 2)) / cols, j / rows, i, j)
  }
  draw(mark, field)
  await sharp(data, { raw: { width, height, channels: 3 } })
    .resize(1200, 800)
    .webp({ quality: 95 })
    .toFile("src/assets/" + name + ".webp")
}

async function print() {
  // A silk sheet pulled across two crests, lit along its diagonal seam.
  await plate("tide", (dot, field) => {
    field(172, 72, (u, v, i, j) => {
      const h = v - 0.5,
        t = u * 6.1 - 2.12 + h * 2.9
      const x = 640 * u - 12 + 66 * h * sin(5 * u)
      const y = 275 - 172 * u + 79 * sin(t) + h * (155 + 88 * cos(6 * u + 0.7))
      const edge = g((v - 0.03) * 7) + 0.72 * g((v - 0.88) * 5)
      const light = clamp(
        0.11 + 1.1 * g((t - 0.4) * 1.25) + edge * 0.68 + 0.61 * g((t - 2.35) * 1.7) + 0.18 * cos(12 * v),
      )
      const fade = clamp(u * 3.7) * clamp((1 - v) * 7)
      const k = light * fade * (0.8 + 0.23 * cos(j * 1.73))
      dot(x, y, (0.46 + 1.63 * k) * fade, 0.2 * fade + 1.06 * k)
    })
  })
  // A broken elliptical vortex. Nested contours open at the lower left.
  await plate("orbit", (dot, field) => {
    field(224, 64, (u, v, i, j) => {
      const a = 2 * PI * (u - 0.37 + v * 0.195)
      const r = 1 + 1.88 * v
      const x = 330 + (86 * r + 42 * v * v) * cos(a) + 55 * v * sin(2 * a) + 36 * v
      const y = 198 + 51 * r * sin(a) - 0.4 * (x - 330) + 47 * v * cos(a * 2)
      const edge = clamp(u * 7) * clamp((1 - u) * 5)
      const k =
        (0.15 + 0.8 * g(v * 3.1) + 0.61 * g((v - 0.61) * 6)) * edge * (0.84 + 0.22 * cos(j * 0.75))
      const light = k * (0.72 + 0.38 * sin(2 * a + v * 6))
      dot(x, y, (0.56 + 1.71 * light) * clamp((1 - v) * 6), 0.07 + light * 1.3, 0.94 * g((v - 0.76) * 20))
    })
  })
  // Tensioned stripes, each one turned around the same diagonal axis.
  await plate("crest", (dot, field) => {
    for (let b = 0; b < 4; b++)
      field(126, 22, (u, v, i, j) => {
        const x = 72 + 109 * b + 42 * v + u * 394 - 51 * sin(v * 2.2 + u * 3) - 180
        const y = 456 - u * 497 - 14 * b + 44 * v + 65 * sin(4 * u + 0.74 * b)
        const q =
          (0.23 + 0.77 * g((u - 0.39 - b * 0.06) * 3.3)) *
          (0.25 + 0.78 * pow(1 - v, 1.7) + 0.36 * g((v - 0.94) * 9))
        const k = q * (0.84 + 0.22 * cos(j * 0.73 + u * 2))
        dot(x, y, 0.27 + 1.9 * k, k * 1.22, b === 3 ? g((v - 0.25) * 6) : 0)
      })
  })
  // A mosaic becomes a screened half-tone along the disappearing edge.
  await plate("weave", (dot, field) => {
    field(
      124,
      60,
      (u, v, i, j) => {
        const a = u * 6.8 + v * 2.6
        const x = -5 + 622 * u + 24 * sin(4 * v + u * 3)
        const y = 266 - 206 * u + v * 151 + 83 * sin(a) - 53 + 18 * cos(5 * v)
        const k =
          (0.18 + 0.68 * g((v - 0.26) * 4) + 0.39 * g((v - 0.79) * 7)) *
          (0.72 + 0.29 * cos(u * 16 + v * 5)) *
          (0.84 + 0.32 * grain())
        const light = clamp(k * min(1, u * 6) * min(1, (1 - v) * 6) * min(1, (1 - u) * 7))
        dot(x, y, 0.33 + 2.32 * light, light * 1.4, 0, true)
      },
      0,
    )
  })
  // Twisted loop with a sharp outer lip and two shaded folds.
  await plate("loop", (dot, field) => {
    field(308, 41, (u, v, i, j) => {
      const a = u * PI * 2,
        h = v - 0.5
      const x = 307 + 201 * cos(a) + h * (97 * cos(a * 2) + 111 * sin(a))
      const y = 201 + 107 * sin(2 * a) - 74 * cos(a) + h * (80 * sin(a) + 43 * cos(3 * a))
      const k =
        (0.77 + 0.44 * sin(3 * a + 2 * v)) *
        (0.28 + 0.73 * g((v - 0.13) * 3.25) + 0.41 * g((v - 0.91) * 8)) *
        (0.84 + 0.17 * cos(j * 1.4))
      dot(x, y, 0.34 + 1.79 * k, k * 1.1)
    })
  })
}
print()
