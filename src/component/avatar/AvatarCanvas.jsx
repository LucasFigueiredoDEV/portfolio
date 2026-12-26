import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'

function AvatarCanvas({ AvatarComponent, activeSection, controlsRef, unavailableText, theme }) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 700], near: 1, far: 1400 }}
      dpr={[1, 2]}
      fallback={<div className="p-4 text-body-secondary">{unavailableText}</div>}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        <AvatarComponent activeSection={activeSection} controlsRef={controlsRef} theme={theme} />
      </Suspense>
    </Canvas>
  )
}

export default AvatarCanvas
