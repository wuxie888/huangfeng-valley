import * as T from 'three'
import { Batch, K, PI, TAU, cos, sin, clamp, mix, shade } from './mesh.js'
import { common, shadow } from '../view/shaders.js'
import { passHeight } from './pass.js'

// Original, anonymous travellers, in metre units. Feet, knees, skirt, sleeves and
// hair have different weights so a planted shoe remains still as the torso moves.
const robes = [
  [0xe4e0c5, 0x335960, 0x79a6a0],
  [0xc49948, 0x343126, 0xe4cb79],
  [0x6a7864, 0x243836, 0xc2a265],
  [0xbab2a9, 0x352d37, 0x8b4a30],
  [0x7f4a38, 0x342620, 0xcbb582],
  [0x325979, 0x161f31, 0x99bdbe],
  [0x83a396, 0x1f4345, 0xcdc693],
  [0x8f685c, 0x654143, 0xc69554],
]
const hair = 0x251a1b,
  golden = 0xd5a554,
  skin = 0xc99a78,
  soot = 0x261f1d
const groupId = { coat: 0, left: 1, right: 2, arm: 3, head: 4, lock: 5, skirt: 6, belt: 7 }
function tailor(colors, id) {
  const b = new Batch('门下弟子')
  const [silk, edge, trim] = colors
  const { coat, left, right, arm, head, lock, skirt, belt } = groupId
  function tube(id, c, profile, segments = 16, folds = 0) {
    b.grid(id, c, segments, profile.length - 1, (u, v, i, j) => {
      const a = TAU * u
      const [h, rx, rz, x = 0, z = 0, colour = c] = profile[j]
      const r = 1 + folds * (cos(7 * a + 0.3 * v) + 0.353 * sin(a * 12 - 2.21 * v)) * mix(0.21, 1, 1 - v)
      const tint = folds === 0 ? 1 : 1 + r - 1.039
      return [x + rx * r * sin(a), h, z + rz * r * cos(a), u, v, shade(colour, 0.82 * tint + 0.18 * v)]
    })
  }
  for (const side of [-1, 1]) {
    const id = side < 0 ? left : right,
      x = side * 0.091
    tube(
      id,
      soot,
      [
        [0.01, 0.047, 0.137, x, -0.05],
        [0.037, 0.058, 0.142, x, -0.053],
        [0.071, 0.053, 0.13, x, -0.052],
        [0.129, 0.052, 0.077, x, -0.01],
        [0.18, 0.064, 0.072, x],
        [0.37, 0.063, 0.068, x],
      ],
      10,
    )
    tube(
      id,
      edge,
      [
        [0.3, 0.07, 0.079, x],
        [0.43, 0.092, 0.096, x],
        [0.729, 0.095, 0.107, x],
        [0.947, 0.089, 0.095, x],
      ],
      10,
    )
    tube(
      id,
      trim,
      [
        [0.318, 0.073, 0.081, x],
        [0.338, 0.073, 0.081, x],
      ],
      10,
    )
  }
  tube(
    skirt,
    silk,
    [
      [0.113, 0.309, 0.281, 0, 0.044, edge],
      [0.14, 0.312, 0.28, 0, 0.043, trim],
      [0.164, 0.305, 0.272, 0, 0.042, edge],
      [0.197, 0.304, 0.267, 0, 0.041, silk],
      [0.336, 0.281, 0.23, 0, 0.023],
      [0.681, 0.207, 0.179, 0, 0.003],
      [0.94, 0.164, 0.124],
      [1.026, 0.153, 0.106],
    ],
    28,
    0.101,
  )
  tube(
    coat,
    silk,
    [
      [0.875, 0.191, 0.128],
      [1.048, 0.154, 0.111],
      [1.215, 0.184, 0.135],
      [1.349, 0.198, 0.119],
      [1.392, 0.209, 0.102],
      [1.441, 0.097, 0.084],
      [1.455, 0.058, 0.072],
    ],
    20,
    0.048,
  )
  for (const d of [-1, 1]) {
    const x = d * 0.203
    // Long hanging sleeves, gathered toward the front.
    tube(
      arm,
      silk,
      [
        [0.636, 0.058, 0.115, x * 1.37, -0.072, edge],
        [0.669, 0.083, 0.141, x * 1.34, -0.068, trim],
        [0.711, 0.101, 0.15, x * 1.34, -0.065, edge],
        [0.773, 0.101, 0.152, x * 1.32, -0.064],
        [0.977, 0.088, 0.124, x * 1.26, -0.056],
        [1.162, 0.098, 0.119, x * 1.19, 0.03],
        [1.302, 0.079, 0.104, x * 0.99, 0.021],
        [1.392, 0.072, 0.082, x * 0.85],
        [1.408, 0.029, 0.04, x * 0.68],
      ],
      14,
      0.07,
    )
    b.rod(arm, skin, [x * 1.15, 1, -0.17], [x * 1.085, 0.937, -0.219], 0.039, 0.032, 7, true)
    const a = [0.067 * d, 1.48, 0.021]
    b.path(
      coat,
      edge,
      [a, [0.093 * d, 1.424, -0.065], [0.045 * d, 1.288, -0.129], [-0.112 * d, 1.087, -0.101]],
      0.026,
      6,
    )
    b.path(
      coat,
      trim,
      [
        [0.077 * d, 1.488, 0.022],
        [0.106 * d, 1.427, -0.067],
        [0.059 * d, 1.289, -0.132],
        [-0.107 * d, 1.083, -0.126],
      ],
      0.009,
      4,
    )
    b.path(
      coat,
      edge,
      [
        [0, 1.379, 0.103],
        [0.16 * d, 1.339, 0.079],
        [0.233 * d, 1.265, 0.12],
      ],
      0.013,
      5,
    )
  }
  tube(
    belt,
    edge,
    [
      [0.957, 0.179, 0.141],
      [0.971, 0.18, 0.142, 0, 0, golden],
      [0.99, 0.18, 0.142],
      [1.037, 0.17, 0.129],
      [1.055, 0.17, 0.129, 0, 0, trim],
      [1.061, 0.169, 0.127],
    ],
    22,
  )
  b.box(belt, golden, 0, 1, -0.144, 0.106, 0.071, 0.024)
  b.pole(coat, skin, 0, 1.419, -0.011, 0.143, 0.07, 0.066, 10)
  // Head, high knot, hair pin, and hair over the back of the outer robe.
  tube(
    head,
    skin,
    [
      [1.471, 0.019, 0.023, 0, -0.066, 0xba8267],
      [1.48, 0.037, 0.037, 0, -0.066],
      [1.495, 0.054, 0.056, 0, -0.056],
      [1.519, 0.069, 0.084, 0, -0.034],
      [1.547, 0.077, 0.094, 0, -0.024],
      [1.572, 0.085, 0.093, 0, -0.021],
      [1.59, 0.086, 0.091, 0, -0.019],
      [1.614, 0.084, 0.092, 0, -0.019],
      [1.635, 0.083, 0.091, 0, -0.013],
      [1.662, 0.076, 0.079, 0, -0.009],
      [1.688, 0.053, 0.066, 0, -0.006],
    ],
    26,
  )
  tube(
    head,
    hair,
    [
      [1.497, 0.068, 0.082, 0, 0.043],
      [1.59, 0.099, 0.108, 0, 0.015],
      [1.624, 0.095, 0.111, 0, 0.013],
      [1.652, 0.096, 0.126, 0, 0.007],
      [1.716, 0.068, 0.101],
      [1.736, 0.04, 0.041],
    ],
    18,
  )
  tube(
    head,
    hair,
    [
      [1.703, 0.029, 0.029, 0, 0.02],
      [1.74, 0.052, 0.054, 0, 0.03],
      [1.768, 0.055, 0.049, 0, 0.031],
      [1.793, 0.017, 0.014, 0, 0.034],
      [1.794, 0, 0, 0, 0.034],
    ],
    12,
  )
  b.pole(head, golden, 0, 1.73, 0.025, 0.019, 0.055, 0.05, 12)
  b.rod(head, golden, [-0.083, 1.743, 0.032], [0.089, 1.761, 0.032], 0.007, 0.004, 6)
  for (let d of [-1, 1]) {
    // Outer brow and tied side wisps follow the moving head.
    b.path(
      head,
      hair,
      [
        [0.016 * d, 1.608, -0.111, 0.0019],
        [0.039 * d, 1.614, -0.102, 0.0039],
        [0.057 * d, 1.615, -0.092, 0.0026],
        [0.066 * d, 1.612, -0.079, 0.0003],
      ],
      0.003,
      5,
    )
    b.path(
      head,
      0x281719,
      [
        [0.014 * d, 1.647, -0.108, 0.009],
        [0.038 * d, 1.641, -0.101, 0.011],
        [0.067 * d, 1.617, -0.078, 0.011],
        [0.074 * d, 1.583, -0.063, 0.007],
        [0.078 * d, 1.517, -0.069, 0.001],
      ],
      0.005,
      7,
    )
    if (id === 0 || id === 3 || id === 6) {
      b.rod(head, golden, [d * 0.094, 1.545, -0.014], [d * 0.094, 1.503, -0.018], 0.0021, 0.0019, 6)
      b.lathe(
        head,
        0x6eada2,
        d * 0.094,
        1.478,
        -0.018,
        [
          [0, 0.002],
          [0.012, 0.008],
          [0.025, 0.003],
        ],
        7,
      )
    }
    for (let n = 0; n < 3; n++) {
      const x = d * (0.045 + 0.021 * n)
      b.path(
        lock,
        n % 2 ? 0x301f1a : 0x1b1517,
        [
          [x, 1.689, 0.082, 0.013],
          [x + d * 0.017, 1.55, 0.094, 0.012],
          [x, 1.354, 0.157, 0.014],
          [x - d * 0.036, 1.098, 0.183, 0.011],
          [x - d * 0.013, 0.908, 0.213, 0.006],
          [x - d * 0.028, 0.724 - 0.057 * n, 0.281, 0.0009],
        ],
        0.006,
        6,
      )
    }
    b.pole(head, skin, 0.085 * d, 1.535, -0.006, 0.063, 0.014, 0.012, 8)
    b.rod(head, hair, [d * 0.072, 1.66, -0.071], [d * 0.087, 1.479, -0.061], 0.014, 0.004, 6)
    tube(
      lock,
      hair,
      [
        [0.77, 0.003, 0.009, d * 0.054, 0.256],
        [0.986, 0.036, 0.014, d * 0.036, 0.186],
        [1.187, 0.041, 0.026, d * 0.046, 0.166],
        [1.426, 0.049, 0.032, d * 0.033, 0.132],
        [1.583, 0.047, 0.063, d * 0.039, 0.052],
      ],
      10,
      0.09,
    )
    b.path(
      lock,
      trim,
      [
        [0.026 * d, 1.747, 0.052],
        [0.076 * d, 1.66, 0.117],
        [0.112 * d, 1.334, 0.123],
        [0.115 * d, 1.161, 0.193],
      ],
      0.009,
      4,
    )
  }
  // Bridge and tip of the nose merge into the cheeks and brow.
  tube(
    head,
    0xddac83,
    [
      [1.545, 0.006, 0.004, 0, -0.117],
      [1.551, 0.014, 0.01, 0, -0.121],
      [1.557, 0.012, 0.014, 0, -0.122],
      [1.572, 0.009, 0.012, 0, -0.112],
      [1.608, 0.009, 0.006, 0, -0.102],
    ],
    12,
  )
  b.pole(head, 0x427665, 0, 1.756, 0.029, 0.016, 0.058, 0.055, 14)
  b.pole(head, golden, 0, 1.749, 0.029, 0.009, 0.059, 0.057, 14)
  for (let i = 0; i < 7; i++) {
    let a = (TAU * i) / 7
    b.rod(
      head,
      golden,
      [0.057 * sin(a), 1.764, 0.028 + 0.055 * cos(a)],
      [0.023 * sin(a), 1.79, 0.028 + 0.021 * cos(a)],
      0.0037,
      0.0018,
      6,
    )
  }
  // The silk waist sash hangs from the small chased jade buckle.
  b.rod(belt, 0x46776d, [0, 0.994, -0.155], [0, 0.994, -0.162], 0.026, 0.021, 12, true)
  for (let d of [-1, 1]) {
    b.path(
      belt,
      golden,
      [
        [0.083 * d, 0.982, -0.142],
        [0.132 * d, 0.893, -0.148],
        [0.16 * d, 0.899, -0.13],
      ],
      0.0032,
      5,
    )
    b.pole(skirt, 0x6b9a78, 0.123 * d, 0.838, -0.155, 0.074, 0.017, 0.023, 8)
    for (let i = 0; i < 3; i++)
      b.rod(skirt, trim, [0.123 * d, 0.846, -0.155], [(0.153 + 0.012 * i) * d, 0.683, -0.184], 0.005, 0.003, 5)
    for (let i = 0; i < 4; i++)
      b.rod(
        arm,
        skin,
        [0.217 * d + 0.012 * i, 0.951, -0.206],
        [0.219 * d + 0.011 * i, 0.911 + Math.abs(i - 1) * 0.004, -0.232],
        0.008,
        0.005,
        6,
      )
  }
  // Rush travelling hats, sung cloth caps and a tied pouch distinguish itinerants.
  if (id === 4 || id === 5) {
    const straw = id === 4 ? 0x947446 : 0x484241
    b.lathe(
      head,
      straw,
      0,
      0,
      0,
      [
        [1.678, 0.322],
        [1.719, 0.277],
        [1.812, 0.105],
        [1.859, 0.043],
        [1.874, 0.004],
      ],
      28,
    )
    b.lathe(
      head,
      edge,
      0,
      0,
      0,
      [
        [1.666, 0.324],
        [1.681, 0.324],
        [1.695, 0.307],
      ],
      28,
    )
    for (let j = 0; j < 16; j++) {
      const a = (j * TAU) / 16
      b.rod(
        head,
        shade(straw, 1.25),
        [0.031 * cos(a), 1.869, 0.031 * sin(a)],
        [0.324 * cos(a), 1.681, 0.324 * sin(a)],
        0.003,
        0.007,
        5,
      )
    }
    for (let s of [-1, 1]) b.rod(head, 0x50341c, [0.143 * s, 1.714, 0], [s * 0.042, 1.46, -0.09], 0.008, 0.006, 5)
  } else if (id === 7) {
    b.lathe(
      head,
      0x3b3028,
      0,
      0,
      0,
      [
        [1.623, 0.117],
        [1.664, 0.121],
        [1.682, 0.111],
        [1.818, 0.064],
        [1.82, 0.001],
      ],
      15,
    )
    b.lathe(
      head,
      golden,
      0,
      0,
      0,
      [
        [1.638, 0.124],
        [1.648, 0.123],
      ],
      15,
    )
  }
  b.lathe(
    belt,
    edge,
    -0.149,
    0,
    -0.116,
    [
      [0.792, 0],
      [0.819, 0.071],
      [0.903, 0.067],
      [0.952, 0.032],
      [0.965, 0.048],
    ],
    10,
  )
  b.pole(belt, golden, -0.149, 0.932, -0.116, 0.015, 0.043, 0.041, 8)
  for (let s of [-1, 1]) {
    b.rod(skirt, trim, [s * 0.038, 0.993, -0.139], [s * 0.105, 0.162, -0.229], 0.009, 0.005, 4)
    if (id === 7) b.rod(head, hair, [s * 0.03, 1.536, -0.117], [s * 0.005, 1.403, -0.109], 0.027, 0.005, 8)
  }
  let temp = new T.Group()
  b.finish({}, temp)
  return temp.children[0].geometry
}

