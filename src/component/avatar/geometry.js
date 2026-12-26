import { BufferGeometry, Float32BufferAttribute } from 'three'

// Uma unidade equivale a um pixel da referência em vista ortográfica.
// O pivô está no centro da cabeça, na altura dos olhos.
export const imageSize = 460
export const centerX = 237
export const centerY = 230

// As duas poses têm a mesma topologia. A GPU interpola os vértices a cada quadro.
export function expressionGeometry(build) {
  const geometry = build(false)
  geometry.setAttribute('smilePosition', build(true).getAttribute('position'))
  return geometry
}

// Interpolação cúbica com inclinação limitada para preservar as pontas das mechas.
export function profile(rows) {
  const slopes = rows.map((row, i) => row.map((v, j) => {
    const a = rows[i - 1]
    const b = rows[i + 1]
    const left = a && (v - a[j]) / (row[0] - a[0])
    const right = b && (b[j] - v) / (b[0] - row[0])
    if (!a) return right
    if (!b) return left
    return left * right > 0 ? 2 * left * right / (left + right) : 0
  }))

  return (position) => {
    let i = 0
    while (i < rows.length - 2 && rows[i + 1][0] < position) i++
    const a = rows[i]
    const b = rows[i + 1]
    const step = b[0] - a[0]
    const t = Math.min(1, Math.max(0, (position - a[0]) / step))
    const blend = t * t * (3 - 2 * t)
    return a.map((value, j) => value + (b[j] - value) * blend +
      step * t * (1 - t) * ((1 - t) * slopes[i][j] - t * slopes[i + 1][j]))
  }
}

// A projeção UV é calculada no modelo em repouso. Ela acompanha a malha ao girar.
export function surface(columns, rows, sample) {
  const positions = []
  const uv = []
  const indices = []
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const [x, y, z, u, v] = sample(i / columns, j / rows)
      positions.push(x - centerX, centerY - y, z)
      uv.push(u, v)
      if (i && j) {
        const d = j * (columns + 1) + i
        const b = d - columns - 1
        indices.push(b - 1, d - 1, b, b, d - 1, d)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

// Cada corte define [altura, borda esquerda, borda direita, raio em Z, centro em Z].
// Os anéis percorrem também a parte posterior, que fica oculta na referência.
export function volume(sections, {
  sides = 32, spacing = 3.5, horizontal = false, inset = 2, tipInset = 0, sculpt,
} = {}) {
  const sectionAt = profile(sections)
  const start = sections[0][0]
  const length = sections.at(-1)[0] - start
  return surface(sides, Math.ceil(length / spacing), (u, v) => {
    const along = start + length * v
    const [, lo, hi, radius, center] = sectionAt(along)
    const angle = (horizontal ? -1 : 1) * (u - 0.5) * Math.PI * 2
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    const cross = (lo + hi + (hi - lo) * sin) / 2
    // Nas extremidades estreitas, amostre um pouco mais para dentro do
    // mesmo anel para que a filtragem da textura não traga o fundo do JPG.
    const sampleAt = Math.min(start + length - tipInset, Math.max(start + tipInset, along))
    const [, lower, upper] = sampleAt === along ? [along, lo, hi] : sectionAt(sampleAt)
    const tx = (lower + upper + (upper - lower) * sin) / 2 -
      Math.min((upper - lower) / 3, inset) * sin ** 9
    const z = center + radius * cos
    const point = horizontal ? [along, cross, z, sampleAt, tx] : [cross, along, z, tx, sampleAt]
    const [x, y, depth, px, py] = sculpt ? sculpt(point, cos, angle) : point
    return [x, y, depth, px / imageSize, 1 - py / imageSize]
  })
}
