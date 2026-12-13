import * as T from 'three'
import { Batch, PI, TAU, sin, cos, smooth, clamp, mix, vec, random } from './mesh.js'
import { common } from '../view/shaders.js'
import { sealTexture } from './spirits.js'

// The description in chapter 93 distinguishes the gold and silver faces.
// A black, triangular body with rolled lips, cloud scrolls and a vermilion knot.
const U = (value) => ({ value })
const rng = random(38612)
const ebony = 1,
  bronze = 2,
  gold = 3,
  silver = 4,
  jade = 5,
  silk = 6
const dark = 0x0d2024,
  rim = 0xb67838,
  light = 0xfda943,
  drop = 0x75fdcc
function makeWrit(b) {
  const pts = [
    [0, 0.69],
    [0.059, 0.64],
    [0.094, 0.578],
    [0.11, 0.515],
    [0.307, 0.155],
    [0.48, -0.156],
    [0.504, -0.199],
    [0.56, -0.234],
    [0.59, -0.309],
    [0.567, -0.371],
    [0.493, -0.408],
    [0.416, -0.4],
    [0.275, -0.398],
    [0.056, -0.414],
    [0, -0.437],
  ]
  const outline = pts.concat(
    pts
      .slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  )
  const corners = new T.CatmullRomCurve3(
    outline.map(([x, y]) => vec(x, y)),
    true,
  ).getPoints(outline.length * 4)
  function point(i, f, h) {
    const a = corners[i]
    return [a.x * f, a.y * f, h]
  }
  function contour(k, c, f, h, r) {
    b.path(
      k,
      c,
      corners.map((_, j) => point(j, f, h)),
      r,
      7,
    )
  }
  function face(sign) {
    const z = sign * 0.062
    const profile = [
      [1, 0],
      [0.99, 0.033],
      [0.968, 0.049],
      [0.933, 0.051],
      [0.924, 0.046],
      [0.911, 0.046],
      [0.86, 0.069],
      [0.79, 0.071],
      [0.759, 0.057],
      [0.04, 0.062],
      [0, 0.062],
    ]
    for (let j = 1; j < profile.length; j++) {
      const [lo, h0] = profile[j - 1],
        [hi, h1] = profile[j]
      const k = [3, 5, 6, 8].includes(j) ? bronze : ebony
      b.grid(
        k,
        k === bronze ? rim : dark,
        corners.length - 1,
        1,
        (u, v, i) => {
          const p = point(i, v === 0 ? lo : hi, (v === 0 ? h0 : h1) * sign)
          return [...p, p[0], p[1]]
        },
        sign < 0,
      )
    }
    contour(bronze, 0xe19e47, 0.98, 0.043 * sign, 0.0078)
    contour(bronze, 0xdfa651, 0.902, 0.052 * sign, 0.0035)
    contour(gold, 0xf3bc61, 0.782, 0.068 * sign, 0.004)
    contour(bronze, rim, 0.734, 0.058 * sign, 0.0027)
    const filigree = (line, r = 0.006, k = bronze, color = rim) => {
      const path = new T.CatmullRomCurve3(
        line.map(([x, y]) => vec(x, y, z + sign * 0.009)),
        false,
      )
      b.path(
        k,
        color,
        path.getPoints(line.length * 4).map((p) => p.toArray()),
        r,
        6,
      )
    }
    for (const s of [-1, 1]) {
      const curls = [
        [
          [0.038, 0.22],
          [0.077, 0.272],
          [0.036, 0.368],
          [0.01, 0.339],
          [0.04, 0.282],
          [0.031, 0.254],
          [0.018, 0.273],
        ],
        [
          [0.08, -0.265],
          [0.134, -0.239],
          [0.174, -0.201],
          [0.217, -0.192],
          [0.256, -0.118],
          [0.239, -0.126],
          [0.189, -0.166],
          [0.184, -0.135],
          [0.249, -0.085],
          [0.27, -0.105],
          [0.26, -0.169],
          [0.206, -0.224],
          [0.157, -0.238],
          [0.134, -0.262],
        ],
        [
          [0.41, -0.253],
          [0.366, -0.191],
          [0.297, -0.197],
          [0.269, -0.24],
          [0.31, -0.253],
          [0.35, -0.226],
          [0.316, -0.215],
          [0.305, -0.233],
        ],
        [
          [0.414, -0.311],
          [0.332, -0.288],
          [0.197, -0.287],
          [0.14, -0.312],
          [0.165, -0.333],
          [0.211, -0.32],
          [0.188, -0.31],
        ],
        [
          [0.25, 0.17],
          [0.313, 0.082],
          [0.424, -0.139],
          [0.48, -0.216],
          [0.49, -0.291],
          [0.43, -0.34],
          [0.408, -0.312],
          [0.425, -0.285],
          [0.45, -0.302],
        ],
      ]
      curls.forEach((l, j) =>
        filigree(
          l.map(([x, y]) => [x * s, y]),
          j < 3 ? 0.0058 : 0.007,
          j === 4 ? gold : bronze,
          j === 4 ? 0xe6ad53 : 0xe2a45c,
        ),
      )
      for (let j = 0; j < 12; j++) {
        const x = 0.153 + 0.0215 * j,
          y = 0.332 - 0.039 * j
        b.rod(
          bronze,
          0xf1bc63,
          [s * (x + 0.014), y - 0.01, z],
          [s * (x + 0.029), y - 0.018, z],
          0.0042,
          0.0042,
          4,
        )
      }
    }
    for (const [x, y, r] of [
      [0, 0.482, 0.047],
      [0.463, -0.294, 0.055],
      [-0.463, -0.294, 0.055],
      [0, -0.337, 0.035],
    ]) {
      // Raised quatrefoils and cabochons at the three points.
      for (let j = 0; j < 4; j++) {
        const tip = (a) => [x + r * cos(a), y + r * sin(a), z + sign * 0.016]
        const a = j * PI * 0.5
        b.quad(bronze, light, [x, y, z + sign * 0.041], tip(a), tip(a + 0.32 * PI), tip(a + PI * 0.5))
      }
      for (const f of [1, 1.44]) {
        b.path(
          bronze,
          light,
          Array.from({ length: 25 }, (_, j) => {
            const a = (j * TAU) / 24
            const R = r * f * (1 + 0.11 * cos(4 * a))
            return [x + R * cos(a), y + R * sin(a), z + sign * 0.014]
          }),
          0.0048,
          5,
        )
      }
      b.rod(jade, drop, [x, y, z + sign * 0.027], [x, y, z + sign * 0.056], r * 0.58, 0.008, 8, true)
    }
  }
  face(1)
  face(-1)
  // Stylised seal characters are swept strokes, readable from either side.
  function word(ink, s, z, w, h, paths) {
    for (const row of paths) {
      const pts = row.map(([x, y]) => vec(s * (x - 0.5) * w, z + (1 - y) * h, 0.071 * s))
      let line = pts.length === 2 ? pts : new T.CatmullRomCurve3(pts).getPoints(pts.length * 5)
      b.path(
        ink,
        ink === silver ? 0xe1f6fe : light,
        line.map((p, j) => [p.x, p.y, p.z, 0.061 * w * (j === 0 || j === line.length - 1 ? 0.72 : 1)]),
        0.012,
        8,
      )
    }
  }
  word(gold, 1, 0.016, 0.211, 0.211, [
    [
      [0.6, 0],
      [0.35, 0.068],
      [0.095, 0.074],
    ],
    [
      [0, 0.457],
      [0.29, 0.413],
      [0.72, 0.413],
      [1, 0.35],
    ],
    [
      [0.33, 0.07],
      [0.33, 0.55],
      [0.28, 0.79],
      [0.04, 0.99],
    ],
    [
      [0.726, 0.054],
      [0.72, 1],
    ],
  ])
  word(gold, 1, -0.24, 0.255, 0.208, [
    [
      [0.29, 0],
      [0.18, 0.31],
      [0, 0.53],
    ],
    [
      [0.185, 0.338],
      [0.185, 1],
    ],
    [
      [0.665, 0.01],
      [0.665, 0.887],
    ],
    [
      [0.406, 0.31],
      [0.414, 0.825],
      [0.454, 0.909],
      [0.877, 0.895],
      [0.939, 0.836],
      [0.939, 0.282],
    ],
  ])
  word(silver, -1, -0.224, 0.397, 0.433, [
    [
      [0, 0.43],
      [0.325, 0.214],
      [0.51, 0.002],
      [0.71, 0.232],
      [1, 0.39],
    ],
    [
      [0.373, 0.27],
      [0.555, 0.382],
    ],
    [
      [0.155, 0.51],
      [0.574, 0.477],
      [0.823, 0.494],
      [0.667, 0.686],
      [0.5, 0.814],
    ],
    [
      [0.29, 0.756],
      [0.657, 1],
    ],
  ])
  for (const s of [-1, 1])
    b.path(
      silk,
      0xb6371a,
      [
        [s * 0.024, -0.423, 0],
        [s * 0.042, -0.447, 0],
        [0, -0.503, 0],
      ],
      0.009,
      6,
    )
  b.lathe(
    bronze,
    light,
    0,
    -0.601,
    0,
    [
      [0, 0.012],
      [0.009, 0.031],
      [0.016, 0.034],
      [0.021, 0.028],
      [0.068, 0.021],
      [0.078, 0.03],
      [0.085, 0.03],
      [0.099, 0.014],
      [0.104, 0],
    ],
    14,
  )
  for (let j = 0; j < 23; j++) {
    let a = (j * TAU) / 23,
      r = rng(0.019, 0.054)
    const x = r * sin(a),
      z = r * cos(a)
    b.path(
      silk,
      [0xc23c22, 0xc8280d, 0xff9421, 0x9a2012][j % 4],
      [
        [x * 0.3, -0.583, z * 0.32],
        [x * 0.629, -0.627, z * 0.54],
        [x, -0.743, z],
        [x * 1.148, -rng(0.795, 0.85), z * 1.29],
      ],
      0.0068,
      5,
    )
  }
}

