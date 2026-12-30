import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { sections } from '../data/portfolio'
import { current, motion, update, useBox, burn } from '../state'
import { Model, headX, slot } from './Model'
import { Surface, Shadow, FireEffect, flameUniforms } from './Effects'

const ease = (t: number, a: number, b: number) => T.MathUtils.smoothstep(t, a, b)
const mix = T.MathUtils.lerp
const point = new T.Vector3()
function Product() {
  const box = useRef<T.Group>(null!),
    tray = useRef<T.Group>(null!),
    shade = useRef<T.Group>(null!)
  const sticks = useRef<(T.Group | null)[]>([])
  const proximity = useRef(0)
  const light = useRef<T.PointLight>(null!),
    key = useRef<T.DirectionalLight>(null!)
  const invalidate = useThree((s) => s.invalidate)
  const hover = useBox((s) => s.hover)
  const phase = useBox((s) => s.phase)
  const uniforms = useMemo(flameUniforms, [])
  useEffect(() => {
    motion.draw = invalidate
    const context = document.querySelector('.stage canvas')
    function lost() {
      update({ fallback: true })
    }
    context?.addEventListener('webglcontextlost', lost)
    return () => {
      context?.removeEventListener('webglcontextlost', lost)
      motion.draw = () => {}
    }
  }, [invalidate])
  useEffect(() => {
    invalidate()
  }, [hover, phase, invalidate])
  useFrame(({ size: { width: w, height: h }, camera }, dt) => {
    const { open: o, time: t, back } = motion
    const { selected, reduce } = current()
    const portrait = w / h < 0.94,
      tight = h < 560
    const extract = ease(t, 0, 0.43),
      approach = ease(t, 0.43, 0.7),
      strike = ease(t, 0.7, 0.88),
      ignition = ease(t, 0.88, 1.18)
    const focus = extract * 0.17 + approach * 0.53 + strike * 0.3
    const rot = portrait ? 0.48 : 0.32
    const closed = Math.min((w * (portrait ? 0.9 : 0.78)) / 6.32, (h * (tight ? 0.54 : 0.55)) / 4.65)
    const opened = Math.min((w * (portrait ? 0.95 : 0.86)) / 10.8, (h * 0.62) / 6.4)
    const closeUp = hover && phase === 'open' && !reduce ? 1 : 0
    proximity.current = mix(proximity.current, closeUp, 1 - Math.exp(-Math.min(dt, 0.05) * 19))
    const zoom =
      mix(closed, opened, o) * (1 + focus * 0.45 + ignition * 0.42 + 0.012 * proximity.current)
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    const root = box.current
    root.rotation.set(1.002 + 0.22 * o - 0.48 * focus, rot + 0.045 * o - 0.22 * focus, 0)
    const offset = 2.23 * o * (1 - focus) - strike * 0.6
    root.position.set(
      offset * Math.cos(root.rotation.y),
      (h * (tight ? 0.024 : 0.048)) / zoom +
        offset * Math.sin(root.rotation.y) * Math.sin(root.rotation.x) +
        focus * 0.52,
      0,
    )
    root.updateMatrixWorld(true)
    function project(x: number, y: number, z: number) {
      point.set(x, y, z).applyMatrix4(root.matrixWorld).project(camera)
      return [((point.x + 1) * w) / 2, ((1 - point.y) * h) / 2]
    }
    motion.slide = 4.5 * opened
    motion.box = [
      [-2.76, 0.59, -1.68],
      [2.76, 0.59, -1.68],
      [2.76, 0.59, 1.68],
      [-2.76, 0.59, 1.68],
      [-2.76 - 4.47 * o, 0.49, 1.6],
    ].map(([x, y, z]) => project(x, y, z))
    motion.box.push(
      project(-2.76 - 4.47 * o, -0.57, 1.6),
      project(-2.76 - 4.47 * o, 0.54, -1.6),
      project(2.76, -0.58, 1.67),
    )
    const slide = -4.47 * o
    tray.current.position.x = slide
    shade.current.position.x = slide
    key.current.intensity = 2.16 + 0.22 * o
    motion.bounds = []
    sticks.current.forEach((obj, i) => {
      if (!obj) return
      const id = sections[i].id,
        active = id === selected,
        highlight = id === hover && phase === 'open'
      const rest = headX + slide + 0.031 * Math.sin(o * Math.PI * 3 + i) * Math.sin(o * Math.PI)
      const z = slot(i)
      const [x, y] = project(rest, 0.33, z),
        [u, v] = project(rest + 3.72, 0.33, z)
      motion.bounds.push({ id, x, y, u, v })
      if (!active || (!t && !back)) {
        const goal = highlight ? 0.498 : 0.323
        const rise =
          reduce || phase !== 'open'
            ? goal
            : mix(obj.position.y, goal, 1 - Math.exp(-Math.min(dt, 0.04) * 22))
        if (Math.abs(rise - goal) > 0.001) invalidate()
        obj.position.set(rest, rise, z)
        obj.rotation.set(0, Math.sin(i + 2) * 0.006, -(rise - 0.323) / 4.7)
        if (highlight) {
          light.current.position.set(rest + 0.58, 1.22, z)
          light.current.intensity = 0.54
        }
        return
      }
      const b = 1 - ease(back, 0.05, 1)
      const lift = back ? b : extract
      // Ease the tail free of the lip before lifting above the sleeve.
      const tilt = ease(lift, 0, 0.14)
      const clear = ease(lift, 0.14, 0.34)
      const swing = ease(lift, 0.36, 1)
      const px =
        mix(rest - 0.91 * clear, -3.56, swing) + 1.86 * approach + 2.46 * strike + 0.23 * ignition
      const py =
        0.323 +
        0.37 * tilt +
        0.75 * ease(lift, 0.34, 0.57) -
        1.332 * ease(t, 0.58, 0.7) +
        1.04 * ignition
      const pz = mix(z, 1.34, ease(lift, 0.56, 1)) + 0.586 * ease(t, 0.43, 0.59) + 0.3 * ignition
      obj.position.set(px, py, pz)
      obj.rotation.set(
        0,
        -0.61 * ease(lift, 0.56, 1) - 0.85 * approach - 0.66 * ignition,
        -0.079 * tilt + 0.009 * swing - 0.053 * approach + 0.03 * ignition,
      )
      const [cx, cy] = project(px, py, pz)
      uniforms.center.value.set(cx / w, 1 - cy / h)
      light.current.position.set(px, py + 0.27, pz - 0.02)
      light.current.intensity = back
        ? 0
        : (2.2 +
            0.25 * Math.sin(t * 67) +
            0.31 * Math.sin(t * 28) +
            3.2 * Math.exp(-(((t - 0.91) * 20) ** 2))) *
            ease(t, 0.81, 0.9) +
          Math.sin(strike * Math.PI) * 0.45
    })
    if ((!hover || phase !== 'open') && !t) light.current.intensity = 0
    uniforms.screen.value.set(w, h)
    uniforms.clockTime.value = back ? back * 0.62 : t
    uniforms.back.value = back
    uniforms.wipe.value = ease(t, burn.start, burn.end)
    if (!current().ready) update({ ready: true })
  })
  return (
    <>
      <Surface />
      <hemisphereLight args={['#fff9f0', '#c5a88c', 1.52]} />
      <directionalLight ref={key} position={[-4, 8, -4]} color="#fff4df" />
      <directionalLight position={[4, 3, 4]} intensity={0.43} />
      <group ref={box}>
        <Shadow />
        <group ref={shade}>
          <Shadow tray />
        </group>
        <Model tray={tray} sticks={sticks} />
        <pointLight ref={light} color="#ff9842" distance={4} decay={1.55} />
      </group>
      <FireEffect uniforms={uniforms} />
    </>
  )
}
export default function Scene() {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 20], near: 0.1, far: 60 }}
      frameloop="demand"
      dpr={[1, innerWidth < 680 ? 1.6 : 2]}
      gl={{ antialias: true, alpha: true, toneMapping: T.NoToneMapping }}
    >
      <Product />
    </Canvas>
  )
}