const walkVertex = /* glsl */ `
attribute vec3 tint;
attribute float kind;
varying vec3 vNormal,vWorld,vTint,local;
flat varying float part;
uniform float uTime,offset,progress,inAir;
uniform vec2 gait,planted;
void main(){
  vec3 p=position;
  local=position;part=kind;
  float side=kind==1.?0.:kind==2.?1.:p.x>0.?1.:0.;
  float t=uTime+offset;
  float f=mod(progress-side,2.);
  float swing=clamp(f-1.,0.,1.);
  float stepZ=(f-.5-2.*smoothstep(0.,1.,swing));
  float stepH=sin(3.14159*swing);
  float leg=stepZ*gait.x;
  float footWeight=1.-smoothstep(.13,.956,p.y);
  float stride=cos(progress*3.141593);
  float drag=sin(t*1.7+2.*p.y)+.28*sin(3.03*t+p.y*7.);
  float spring=sin(progress*6.283)*.017*gait.x;
  if(kind==1.||kind==2.){
    p.z+=footWeight*leg*.55-(stepH*.049+.033)*sin(clamp(p.y/.94,0.,1.)*3.1415)*gait.x;
    p.y+=footWeight*(.172*stepH*gait.x+mix(planted.x,planted.y,side))+spring*(1.-footWeight);
  }else if(kind==6.){
    p.z+=.22*leg*footWeight+.045*drag*footWeight;
    p.x+=footWeight*(.015*drag+.027*stride*gait.x);
    p.y+=footWeight*(.107*stepH*gait.x-leg*gait.y*.63+.028*drag)+spring;
  }else{
    p.y+=spring;
    if(kind==3.) p.z-=leg*.23*(1.-smoothstep(.72,1.42,p.y))+.013*sin(t*1.73+p.x);
    if(kind==5.){
      float q=1.-smoothstep(.849,1.61,p.y);
      p.x+=q*(.107*drag+.033*stride*gait.x);p.z+=q*(.07+.071*sin(t*1.83));
    }
    p.x+=smoothstep(.93,1.56,p.y)*(.011*sin(t*.583)+stride*.018*gait.x);
  }
  if(inAir<.1){
    float pause=1.-gait.x;
    float listen=.18*sin(t*.72)+.115*sin(t*1.34);
    if(kind==4.){p.xz=mat2(cos(listen),-sin(listen),sin(listen),cos(listen))*p.xz;p.y+=.01*sin(t*1.6);}
    if(kind==3.){
      float work=smoothstep(.18,.94,sin(t*.91))*pause;
      float cuff=1.-smoothstep(.97,1.39,p.y);
      p.z-=cuff*work*.128;p.x*=1.-.21*cuff*work;
      p.y+=.113*cuff*work;
    }
  }
  if(inAir>.0) {
    float q=1.-smoothstep(.171,1.071,p.y);
    float breeze=sin(t*4.145-p.y*5.8)+.451*sin(7.*t+3.*p.y);
    if(kind==1.||kind==2.)p.z+=q*(side-.5)*.302;
    if(kind==6.){p.z+=q*(.165+.48*max(0.,p.z)+.051*breeze);p.y+=q*(.109+.501*max(0.,p.z));}
    if(kind==3.)p.z+=(1.-smoothstep(.64,1.42,p.y))*(.287+.046*breeze);
    if(kind==5.){
      float tip=1.-smoothstep(.84,1.539,p.y);
      p.z+=tip*.682;p.y+=tip*(.31+.097*breeze);
    }
    p.z-=.104*smoothstep(.31,1.78,p.y);
  }
  vWorld=(modelMatrix*vec4(p,1.)).xyz;
  vNormal=mat3(modelMatrix)*normal;
  vTint=tint;
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`

