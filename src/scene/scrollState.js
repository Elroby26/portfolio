export const scrollState = {
  f: 0,
  mx: 0,
  my: 0,
  lang: 'en',
  active: 0
}

export const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
