import { useEffect, useRef, useState } from 'react'

const durations = { greet: 3500, shake: 1250, blow: 1400 }
const clickInterval = 600

function aimBlow(event) {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
  const x = event.clientX - left
  const y = event.clientY - top
  const dx = x - width / 2
  const dy = y - height * .73
  const angle = event.detail && Math.hypot(dx, dy) > 12 ? Math.atan2(dy, dx) : -.65
  return {
    x: event.clientX, y: event.clientY, angle,
    distance: width * .46, mouse: event.nativeEvent.pointerType === 'mouse',
  }
}

export function useAvatarGestures(controlsRef) {
  const [action, setAction] = useState(null)
  const [cursor, setCursor] = useState(false)
  const clicks = useRef({ count: 0, last: 0 })
  const press = useRef(null)
  const dragged = useRef(false)
  const timer = useRef(null)

  function show(type, wind) {
    window.clearTimeout(timer.current)
    setAction(type ? { type, wind } : null)
    setCursor(Boolean(wind?.mouse))
    // Só a cena precisa receber as coordenadas a cada movimento do ponteiro.
    controlsRef.current.reaction = type && type !== 'greet'
      ? { type, start: performance.now(), x: 0, y: 0 }
      : null
    if (durations[type]) timer.current = window.setTimeout(() => show(null), durations[type])
  }

  function cancel() {
    press.current = null
    clicks.current.count = 0
    show(null)
  }

  useEffect(() => {
    const controls = controlsRef.current
    window.addEventListener('blur', cancel)
    return () => {
      window.removeEventListener('blur', cancel)
      window.clearTimeout(timer.current)
      controls.reaction = null
    }
  }, [controlsRef])

  function onClick(event) {
    // Após um arraste, o navegador ainda pode enviar um clique. O teclado usa detail 0.
    if (press.current || (dragged.current && event.detail) || controlsRef.current.reaction?.type === 'blow') return
    const now = performance.now()
    const sequence = clicks.current
    sequence.count = now - sequence.last <= clickInterval ? sequence.count + 1 : 1
    sequence.last = now
    if (sequence.count === 6) {
      sequence.count = 0
      show('blow', aimBlow(event))
    } else if (sequence.count === 3) {
      show('shake')
    } else if (sequence.count < 3) {
      show(action?.type === 'greet' ? null : 'greet')
    }
  }

  function onPointerDown(event) {
    if (press.current || !event.isPrimary || event.button !== 0) return
    dragged.current = false
    if (!event.target.classList.contains('avatar-face')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    press.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      range: event.currentTarget.clientHeight * .22,
    }
  }

  function onPointerMove(event) {
    if (cursor) setCursor(false)
    const origin = press.current
    if (origin?.id !== event.pointerId) return
    const dx = event.clientX - origin.x
    const dy = event.clientY - origin.y
    if (!dragged.current) {
      if (Math.hypot(dx, dy) < 7) return
      dragged.current = true
      clicks.current.count = 0
      show('drag')
    }
    const scale = Math.max(origin.range, Math.hypot(dx, dy))
    controlsRef.current.reaction.x = dx / scale
    controlsRef.current.reaction.y = dy / scale
  }

  function release(event) {
    if (press.current?.id !== event.pointerId) return
    press.current = null
    if (!dragged.current) return
    // Até um puxão curto deixa tempo para a reação aparecer.
    const gesture = controlsRef.current.reaction
    const remaining = 440 - (performance.now() - gesture.start)
    if (event.type === 'pointerup' && remaining > 0) {
      gesture.x = 0
      gesture.y = 0
      timer.current = window.setTimeout(() => show(null), remaining)
    } else {
      show(null)
    }
  }

  return {
    action, cursor,
    triggerProps: {
      onClick, onPointerDown, onPointerMove,
      onPointerLeave: () => setCursor(false),
      onPointerUp: release, onPointerCancel: release, onLostPointerCapture: release,
      onKeyDown(event) {
        if (event.key === 'Escape') cancel()
      },
    },
  }
}