const walkFrag =
  common +
  shadow +
  /* glsl */ `
varying vec3 vNormal,vWorld,vTint,local;
flat varying float part;
uniform float offset;
uniform highp sampler3D radiance;
uniform vec3 lampOrigin,lampExtent;
void main(){
  vec3 n=normalize(vNormal);
  vec3 v=normalize(cameraPosition-vWorld);
  if(dot(n,v)<0.)n*=-1.;
  float f=smoothstep(18.,85.,vWorld.z);
  vec3 L=normalize(mix(uKey,uBounce,f));
  vec3 proj=(pathProj*vec4(vWorld+n*.035+uBounce*.043,1.)).xyz*.5+.5;
  float vis=mix(shadows(vWorld,n,dot(n,uKey)),pcf(pathDepth,proj,pathTexel),f);
  vec3 col=vTint*(vec3(.46,.53,.597)*(.93+n.y*.22)+vec3(1.,.81,.597)*sat(dot(L,n))*vis);
  col+=vec3(.12,.1,.086)*pow(1.-sat(dot(v,n)),3.)*vis;
  float reflected=texture(radiance,(vWorld+n*.36-lampOrigin)/lampExtent).r;
  col=col*daylight()+(.15+.58*uNight+.29*uDusk+.129*step(152.,vWorld.x))*reflected*vec3(1.,.529,.233)*(.146+vTint);
  // Fine silk weave, an embroidered double meander at the cuffs and hem,
  // warm bounced light on skin and a short blink between glances.
  if(distance(cameraPosition,vWorld)<36.){
    vec3 p=local;
    float turn=atan(p.x,p.z);
    vec2 weave=vec2(turn,p.y);
    if(part==3.||part==6.||part==0.||part==7.){
      float edge=part==6.?p.y-.224:part==3.?p.y-.763:part==7.?p.y-1.006:p.y-1.124;
      float silk=n2(weave*vec2(211.,891.));
      float flow=ridge(weave*vec2(22.,1.54));
      col*=.813+.158*silk+.229*flow;
      float stitch=abs(sin(turn*29.))+abs(sin(turn*14.5));
      float thread=1.-smoothstep(.001,.005,abs(abs(edge)-.016*stitch));
      thread+=.73*(1.-smoothstep(.0011,.004,abs(abs(edge)-.039)));
      float lateral=part==0.?smoothstep(.135,.192,abs(p.x)):1.;
      col=mix(col,daylight()*vec3(.749,.562,.272)*(.719+.232*silk+.248*vis),.706*lateral*thread);
      col+=vec3(.104,.095,.068)*pow(1.-sat(dot(v,n)),3.)*(.39+.61*flow);
    }
    if((part==5.||part==4.)&&vTint.r<.27){
      float strand=n2(weave*vec2(310.,7.75))*.7+.3*n2(weave*vec2(89.,.64));
      float sheen=pow(sat(dot(n,normalize(v+vec3(.36,.779,.11)))),9.);
      col*=.64+.781*strand;
      col+=vec3(.149,.151,.164)*sheen*(.42+strand);
    }
    if(part==4. && p.z<-.056 && vTint.r>.39 && p.y<1.66){
       vec2 r=vec2(abs(p.x),p.y);
       float cheek=exp(-sq((r.x-.051)*43.)-sq((r.y-1.558)*89.));
       float shade=smoothstep(1.49,1.594,r.y)*(1.-.391*smoothstep(1.605,1.644,r.y));
       col+=vec3(.145,.079,.058)*(.32+.767*shade)+vec3(.043,-.016,.003)*cheek;
       float brow=smoothstep(1.621,1.659,p.y);
       col*=1.-.52*brow;
       vec2 eye=(r-vec2(.036,1.586))*vec2(51.,161.);
       eye.y-=.261*eye.x;
       float blink=smoothstep(.98,.999,sin((uTime+offset)*1.416));
       float span=.844-sq(eye.x)*.976;
       float opening=span*(1.-.974*blink);
       float shadeEye=sat(1.-smoothstep(.22,1.34,length(vec2(eye.x*.86,eye.y*.509))));
       col*=1.-.29*shadeEye;
       if(span>-.38){
         float line=abs(eye.y-opening*.938);
         float inside=1.-smoothstep(-.146,.152,abs(eye.y)-opening);
         float iris=length(eye*vec2(2.66,.78));
         vec3 hue=mix(vec3(.092,.042,.035),vec3(.73,.635,.561),smoothstep(.744,1.02,iris));
         hue+=.541*(1.-smoothstep(.012,.217,length((eye-vec2(-.084,.226))*vec2(2.6,.823))));
         col=mix(col,hue,inside);
         col=mix(col,vec3(.067,.038,.034),1.-smoothstep(.081,.49,line));
       }
       if(p.z<-.11){
         float lip=abs(p.y-1.5223-.0008*cos(r.x*279.));
         float edge=1.-smoothstep(.014,.023,r.x);
         col=mix(col,vec3(.542,.207,.169),edge*(1.-smoothstep(.001,.005,lip)));
         col*=1.-.4*edge*(1.-smoothstep(.0001,.001,lip));
       }
    }
  }
  gl_FragColor=vec4(atmosphere(col,vWorld),1.);
}`

