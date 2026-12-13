import * as T from 'three'
import { common } from '../view/shaders.js'
import { K, PI, TAU, vec, sin, cos, random } from './mesh.js'
import { pine, scrub, tendrils } from './grove.js'
import { crag, rock } from './mountains.js'

export const waterfalls = [
  [75.5, 10.42, -116.8, 9.6, -0.09],
  [-116, 7.06, -146, 5, 0.35],
  [196, 15, -88, 7.1, -0.36],
]
const rand = random(4207)

export function riverbed(b) {
  for (let [x, y, z, w, angle] of waterfalls)
    b.at(x, y, z, angle, 1, () => {
      crag(b, 0, -1, -2, 1.32 * w, 9.8, 111, 0.75, 37)
      const shelf = 9.4
      crag(b, 0, -23.5, shelf, 1.57 * w, 12.1, 77, 0.63, 30)
      for (let s of [-1, 1]) {
        crag(b, s * w * 0.91, -6.2, 3.7, w * 0.73, 8, 98, 0.55, 24)
        crag(b, s * w * 0.87, -25, 14.2, w * 0.76, 9.7, 73, 0.46, 24)
        crag(b, s * w * 0.68, -30, 15.3, w * 0.66, 8.2, 70, 0.31, 24)
        for (let j = 0; j < 14; j++) {
          let a = s * (0.73 + rand(0, 0.66)) * w
          const r = rand(1.6, 3.45)
          let q = j < 7 ? rand(-7, 5) : rand(9, 16)
          let h = j < 7 ? -2.42 : -24.42
          if (x < 0 && j < 7) {
            q += 10.42
            h -= 1.72
          }
          if (j % 2 === 0) crag(b, a, h + 1, q, r * 1.63, r * 1.45, 93, 0.39, 16)
          rock(b, a, h - 0.4, q, r, r * 1.24, r * rand(1.37, 1.82), j % 3 === 0, 12)
          if (j % 3 === 2) pine(b, a, h + 1.83, q, rand(5, 11), rand(0, TAU), 1)
        }
      }
    })
}

// The springs are a separate sector so changes to the pools do not reshuffle
// the fixed placement of the distant peaks along the flight route.
export function springs(b) {
  for (const [x, y, z, w, angle] of waterfalls)
    b.at(x, y, z, angle, 1, () => {
      // Each fall is fed by a visible spring between two rocky banks.
      crag(b, 0, -0.94, -9.68, w * 1.274, 14.62, 115, 0.726, 28)
      const rocks = random(72632)
      for (let s of [-1, 1]) {
        for (let i = 0; i < 17; i++) {
          let zz = rocks(-16.11, 5.17)
          if (x < 0) zz = Math.max(-4, zz)
          if (s === -1 && x === 75.5) zz = rocks(0.47, 5.49)
          let far = zz < -12
          const rx = rocks(0.945, 2.31),
            xx = w * 0.56 + rx * 0.32 + rocks(-0.39, 0.91)
          rock(b, s * xx, -0.34, zz, rx, rx * rocks(1.07, 2.1), rx * (far ? 1.66 : 0.86), rocks() > 0.48, 12)
          if (i % 3 === 0) scrub(b, s * xx, rx * 0.42, zz, rx * 1.28, K.fern, 0x638955)
        }
        for (let j = 0; j < 5; j++) {
          const x = rocks(0.42, 0.82) * w * s
          const q = rocks(11.14, 16.46)
          rock(b, x, -23.28, q, 1.54, 1.39, rocks(0.78, 2.48), j % 2 === 1, 14)
          tendrils(b, x, -22.41, q + 1.46, 1.91, 2.91, s * 0.71)
        }
      }
      for (let i = 0; i < 8; i++) {
        let xx = w * (i / 7 - 0.5)
        if (x === 75.5) xx += 5.21
        rock(b, xx, x < 0 ? -5.94 : 0.01, -16.08, 2.13, 2.19, rocks(1.23, 4.71), i % 3 !== 1, 12)
      }
    })
}

