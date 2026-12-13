import * as T from 'three'
import { common } from '../view/shaders.js'
import { random, TAU } from './mesh.js'

// Vapour emerges at the ends of the wicks. The breeze only catches the curls
// after they have risen clear of the bronze rim.
export function incense(view) {
  const points = view.land.userData.scent
  if (!points?.length) return
  const geo = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1))
  const origins = [],
    seeds = [],
    r = random(82154)
  for (const [x, y, z, s] of points) {
    const count = view.mobile ? 42 : 78
    for (let j = 0; j < count; j++) {
      let branch = (j % 3) - 1
      origins.push(x + s * 0.293 * branch, y, z, s)
      seeds.push(j / count, r(0.081, 0.15), r(0, TAU), branch)
    }
  }
  geo.setAttribute('origin', new T.InstancedBufferAttribute(new Float32Array(origins), 4))
  geo.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
  geo.instanceCount = origins.length / 4
  const wisps = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { ...view.u, amount: { value: view.mobile ? 0.31 : 0.204 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader: `uniform float uTime;
    attribute vec4 origin,seed;varying vec2 st;varying float strength,age;
    void main(){
      st=uv;
      float t=fract(seed.x+uTime*seed.y);
      age=t;
      float phase=uTime*1.12-t*8.3+origin.x;
      vec3 p=origin.xyz;
      float r=origin.w;
      p.y+=r*4.28*t;
      p.x+=r*t*(1.44*t+.396*sin(phase+seed.w*.41)+.19*cos(seed.z));
      p.z+=r*t*(.248*cos(phase*1.82)+.141*sin(seed.z));
      vec4 q=viewMatrix*vec4(p,1.);
      q.xy+=position.xy*r*(.217+t*(1.88+t*1.03));
      gl_Position=projectionMatrix*q;
      strength=(1.-smoothstep(.328,1.,t))*smoothstep(.0,.113,t)*(1.-smoothstep(61.,122.,-q.z));
    }`,
      fragmentShader:
        common +
        `
    varying vec2 st;varying float strength,age;uniform float amount;
    void main(){
      float cloud=ridge(st*4.1+age*vec2(-2.11,-7.27)+uTime*.13);
      float f=1.-smoothstep(.05,.49,length((st-.5)*vec2(1.32,1.))+.15*(.5-cloud));
      vec3 vapour=palette(vec3(.833,.863,.88),vec3(.934,.777,.671),vec3(.394,.534,.578));
      gl_FragColor=vec4(vapour,strength*f*amount*(.43+cloud));
    }`,
    }),
  )
  wisps.renderOrder = 8
  wisps.frustumCulled = false
  view.scene.add(wisps)
}