const tokenVert = `
attribute vec3 tint;
attribute float kind;
uniform float uTime,phase;
varying vec3 shade,n,world,obj;
flat varying float materialId;
void main(){
 materialId=kind;
 shade=tint; n=normalize(mat3(modelMatrix)*normal);
 vec3 p=position;
 float loose=smoothstep(.43,.851,-p.y);
 p.x+=loose*(.052*sin(3.*uTime+5.*p.y)+.243*sin(phase*4.33));
 p.z+=loose*.037*sin(4.32*uTime+p.x*2.);
 obj=p;
 world=(modelMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const tokenFrag =
  common +
  `
uniform float phase;
varying vec3 shade,n,world,obj;
flat varying float materialId;
void main(){
 vec3 l=normalize(cameraPosition-world);
 vec3 N=normalize(n);
 if(dot(l,N)<0.)N*=-1.;
 float fres=pow(1.-sat(dot(N,l)),3.);
 vec3 eye=reflect(-l,N);
 float glint=pow(sat(dot(eye,normalize(vec3(-.89,.41,.325)))),22.);
 float stone=ridge(obj.xy*7.+obj.z*3.);
 float grit=n2(obj.xy*331.);
 float wash=pow(1.-abs(2.*stone-1.),14.);
 float q=materialId;
 float sun=sat(dot(N,normalize(vec3(.52,.82,.22))));
 float sweep=.5+.5*cos(4.1*obj.y+3.17*obj.x+uTime*1.43+phase*9.);
 float charge=smoothstep(.24,1.45,phase);
 float gloss=pow(sweep,8.);
 vec3 rgb=shade*(.42+.31*sun+.42*stone+.17*grit);
 if(q==1.){
   rgb*=.69;
   rgb+=vec3(.085,.227,.205)*(.093+.184*wash+.137*grit+.337*glint);
   rgb+=vec3(.085,.146,.131)*gloss*.47;
   rgb+=vec3(.22,.331,.32)*fres;
 }else if(q==6.){
   rgb+=fres*vec3(.17,.082,.02);
 }else{
   float reflectance=.5+.5*sin(eye.y*7.+eye.x*6.72+4.6*stone);
   rgb=shade*(.43+.37*sun+.24*grit+.396*reflectance+.29*fres)+vec3(.666,.438,.131)*glint;
   if(q==3.||q==4.)rgb+=shade*(.42+.29*charge+gloss*.37);
   if(q==3.)rgb*=vec3(1.,.93,.87);if(q==4.)rgb*=vec3(.76,.92,1.);
   if(q==5.)rgb=vec3(.105,.78,.635)*(.76+fres+charge*.8)+.168*gloss;
   rgb+=shade*gloss*.303;
 }
 rgb+=vec3(1.,.677,.28)*charge*charge*.36;
 gl_FragColor=vec4(rgb,1.);
}`

function radiance(veil, group, phase) {
  const coils = []
  for (let i = 0; i < 2; i++) {
    const m = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.ShaderMaterial({
        uniforms: { ...veil.u, phase, seal: U(sealTexture(i)), level: U(i) },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `
       varying vec2 at;
       void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:
          common +
          `
       varying vec2 at;
       uniform sampler2D seal;
       uniform float phase,level;
       void main(){
         vec2 pos=at-.5;
         float r=length(pos);
         float fine=texture2D(seal,at).a;
         float pulse=.5+.5*sin(uTime*2.01+level+r*10.);
         float f=1.-smoothstep(1.34,2.03,phase);
         float power=smoothstep(.05,1.,phase);
         float light=exp(-29.*abs(r-.343))*.073+.22*exp(-11.*r);
         float curl=ridge(11.*pos+uTime*.29);
         float glint=smoothstep(.42,.77,curl);
         vec3 color=mix(vec3(1.,.64,.167),vec3(1.,.896,.413),pulse);
         float w=fine*(.93+1.04*power)*(.27+.795*glint)+light*(.37+power);
         w*=f*(.482+.39*power);
         if(level>.5)w*=.378+.91*power;
         gl_FragColor=vec4(color,w);
       }`,
      }),
    )
    m.renderOrder = 8 + i
    m.position.z = -0.035 - i * 0.011
    group.add(m)
    coils.push(m)
  }
  const seeds = new Float32Array(1260)
  for (let i = 0; i < seeds.length; i++) seeds[i] = rng()
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const dust = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { ...veil.u, phase, screen: U(1) },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
     uniform float phase,uTime,screen;
     varying float weight;
     void main(){
       float progress=fract(position.x+uTime*(.17+.123*position.z));
       float a=position.y*6.2831853+uTime*(.236+position.z*.6);
       float emission=smoothstep(.41,1.79,phase);
       float d=.089+position.z*.21+.061*progress+emission*.47;
       vec3 p=vec3(d*cos(a),d*sin(a)+progress*.169-.071,.096*sin(a*3.+position.z*6.));
       p.z+=.166*emission;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       gl_PointSize=screen*(.31+position.z*position.z*.75)*(1.+emission*1.73);
       weight=sin(3.14159*progress)*(.54+.42*cos(5.*a+progress*24.))*(1.-smoothstep(1.36,1.8,phase));
     }`,
      fragmentShader: `
     varying float weight;
     void main(){
       float d=length(gl_PointCoord-.5);
       float a=exp(-9.*d)+.23*(1.-smoothstep(.05,.485,d));
       gl_FragColor=vec4(1.,.722,.311,weight*a);
     }`,
    }),
  )
  dust.frustumCulled = false
  dust.renderOrder = 10
  group.add(dust)
  return (time, t, h) => {
    dust.material.uniforms.screen.value = h * 0.011
    coils.forEach((m, i) => {
      m.scale.setScalar(
        (i === 0 ? 0.327 : 0.444) * (1 + smooth(t / 0.87) * 0.239 + smooth((t - 0.84) / 1.24) * 2.85),
      )
      m.rotation.z = (i === 0 ? 1 : -1) * (time * 0.098 + t * t * 0.738)
    })
  }
}

export function ascensionToken(veil, view) {
  const frame = new T.Group(),
    root = new T.Group()
  frame.name = '升仙令'
  frame.add(root)
  const phase = U(0)
  const b = new Batch('升仙 · 令')
  makeWrit(b)
  const mat = new T.ShaderMaterial({
    uniforms: { ...veil.u, phase },
    side: T.DoubleSide,
    vertexShader: tokenVert,
    fragmentShader: tokenFrag,
  })
  b.finish({ hall: mat }, root)
  const glow = radiance(veil, frame, phase)
  veil.scene.add(frame)
  const { camera } = view,
    axis = vec()
  const drawSize = new T.Vector2()
  return (time, t, pilot, raised = 1) => {
    frame.visible = t < 2.03 && raised > 0
    if (!frame.visible) return
    phase.value = t
    camera.getWorldDirection(axis)
    const send = smooth((t - 0.82) / 0.77)
    const wave = 0.007 * sin(1.7 * time)
    frame.position.copy(camera.position).addScaledVector(axis, 0.584 + 0.047 * send)
    frame.position.y += -0.66 * (1 - raised) + 0.011 + wave + 0.038 * smooth(t / 0.67) - 0.055 * send
    frame.quaternion.copy(camera.quaternion)
    frame.scale.setScalar(1 + 0.159 * pilot.portrait)
    root.rotation.y =
      0.11 +
      0.328 * sin(time * 0.91) +
      0.088 * cos(time * 0.43) +
      PI * (smooth(t / 0.5) + smooth((t - 0.734) / 0.605))
    root.rotation.z = -0.054 + 0.052 * cos(1.421 * time) + 0.132 * sin(3.14 * t) * smooth(t / 0.47)
    root.rotation.x = 0.064 * sin(1.462 * time) - 0.081
    root.position.z = -send * 0.721
    root.scale.setScalar(0.147 * (1 + 0.172 * smooth(t / 0.65)) * (1 - smooth((t - 1.18) / 0.33)))
    root.visible = t < 1.51
    glow(time, t, view.renderer.getDrawingBufferSize(drawSize).y)
  }
}