export const streamVert = /* glsl */ `
varying vec2 vUv;
varying vec3 world;
uniform float uTime,seconds,seed;
void main(){
  vUv=uv;
  vec3 p=position;
  float t=uv.y*seconds-uTime*.82;
  float sway=smoothstep(.0,.91,uv.y);
  p.z+=(.052+.15*sway)*sin(p.x*2.91+t*7.51+seed)+(.041+.11*sway)*sin(p.x*6.11+t*3.74);
  p.x+=.097*sin(t*5.16+p.x)*sway;
  world=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`

export const streamFrag =
  common +
  /* glsl */ `
varying vec2 vUv;
varying vec3 world;
uniform float seed,seconds,span,sheet;
void main(){
  float t=vUv.y;
  float run=seconds*t-uTime*.82;
  float x=(vUv.x-.5)*span+seed;
  float split=n2(vec2(x*.87,seed*9.1));
  float wind=n2(vec2(x*2.27,run*2.8))-.5;
  float u=x+wind*.16+.078*sin(x*3.1+run*4.);
  float body=ridge(vec2(u*1.48+seed,run*2.39));
  float vein=ridge(vec2(u*6.9,run*3.73)+body*.31);
  float streak=n2(vec2(u*23.3+wind*.71,run*9.12));
  float bubbles=n2(vec2(x*13.51+wind*1.1,run*61.6));
  float fragment=n2(vec2(x*51.1,run*112.8));
  float churn=body*.28+vein*.49+streak*.171+bubbles*.167+fragment*.082;
  float edge=(.5-abs(vUv.x-.5))*min(2.,span*.34);
  float wet=smoothstep(.001,.19,edge+wind*.178-.067*t);
  float air=smoothstep(.14,.924,t);
  float chutes=smoothstep(.125,.827,split*.518+.52*vein);
  float water=.32*body+.33*vein+.19*split+.16*streak;
  float strand=smoothstep(.203,.554,water-.108*air-.114*sheet);
  float splash=smoothstep(.758,1.,t);
  float foam=smoothstep(.404,.798,churn+.119*t+.184*splash);
  float opac=mix(.914,.279,air);
  opac=wet*strand*(opac+chutes*.27+bubbles*.16)*mix(1.,.76,sheet);
  vec3 deep=vec3(.114,.402,.427);
  vec3 glass=vec3(.361,.658,.682);
  vec3 chalk=vec3(.924,.976,1.02);
  vec3 aqua=mix(deep,glass,water+.14*t);
  vec3 color=mix(aqua,chalk,sat(foam*.821+air*.274+.19*sheet));
  color+=vec3(.22,.23,.196)*smoothstep(.73,.891,streak*.45+fragment*.55);
  float far=smoothstep(62.,218.,length(cameraPosition-world));
  color=mix(color,mix(glass,chalk,.753),far*.48);
  gl_FragColor=vec4(atmosphere(color*daylight(),world),sat(opac));
}`

const poolFrag =
  common +
  /* glsl */ `
varying vec2 vUv;
varying vec3 world;
uniform float lower;
void main(){
  vec2 p=world.xz-vec2(uTime*.12,uTime*2.23);
  float rolls=ridge(p*vec2(1.63,2.56));
  float r=ridge(p*vec2(2.13,7.06)+rolls*1.622);
  float foam=smoothstep(.64,.86,.48*r+.49*rolls+.204*lower);
  foam+=smoothstep(.92,1.,vUv.y)*smoothstep(.26,.94,r);
  foam+=1.-smoothstep(.025,.153,.5-abs(vUv.x-.5)+rolls*.091);
  vec3 T=normalize(cameraPosition-world);
  float f=pow(1.-sat(T.y),3.);
  vec3 col=mix(vec3(.044,.224,.248),vec3(.168,.599,.59),rolls*.84+r*.31);
    float margin=smoothstep(.018,.185,min(vUv.x,1.-vUv.x));
  float shade=.681+.319*margin*smoothstep(.0,.42,vUv.y);
  col*=shade;
  float ripples=ridge(p*vec2(26.24,17.18));
  float glitter=pow(sat((r+.174*ripples)*1.23),16.)*.407;
  float lip=smoothstep(.78,1.,vUv.y);
  col+=vec3(.097,.127,.134)*(r+rolls*2.-1.41)+glitter;
  col=mix(col,vec3(.804,.904,.93),sat(foam*.59*margin+f*.49+lip*(.28+ripples*.516)));
  col+=smoothstep(.64,.78,ripples)*r*.189;
  gl_FragColor=vec4(atmosphere(daylight()*col,world),1.);
}`

