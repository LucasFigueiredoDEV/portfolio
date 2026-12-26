import { useMemo, useRef } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import { DoubleSide, FrontSide, SRGBColorSpace, TextureLoader } from 'three'
import Eyes from './Eyes.jsx'
import FaceSkin from './FaceSkin.jsx'
import { centerY, expressionGeometry, imageSize } from './geometry.js'
import { createBust, createFace, createHairAndEars } from './sculpt.js'
import { useAvatarMotion } from './useAvatarMotion.js'
import { useEyeTracking } from './useEyeTracking.js'

function Sculpt({ build, texture, side = FrontSide }) {
  const parts = useMemo(build, [build])
  return parts.map(geometry => (
    <mesh key={geometry.uuid} geometry={geometry}>
      <meshBasicMaterial map={texture} side={side} toneMapped={false} />
    </mesh>
  ))
}

function Avatar({ activeSection, pointerRef, theme }) {
  const headRef = useRef(null)
  const texture = useLoader(TextureLoader, import.meta.env.BASE_URL + 'foto-ia.jpg')
  texture.colorSpace = SRGBColorSpace
  const face = useMemo(() => expressionGeometry(createFace), [])
  const size = useThree(state => state.size)
  // Deixe margem para as pontas de cabelo e prenda os ombros à base do quadro.
  const scale = Math.min(size.width / 405, size.height / (imageSize + 34))
  const bottom = (imageSize - centerY - 1) * scale - size.height / 2
  const gaze = useEyeTracking(pointerRef)
  const expression = useAvatarMotion(activeSection, headRef, theme, gaze)

  return (
    <group scale={scale} position={[0, bottom, 0]}>
      <Sculpt build={createBust} texture={texture} side={DoubleSide} />
      <group ref={headRef}>
        <mesh geometry={face}>
          <FaceSkin texture={texture} expression={expression} />
        </mesh>
        <Sculpt build={createHairAndEars} texture={texture} />
        <Eyes gaze={gaze} expression={expression} />
      </group>
    </group>
  )
}

export default Avatar
