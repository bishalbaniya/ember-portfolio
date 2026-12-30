import { useEffect, useLayoutEffect, useRef, useMemo, type RefObject } from 'react'
import * as T from 'three'
import { RoundedBox } from '@react-three/drei'
import { artwork, striker, fibers, grain, paper, random } from './print'
import { sections, type Section } from '../data/portfolio'
import { useBox } from '../state'

function texture(c: HTMLCanvasElement) {
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
function shaft(color: string, mark: string) {
  const canvas = fibers(true),
    c = canvas.getContext('2d')!
  c.fillStyle = color
  c.fillRect(20, 0, 25, 256)
  c.fillRect(53, 0, 6, 256)
  c.scale(0.72, 4)
  c.fillStyle = '#392019'
  c.font = 'bold 45px "Barlow Condensed"'
  c.letterSpacing = '6px'
  c.fillText(mark, 128, 49)
  return texture(canvas)
}
function assets() {
  const head = paper(128, 128)
  head.fillStyle = '#eeeeee'
  head.fillRect(0, 0, 128, 128)
  return {
    cover: texture(artwork()),
    strip: texture(striker()),
    kraft: texture(fibers()),
    wood: texture(fibers(true)),
    head: texture(grain(head, 69)),
    ...Object.fromEntries(sections.map((s) => [s.id, shaft(s.color, s.mark)])),
  } as Record<string, T.Texture>
}
type Vec = [number, number, number]
function Card({
  at,
  size,
  color = '#f0dcb8',
  map,
  r = 0.018,
}: {
  at: Vec
  size: Vec
  color?: string
  map?: T.Texture
  r?: number
}) {
  return (
    <RoundedBox args={size} position={at} radius={r} smoothness={2}>
      <meshStandardMaterial color={color} map={map} roughness={0.91} bumpMap={map} bumpScale={0.015} />
    </RoundedBox>
  )
}
function Sleeve({ maps: m }: { maps: ReturnType<typeof assets> }) {
  return (
    <>
      {[1, -1].map((k) => (
        <group key={k}>
          <Card at={[0, k * 0.546, 0]} size={[5.5, 0.068, 3.34]} />
          <Card at={[0, 0, k * 1.635]} size={[5.5, 1.044, 0.07]} />
          <mesh position={[0, 0, k * 1.672]} rotation-y={k < 0 ? Math.PI : 0}>
            <planeGeometry args={[5.489, 1.104]} />
            <meshStandardMaterial map={m.strip} bumpMap={m.strip} bumpScale={0.06} roughness={0.93} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.581, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[5.488, 3.321]} />
        <meshStandardMaterial map={m.cover} roughness={0.84} bumpMap={m.cover} bumpScale={0.023} />
      </mesh>
    </>
  )
}
const r = random()
const ordinary = Array.from({ length: 20 }, (_, i) => ({
  x: -2.36 + r() * 0.17,
  y: -0.285 + Math.floor(i / 10) * 0.299,
  z: ((i % 10) - 4.5) * 0.296,
  angle: (r() - 0.5) * 0.013,
  color: new T.Color().setHSL(0.035 + r() * 0.015, 0.55, 0.11 + r() * 0.07),
}))
// Two draw calls for both lower layers. The marked sticks retain their own transforms.
function MatchBed({
  head,
  texture,
  wood,
}: {
  head: T.BufferGeometry
  texture: T.Texture
  wood: T.Texture
}) {
  const heads = useRef<T.InstancedMesh>(null!)
  const shafts = useRef<T.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const item = new T.Object3D()
    ordinary.forEach(({ x, y, z, angle, color }, i) => {
      item.position.set(x, y, z)
      item.rotation.y = angle
      item.scale.set(0.237, 0.139, 0.141)
      item.updateMatrix()
      heads.current.setMatrixAt(i, item.matrix)
      heads.current.setColorAt(i, color)
      item.scale.set(1, 1, 1)
      item.translateX(2.44)
      item.updateMatrix()
      shafts.current.setMatrixAt(i, item.matrix)
    })
    for (const batch of [heads.current, shafts.current]) {
      batch.instanceMatrix.needsUpdate = true
      batch.computeBoundingSphere()
    }
  }, [])
  return (
    <>
      <instancedMesh ref={heads} args={[head, undefined, ordinary.length]}>
        <meshStandardMaterial map={texture} bumpMap={texture} bumpScale={0.07} roughness={0.94} />
      </instancedMesh>
      <instancedMesh ref={shafts} args={[undefined, undefined, ordinary.length]}>
        <boxGeometry args={[4.64, 0.172, 0.18]} />
        <meshStandardMaterial map={wood} roughness={0.88} />
      </instancedMesh>
      <mesh position={[0, 0.18, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[5.25, 2.99]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={`
     varying vec2 p;
     void main(){
      float ridge=abs(mod(p.y+.065,.73)-.365);
      float rim=min(2.625-abs(p.x),1.5-abs(p.y));
      float shade=.1+.42*exp(-ridge*8.)+.48*exp(-rim*8.);
      gl_FragColor=vec4(.119,.056,.021,shade);
     }`}
        />
      </mesh>
    </>
  )
}
export const slot = (i: number) => (i - 1.5) * 0.73
export const headX = -2.265
type Props = { tray: RefObject<T.Group | null>; sticks: RefObject<(T.Group | null)[]> }
export function Model({ tray, sticks }: Props) {
  const maps = useMemo(assets, [])
  const visited = useBox((s) => s.visited),
    selected = useBox((s) => s.selected),
    phase = useBox((s) => s.phase)
  const geometries = useMemo(() => {
    const head = new T.SphereGeometry(1, 24, 16),
      pos = head.attributes.position,
      rand = random()
    for (let i = 0; i < pos.count; i++) {
      const n = rand() * 0.044 + 0.978
      pos.setXYZ(i, pos.getX(i) * n, pos.getY(i) * n, pos.getZ(i) * n)
    }
    return { head }
  }, [maps])
  useEffect(
    () => () => {
      Object.values(maps).forEach((t) => t.dispose())
      Object.values(geometries).forEach((g) => g.dispose())
    },
    [maps, geometries],
  )
  function match(color: string, id: Section, charred = false) {
    return (
      <>
        <RoundedBox args={[4.64, 0.18, 0.225]} position-x={2.44} radius={0.018} smoothness={2}>
          <meshStandardMaterial map={maps.wood} roughness={0.83} />
        </RoundedBox>
        <mesh rotation-x={-Math.PI / 2} position={[2.44, 0.091, 0]}>
          <planeGeometry args={[4.606, 0.198]} />
          <meshStandardMaterial map={maps[id]} />
        </mesh>
        <mesh scale={[0.258, 0.162, 0.17]} geometry={geometries.head}>
          <meshStandardMaterial
            map={maps.head}
            color={charred ? '#302824' : color}
            roughness={0.93}
            bumpMap={maps.head}
            bumpScale={0.072}
          />
        </mesh>
        {charred && <Card at={[0.306, 0, 0]} size={[0.24, 0.185, 0.229]} color="#473025" />}
      </>
    )
  }
  return (
    <>
      <Sleeve maps={maps} />
      <group ref={tray}>
        <Card at={[0, -0.457, 0]} size={[5.436, 0.084, 3.138]} map={maps.kraft} color="#99856d" />
        {[1, -1].map((k) => (
          <group key={k}>
            <Card
              at={[0, -0.004, k * 1.535]}
              size={[5.31, 0.949, 0.074]}
              map={maps.kraft}
              color="#dfcab4"
            />
            <Card
              at={[k * 2.68, -0.014, 0]}
              size={[0.087, 0.97, 3.134]}
              map={maps.kraft}
              color="#fff3df"
            />
            <Card
              at={[k * 2.726, -0.001, 0]}
              size={[0.012, 0.839, 2.994]}
              map={maps.kraft}
              color="#ffe6c5"
              r={0.005}
            />
          </group>
        ))}
        <MatchBed head={geometries.head} texture={maps.head} wood={maps.wood} />
      </group>
      {sections.map(({ id, color }, i) => (
        <group
          key={id}
          ref={(el) => {
            sticks.current[i] = el
          }}
        >
          {match(
            color,
            id,
            visited.includes(id) && (id !== selected || phase === 'returning' || phase === 'active'),
          )}
        </group>
      ))}
    </>
  )
}