const lakeFrag =
  common +
  /* glsl */ `
varying vec3 world;
uniform sampler2D skyTex,refracted,banks;
uniform mat4 riverProjection;
uniform float reflectionGain;
float splash(vec2 q, float w){
  float d=length(q*vec2(.761,1.));
  float r=ridge(q*.82+vec2(.34,.16)*uTime);
  float flake=n2(q*3.12+vec2(uTime*.75,-uTime*.55));
  float radial=smoothstep(.417,.647,r*.75+flake*.25+.082*sin((d+r*3.42)*3.61-uTime*3.92));
  float falloff=(1.-smoothstep(.18*w,1.34*w,d));
  return (.13+.803*radial)*falloff*falloff;
}
void main(){
  vec3 eye=world-cameraPosition;
  float d=length(eye);
  vec2 p=world.xz;
  float r=ridge(p*vec2(.79,1.82)+vec2(uTime*.7,-uTime*.67));
  float w=n2(p*vec2(1.3,8.36)+uTime*.83);
  float f=ridge(p*.27-uTime*.74);
  vec3 n=normalize(vec3(.074*(r-.5),1.,.139*(f-.5)+.075*(w-.5)));
  vec3 q=reflect(normalize(eye),n);
  vec3 col=texture2D(skyTex,vec2(.39+atan(q.x,-q.z)*.3183,.39+asin(q.y)*.88)).rgb;
  float a=pow(1.-max(0.,-dot(n,eye/d)),3.);
  vec2 st=(p+vec2(384.,272.))/vec2(768.,384.);
  float b=texture2D(banks,st).r;
  vec4 proj=riverProjection*vec4(world,1.);
  vec2 uv=proj.xy/max(.001,proj.w)*.5+.5;
  uv+=vec2(.022*(r-.5),.032*(w-.5)+.022*(f-.5));
  float wet=1.-smoothstep(.45,.516,max(abs(uv.x-.5),abs(uv.y-.5)));
  vec3 image=texture2D(refracted,uv).rgb;
  col=mix(col,image,wet*reflectionGain);
  vec3 jade=mix(vec3(.028,.236,.227),vec3(.107,.446,.369),b);
  float cloud=ridge(p*.073+uTime*.055);
  col=mix(jade*(.57+.48*cloud+.42*r),col,.115+a*.682);
  float shore=smoothstep(.371,.511,b+.057*(r-.52));
  float froth=splash(p-vec2(73.,-88.5),13.)+splash(p-vec2(-106.5,-118.),9.)+splash(p-vec2(186.1,-60.),10.);
  col+=vec3(.672,.816,.803)*(froth+ .19*shore*(.24+cloud));
  col+=vec3(1.,.9,.63)*pow(max(0.,dot(uSun,q)),350.)*(.51+w);
  gl_FragColor=vec4(atmosphere(col*daylight(),world),1.);
}`

