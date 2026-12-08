import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import Starfield from './Starfield'
import Keyboard from './Keyboard'

// neutral tone mapping keeps the saturated brand colours of the keycaps
const GL = { antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }
const CAMERA = { fov: 30, position: [0, 0, 16] as [number, number, number], near: 0.1, far: 120 }

export default function Scene() {
  return (
    <Canvas
      eventSource={document.getElementById('root')!}
      eventPrefix="client"
      dpr={[1, 2]}
      gl={GL}
      camera={CAMERA}
      style={{ background: '#07070b' }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[-5, 8, 7]} intensity={2.2} color="#ffe4c8" />
      <directionalLight position={[6, 3, -6]} intensity={1.6} color="#a9c6ff" />
      {/* reflections from in-scene light shapes only: presets/HDRs would fetch from the network */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 4]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffd8b0" position={[-7, 2, 3]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#b8d0ff" position={[7, 2, -4]} scale={[3, 8, 1]} />
        <Lightformer form="circle" intensity={3} position={[0, 9, -3]} scale={3} />
      </Environment>
      <Starfield />
      <Keyboard />
    </Canvas>
  )
}
