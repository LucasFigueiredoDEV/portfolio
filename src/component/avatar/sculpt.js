import { centerX, profile, volume } from './geometry.js'

const skull = [
  [42, 235, 239, 1, -3], [52, 172, 301, 51, -3],
  [85, 127, 351, 90, -2], [106, 111, 365, 103, 0],
  [116, 106, 369, 109, 0], [130, 105, 371, 112, 0],
  [160, 108, 367, 110, 0], [201, 115, 359, 106, 0],
  [240, 124, 350, 103, 0], [270, 128, 346, 101, 1],
  [292, 132, 343, 96, 3], [310, 140, 335, 87, 6],
  [325, 152, 322, 76, 11], [339, 170, 305, 60, 20],
  [350, 187, 288, 46, 30], [359, 205, 270, 32, 40],
  [365, 224, 251, 13, 49], [366, 237, 237, 0, 51],
]

const sectionAt = profile(skull)

function relief(x, y, smiling) {
  const mid = Math.abs(x - centerX)
  const bump = (cx, cy, w, h) =>
    Math.exp(-(((mid - cx) / w) ** 2 + ((y - cy) / h) ** 2))

  const socket = -8 * bump(53, 236, 33, 26)
  const bridge = 17 * bump(0, 263, 15, 40)
  const tip = 26 * bump(0, 289, 21, 13) + 7 * bump(19, 294, 7, 8)
  const base = socket + bridge + tip + 6 * bump(0, 346, 26, 15)

  if (smiling) {
    const brow = 8 * bump(55, 182 + 0.006 * (mid - 54) ** 2, 44, 13)
    const cheek = 12 * bump(64, 274, 32, 22)
    const corner = (mid / 43) ** 2
    const lips = 4 * bump(0, 321 - 7 * corner, 36, 4)
      + 5 * bump(0, 344 - 29 * corner, 32, 4)
      - 6 * bump(0, 332 - 17 * corner, 36, 7)
    return base + brow + cheek + lips - 3 * bump(43, 314, 6, 5)
  }

  const brow = 10 * bump(47, 210 - 0.09 * mid, 46, 13)
  const cheek = 8 * bump(62, 281, 33, 23)
  const lip = 5 * bump(0, 321, 24, 5) - 3 * bump(0, 326, 30, 2) + 4 * bump(0, 330, 22, 5)
  return base + brow + cheek + lip
}

export function faceDepth(x, y, smiling) {
  const [, left, right, radius, center] = sectionAt(y)
  const side = (2 * x - left - right) / (right - left)
  const front = Math.sqrt(Math.max(0, 1 - side * side))
  return center + radius * front ** 0.72 + relief(x, y, smiling) * front
}

export function createFace(smiling) {
  return volume(skull, {
    sides: 112, spacing: 2.6, inset: 3,
    sculpt([x, y, z, tx], cos) {
      if (cos > 0 && y < 366) z = faceDepth(x, y, smiling)
      return [x, y, z, tx, y]
    },
  })
}

function ear(right) {
  const outline = [
    [204, 100, 108, 2, -6], [207, 90, 121, 10, -5],
    [219, 79, 133, 18, -3], [240, 74, 140, 22, 0],
    [258, 77, 144, 23, 1], [275, 87, 145, 20, 3],
    [286, 100, 141, 14, 4], [291, 115, 130, 5, 4],
    [291.5, 122, 122, 0, 4],
  ]
  const sections = right ? outline.map(([y, left, right, radius, z]) =>
    [y, 2 * centerX - right, 2 * centerX - left, radius, z]) : outline
  return volume(sections, {
    sides: 36, spacing: 2.5, tipInset: 2,
    sculpt([x, y, z, tx, ty], cos) {
      if (cos > 0) {
        const r = ((Math.abs(x - centerX) - 133) / 22) ** 2 + ((y - 245) / 31) ** 2
        z += 6 * Math.exp(-((r - 1) ** 2) * 5) - 14 * Math.exp(-2 * r)
      }
      return [x, y, z, tx, ty]
    },
  })
}

