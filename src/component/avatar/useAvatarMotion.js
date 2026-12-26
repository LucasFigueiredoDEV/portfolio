import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector4 } from 'three'
import { useEyeTracking } from './useEyeTracking.js'

// A referência só cobre a vista frontal. Mantemos o giro dentro desse enquadramento.
const poses = {
  inicio: { turn: 0, tilt: 0, nod: 0 },
  sobre: { turn: 0.095, tilt: 0.06, nod: -0.03 },
  jornada: { turn: 0.04, tilt: -0.045, nod: 0.015 },
  tecnologias: { turn: -0.075, tilt: 0.025, nod: 0.025 },
  projetos: { turn: -0.13, tilt: -0.035, nod: 0.045 },
  contato: { turn: -0.05, tilt: 0.065, nod: -0.02 },
}

const duration = 0.68

function contactSmile(controls, phase, delta, reduced) {
  if (reduced) {
    controls.contactRemaining = 0
    phase.current = 0
    return 0
  }
  // Pause ao abrir um perfil em outra aba. Cliques seguidos prolongam o sorriso.
  const step = document.hidden ? 0 : Math.min(delta, .1)
  const smiling = controls.contactRemaining > 0
  controls.contactRemaining = Math.max(0, controls.contactRemaining - step)
  phase.current = MathUtils.clamp(phase.current + (smiling ? step / .35 : -step / .65), 0, 1)
  return MathUtils.smoothstep(phase.current, 0, 1)
}

function naturalBlink(blink, time, changingTheme) {
  // A troca de tema tem sua própria piscada. Termine somente a que já começou.
  if (changingTheme && time < blink.start) {
    blink.start = null
    return 0
  }
  if (blink.start === null || time >= blink.start + blink.duration) {
    if (changingTheme) return 0
    blink.start = time + MathUtils.randFloat(2.5, 5.5)
    blink.duration = MathUtils.randFloat(.40, .46)
  }
  if (time < blink.start) return 0

  // A pálpebra fecha rápido, repousa por um instante e abre mais devagar.
  const progress = (time - blink.start) / blink.duration
  return MathUtils.smoothstep(progress, 0, .33) * (1 - MathUtils.smoothstep(progress, .46, 1))
}

export function useAvatarMotion(activeSection, headRef, theme, controlsRef) {
  const target = theme === 'light' ? 1 : 0
  const phase = useRef(target)
  const smilePhase = useRef(0)
  const sectionNod = useRef(0)
  const blink = useRef({ start: null, duration: 0 })
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)'))
  const look = useEyeTracking(controlsRef, reduced)
  // Sorriso, piscada, intensidade extra do sorriso e elevação da sobrancelha.
  const [expression] = useState(() => new Vector4(target, 0, 0, 0))

  useFrame(({ clock }, delta) => {
    const head = headRef.current
    const pose = poses[activeSection] ?? poses.inicio
    const time = clock.elapsedTime
    const idle = reduced.matches ? 0 : Math.sin(time * 1.4)
    const { gaze, interest, curiosity } = look
    const blend = reduced.matches ? 1 : 1 - Math.exp(-5 * delta)

    // Percorra a mesma curva nos dois sentidos, inclusive ao inverter no meio.
    const step = (target ? 1 : -1) * delta / duration
    const t = reduced.matches ? target : MathUtils.clamp(phase.current + step, 0, 1)
    phase.current = t
    const themeBlink = MathUtils.smoothstep(t, .30, .47) * (1 - MathUtils.smoothstep(t, .52, .73))
    const idleBlink = reduced.matches ? 0 : naturalBlink(blink.current, time, t !== target)
    const smile = contactSmile(controlsRef.current, smilePhase, delta, reduced.matches)
    const base = MathUtils.smoothstep(t, 0, 1)
    expression.set(MathUtils.lerp(base, 1, smile), Math.max(themeBlink, idleBlink),
      smile, Math.max(interest * .6, curiosity))
    const dip = Math.sin(Math.PI * t) ** 2

    // A cabeça segue a direção já suavizada do olhar, com um pequeno atraso.
    const turn = reduced.matches ? 0 : gaze.x * .14
    const pitch = reduced.matches ? 0 : -gaze.y * .075 - interest * .055
    const poseWeight = reduced.matches ? 1 : (1 - Math.abs(gaze.x)) * (1 - curiosity)
    const tilt = pose.tilt + interest * .085 - curiosity * .14
    head.position.y = idle * 1.4 - dip * 3
    head.rotation.y = MathUtils.lerp(head.rotation.y, pose.turn * poseWeight + turn + idle * .012, blend)
    head.rotation.z = MathUtils.lerp(head.rotation.z, tilt + idle * .006, blend)
    sectionNod.current = MathUtils.lerp(sectionNod.current, pose.nod + pitch, blend)
    head.rotation.x = sectionNod.current + dip * .065
  })

  return { expression, gaze: look.gaze }
}
