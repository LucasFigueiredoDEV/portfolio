import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'

function AvatarCanvas({ AvatarComponent, activeSection, controlsRef, unavailableText, theme }) {
  const surfaceRef = useRef(null)
  const [visible, setVisible] = useState(() => !document.hidden)

  useEffect(() => {
    const surface = surfaceRef.current
    if (!surface) return undefined
    let intersecting = true
    const update = () => setVisible(intersecting && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting
      update()
    })
    observer.observe(surface)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return (
    <div ref={surfaceRef} className="avatar-canvas-host">
      <Canvas
      orthographic
      camera={{ position: [0, 0, 700], near: 1, far: 1400 }}
      dpr={[1, 1.5]}
      frameloop={visible ? 'always' : 'never'}
      fallback={<div className="p-4 text-body-secondary">{unavailableText}</div>}
      gl={{ alpha: true, antialias: true }}
      >
        <Suspense fallback={null}>
          <AvatarComponent activeSection={activeSection} controlsRef={controlsRef} theme={theme} />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default AvatarCanvas