// Arcos sobrepostos, da raiz para as pontas. Os últimos seguem o eixo X.
const locks = [
  [[27, 135, 135, 0, 4], [42, 118, 126, 12, 15], [51, 113, 126, 18, 24], [72, 105, 153, 35, 31],
    [100, 110, 190, 53, 42], [129, 150, 213, 51, 49], [146, 211, 227, 6, 90]],
  [[9, 187, 187, 0, 8], [17, 165, 177, 13, 19], [36, 140, 174, 31, 36],
    [68, 121, 199, 54, 41], [110, 128, 225, 63, 51], [142, 193, 232, 23, 88],
    [153, 237, 237, 0, 113]],
  [[-2, 280, 280, 0, 11], [2, 266, 272, 9, 16], [12, 233, 261, 21, 25],
    [19, 195, 259, 35, 28], [39, 164, 255, 56, 33], [85, 143, 263, 83, 43],
    [126, 164, 260, 61, 62], [153, 236, 238, 1, 113]],
  [[-6, 327, 327, 0, 10], [1, 312, 324, 11, 16], [11, 280, 317, 27, 31],
    [22, 230, 307, 52, 40], [58, 180, 295, 81, 49], [98, 168, 282, 83, 52],
    [132, 184, 268, 49, 79], [154, 235, 239, 2, 113]],
  [[11, 344, 344, 0, 18], [19, 317, 335, 19, 24], [38, 274, 317, 42, 38],
    [68, 220, 307, 63, 57], [112, 190, 297, 79, 55], [154, 236, 238, 1, 114]],
  [[21, 371, 371, 0, 4], [24, 338, 358, 10, 8], [36, 309, 345, 32, 27],
    [62, 266, 341, 51, 47], [100, 222, 330, 73, 58],
    [131, 210, 302, 58, 69], [154, 237, 237, 0, 114]],
]

const sideLocks = [
  [[225, 120, 130, 11, 109], [265, 55, 137, 72, 48], [316, 34, 126, 67, 39],
    [345, 44, 108, 52, 23], [375, 46, 64, 25, 17], [397, 53, 60, 7, 10], [416, 66, 66, 0, 7]],
  [[257, 94, 142, 31, 80], [310, 59, 132, 68, 39], [357, 54, 103, 50, 24],
    [379, 63, 74, 23, 16], [399, 71, 71, 0, 12]],
  [[253, 140, 149, 9, 104], [309, 76, 131, 67, 40], [356, 68, 107, 44, 29],
    [379, 76, 93, 22, 24], [390, 87, 93, 8, 19], [398, 98, 98, 0, 19]],
  [[275, 122, 139, 28, 75], [323, 78, 123, 59, 39], [358, 76, 107, 41, 25],
    [377, 86, 104, 19, 18], [385, 99, 105, 12, 17], [394, 111, 111, 0, 9]],
]

export function createHairAndEars() {
  const hair = { sides: 24, spacing: 3, inset: 3, tipInset: 8 }
  // O fio solto é mais fino que a margem de filtragem. Buscamos o tom da mecha vizinha.
  const wisp = volume([
    [40, 119, 119, 0, 2], [61, 104, 106, 3, 12], [81, 101, 102, 4, 14],
    [93, 104, 106, 6, 13], [110, 119, 125, 6, 11],
  ], {
    ...hair,
    sculpt: ([x, y, z, tx, ty]) => [x, y, z, tx + 10, ty],
  })
  return [
    ear(false), ear(true), wisp,
    ...locks.map(rows => volume(rows, hair)),
    ...sideLocks.map(rows => volume(rows, { ...hair, horizontal: true })),
  ]
}

export function createBust() {
  const neck = volume([
    [309, 198, 276, 36, -6], [353, 200, 275, 39, -5], [402, 192, 282, 48, -8],
  ], {
    sculpt: ([x, y, z, tx]) => [x, y, z, tx, 369 + (y - 350) * 0.1],
  })

  const collar = volume([
    [342, 175, 299, 58, 0], [346, 166, 308, 66, 0],
    [358, 157, 318, 73, 0], [393, 162, 312, 71, 0],
    [418, 148, 327, 84, 0], [422, 145, 329, 84, 0],
    [433, 170, 304, 65, 0],
  ], {
    sides: 112, inset: 3,
    sculpt([x, y, z, tx], cos, angle) {
      // A borda da frente passa sob o queixo.
      const front = Math.max(0, cos)
      y += front * (32 - (y - 342) * 0.08)
      z += 1.4 * Math.cos(36 * angle)
      const ty = Math.max(y, 343 + 33 * Math.sqrt(Math.max(0, 1 - ((tx - centerX) / 65) ** 2)))
      return [x, y, z, tx, ty]
    },
  })

  const shoulders = volume([
    [392, 188, 286, 50, -13], [418, 151, 323, 75, -12],
    [435, 114, 360, 99, -11], [460, 74, 400, 116, -8],
    [510, 43, 431, 126, -8],
  ], {
    sides: 64, inset: 4,
    sculpt([x, y, z, tx], cos) {
      y += 32 * Math.max(0, cos) ** 2
      return [x, y, z, tx, Math.min(y, 459)]
    },
  })
  return [neck, shoulders, collar]
}
