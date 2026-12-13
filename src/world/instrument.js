import * as T from 'three'
import { Batch, TAU, sin, cos, K, random } from './mesh.js'
import { common } from '../view/shaders.js'

// A bronze armillary with independently turning meridian and ecliptic rings.
// Both the mounting height and the initial bearing come from the constructed dais.
export function instrument(view, dial) {
  const { center, scale, angle } = view.land.userData.celestial
  const mount = new T.Group()
  mount.name = '浑仪'
  mount.position.set(...center)
  view.u.celestialCenter.value.copy(mount.position)
  mount.rotation.y = angle
  mount.scale.setScalar(scale)
  view.scene.add(mount)
  const frame = new T.ShaderMaterial({
    uniforms: view.u,
    side: T.DoubleSide,
    vertexShader: `attribute vec3 tint;
      attribute float kind;
      varying vec3 vTint,vN,vP;
      varying float k;
      void main(){
        vP=(modelMatrix*vec4(position,1.)).xyz;
        vN=mat3(modelMatrix)*normal;
        vTint=tint;k=kind;
        gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
      }`,
    fragmentShader:
      common +
      `varying vec3 vTint,vN,vP;varying float k;
      void main(){
        vec3 v=normalize(cameraPosition-vP);
        vec3 n=normalize(vN);
        float f=abs(dot(v,n));
        vec3 r=reflect(v,n);
        float glint=.41+.337*sin(2.4*r.y+3.01*r.z)+.101*cos(6.5*r.x+7.4*r.z+1.36*uTime);
        vec3 gold=vTint*(.589+.788*glint+.383*pow(1.-f,3.));
        gold+=vec3(.357,.324,.213)*pow(sat(glint),9.);
        if(k>6.5)gold=vTint*(.973+.275*pow(f,4.));
        gl_FragColor=vec4(atmosphere(gold,vP),1.);
      }`,
  })
  const wheels = []
  for (let k = 0; k < 4; k++) {
    const radius = [1.656, 1.416, 1.139, 0.77][k]
    const wheel = new T.Group()
    const b = new Batch('璇玑')
    const u = k === 0 ? 0.041 : 0.022
    function rim(r, dy, tint = 0xd7a453) {
      b.grid(K.gold, tint, 112, 9, (a, j) => {
        const q = r + u * cos(j * TAU)
        return [q * cos(a * TAU), q * sin(a * TAU), dy + u * sin(j * TAU)]
      })
    }
    rim(radius, 0.06)
    if (k < 3) rim(radius, -0.048, 0x9c6034)
    if (k === 0) rim(radius - 0.082, 0, 0x6e482a)
    for (let i = 0; i < 72; i++) {
      const a = (i * TAU) / 72
      const p = (r, y = 0) => [r * cos(a), r * sin(a), y]
      const r0 = radius - 0.016
      if (i % 3 === 0 || k === 0)
        b.rod(
          K.gold,
          i % 3 === 0 ? 0xedbd5a : 0x85613a,
          p(r0, -0.045),
          p(r0 - (i % 3 === 0 ? 0.106 : 0.036), 0.092),
          0.012,
          0.019,
          5,
          true,
        )
      if (i % 9 === 0) {
        b.rod(K.gold, 0xcc9333, p(radius, -0.123), p(radius, 0.098), 0.081, 0.077, 8, true)
        b.rod(K.glow, k % 2 === 1 ? 0x70dacf : 0xffdf93, p(radius, 0.105), p(radius, 0.164), 0.054, 0.018, 8, true)
      }
    }
    b.finish({ hall: frame }, wheel)
    mount.add(wheel)
    wheels.push(wheel)
  }
  const pearl = new T.Mesh(
    new T.SphereGeometry(0.409, 48, 32),
    new T.ShaderMaterial({
      uniforms: view.u,
      vertexShader: `varying vec3 w,n,p;
      void main(){
        p=position;w=(modelMatrix*vec4(p,1.)).xyz;
        n=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,
      fragmentShader:
        common +
        `varying vec3 w,n,p;
      void main(){
        vec3 d=normalize(cameraPosition-w);
        float c=sat(dot(d,normalize(n)));
        float g=ridge(13.*(p.xy+p.z*.5)+vec2(.37*uTime,-.31*uTime));
        float wisp=smoothstep(.39,.71,g+.076*sin(23.*p.y+6.*g-uTime));
        vec3 glow=mix(vec3(.032,.361,.343),vec3(.471,1.,.852),wisp);
        glow+=vec3(.71,.965,.847)*pow(1.-c,1.9);
        glow+=vec3(.372,.739,.659)*pow(c,6.);
        gl_FragColor=vec4(atmosphere(glow,w),1.);
      }`,
    }),
  )
  mount.add(pearl)
  const halo = new T.Mesh(
    new T.PlaneGeometry(3.97, 3.97),
    new T.ShaderMaterial({
      uniforms: { ...view.u, dial: { value: dial } },
      side: T.DoubleSide,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      forceSinglePass: true,
      vertexShader: `varying vec2 st;void main(){
      st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `uniform sampler2D dial;uniform float uTime;varying vec2 st;
      void main(){
        float r=length(st-.5);
        float f=texture2D(dial,st).a;
        vec3 color=mix(vec3(.193,.938,.811),vec3(1.,.838,.329),f);
        gl_FragColor=vec4(color,(.431*f+.436*exp(-7.31*r))*(.89+.11*sin(1.81*uTime)));
      }`,
    }),
  )
  halo.position.z = -1.46
  halo.renderOrder = 7
  mount.add(halo)
  const stars = new T.BufferGeometry(),
    rand = random(1439)
  const seeds = []
  for (let i = 0; i < 142; i++) seeds.push(rand(0.385, 1.41), rand(0, TAU), rand(-0.84, 0.84))
  stars.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const lights = new T.Points(
    stars,
    new T.ShaderMaterial({
      uniforms: view.u,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float uTime;varying float fade;
      void main(){
        float a=position.y+(.354+position.x*.438)*uTime;
        vec3 p=vec3(position.x*sin(a),position.z+.3*sin(1.22*a),position.x*cos(a));
        vec4 temp=modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(31./-temp.z,1.6,12.);
        gl_Position=projectionMatrix*temp;
        fade=.41+.32*sin(2.*a);
      }`,
      fragmentShader: `varying float fade;void main(){
      float alpha=1.-smoothstep(0.,.42,length(gl_PointCoord-.5));
      gl_FragColor=vec4(1.,.844,.426,fade*alpha);
    }`,
    }),
  )
  mount.add(lights)
  return (t) => {
    mount.visible = mount.position.distanceToSquared(view.camera.position) < 178 ** 2
    if (!mount.visible) return
    wheels[0].rotation.set(0.211, 0.291 * sin(t * 0.353), t * 0.224)
    wheels[1].rotation.set(0.742 + 0.537 * sin(t * 0.742), t * 0.579, 0.507)
    wheels[2].rotation.set(t * 0.465, -0.72, 0.63 * sin(t * 0.419))
    wheels[3].rotation.set(0.225 * cos(t * 0.573), t * 0.833, 0.6)
    halo.rotation.z = t * 0.127
    pearl.position.y = 0.073 * sin(t * 1.247)
    pearl.rotation.y = t * 0.623
  }
}