// Share the placements with the route checks. Leave the central aisle clear.
export const restingVisitors = [
  ...[-1, 1].flatMap((s) => [
    [7.49 * s, -2.395, 121.52, PI + s * 0.31, 1],
    [4.18 * s, -2.395, 41.62, PI + s * 0.64, 2, 0.976],
    [68 + 7.61 * s, 18.02, -145.6, PI + s * 0.46, 1, 0.98],
  ]),
  [-3.48, -2.394, 59.54, 0.75, 3, 0.94],
  [-4.15, -2.394, 60.39, -2.4, 0, 1.02],
  [2.62, -2.393, 77.26, -2.05, 1],
  [3.71, -2.393, 77.83, 1.13, 2, 0.929],
  [71.14, 11.52, -126.3, -0.163, 0],
  [-106.4, -12.45, -35.32, -PI * 0.38, 1],
  [-39.8, 3.018, -116.8, 1.3, 0, 1.01],
  [-34.56, 3.463, -123.651, 3.61, 2, 0.984],
  [-39.43, 3.463, -128.31, -0.715, 1, 0.958],
  [-37, 3.461, -134.67, 3.14, 6, 1.04],
  [168.631, 4.086, -33.474, PI - 0.25, 6, 1.064],
  [162.25, 4.086, -28.01, 1.17, 2, 0.973],
  [171.29, 4.086, -26.27, -1.4, 6, 0.993],
  [-124.612, 9.114, -154, PI + 0.309, 4, 1.014],
  [-115.388, 9.114, -154, PI - 0.309, 4, 0.986],
]

