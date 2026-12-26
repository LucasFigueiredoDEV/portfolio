import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector2 } from 'three'

export function useEyeTracking(pointerRef) {
  const gaze = useMemo(() => new Vector2(), [])

  useFrame(({ size }, delta) => {
    const pointer = pointerRef.current
    const span = Math.max(180, size.width * 0.8)
    const x = pointer.active ? (pointer.x - size.left - size.width / 2) / span : 0
    const y = pointer.active ? (size.top + size.height / 2 - pointer.y) / span : 0
    gaze.x = MathUtils.damp(gaze.x, Math.tanh(x), 10, delta)
    gaze.y = MathUtils.damp(gaze.y, Math.tanh(y), 10, delta)
  })

  return gaze
}
