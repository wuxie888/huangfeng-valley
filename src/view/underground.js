import * as T from 'three'
import { vec, clamp } from '../world/mesh.js'
import { vertex, common } from './shaders.js'

const frag =
  common +
  `
varying vec3 vWorld,vColor,vNormal;
varying vec2 vUv;
flat varying float vKind;
uniform float heat,tide;
uniform sampler2D stoneTex,coursingTex,coursingNorm,marbleTex,marbleNorm,sandTex,sandNorm,
  polychromeTex,boardTex,flagstoneTex,art36166Tex,art41488Tex;
uniform highp sampler3D underlight;
uniform vec3 bottom,extent;
uniform sampler2D doors;
#ifndef POOL_REFLECTION
uniform sampler2D reflection;
uniform mat4 projected;
uniform float strength;
#endif
vec3 triplanar(sampler2D tex, vec3 p,vec3 w){
 return texture2D(tex,p.xz).rgb*w.y + texture2D(tex,p.xy).rgb*w.z+texture2D(tex,p.zy).rgb*w.x;
}
void main(){
 float k=vKind;
 vec3 p=vWorld;
#ifdef POOL_REFLECTION
 if(k==54.||p.y < -211.693) discard;
#endif
 vec3 here=p+vec3(0.,212.,82.);
 vec3 n=normalize(vNormal);
 vec3 look=normalize(cameraPosition-p);
 if(dot(n,look)<0.)n=-n;
 vec2 st=abs(n.y)>.71?p.xz:(abs(n.x)>abs(n.z)?p.zy:p.xy);
 float D=length(p-cameraPosition);
 vec3 base=vColor;
 float emission=.0,spec=.034;
 float gold=0.;
 if(k==56.||k==57.){
    vec2 axis=mod(vUv*vec2(12.,7.),1.);
    float marbled=ridge(st*vec2(5.4,3.41))+.16*n2(st*43.);
    float dust=ridge(p.xz*11.8+p.y);
    float faint=texture2D(stoneTex,st*.74).g;
    vec3 metal=mix(vec3(.143,.114,.068),vec3(.241,.404,.312),smoothstep(.257,.81,marbled));
    base=metal*(.67+.51*dust)*(.69+.89*faint);
    vec3 relief=texture2D(polychromeTex,vec2(fract(vUv.x*6.),fract(vUv.y*4.31))).rgb;
    base+=relief*relief*vec3(.214,.139,.047);
    if(k==57.){
       float t=fract(vUv.x*18.);
       if(vUv.y>.327&&vUv.y<.718&&abs(t-.5)+abs(vUv.y-.516)*1.76 <.295)discard;
    }
    spec=.34+.36*dust;gold=.24;
 }else
 if(k==51.||k==53.||k==20.||k==23.||k==24.){
    vec3 w=pow(abs(n),vec3(4.2));w/=dot(w,vec3(1.));
    vec3 scale=k==53.?vec3(.753,.224,.753):vec3(.129,.094,.129);
    vec3 rock=triplanar(marbleTex,p*scale,w);
    vec3 moss=triplanar(marbleTex,p*scale*3.18,w);
    vec3 normal=triplanar(marbleNorm,p*scale,w)*2.-vec3(1.,1.,2.);
    float tone=dot(.79*rock+.21*moss,vec3(.26,.561,.179));
    base*=k==53.?vec3(.56+.86*tone)*vec3(1.,.968,.946):vec3(.42,.485,.581)*(.21+1.285*tone);
    n=normalize(n+vec3(normal.x,normal.y,normal.x*.74)*.968);
    spec=k==53.?.547:.323;
    float bands=ridge(p.xz*vec2(1.51,1.29)+vec2(.1*p.y,-.03*p.y));
    base*=.749+.448*bands;
 }else if(k==50.){
    vec2 uv=here.xz*.192;
    float grain=texture2D(sandTex,uv).g;
    float macro=ridge(here.xz*.229);
    float r=length(here.xz);
    float ripple=sin(16.*r+.47*macro+1.66*sin(.245*p.x+p.z*.349));
    vec2 sand=texture2D(sandNorm,uv).xy*2.-1.;
    n=normalize(n+vec3(sand.x,.0,sand.y)*.571+vec3(.07,0.,.13)*ripple);
    base=vec3(.827,.798,.725)*(.57+.689*grain+.034*ripple+.092*macro);
    float line=abs(fract(r*.091)-.044);
    base*=1.-.163*(1.-smoothstep(.0,.006,line));
    base*=1.-.323*smoothstep(29.,36.,r);
    spec=.181;
 }else if(k==52.){
    float glimmer=.5+.5*sin(uTime*1.343+p.x*1.4+p.y*1.69);
    float l=pow(sat(1.-dot(n,look)),3.);
    float strand=n2(here.xz*8.+vec2(here.y*.53,0.));
    float bloom=smoothstep(.679,1.054,l+.311*strand);
    base*=.82+.33*n.y+.175*glimmer+.13*strand;
    base+=vec3(.571,.517,.457)*(bloom+.185*glimmer);
    spec=.9;emission=.984;
 }else if(k==48.){
    base*=texture2D(coursingTex,st*.24).rgb*1.537;
    vec2 detail=texture2D(coursingNorm,st*.24).xy*2.-1.;
    n=normalize(n+vec3(detail.x,detail.y,detail.x)*.936);
 }else if(k==2.||k==1.){
    float m=texture2D(stoneTex,st*.277).r;
    base*=k==2.?texture2D(flagstoneTex,st*.216).rgb*1.474:vec3(.405+1.07*m);
    spec=.218;
 }else if(k==5.||k==12.||k==4.){
    float grit=n2(st*vec2(31.,12.))* .28+n2(st*vec2(14.,.585))*.344+ridge(st*1.28)*.38;
    base*=.511+.921*grit;
    if(k==5.){gold=.431;emission=.131;base*=.856;}
    spec=k==5.?.82:k==12.?.47:.079;
 }else if(k==11.){
    base=texture2D(boardTex,vec2((vUv.x+floor(vUv.y*.125))/3.,fract(vUv.y*.125))).rgb;
    emission=.49+.37*base.r;
 }else if(k==7.){
    emission=1.;
    base+=vec3(.195,.136,.068)*sin(vUv.x*3.14);
 }else if(k==55.){
    base=texture2D(doors,vUv).rgb;emission=.624;
 }else if(k==43.||k==44.){
    base=k==44.?texture2D(art41488Tex,vUv).rgb:texture2D(art36166Tex,vUv).rgb;
    emission=.22;
 }else if(k==17.||k==8.){
    base*=texture2D(polychromeTex,vUv).rgb*1.48;
    spec=.38;emission=.231;
 }else if(k==58.||k==59.){
    float a=vUv.y;
    float rim=abs(vUv.x*2.-1.);
    float vein=cos(41.*rim+3.25*a-.97*sin(7.*a));
    float band=pow(.5+.5*vein,8.)*.084;
    float tip=smoothstep(.638,1.,a);
    float silk=.473+.384*a+.117*dot(n,normalize(vec3(.57,1.,.463)));
    base*=silk+.087*rim-band;
    base=mix(base,vec3(1.,.657,.711),.43*tip+.061*pow(rim,5.));
    base+=vec3(.52,.281,.052)*tide*(1.-smoothstep(0.,.624,a));
    emission=.406+.071*tide+.131*a;
    spec=.189;
 }else if(k==61.){
    base*=.33+.58*vUv.y;
    spec=.161;emission=.326;
 }else if(k==60.){
    float axis=.5+.5*sin(vUv.x*85.+vUv.y*.92);
    base*=.627+.152*pow(axis,6.)+.166*vUv.y;
    spec=.273;
    emission=.221;
 }else if(k==54.){
    vec2 at=vec2(.23,-.66)*uTime;
    float w=ridge(p.xz*vec2(2.8,5.7)+at);
    float f=ridge(p.xz*vec2(.5,1.67)-at);
    base=mix(vec3(.004,.119,.156),vec3(.117,.52,.471),w*f);
    n=normalize(vec3(.217*(w-.5),1.,.227*(f-.5)));
    float radius=length(p.xz-vec2(49.623,-53.35));
    float ripple=sin(12.41*radius-uTime*4.239+.42*w+.81*f);
    float ripple2=sin(4.87*radius-uTime*3.215-.68*w);
    base+=vec3(.064,.313,.323)*tide*pow(max(0.,ripple*ripple2),4.);
    base+=vec3(.013,.118,.147)*(1.-smoothstep(.612,5.47,radius));
    n=normalize(n+vec3(.075*ripple,0.,.058*ripple2));
    base*=.51+.49*smoothstep(.13,2.5,radius);
    emission=.529;spec=.76;
 }
 vec3 q=(p-bottom)/extent;
 vec3 light=texture(underlight,q).rgb;
 vec3 pool=texture(underlight,q+n*vec3(.018,.073,.018)).rgb;
 float ring=length(here.xz);
 float hall=1.-smoothstep(32.,43.,ring);
 float beam=exp(-.00084*ring*ring)*(.74+.23*ridge(here.xz*.162+uTime*.035));
 float head=sat(.41+.532*n.y);
 float pulse=.884+.077*sin(2.*uTime+p.x)+.039*sin(4.52*uTime-p.z*.381);
 vec3 glow=mix(light,pool,.364);
 vec3 fire=vec3(.907,.476,.188);
 vec3 redLight=vec3(1.21,.231,.25);
 vec3 cool=vec3(.24,.583,.743);
 vec3 orb=vec3(.43,.73,.841);
 vec3 brew=p-vec3(0.,-210.4,-137.);
 float cook=(.142+heat*.61)*pulse/(1.+dot(brew,brew)*.095);
 vec3 hue=vec3(.073,.127,.164)+(.121+head*.371)*beam*orb;
 hue+=fire*(glow.r*1.14*pulse+cook)+redLight*(.93+.09*sin(uTime+p.z))*glow.g*.82+cool*glow.b*1.26;
 vec3 key=normalize(vec3(-.12,.853,-.42));
 float fres=pow(sat(1.-dot(n,look)),3.);
 float shine=pow(sat(dot(n,normalize(key+look))),37.);
 float rear=pow(sat(dot(n,normalize(vec3(.29,.37,.84)+look))),16.);
 float contact=1.-.333*(1.-smoothstep(.0,.73,here.y))*smoothstep(.08,.481,1.-abs(n.y));
 vec3 col=base*hue*(.546+.268*head+.34*sat(dot(n,key)))*contact;
 if(k==50.){
   float pale=.31+beam*.49;
   float shadows=.37+.63*(1.-smoothstep(22.,36.,ring));
   col+=base*shadows*pale*vec3(.733,.627,.567);

 }
 if((k==23.||k==51.||k==53.) && p.x>36.) {
   vec3 sp=vec3(p.x-49.623,here.y-.299,p.z+53.35);
   float wet=(1.-smoothstep(.24,3.3,sp.y))*(1.-smoothstep(5.1,9.,length(sp.xz)));
   vec2 q=sp.xz*2.32+sp.y*vec2(.58,.35);
   float a=ridge(q+vec2(uTime*.32,0.));
   float b=ridge(q*1.42+vec2(a*2.21,uTime*.41));
   float vein=1.-smoothstep(.009,.073,abs(b*.72+a*.28-.522));
   col+=vec3(.032,.213,.219)*wet*(.21+vein)*(.5+.48*tide);
 }
 col+=spec*(shine*orb+(.391*fres+.523*rear)*hue);
 col+=fire*gold*(rear*.456+fres*.18);
 col=mix(col,base*(1.24+glow.r*.314),emission);
 col+=pow(glow.g,2.)*vec3(.387,.047,.081)+pow(glow.r,2.)*fire*.097;
#ifndef POOL_REFLECTION
 if(k==54. && strength>.0){
   vec4 uv=projected*vec4(p,1.);
   vec2 pos=uv.xy/uv.w*.5+.5;
   float edge=smoothstep(.0,.039,min(min(pos.x,pos.y),min(1.-pos.x,1.-pos.y)));
   vec2 warp=n.xz*vec2(.057,.093);
   vec3 image=texture2D(reflection,clamp(pos+warp,0.,1.)).rgb;
   float surface=.239+.493*fres+.115*image.r;
   col=mix(col,image*vec3(.79,.98,1.12),strength*edge*surface);
 }
#endif
 float mist=(1.-exp(-D*.0236))*(.891+.09*ridge(here.xz*.18+uTime*.063));
 col=mix(col,vec3(.109,.212,.27)+glow.g*redLight*.151,mist*.481);
 gl_FragColor=vec4(col,1.);
}`
const U = (value) => ({ value })
function glyphs() {
  const map = document.createElement('canvas')
  map.width = 1024
  map.height = 512
  const g = map.getContext('2d')
  g.fillStyle = '#1c3235'
  g.fillRect(0, 0, 1024, 512)
  for (let j = 0; j < 2; j++) {
    const x = 512 * j
    for (const d of [14, 22, 29, 47]) {
      g.strokeStyle = '#a88447'
      g.lineWidth = d === 22 ? 7 : 3
      g.strokeRect(x + d, d, 512 - d * 2, 512 - d * 2)
    }
    g.fillStyle = '#ffcc7d'
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.shadowColor = '#dd6318'
    g.shadowBlur = 32
    g.font = '378px MaShan'
    g.fillText(j ? '器' : '丹', x + 256, 255)
    g.shadowBlur = 0
  }
  return new T.CanvasTexture(map)
}