export function water(view) {
  canals(view)
  const lake = new T.Mesh(
    new T.PlaneGeometry(1920, 1920),
    new T.ShaderMaterial({
      vertexShader: `varying vec3 world;
      void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      fragmentShader: lakeFrag,
      uniforms: { ...view.u },
    }),
  )
  lake.rotation.x = -PI / 2
  lake.name = '河面'
  lake.position.y = -51.8
  lake.renderOrder = 3
  view.scene.add(lake)
  const sprays = []
  for (const [x, y, z, w, angle] of waterfalls) {
    const group = new T.Group()
    group.position.set(x, y, z)
    group.userData.behindPass = true
    group.rotation.y = angle
    view.scene.add(group)
    function pool(start, end, Y, W, X, lower) {
      const geo = new T.PlaneGeometry(1, 1, 39, 22)
      const attr = geo.attributes.position
      for (let i = 0; i < attr.count; i++) {
        const s = attr.getX(i)
        const t = attr.getY(i) + 0.5
        const lip = sin(s * 9.71) * 0.216 + cos(s * 17.31) * 0.136
        attr.setXYZ(
          i,
          X + s * W * (1 + 0.083 * sin(7 * t) * sin(t * PI)),
          Y + 0.011 * sin(14 * t + 7 * s),
          start + (end - start) * t + t * lip,
        )
      }
      const sheet = new T.Mesh(
        geo,
        new T.ShaderMaterial({
          uniforms: { ...view.u, lower: { value: +lower } },
          side: T.DoubleSide,
          vertexShader: `varying vec2 vUv; varying vec3 world;void main(){vUv=uv;world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
          fragmentShader: poolFrag,
        }),
      )
      sheet.renderOrder = 2
      group.add(sheet)
    }
    pool(-16.17, 4.55, 0.128, w, -0.35, false)
    pool(10.67, 16.06, -22.44, w * 1.356, 0.26, true)

    function cascade(X, Z, Y, H, W, run, layer, sheet = 1) {
      // Thin secondary strands only need a fraction of the main curtain's tessellation.
      const cols = layer < 2 ? (view.mobile ? 19 : 36) : sheet < 1 ? (view.mobile ? 9 : 15) : view.mobile ? 5 : 8
      const geo = new T.PlaneGeometry(1, 1, cols, view.mobile ? 29 : layer < 2 ? 57 : 36)
      const pos = geo.attributes.position
      const seconds = Math.sqrt((2 * H) / 9.81)
      for (let i = 0; i < pos.count; i++) {
        const s = pos.getX(i),
          t = pos.getY(i) + 0.5
        const impact = 0.32 * sin(5.6 * layer + 9.37 * s) * t
        const bend = 0.071 * cos(t * 4.83 + s * 12.4 + layer) * t
        const lip = sin(s * 9.71) * 0.216 + cos(s * 17.31) * 0.136
        pos.setXYZ(
          i,
          X + W * (s * (1 + t * 0.093) + bend + 0.023 * t * sin(layer)) + 0.174 * sin(t * 3.7 + layer) * t,
          Y - t * t * H + impact * 0.47,
          Z + t * run + lip + impact + 0.331 * t * cos(s * 14.7 + t + layer),
        )
      }
      const m = new T.ShaderMaterial({
        uniforms: {
          ...view.u,
          seed: { value: rand(0, 62) },
          seconds: { value: seconds },
          span: { value: W },
          sheet: { value: sheet },
        },
        vertexShader: streamVert,
        fragmentShader: streamFrag,
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
      })
      m.forceSinglePass = true
      let mesh = new T.Mesh(geo, m)
      mesh.renderOrder = 4 + layer * 0.038
      group.add(mesh)
    }
    cascade(-0.35, 4.33, 0.121, 24.78, w, 9.63, 0, 0)
    cascade(0.26, 15.99, -22.43, 66, w * 1.356, 16.16, 1, 0)
    for (let j = 0; j < 6; j++) {
      const at = (j + 0.5) / 6 - 0.5
      const d = w * at
      const width = w * rand(0.12, 0.313)
      cascade(d - 0.35, 4.315, 0.132, 24.43, width, rand(9.78, 11.34), j + 2, 0.643)
      cascade(d * 1.269 + 0.26, 15.92, -22.45, 61.41, width * 1.45, rand(14.77, 18.43), j + 2, 0.79)
    }
    for (let j = 0; j < 5; j++) {
      let d = w * rand(-0.508, 0.508)
      cascade(d, 4.225, 0.09, 25.18, w * rand(0.027, 0.092), rand(9.53, 12.73), j + 9, 1)
    }
    drops(group, w, view)
    for (let j = 0; j < 5; j++) {
      let p = group.localToWorld(vec(rand(-w * 0.35, w * 0.35), -21 + rand(-1, 2), 16 + rand(-2, 2)))
      sprays.push([p.x, p.y, p.z, rand(8, 19), 0.61])
      const impact = group.localToWorld(vec(rand(-w * 0.54, w * 0.54), -51.45 - y + rand(0.15, 2.2), rand(26, 33)))
      sprays.push([impact.x, impact.y, impact.z, rand(6, 17), 0.66])
    }
  }
  return sprays
}

