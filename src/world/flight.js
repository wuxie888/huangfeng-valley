import * as T from 'three'
import { Batch, K, TAU, random, sin, clamp } from './mesh.js'

// A physical, faceted jade flying sword, mounted below the first-person viewpoint.
export function flyingSword(view) {
  const root = new T.Group()
  view.foreground.add(root)
  const stone = new Batch('飞剑')
  const flanks = [-1, 1]
  const edge = 0xe9ffff,
    gold = 0xf0c477,
    core = 0x2e707b
  const rows = [
    [-0.22, 0.167],
    [-0.85, 0.148],
    [-1.23, 0.122],
    [-1.91, 0.085],
    [-2.22, 0.057],
    [-2.61, 0.0001],
  ]
  for (const s of flanks) {
    for (let j = 0; j < rows.length - 1; j++) {
      const [z1, a] = rows[j],
        [z2, b] = rows[j + 1]
      const bounds = [0, 0.142, 0.72, 0.85, 1]
      const cols = s < 0 ? [0xe5fff9, 0x669da6, 0x8fdae3, edge] : [0xf6ffff, 0x225867, 0x6095a7, 0xbdedf7]
      const yi = [0.032, 0.023, 0.012, 0.008, 0]
      for (let i = 0; i < 4; i++) {
        let l = bounds[i],
          r = bounds[i + 1]
        stone.quad(
          K.solid,
          cols[i],
          [s * l * a, yi[i], z1],
          [s * r * a, yi[i + 1], z1],
          [s * r * b, yi[i + 1], z2],
          [s * l * b, yi[i], z2],
        )
      }
    }
    for (let j = 0; j < 3; j++) {
      let z = -1.16 - j * 0.225,
        a = 0.082 - 0.013 * j
      stone.path(
        K.solid,
        gold,
        [
          [0, 0.035, z],
          [a * s, 0.035, z - 0.18],
          [s * a * 0.45, 0.035, z - 0.154],
          [0, 0.035, z - 0.32],
        ],
        0.0046,
        4,
      )
    }
    stone.path(
      K.solid,
      gold,
      [
        [0.016 * s, 0.038, -1.23],
        [0.019 * s, 0.038, -1.74],
        [0, 0.035, -2.19],
      ],
      0.0033,
      4,
    )
  }
  const metal = new T.ShaderMaterial({
    uniforms: view.u,
    side: T.DoubleSide,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    forceSinglePass: true,
    vertexShader: `attribute vec3 tint;varying vec3 color;varying vec3 p;
      void main(){color=tint;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 color,p;uniform float uTime,uNight;
    void main(){
      float f=pow(.5+.5*sin(p.z*3.21-p.x*9.+uTime*4.),6.);
      vec3 col=color*(1.-uNight*.3)+vec3(.22,.34,.39)*(f+smoothstep(1.86,2.64,-p.z));
      gl_FragColor=vec4(col,1.);
    }`,
  })
  stone.finish({ hall: metal }, root)
  root.children[0].renderOrder = 20
  root.children[0].frustumCulled = false
  const velocity = { value: 0 }
  const glow = new T.Mesh(
    new T.PlaneGeometry(1.38, 2.91),
    new T.ShaderMaterial({
      uniforms: { ...view.u, velocity },
      depthWrite: false,
      depthTest: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vUv;uniform float velocity,uTime;
    void main(){
      float x=abs(vUv.x-.5)*1.38;
      float f=1.-vUv.y;
      float w=sqrt(f)*.168;
      float t=uTime*(2.+velocity*.093);
      float a=x-w*.58;
      float k=exp(-16.*abs(a))*.206;
      for(int i=0;i<3;i++){
        float j=float(i);
        float delta=(.013+j*.02)*sin(f*14.+j*2.-t);
        float r=x-w*(1.28+j*.26)-delta;
        k+=exp(-124.*abs(r))*.26;
      }
      vec3 c=vec3(.27,.94,1.)*k+vec3(.67,.89,1.)*exp(-40.*abs(f-.073)-28.*x);
      gl_FragColor=vec4(c,smoothstep(.0,.126,f));
    }`,
    }),
  )
  glow.rotation.x = -Math.PI * 0.5
  glow.position.set(0, 0.041, -1.345)
  glow.renderOrder = 21
  glow.frustumCulled = false
  root.add(glow)
  const rand = random(436)
  const streaks = new T.BufferGeometry()
  const count = 146
  const points = new Float32Array(count * 6)
  for (let i = 0; i < count; i++) {
    let angle = rand(0, TAU)
    const x = Math.cos(angle) * rand(1, 3.6),
      y = Math.sin(angle) * rand(1.13, 3.28),
      z = rand(0, 1)
    points.set([x, y, z, x, y, z], i * 6)
  }
  streaks.setAttribute('position', new T.BufferAttribute(points, 3))
  const lines = new T.LineSegments(
    streaks,
    new T.ShaderMaterial({
      uniforms: { velocity, ...view.u },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float velocity,uTime;
    varying float opacity;
    void main(){
      vec3 p=position;
      float halfLine=mod(float(gl_VertexID),2.);
      float f=fract(position.z+uTime*1.526);
      p.z=-10.0+f*9.41+halfLine*1.75;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      opacity=(.011+.132*smoothstep(16.,39.,velocity))*smoothstep(5.,15.,velocity)*halfLine*smoothstep(.22,.73,f);
    }`,
      fragmentShader: `varying float opacity;void main(){gl_FragColor=vec4(.88,.96,1.,opacity);}`,
    }),
  )
  lines.frustumCulled = false
  lines.renderOrder = 16
  view.foreground.add(lines)
  return (time, pilot, hidden) => {
    const strength = pilot.lift
    velocity.value = pilot.speed
    view.foreground.visible = !hidden && strength > 0.02
    root.visible = view.foreground.visible
    lines.visible = !hidden && root.visible
    const pitch = clamp(-pilot.pitch * 0.21, 0, 0.2)
    root.position.set(
      0.006 * sin(time * 1.37) + pilot.bank * 0.29,
      -0.878 + pitch - 0.016 * sin(time * 2.61) - (1 - strength) * 1.42,
      0,
    )
    root.rotation.set(-0.011 - 0.005 * sin(time * 3.2), pilot.bank * 0.32, -pilot.bank * 1.36)
    root.scale.setScalar(1 / (1 + 0.29 * pilot.portrait))
  }
}