export function disciples(view) {
  const garments = wardrobe(),
    people = []
  const contact = new T.PlaneGeometry(1, 1)
  const shadeMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    vertexShader: `varying vec2 coord;void main(){coord=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 coord;void main(){gl_FragColor=vec4(.052,.029,.008,.69*pow(1.-min(length(coord)*2.,1.),1.39));}`,
  })
  function add(x, y, z, angle, robe, height = 1, walking = null) {
    const gait = { value: new T.Vector2() }
    const progress = { value: 0 },
      planted = { value: new T.Vector2() }
    const material = new T.ShaderMaterial({
      vertexShader: walkVertex,
      fragmentShader: walkFrag,
      side: T.DoubleSide,
      uniforms: {
        ...view.u,
        gait,
        progress,
        planted,
        inAir: { value: 0 },
        offset: { value: Math.abs(x + z) },
      },
    })
    const person = new T.Mesh(garments[robe], material)
    person.position.set(x, y, z)
    person.rotation.y = angle
    person.scale.setScalar(height)
    person.layers.enable(1)
    const shadow = new T.Mesh(contact, shadeMat)
    shadow.rotation.x = -PI * 0.5
    shadow.position.set(x, y + 0.016, z)
    shadow.scale.set(0.981, 0.82, 1)
    shadow.renderOrder = 5
    view.scene.add(person, shadow)
    people.push({ person, shadow, gait, progress, walking, planted })
  }
  for (const location of restingVisitors) add(...location)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = -24 - i * 10.54
      add(285 + 9.02 * s, -38.92, z, s * PI * 0.5, i === 1 ? 7 : 4 + ((i + 3) % 4), 0.934 + i * 0.011)
      if (i % 3 === 0 || (s < 0 && i === 1)) add(285 + s * 6.9, -38.92, z + 0.39, -s * 1.84, 2 + (i % 5), 0.967)
      if (i % 3 === 2) add(285 + s * 4.1, -39.196, z + 0.61, -s * 1.51, 5, 0.982)
    }
    for (let i = 0; i < 5; i++) {
      const z = -109.63 - i * 5.34 + (s > 0 ? 0.8 : 0)
      add(285 + s * (i % 2 ? 5.55 : 5.2), -39.19, z, s * 1.53, 4 + (i % 4), 0.92 + 0.03 * (i % 3))
      if (i % 2 === 1 || s > 0) add(285 + s * 3.26, -39.196, z + 0.44, -s * 1.72, (i + 1) % 7, 1)
    }
  }
  for (let j = 0; j < 15; j++)
    add(285, -39.195, -87, 0, (j * 3 + 1) % 7, 0.935 + (j % 6) * 0.021, {
      line: true,
      start: j * 15.47,
      r: j % 3 === 0 ? 2.35 : j % 3 === 1 ? 1.42 : 0.58,
    })
  // Three pairs pace the landing and the stairs on a racetrack. Phase is in steps.
  for (const [i, d] of [9.8, 7.73, 69.5, 68.21, 128.31, 127.1].entries())
    add(0, 0, 0, 0, [0, 1, 1, 2, 3, 0][i], 1, { start: d, r: i % 2 === 0 ? 4.51 : 5.56 })
  return (time) => {
    for (const { person, shadow, gait, progress, walking, planted } of people) {
      if (walking?.line) {
        const { start, r } = walking
        const half = 108,
          gap = PI * r
        let q = (time * 0.855 + start) % (2 * (half + gap))
        const s = q > half + gap ? -1 : 1
        if (s < 0) q -= half + gap
        const u = (Math.max(0, q - half) / gap) * PI
        const x = 285 - s * r * cos(u)
        const z = -72 + s * (half * 0.5 - Math.min(half, q) - r * sin(u))
        person.position.set(x, -39.195, z)
        person.rotation.y = (s > 0 ? 0 : PI) - u
        progress.value = (time * 0.855 + start) / 0.55
        gait.value.set(1, 0)
        shadow.position.set(x, -39.181, z)
      } else if (walking) {
        const { start, r } = walking
        const t = time * 1.493 + start
        const step = (t + 32) % 184
        const forward = step < 92
        const p = forward ? step : step - 92
        let z = forward ? 156.1 - 0.55 * p : 117.6 + 0.55 * p
        let x = forward ? -r : r
        let yaw = forward ? 0 : PI
        if (p > 70) {
          const u = (p - 70) / 22
          const a = PI * u
          yaw += a
          x *= cos(a)
          z += r * sin(a) * (forward ? -1 : 1)
          yaw -= 2 * a
        }
        const tread = (z) => -2.4 - 0.165 * clamp(Math.ceil((z - 124.2) / 0.55), 0, 24)
        const y = passHeight(z + 0.275)
        // The planted foot stays at the centre of its own tread until heel lift.
        for (let side = 0; side < 2; side++) {
          const phase = (t - side + 2) % 2
          const s = clamp(phase - 1)
          const step = forward ? 0.55 : -0.55
          const start = z + (phase - 0.5) * step
          const height = mix(tread(start), tread(start - 2 * step), s * s * (3 - 2 * s))
          planted.value.setComponent(side, height - y)
        }
        person.position.set(x, y, z)
        person.rotation.y = yaw
        progress.value = t
        const stair = clamp((z - 124.05) * 2) * clamp((137.45 - z) * 2)
        gait.value.set(1, (forward ? 1 : -1) * stair * 0.165)
        shadow.position.set(x, tread(z) + 0.023, z)
        shadow.scale.y = 0.79 - stair * 0.257
      }
      const dist = person.position.distanceToSquared(view.camera.position)
      person.visible = dist < (person.position.x > 254 ? 152 : 214) ** 2 && dist > 0.324
      shadow.visible = person.visible
    }
  }
}

