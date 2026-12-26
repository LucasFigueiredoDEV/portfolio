import { useEffect, useRef, useState } from 'react'

export function useAvatarControls() {
  const [activeSection, setActiveSection] = useState('inicio')
  const pointerRef = useRef({ x: 0, y: 0, active: false })

  useEffect(() => {
    const updatePointer = (event) => {
      if (event.pointerType === 'touch') return
      pointerRef.current.x = event.clientX
      pointerRef.current.y = event.clientY
      pointerRef.current.active = true
    }
    const resetPointer = () => {
      pointerRef.current.active = false
    }

    window.addEventListener('pointermove', updatePointer)
    window.addEventListener('blur', resetPointer)
    document.addEventListener('pointerleave', resetPointer)
    return () => {
      window.removeEventListener('pointermove', updatePointer)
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

  return { activeSection, pointerRef }
}
