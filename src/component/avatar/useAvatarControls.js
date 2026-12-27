import { useEffect, useRef, useState } from 'react'

export function useAvatarControls() {
  const [activeSection, setActiveSection] = useState('inicio')
  const contentRef = useRef(null)
  const controlsRef = useRef({
    pointer: { x: 0, y: 0, active: false },
    reaction: null,
    lastActivity: 0,
    contactRemaining: 0,
    scrollUntil: 0,
    content: null,
    project: null,
  })

  function onContact() {
    controlsRef.current.contactRemaining = 1.55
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
    const markActivity = () => {
      controls.lastActivity = performance.now()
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

    markActivity()
    window.addEventListener('pointermove', updatePointer)
    window.addEventListener('pointerdown', markActivity)
    window.addEventListener('keydown', markActivity)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('focus', markActivity)
    window.addEventListener('blur', resetPointer)
    document.addEventListener('pointerleave', resetPointer)
    return () => {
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

  return { activeSection, controlsRef, contentRef, onContact, projectHandlers }
}
