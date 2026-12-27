import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector2, Vector4 } from 'three'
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

// Sorriso, pálpebras, intensidade extra do sorriso e elevação da sobrancelha.
const statExpressions = {
  coding: new Vector4(0, 0, 0, .55),
  coffee: new Vector4(1, 0, 1, 1),
  learning: new Vector4(1, 0, 0, 1),
  commits: new Vector4(1, 0, .9, 0),
  debugging: new Vector4(0, .18, 0, 1),
}
const asleep = new Vector4(.45, 1, 0, 0)

function reactToStat(controls, expression, reduced) {
  if (!controls.stat) return
  const { id, start } = controls.stat
  const elapsed = (performance.now() - start) / 1000
  if (reduced || controls.reaction || !statExpressions[id] || elapsed >= 1.6) {
    controls.stat = null
    return
  }
  const intensity = MathUtils.smoothstep(elapsed, 0, .3) * (1 - MathUtils.smoothstep(elapsed, 1, 1.6))
  expression.lerp(statExpressions[id], intensity)
}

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

function reactToGesture(head, reaction, gesture, delta, reduced) {
  const elapsed = gesture ? (performance.now() - gesture.start) / 1000 : 0
  const shake = gesture?.type === 'shake'
  const blow = gesture?.type === 'blow'
  const drag = gesture?.type === 'drag'
  const anger = drag ? 1 : shake ? .9 : blow ? .6 : 0
  // Encha as bochechas antes da rajada e relaxe os lábios depois dela.
  const puff = blow ? MathUtils.smoothstep(elapsed, 0, .32) * (1 - MathUtils.smoothstep(elapsed, .78, 1.25)) : 0
  reaction.x = reduced ? anger : MathUtils.damp(reaction.x, anger, gesture ? 10 : 6, delta)
  if (reaction.x < .001) reaction.x = 0
  reaction.y = reduced ? Number(blow) : puff
  if (reduced || !gesture) return

  const pullX = drag ? gesture.x : 0
  const pullY = drag ? gesture.y : 0
  head.position.x = MathUtils.damp(head.position.x, pullX * 12, 12, delta)
  head.position.y = MathUtils.damp(head.position.y, pullY * -10, 12, delta)
  const swing = shake ? Math.sin(elapsed * Math.PI * 4) * (1 - MathUtils.smoothstep(elapsed, .56, 1.06)) : 0
  const pitch = blow ? puff * (MathUtils.smoothstep(elapsed, .24, .44) * .12 - .09) : .05
  const speed = shake ? 24 : 14
  head.rotation.y = MathUtils.damp(head.rotation.y, swing * .21 + pullX * .19, speed, delta)
  head.rotation.z = MathUtils.damp(head.rotation.z, -swing * .04 - pullX * .13, speed, delta)
  head.rotation.x = MathUtils.damp(head.rotation.x, pitch + pullY * .11, speed, delta)
}

export function useAvatarMotion(activeSection, headRef, theme, controlsRef) {
  const target = theme === 'light' ? 1 : 0
  const phase = useRef(target)
  const smilePhase = useRef(0)
  const sleepPhase = useRef(0)
  const blink = useRef({ start: null, duration: 0 })
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)'))
  const look = useEyeTracking(controlsRef, reduced)
  const [gaze] = useState(() => new Vector2())
  const [expression] = useState(() => new Vector4(target, 0, 0, 0))
  // Intensidade da irritação e do sopro, compartilhadas pelos olhos e pelo rosto.
  const [reaction] = useState(() => new Vector2())

  useFrame(({ clock }, delta) => {
    const head = headRef.current
    const pose = poses[activeSection] ?? poses.inicio
    const time = clock.elapsedTime
    const idle = reduced.matches ? 0 : Math.sin(time * 1.4)
    const { interest, curiosity } = look
    const { reaction: gesture, sleeping } = controlsRef.current
    reactToGesture(head, reaction, gesture, delta, reduced.matches)
    // Compense o balanço sem desviar o rastreamento do ponteiro.
    gaze.copy(look.gaze)
    if (gesture?.type === 'shake' && !reduced.matches) {
      gaze.x -= head.rotation.y * 2.8 * reaction.x
    }
    const blend = reduced.matches ? 1 : 1 - Math.exp(-5 * delta)

    // Percorra a mesma curva nos dois sentidos, inclusive ao inverter no meio.
    const step = (target ? 1 : -1) * delta / duration
    const t = reduced.matches ? target : MathUtils.clamp(phase.current + step, 0, 1)
    phase.current = t
    const themeBlink = MathUtils.smoothstep(t, .30, .47) * (1 - MathUtils.smoothstep(t, .52, .73))
    const idleBlink = reduced.matches || gesture || sleeping ? 0 : naturalBlink(blink.current, time, t !== target)
    const smile = contactSmile(controlsRef.current, smilePhase, delta, reduced.matches)
    const base = MathUtils.smoothstep(t, 0, 1)
    const relaxed = 1 - MathUtils.smoothstep(reaction.x, 0, .55)
    expression.set(MathUtils.lerp(base, 1, smile) * relaxed, Math.max(themeBlink * relaxed, idleBlink),
      smile * relaxed, Math.max(interest * .6, curiosity) * relaxed)
    reactToStat(controlsRef.current, expression, reduced.matches)
    // As pálpebras se fecham devagar e abrem mais depressa ao acordar.
    sleepPhase.current = reduced.matches || gesture
      ? Number(sleeping && !gesture)
      : MathUtils.clamp(sleepPhase.current + delta * (sleeping ? 1.5 : -3.5), 0, 1)
    const rest = MathUtils.smoothstep(sleepPhase.current, 0, 1)
    expression.lerp(asleep, rest)
    if (gesture && !reduced.matches) return
    const dip = Math.sin(Math.PI * t) ** 2

    // A cabeça segue a direção já suavizada do olhar, com um pequeno atraso.
    const turn = reduced.matches ? 0 : gaze.x * .14
    const pitch = reduced.matches ? 0 : -gaze.y * .075 - interest * .055
    const poseWeight = reduced.matches ? 1 : (1 - Math.abs(gaze.x)) * (1 - curiosity)
    const doze = reduced.matches ? 0 : rest
    const tilt = MathUtils.lerp(pose.tilt + interest * .085 - curiosity * .14, .14, doze)
    const nod = MathUtils.lerp(pose.nod + pitch + dip * .065, .105 + idle * .018, doze)
    head.position.x = MathUtils.lerp(head.position.x, 0, blend)
    head.position.y = MathUtils.lerp(head.position.y, idle * 1.4 - dip * 3, blend)
    head.rotation.y = MathUtils.lerp(head.rotation.y, pose.turn * poseWeight + turn + idle * .012, blend)
    head.rotation.z = MathUtils.lerp(head.rotation.z, tilt + idle * .006, blend)
    head.rotation.x = MathUtils.lerp(head.rotation.x, nod, blend)
  })

  return { expression, reaction, gaze }
}
