import { useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector2 } from 'three'
import { sleepDelay } from './useAvatarControls.js'

export function useEyeTracking(controlsRef, reduced) {
  const [look] = useState(() => ({ gaze: new Vector2(), interest: 0, curiosity: 0 }))

  useFrame(({ size }, delta) => {
    const { pointer, project, content, scrollUntil, lastActivity, sleeping } = controlsRef.current
    const now = performance.now()
    const idle = now - lastActivity
    const scrolling = !reduced.matches && now < scrollUntil
    const curious = !reduced.matches && !sleeping && idle >= sleepDelay - 2200 && idle < sleepDelay
    const inspecting = !reduced.matches && !sleeping && !scrolling && !curious && project && now - project.since > 120
    let target = pointer.active ? pointer : null
    if (sleeping || curious) {
      target = null
    } else if (scrolling) {
      target = content
    } else if (inspecting) {
      if (!project.center) {
        const { left, top, width, height } = project.card.getBoundingClientRect()
        project.center = { x: left + width / 2, y: top + height / 2 }
      }
      target = project.center
    }

    // O olhar se fixa no cartão, mas o gesto de interesse acontece só na entrada.
    const interested = inspecting && now - project.since < 1300
    look.interest = reduced.matches ? 0 : MathUtils.damp(look.interest, interested ? 1 : 0, 5, delta)
    look.curiosity = reduced.matches ? 0 : MathUtils.damp(look.curiosity, curious ? 1 : 0, 4, delta)
    const span = Math.max(180, size.width * 0.8)
    const x = target ? (target.x - size.left - size.width / 2) / span : 0
    const y = target ? (size.top + size.height / 2 - target.y) / span : 0
    look.gaze.x = MathUtils.damp(look.gaze.x, Math.tanh(x), 10, delta)
    look.gaze.y = MathUtils.damp(look.gaze.y, Math.tanh(y), 10, delta)
  })

  return look
}