// Three channels keep amber lamps, rose crystals and the cool light from
// the limestone distinct. The field only surrounds the underground vaults.
export function underworldMaterial(view, lights) {
  const bottom = vec(-73, -214, -155),
    extent = vec(146, 24, 124)
  const nx = view.mobile ? 100 : 168,
    ny = 32,
    nz = view.mobile ? 88 : 144
  const volume = new Uint8Array(nx * ny * nz * 4)
  for (const [x, y, z, r = 1, c = 0] of lights) {
    const sx = (x - bottom.x) / extent.x,
      sy = (y - bottom.y) / extent.y,
      sz = (z - bottom.z) / extent.z
    const radius = 2.91 + 3.26 * r
    const a = (v, R, n) => [
      Math.max(0, Math.floor(n * (v - radius / R))),
      Math.min(n, Math.ceil(n * (v + radius / R))),
    ]
    const [x0, x1] = a(sx, extent.x, nx),
      [y0, y1] = a(sy, extent.y, ny),
      [z0, z1] = a(sz, extent.z, nz)
    for (let k = z0; k < z1; k++)
      for (let j = y0; j < y1; j++)
        for (let i = x0; i < x1; i++) {
          const d2 =
            (((i + 0.5) / nx - sx) * extent.x) ** 2 +
            (((j + 0.5) / ny - sy) * extent.y) ** 2 +
            (((k + 0.5) / nz - sz) * extent.z) ** 2
          let v = d2 / (radius * radius)
          if (v > 1) continue
          let h = (i + j * nx + k * nx * ny) * 4 + c
          const g = clamp(1 - v)
          volume[h] = Math.min(255, Math.round(volume[h] + (230 * g * g) / (1 + v * 5.71)))
        }
  }
  const texture = new T.Data3DTexture(volume, nx, ny, nz)
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return new T.ShaderMaterial({
    defines: { SPRING: 1 },
    vertexShader: vertex,
    fragmentShader: frag,
    side: T.DoubleSide,
    uniforms: {
      ...view.u,
      ...view.mirror,
      doors: U(glyphs()),
      underlight: U(texture),
      bottom: U(bottom),
      extent: U(extent),
      heat: U(0),
      tide: U(0),
    },
  })
}
