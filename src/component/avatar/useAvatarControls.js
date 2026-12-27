import { useEffect, useRef, useState } from 'react'

export const sleepDelay = 20000

export function useAvatarControls() {
  const [activeSection, setActiveSection] = useState('inicio')
  const [idle, setIdle] = useState(false)
  const [sleepSelected, setSleepSelected] = useState(false)
  const sleeping = idle || sleepSelected
  const contentRef = useRef(null)
  const controlsRef = useRef({
    pointer: { x: 0, y: 0, active: false },
    reaction: null,
    stat: null,
    sleeping: false,
    lastActivity: 0,
    contactRemaining: 0,
    scrollUntil: 0,
    content: null,
    project: null,
  })

  useEffect(() => {
    controlsRef.current.sleeping = sleeping
    if (sleeping) controlsRef.current.stat = null
  }, [sleeping])

  function onContact() {
    controlsRef.current.stat = null
    controlsRef.current.contactRemaining = 1.55
  }

  function onStatInteraction(id) {
    setSleepSelected(id === 'sleep')
    if (!id || id === 'sleep') return
    // Um clique logo após passar o mouse não deve reiniciar a expressão.
    const { stat } = controlsRef.current
    const start = performance.now()
    if (stat?.id === id && start - stat.start < 500) return
    controlsRef.current.stat = { id, start }
  }

  function lookAtProject(event) {
    if (event.pointerType === 'touch') return
    const card = event.currentTarget
    if (controlsRef.current.project?.card === card) return
    controlsRef.current.project = { card, since: performance.now() }
  }

  function leaveProject(event) {
    if (event.type === 'blur' && event.currentTarget.contains(event.relatedTarget)) return
    if (controlsRef.current.project?.card === event.currentTarget) controlsRef.current.project = null
  }

  const projectHandlers = {
    onPointerEnter: lookAtProject,
    onPointerLeave: leaveProject,
    onFocus: lookAtProject,
    onBlur: leaveProject,
  }

  useEffect(() => {
    const controls = controlsRef.current
    let timer
    // Reavalie o tempo restante sem reiniciar um temporizador a cada pixel.
    function checkIdle() {
      const remaining = sleepDelay - (performance.now() - controls.lastActivity)
      if (remaining > 0 || controls.reaction) {
        timer = window.setTimeout(checkIdle, Math.max(remaining, 250))
        return
      }
      timer = null
      setIdle(true)
    }
    const markActivity = () => {
      controls.lastActivity = performance.now()
      if (timer == null) {
        setIdle(false)
        timer = window.setTimeout(checkIdle, sleepDelay)
      }
    }
    const onVisibility = () => {
      window.clearTimeout(timer)
      timer = null
      setIdle(false)
      if (!document.hidden) markActivity()
    }
    const updatePointer = (event) => {
      markActivity()
      if (event.pointerType === 'touch') return
      if (controls.project && !controls.project.card.contains(event.target)) controls.project = null
      controls.pointer.x = event.clientX
      controls.pointer.y = event.clientY
      controls.pointer.active = true
    }
    const resetPointer = () => {
      controls.pointer.active = false
      controls.project = null
    }
    const onScroll = () => {
      markActivity()
      if (!contentRef.current) return
      if (controls.project) controls.project.center = null
      const { left, top, width } = contentRef.current.getBoundingClientRect()
      controls.content = { x: left + width / 2, y: Math.max(top, window.innerHeight * .52) }
      controls.scrollUntil = controls.lastActivity + 600
    }

    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pointermove', updatePointer)
    window.addEventListener('pointerdown', markActivity)
    window.addEventListener('keydown', markActivity)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('focus', markActivity)
    window.addEventListener('blur', resetPointer)
    document.addEventListener('pointerleave', resetPointer)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', updatePointer)
      window.removeEventListener('pointerdown', markActivity)
      window.removeEventListener('keydown', markActivity)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('focus', markActivity)
      window.removeEventListener('blur', resetPointer)
      document.removeEventListener('pointerleave', resetPointer)
    }
  }, [])

  useEffect(() => {
    const elements = document.querySelectorAll('[data-avatar-section]')
    if (!elements.length || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length) {
          setActiveSection(visible[visible.length - 1].target.dataset.avatarSection)
        }
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return { activeSection, controlsRef, contentRef, onContact, onStatInteraction, projectHandlers, sleeping }
}