// Soft streamers drift independently inside and above the volume layer.
export function haze(view, sprays) {
  const items = []
  const shared = new T.PlaneGeometry(1, 1)
  const mat = new T.ShaderMaterial({
    uniforms: { ...view.u },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `varying vec2 vUv;varying float D;varying float fogCoord;
    void main(){
      vUv=uv;
      vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
      float w=length(modelMatrix[0].xyz);
      float h=length(modelMatrix[1].xyz);
      p.xy+=position.xy*vec2(w,h);
      D=length(p.xyz);
      fogCoord=w;
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:
      common +
      `
      uniform sampler2D cloudTex;
      varying vec2 vUv;
      varying float D,fogCoord;
      void main(){
        vec4 col=texture2D(cloudTex,vUv);
        float a=col.a*smoothstep(0.,.23,.5-abs(vUv.y-.5));
        a*=.12+.88*smoothstep(36.,97.,abs(cameraPosition.x-285.));
        a*=smoothstep(.13,.67,D/fogCoord)*(1.-smoothstep(190.,524.,D));
        a*=smoothstep(.0,.12,.5-abs(vUv.x-.5));
        vec3 tint=palette(vec3(1.025,1.04,1.055),vec3(1.,.741,.585),vec3(.182,.319,.394));
        gl_FragColor=vec4(col.rgb*tint,a*.427);
      }`,
  })
  function tuft(x, y, z, w, f = 0.36, drift = 1) {
    const m = new T.Mesh(shared, mat)
    m.position.set(x, y, z)
    m.scale.set((rand() > 0.5 ? 1 : -1) * w, w * f, 1)
    m.renderOrder = 6
    m.userData = { x, y, z, w, drift, seed: rand(0, TAU), behindPass: y + w * f < -9 || drift < 0.1 }
    items.push(m)
    view.scene.add(m)
  }
  for (const spray of sprays) tuft(...spray, 0.02)
  for (let i = 0; i < 64; i++) {
    let t = rand(0, TAU),
      r = rand(185, 448)
    tuft(cos(t) * r, rand(-48, -16), sin(t) * r - 68, rand(46, 138), rand(0.34, 0.56))
  }
  for (let i = 0; i < 9; i++) {
    tuft(rand(-164, 168), rand(-38, -18), rand(-146, -32), rand(32, 59), rand(0.26, 0.57))
  }
  for (let i = 0; i < 46; i++) {
    let a = rand(0, TAU),
      r = rand(180, 404)
    tuft(cos(a) * r, rand(-1, 62), sin(a) * r - 63, rand(74, 196), rand(0.145, 0.34))
  }
  return (t) => {
    for (const m of items) {
      const { x, y, drift, seed } = m.userData
      m.position.x = x + 25 * sin(seed + t * 0.021) * drift
      m.position.y = y + sin(seed + t * (drift === 1 ? 0.29 : 1.35)) * 1.28
    }
  }
}

// Crystal-clear streams alongside the ascent. The ripples perturb a planar reflection.
const canalFrag =
  common +
  /* glsl */ `
  varying vec3 world;
  uniform mat4 projected;
  uniform sampler2D reflection;
  uniform float strength,planeY;
  float noiseWave(vec2 p){
    p.y-=uTime*.575;
    float a=ridge(p*vec2(2.43,4.51));
    float b=n2(p*vec2(7.97,13.1)+a*1.52);
    return .71*a+.29*b;
  }
  void main(){
    vec3 V=cameraPosition-world;
    float D=length(V);
    V/=D;
    vec2 p=world.xz;
    float bank=1.-smoothstep(1.4,2.282,abs(abs(world.x)-7.43));
    float q=noiseWave(p);
    vec2 waves=vec2(noiseWave(p+vec2(.039,0.))-q,noiseWave(p+vec2(0.,.039))-q);
    vec3 n=normalize(vec3(waves.x*.334,1.,waves.y*.37));
    float fresnel=pow(1.-sat(dot(n,V)),3.3);
    vec4 uv=projected*vec4(world,1.);
    vec2 ref=uv.xy/uv.w*.5+.5+waves*vec2(.103,.172)*(.81+.31*bank);
    vec3 color=mix(vec3(.019,.182,.168),vec3(.036,.739,.655),bank*(.64+.34*ridge(p*.61)));
    float spots=smoothstep(.36,.79,ridge(p*.73+q*.23));
    float curl=1.-smoothstep(.01,.084,abs(q-.497+.137*sin(p.x*7.2+uTime*.785+p.y*2.17)));
    color+=vec3(.037,.125,.109)*(curl+spots+.47*q);
    color*=mix(vec3(1.),vec3(.29,.45,.58),uNight);
    vec3 image=texture2D(reflection,clamp(ref,0.,1.)).rgb;
    vec3 env=mix(horizon(reflect(-V,n)),image,strength);
    color=mix(color,env,.19+.61*fresnel);
    color+=pow(sat(dot(reflect(-V,n),normalize(vec3(-.261,.215,-.924)))),323.)*daylight();
    color+=smoothstep(.76,.91,q)*vec3(.354,.65,.61)*daylight();
    color*=.749+.251*bank;
    gl_FragColor=vec4(atmosphere(color,world),1.);
  }
`
function canals(view) {
  for (const s of [-1, 1]) {
    const creek = new T.Mesh(
      new T.PlaneGeometry(4.65, 80.92),
      new T.ShaderMaterial({
        uniforms: { ...view.u, ...view.mirror },
        side: T.DoubleSide,
        vertexShader: `varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
        fragmentShader: canalFrag,
      }),
    )
    creek.rotation.x = -Math.PI * 0.5
    creek.position.set(7.432 * s, view.mirror.planeY.value, 66.78)
    creek.renderOrder = 3
    view.scene.add(creek)
  }
}

