export function sampleGlyphPoints({
  text,
  family,
  weight = 700,
  width = 1700,
  height = 420,
  step = 2,
  worldWidth = 11,
  lineGap = 1.12
}) {
  const lines = Array.isArray(text) ? text : [text]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const widest = () => Math.max(...lines.map((l) => ctx.measureText(l).width))

  let size = Math.min(height * 0.8, 300)
  for (let i = 0; i < 60; i++) {
    ctx.font = `${weight} ${size}px ${family}`
    if (widest() <= width * 0.9) break
    size *= 0.94
  }
  for (let i = 0; i < 60; i++) {
    ctx.font = `${weight} ${size}px ${family}`
    const blockH = lines.length * size * lineGap
    if ((widest() >= width * 0.66 && blockH <= height * 0.92) || size >= height * 0.86) break
    size *= 1.05
  }
  // final clamp: the size loops above can overshoot for multi-line layouts,
  // which drew glyphs outside the sampling canvas and produced clipped slices
  ctx.font = `${weight} ${size}px ${family}`
  const widestFinal = widest()
  if (widestFinal > width * 0.9) size *= (width * 0.9) / widestFinal
  const maxByHeight = (height * 0.9) / lines.length / lineGap
  if (size > maxByHeight) size = maxByHeight
  ctx.font = `${weight} ${size}px ${family}`

  const blockH = (lines.length - 1) * size * lineGap
  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, height / 2 - blockH / 2 + i * size * lineGap)
  })

  const data = ctx.getImageData(0, 0, width, height).data
  const pts = []
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[(y * width + x) * 4 + 3] > 110) pts.push(x, y)
    }
  }

  const scale = worldWidth / width
  const out = new Float32Array((pts.length / 2) * 3)
  for (let i = 0, j = 0; i < pts.length; i += 2, j += 3) {
    out[j] = (pts[i] - width / 2) * scale
    out[j + 1] = -(pts[i + 1] - height / 2) * scale
    out[j + 2] = (Math.random() - 0.5) * 0.12
  }
  return { positions: out, count: out.length / 3, jitter: step * scale * 0.9, fontSize: size }
}
