import fireSource from './fire.glsl?raw'
import * as T from 'three'
import { useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { random } from './print'

const plane = 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const noise = `
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float turbulence(vec2 p){return noise(p)*.52+noise(p*2.2)*.28+noise(p*4.6)*.14+noise(p*9.2)*.06;}
`
export function Surface() {
  const size = useThree((s) => s.size)
  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        depthWrite={false}
        depthTest={false}
        vertexShader={plane}
        uniforms={{ res: { value: new T.Vector2(size.width, size.height) } }}
        fragmentShader={`
  varying vec2 v; uniform vec2 res;
  ${noise}
  void main(){
   vec2 p=v*res;
   float grain=(hash(gl_FragCoord.xy)-.5)*.047+(noise(p*.6)-.5)*.025+(turbulence(p*.074)-.5)*.025;
   float light=.041-length((v-vec2(.34,.69))*vec2(.113,.133))-.027*(1.-v.y)*v.x;
   vec3 paper=vec3(.94,.916,.866)+light+grain;
   gl_FragColor=vec4(paper,1.);
  }`}
      />
    </mesh>
  )
}
// Soft contact shadow and broader penumbra, both track the cardboard footprint.
export function Shadow({ tray = false }: { tray?: boolean }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, tray ? -0.585 : -0.59, 0]} renderOrder={-4}>
      <planeGeometry args={[13, 11]} />
      <shaderMaterial
        depthWrite={false}
        transparent
        uniforms={{ tray: { value: Number(tray) } }}
        vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
        fragmentShader={`
    varying vec2 p;uniform float tray;
    float sd(vec2 q,float r){
     vec2 d=abs(q)-vec2(2.75,1.67)+r+tray*.08;
     return length(max(d,0.))+min(max(d.x,d.y),0.)-r;
    }
    void main(){
     float a=.72*exp(-10.*max(0.,sd(p,.04)));
     float b=.39*exp(-3.8*max(0.,sd(p-vec2(.09,-.14),.09)));
     float c=.255*exp(-2.3*max(0.,sd(p-vec2(.31,-.45),.25)));
     float d=.105*exp(-1.3*max(0.,sd(p-vec2(.52,-.63),.42)));
     gl_FragColor=vec4(.17,.101,.046,(1.-(1.-a)*(1.-b)*(1.-c)*(1.-d))*(1.-tray*.18));
    }`}
      />
    </mesh>
  )
}
export const flameUniforms = () => ({
  center: { value: new T.Vector2() },
  screen: { value: new T.Vector2() },
  clockTime: { value: 0 },
  wipe: { value: 0 },
  back: { value: 0 },
})
type Fire = ReturnType<typeof flameUniforms>
const flame = noise + fireSource
export function FireEffect({ uniforms }: { uniforms: Fire }) {
  const sparks = useMemo(() => {
    const r = random(92)
    return new Float32Array(
      Array.from({ length: innerWidth < 700 ? 52 : 102 }, () => [r(), r(), r()]).flat(),
    )
  }, [])
  return (
    <>
      <mesh frustumCulled={false} renderOrder={49}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          transparent
          onUpdate={(m) => {
            m.uniforms = uniforms
          }}
          depthWrite={false}
          depthTest={false}
          blending={T.CustomBlending}
          blendSrc={T.ZeroFactor}
          blendDst={T.OneMinusSrcAlphaFactor}
          vertexShader={plane}
          fragmentShader={'#define CUTOUT\n' + flame}
        />
      </mesh>
      <mesh frustumCulled={false} renderOrder={50}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          transparent
          onUpdate={(m) => {
            m.uniforms = uniforms
          }}
          depthWrite={false}
          depthTest={false}
          blending={T.CustomBlending}
          blendSrc={T.OneFactor}
          blendDst={T.OneMinusSrcAlphaFactor}
          vertexShader={plane}
          fragmentShader={flame}
        />
      </mesh>
      <points frustumCulled={false} renderOrder={51}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparks, 3]} />
        </bufferGeometry>
        <shaderMaterial
          transparent
          onUpdate={(m) => {
            m.uniforms = uniforms
          }}
          depthWrite={false}
          depthTest={false}
          blending={T.AdditiveBlending}
          vertexShader={`
    uniform float clockTime,wipe,back;
    uniform vec2 center,screen;
    varying float life; varying vec2 dir; varying float hot;
    void main(){
      float age=clockTime-.736-position.y*.145;
      float a=position.x*6.283;
      vec2 speed=vec2(cos(a)-.46,sin(a)+.58)*(.27+.62*position.z);
      life=step(0.,age)*(1.-smoothstep(.018,.23+position.z*.36,age));
      vec2 delta=speed*age-vec2(0.,age*age*.84);
      dir=normalize(speed-vec2(0.,1.68*age));
      hot=1.-smoothstep(.02,.33,age);
      if(wipe>0. && position.z>.21){
        dir=vec2(cos(a),sin(a));
        delta=dir*wipe*(length(max(center,1.-center)*screen)/min(screen.x,screen.y)+.5)*(.84+position.y*.52);
        life=smoothstep(.0,.13,wipe)*(1.-smoothstep(.47,.97,wipe));
        hot=position.y;
      }
      life*=1.-step(.0001,back);
      gl_Position=vec4(2.*(center+delta*min(screen.x,screen.y)/screen)-1.,0.,1.);
      gl_PointSize=(.4+.6*life)*(6.+position.z*14.);
    }`}
          fragmentShader={`
    varying float life; varying vec2 dir; varying float hot;
    void main(){
      vec2 p=gl_PointCoord-.5;p.y=-p.y;
      float a=dot(p,dir),b=dot(p,vec2(dir.y,-dir.x));
      float streak=exp(-a*a*19.-b*b*380.);
      vec3 col=mix(vec3(1.,.2,.012),vec3(1.,.79,.27),hot);
      gl_FragColor=vec4(col,life*(streak+exp(-dot(p,p)*23.)*.24));
    }`}
        />
      </points>
    </>
  )
}