// Ballistic drops leave the lip and kick back into the air on the lower shelf.
function drops(group, w, view) {
  const geo = new T.BufferGeometry()
  const n = view.mobile ? 1344 : 3824
  const data = Float32Array.from({ length: n * 3 }, () => rand())
  geo.setAttribute('position', new T.BufferAttribute(data, 3))
  const u = { ...view.u, width: { value: w }, scale: { value: 1 } }
  const mat = new T.ShaderMaterial({
    uniforms: u,
    vertexShader:
      common +
      /* glsl */ `
      varying float opacity;
      uniform float width,scale;
      void main(){
        float e=position.x;
        float across=position.z-.5;
        bool ejected=e>.58;
        float lifetime=ejected?.71+.286*e:2.25;
        float t=fract(position.y+uTime/lifetime);
        float tau=t*lifetime;
        vec3 p;
        if(ejected) {
          p=vec3(across*width*1.19,-22.46,13.73+across*.61+sin(e*131.));
          p.x+=tau*1.6*cos(e*446.);
          p.y+=(3.52+e)*tau-4.905*tau*tau;
          p.z+=tau*(2.33+1.66*cos(83.*e));
        }else{
          p=vec3(across*width,0.,4.21);
          p.x+=tau*(.54*cos(e*31.)+across*.5);
          p.y+=.55*e*tau-4.905*tau*tau;
          p.z+=tau*(4.67+e*2.31);
        }
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(scale*(.025+.064*position.x)/max(1.,-eye.z),.891,6.);
        opacity=smoothstep(0.,.13,t)*(1.-smoothstep(.79,1.,t))*(1.-smoothstep(68.,162.,-eye.z));
      }`,
    fragmentShader:
      common +
      /* glsl */ `varying float opacity;
      void main(){
        float a=1.-smoothstep(.201,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(daylight()*vec3(.83,.92,1.),.71*a*opacity);
      }`,
    transparent: true,
    depthWrite: false,
  })
  const m = new T.Points(geo, mat)
  m.onBeforeRender = (r) => {
    u.scale.value = r.domElement.height
  }
  m.renderOrder = 7
  m.frustumCulled = false
  group.add(m)
}