let costumes
function wardrobe() {
  return (costumes ??= robes.map(tailor))
}
export function traveller(view, i, inAir = 0) {
  const uniform = (value) => ({ value })
  const body = new T.Group()
  const silk = new T.Mesh(
    wardrobe()[i % wardrobe().length],
    new T.ShaderMaterial({
      uniforms: {
        ...view.u,
        gait: uniform(new T.Vector2()),
        progress: uniform(0),
        planted: uniform(new T.Vector2()),
        offset: uniform(i * 1.09),
        inAir: uniform(inAir),
      },
      vertexShader: walkVertex,
      fragmentShader: walkFrag,
      side: T.DoubleSide,
    }),
  )
  silk.rotation.y = 0.39
  silk.position.y = 0.039 * inAir
  body.add(silk)
  return body
}
export function rider(view, i) {
  const body = traveller(view, i, 1)
  const b = new Batch('御叶')
  // Film-thin curved blades with a raised midrib and branching veins. The
  // points are swept upward, leaving a level foothold in the middle.
  const green = i % 2 === 0 ? 0x198779 : 0x417959
  const edge = i % 2 === 0 ? 0x85ffdf : 0xf8d67c
  function leaf(t, u) {
    const a = Math.sin(PI * t)
    const w = 0.423 * Math.max(0, a) ** 0.784 * (1 + 0.071 * t)
    const y = 0.253 * (1 - a) ** 2.61 + 0.109 * u * u * a - 0.037 * a
    return [u * w, y, t * 3.138 - 1.62]
  }
  for (const s of [-1, 1]) {
    b.grid(K.enamel, green, 26, 7, (v, u) => leaf(v, u * s))
    b.path(
      K.glow,
      edge,
      Array.from({ length: 27 }, (_, j) => leaf(j / 26, s)),
      0.014,
      5,
    )
    for (let j = 0; j < 9; j++) {
      const f = 0.128 + j * 0.086
      b.path(
        K.gold,
        0xe2bb6e,
        Array.from({ length: 7 }, (_, k) => {
          const p = leaf(f - 0.114 * (k / 6) ** 1.42, (k / 6) * s)
          p[1] += 0.005
          return p
        }),
        0.009,
        4,
      )
    }
  }
  b.path(
    K.gold,
    0xf3cf68,
    Array.from({ length: 22 }, (_, j) => leaf(j / 21, 0)),
    0.04,
    6,
  )
  b.rod(K.gold, 0xbb9531, leaf(0.83, 0), [0, 0.31, 1.856], 0.04, 0.012, 6, true)
  b.rod(K.glow, edge, leaf(0.07, 0), [0, 0.36, -1.931], 0.051, 0.001, 6, true)
  b.finish(view.materials, body)
  body.layers.enable(1)
  body.traverse((c) => c.layers.enable(1))
  return body
}
