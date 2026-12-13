import { skyline,passageCloud } from './approach.js'
// Lighting is art-directed in display space; all surface maps are sampled as untagged RGB.
export const common = /* glsl */ `
uniform float uTime, uDusk, uNight, uSeal,below;
uniform vec3 uSun, uKey,uBounce;
uniform sampler2D noiseTex;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float n2(vec2 p){return texture2D(noiseTex,p*(1./256.)).r;}
float ridge(vec2 p){return n2(p)*.53+n2(p*2.15+23.1)*.28+n2(p*4.33)*.13+n2(p*9.45)*.06;}
vec3 palette(vec3 day,vec3 dusk,vec3 night){
  return mix(mix(day,dusk,uDusk),night,uNight);
}
vec3 daylight(){
  return palette(vec3(1.04,1.,.94), vec3(1.,.68,.46),vec3(.34,.47,.61));
}
vec3 horizon(vec3 d) {
  float q=max(0., dot(d,uSun));
  vec3 sky=palette(vec3(.57,.727,.838), vec3(.92,.59,.44),vec3(.105,.205,.282));
  vec3 light=palette(vec3(1.,.86,.675),vec3(1.15,.81,.48),vec3(.38,.52,.64));
  return mix(sky,light,sq(q)*sq(q)) + max(0.,-d.y)*.065;
}
vec3 atmosphere(vec3 rgb,vec3 world){
  vec3 ray=world-cameraPosition;
  float distance=length(ray);
  vec3 d=ray/max(distance,.001);
  float scatter=pow(max(0.,dot(d,uSun)),6.);
  float depth=distance*(.00124+scatter*.00103);
  float low=1.-smoothstep(-47.,32.,world.y);
  depth+=low*(1.-exp(-distance*.007))*.25;
  depth+=smoothstep(225.,1010.,distance)*1.67;
  vec3 tint=horizon(d);
  float gorge=smoothstep(21.,82.,cameraPosition.z)*(1.-smoothstep(177.,241.,cameraPosition.z));
  gorge*=(1.-smoothstep(11.,52.,cameraPosition.y))*(1.-smoothstep(25.,80.,abs(cameraPosition.x)));
  float falloff=gorge*smoothstep(17.,152.,distance);
  depth+=falloff*.355;
  tint=mix(tint,palette(vec3(.629,.746,.805),vec3(.88,.55,.406),vec3(.136,.224,.346)),falloff*.86);
  float opacity=1.-exp(-depth);
  vec3 col=mix(rgb,tint,opacity);
  col+=vec3(.98,.7,.3)*scatter*min(.065,depth*.32)*(1.-uNight);
  // Near-ground veil of the guardian formation, only visible on the approach
  float gate=smoothstep(8.3,12.,cameraPosition.z)*(1.-smoothstep(21.,36.,cameraPosition.z));
  float veil=uSeal*gate*smoothstep(7.,21.,distance)*(1.-smoothstep(6.,14.,world.z));
  col=mix(col,palette(vec3(.89,.899,.84),vec3(1.,.7,.45),vec3(.2,.33,.43)),veil*.93);
  return col;
}
`

export const vertex = /* glsl */ `
attribute vec3 tint;
attribute float kind;
varying vec3 vWorld,vNormal,vColor;
#ifdef BARGE
varying vec3 vObject,vObjNormal;
#endif
varying vec2 vUv;
flat varying float vKind;
uniform float uTime;
#ifdef SPRING
uniform float tide;
#endif
void main() {
  vKind=kind; vUv=uv; vColor=tint;
#ifdef BARGE
  vObject=position;
  vObjNormal=normal;
#endif
  vec3 p=position;
#ifdef SLOPE
  if(kind==46.){
    float v=1.-uv.y;
    float w=uTime*2.61-v*4.55+.55*p.x+p.z;
    p.x+=v*v*(.2*sin(w)+.153*cos(uv.x*3.+w));
    p.z+=v*v*(.24+.105*sin(w*1.72)+.028*cos(uv.x*8.72+w*1.21));
    p.y+=v*v*.065*(1.+sin(w));
  }
#endif
#ifdef HALL
  if(kind==18.){
    float s=1.-uv.y,t=uTime*2.11+.27*p.x+.81*p.z-3.9*s;
    p.x+=s*s*(.231*sin(t)+.15*cos(t*1.84));
    p.z+=s*s*(.421+.267*cos(t)+.167*sin(t*1.46+uv.x*2.));
    p.y+=s*s*(.032+.038*sin(t+uv.x));
  }
#endif
#ifdef LEAF
  float k=kind==35.?0.:(kind==31.||kind==37.)?1.:kind==33.?.45:kind==30.?.53:.23;
  p.x+=k*uv.y*(.071*sin(p.x*.71+p.z+1.7*uTime)+.055*sin(p.z*.65+uTime));
  p.y+=k*.045*uv.y*sin(uTime*2.9+p.z+p.x);
#endif
  vNormal=mat3(modelMatrix)*normal;
#ifdef SPRING
  if(kind==58.||kind==59.){
    vUv=fract(uv)/.99;
    if(kind==58.){
      float az=floor(uv.x)*.00613592315;
      vec2 dir=vec2(sin(az),cos(az));
      float tier=floor(uv.y);
      float opening=smoothstep(.101*tier,.67+.101*tier,tide);
      float turn=(1.187-.247*tier)*opening;
      vec3 core=vec3(49.62326,-211.567+tier*.0255,-53.35);
      vec2 q=p.xz-core.xz;
      float y=p.y-core.y;
      float z=dot(q,dir)-.18275;
      float c=cos(turn), s=sin(turn);
      p.xz+=dir*(y*s+z*(c-1.));
      p.y=core.y+c*y-s*z+.021*sin(.91*uTime+tier);
      float nz=dot(normal.xz,dir);
      vNormal.xz+=dir*(normal.y*s+nz*(c-1.));
      vNormal.y=normal.y*c-nz*s;
    }
  }
#endif
  vWorld=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`

export const shadow = /* glsl */ `
uniform highp sampler2DShadow localShadow;
uniform highp sampler2DShadow farShadow, pathDepth;
uniform mat4 pathProj;uniform float pathTexel;
uniform mat4 localProj,farProj;
uniform vec2 texels;
uniform vec3 focus;
float pcf(highp sampler2DShadow s,vec3 p,float r){
  vec2 q=vec2(.72,.32)*r;
  return .25*(texture(s, p+vec3(q,0.))+texture(s,p-vec3(q,0.))
      +texture(s,p+vec3(-q.y,q.x,0.))+texture(s,p+vec3(q.y,-q.x,0.)));
}
float shadows(vec3 world, vec3 nor, float incidence){
  float slope=1.-sat(incidence);
  vec3 key=uKey;
  vec3 w=world+nor*(.014+.019*slope)+key*.009;
  vec3 clip=(localProj*vec4(w,1.)).xyz*.5+.5;
  float edge=max(abs(clip.x-.5),abs(clip.y-.5));
  float fade=max(smoothstep(.39,.49,edge),smoothstep(27.,38.,length(world-focus)));
  float a=1.,b=1.;
  if(fade<1.) a=pcf(localShadow,clip,texels.x);
  if(fade>0.){
    vec3 farClip=(farProj*vec4(world+nor*(.08+.16*slope)+key*.055,1.)).xyz*.5+.5;
    float farEdge=max(abs(farClip.x-.5),abs(farClip.y-.5));
    if(farEdge<.5) b=mix(pcf(farShadow,farClip,texels.y),1.,smoothstep(.43,.5,farEdge));
  }
  return mix(a,b,fade);
}
`

const head = /* glsl */ `
varying vec3 vWorld,vColor,vNormal;
#ifdef BARGE
varying vec3 vObject,vObjNormal;
#endif
varying vec2 vUv;
flat varying float vKind;
uniform sampler2D pineTex,mapleTex,mapleLeafTex,shrubTex,fernTex,trailTex;
vec4 branch(){
  if(vKind==36.)return texture2D(trailTex,vUv);
  if(vKind==30.)return texture2D(pineTex,vUv);
  if(vKind==37.){vec4 q=texture2D(mapleTex,vUv);q.rgb=vec3(q.r*.984,q.r*.768+q.g*.221,q.r*.193);return q;}
  if(vKind==31.)return texture2D(mapleTex,vUv);
  if(vKind==34.)return texture2D(shrubTex,vUv);
  if(vKind==32.)return texture2D(fernTex,vUv);
  return texture2D(mapleLeafTex,vUv);
}
`

export const depthFrag =
  head +
  /* glsl */ `
void main(){
#ifdef LEAF
  if(branch().a<.365) discard;
#endif
  gl_FragColor=vec4(1.);
}`

export const surface =
  common +
  shadow +
  head +
  /* glsl */ `
uniform highp sampler3D radiance;
uniform vec3 lampOrigin,lampExtent,celestialCenter;
#ifdef HALL
uniform sampler2D stoneTex,flagstoneTex,brickTex,carvingTex,barkTex,boardTex,groundTex;
uniform sampler2D polychromeTex,jadeTex,mossTex,cragNorm;
#endif
#ifdef SLOPE
uniform sampler2D tradesTex,art36166Tex,art41488Tex,letterTex,coursingTex;
uniform sampler2D woodShadow,hillTex,loamTex,grassTex,cragTex,cragNorm;
#endif
#ifdef ROCK
uniform sampler2D strawTex,bambooTex,potTex,basketTex,vaseTex,boulderTex;
uniform sampler2D cragTex,cragNorm,mossTex,grassTex,groundTex;
vec3 triplanar(sampler2D tex,vec3 p,vec3 blend){
  return texture2D(tex,p.zy).rgb*blend.x+texture2D(tex,p.xz).rgb*blend.y+texture2D(tex,p.xy).rgb*blend.z;
}
#endif
vec2 planar(vec3 p,vec3 n){
  return (abs(n.y)>.7?p.xz:abs(n.x)>abs(n.z)?p.zy:p.xy);
}
void main(){
  vec3 p=vWorld;
#ifdef WILD
  if(below>.5&&p.y< -6.55)discard;
#endif
  vec3 n=normalize(vNormal);
  vec3 look=cameraPosition-p;
  float D=length(look);
  look/=D;
  if(dot(n,look)<0.)n=-n;
  float k=vKind;
  vec3 albedo=vColor;
  float shine=.035;
  float coverage=1.;
  float glow=0.;
  float ao=1.;
  float translucency=0.;
  float wetness=0.;
  float fres=pow(sat(1.-dot(n,look)),4.);
#ifdef SLOPE
  vec2 dir=planar(p,n);
  float forest=smoothstep(.33,.837,n.y+.31*(ridge(dir*.11)-.5));
  float mosaic=ridge(p.xz*.084);
  vec3 turf=texture2D(hillTex,p.xz*.032).rgb;
  vec3 meadow=texture2D(grassTex,p.xz*.28).rgb;
  vec3 litter=texture2D(loamTex,p.xz*.29).rgb;
  vec3 stone=texture2D(cragTex,dir*.055).rgb;
  vec3 dirt=mix(meadow*vec3(.77,.83,.62),litter*.84,smoothstep(.44,.76,mosaic));
  vec3 ground=mix(dirt,turf*vec3(.91,1.032,.88),smoothstep(17.,116.,D));
  ground*=vec3(.86,.90,.81)*(.7+.42*mosaic);
  float high=smoothstep(35.,185.,p.y);
  vec3 moss=mix(vec3(.27,.27,.105),vec3(.104,.25,.128),high);
  ground=mix(ground,moss*(mosaic+.54),.42*smoothstep(86.,280.,D));
  albedo*=mix(stone*vec3(.78,.83,.83)*(.74+.54*mosaic),ground,forest);
  albedo*=mix(vec3(.71,.732,.6),vec3(1.),smoothstep(-53.,-49.,p.y));
  if(k>=43.){
    if(k==43.)albedo=texture2D(art36166Tex,vUv).rgb*1.14;
    if(k==44.)albedo=texture2D(art41488Tex,vUv).rgb*1.28;
    if(k==45.)albedo=texture2D(letterTex,vUv).rgb;
    n=normalize(vNormal); if(dot(n,look)<0.)n=-n;
    glow=.338;ao=.91;
    if(k==46.){
      vec2 flagUV=vUv;
      if(!gl_FrontFacing)flagUV.x=(floor(vUv.x*8.)+1.-fract(vUv.x*8.))*.125;
      albedo=texture2D(tradesTex,flagUV).rgb;
      albedo*=.879+.141*n2(vUv*vec2(184.,54.));
      translucency=.381;glow=.173;
    }
    if(k==47.){
       vec2 uv=vUv;
       float band=1.-smoothstep(.02,.061,abs(fract(uv.x*8.)-.5));
       float hem=smoothstep(.93,.982,1.-abs(2.*uv.y-.134));
       albedo=vColor*(.78+.21*n2(uv*vec2(128.,32.)))+.115*(band+.75*hem);
       glow=.135;
       translucency=.217;
    }
  }
  if(k==41.)albedo=litter*vColor; if(k==42.){shine=.47;albedo=mix(vec3(.03,.26,.22),vec3(.51,.77,.75),sat(fres+.22+.181*ridge(p.xz*vec2(1.8,7.3)-uTime*.93)));}
  vec3 tex=texture2D(cragNorm,dir*.18).rgb;
  n=normalize(n+(tex*2.-vec3(1.,1.,2.))*mix(.94,.34,forest));
  float base=texture2D(woodShadow,(p.xz+vec2(512.,592.))/1024.).r;
  if(k==48.){
    vec3 coursing=texture2D(coursingTex,dir*.193).rgb;
    albedo=vColor*(coursing*.72+coursing.g*.62)*(.82+.32*mosaic);
    glow=.012;
    n=normalize(vNormal);if(dot(n,look)<0.)n=-n;
    n=normalize(n+.48*(tex*2.-vec3(1.,1.,2.)));
  }
  ao=.8+mosaic*.24;
  albedo*=1.-.56*base*(1.-smoothstep(451.,504.,max(abs(p.x),abs(p.z+80.))));
#endif
#ifdef ROCK
  if(k==25.||k==26.||k==27.||k==28.||k==29.||k==22.){
    if(k==25.)albedo*=texture2D(potTex,vUv).rgb*1.35;
    if(k==26.)albedo*=texture2D(vaseTex,vUv).rgb*1.15;
    if(k==27.)albedo*=texture2D(basketTex,vUv).rgb*1.72;
    if(k==28.)albedo*=texture2D(boulderTex,vUv).rgb*1.31;
    if(k==29.)albedo*=texture2D(strawTex,vUv).rgb*1.59;
    if(k==22.)albedo*=texture2D(bambooTex,vUv).rgb*1.34;
    shine=k==26.?.49:.041;
  }else{
  vec3 weights=pow(abs(n),vec3(4.));
  weights/=max(.001,dot(weights,vec3(1.)));
  float scale=k==23.||k==24.?3.72:11.31;
  vec3 axis=(p+12.27)*vec3(1.18,.71,1.18)/scale;
  vec3 stone=triplanar(cragTex,axis,weights);
  float lumin=dot(stone,vec3(.285,.522,.193));
  vec3 tone=mix(stone,vec3(lumin),.741);
  vec3 moss=triplanar(mossTex,axis*1.89,weights);
  vec2 planarUV=planar(p,n);
  vec3 grit=texture2D(cragTex,planarUV/2.484).rgb;
  vec3 bark=texture2D(mossTex,planarUV*.873).rgb;
  float temper=smoothstep(21.,98.,D);
  float h=dot(p,vec3(.86,.077,.578));
  float groove=ridge(vec2(h*.557,p.y*.163));
  float ledge=ridge(vec2(h*.143,(p.y+.131*h)*.464));
  float heightField=n2(vec2(p.x*.076-p.z*.024,p.y*.021+p.z*.078));
  float damp=moss.g-moss.b;
  float slope=n.y+.94*damp+.244*(heightField-.44)+.426*(groove-.54)+.321*(ledge-.52);
  float plants=smoothstep(.347,.864,slope);
  float stains= .87+heightField*.17+damp*.23;
  vec3 base=tone*vec3(1.12,1.13,1.169)*(.594+.473*grit.g+.424*bark.g);
  vec3 green=moss*vec3(.544,.788,.528)*(.54+1.08*bark.r);
  if(k==24.){
    plants=max(.453,plants);
    green+=.11*grit;
  }
  if(k==21.||k==22.){
    green=k==21.?texture2D(grassTex,p.xz*.37).rgb*vec3(.82,1.,.67):texture2D(groundTex,p.xz*.42).rgb;
    plants=smoothstep(.45,.8,slope);
  }
  float fractures=1.-smoothstep(.04,.32,abs(groove-.29)*2.1);
  float crack=1.-fractures*.458*smoothstep(.326,.67,ledge);
  float bands=smoothstep(.236,.61,groove);
  albedo*=mix(base,green,plants)*stains*(.476+.372*bands+.497*groove)*crack;
  // Tangent frames for the three projections. Keep the geometric outward normal
  // separate from small-scale granite detail for correctly lit vertical faces.
  vec2 bx=texture2D(cragNorm,axis.zy).xy*2.-1.;
  vec2 by=texture2D(cragNorm,axis.xz).xy*2.-1.;
  vec2 bz=texture2D(cragNorm,axis.xy).xy*2.-1.;
  vec3 detail=vec3(0.,bx.y,bx.x)*weights.x+vec3(by.x,0.,by.y)*weights.y+vec3(bz.x,bz.y,0.)*weights.z;
  vec2 small=texture2D(cragNorm,planarUV*.627).xy*2.-1.;
  vec3 pebble=vec3(small.x,small.y,small.x*.61);
  n=normalize(n+detail*1.47+pebble*(1.-temper)*.69);
  ao=clamp(.972-.18*plants+.176*(slope-.1)+.326*(ledge-.5),.48,1.);
  shine=mix(.135,.043,plants);
  }
#endif
#ifdef HALL
#ifdef BARGE
  vec2 st=planar(vObject,vObjNormal);
#else
  vec2 st=planar(p,n);
#endif
  vec3 pattern=texture2D(stoneTex,st*.57).rgb;
  float grain=dot(pattern,vec3(.28,.47,.25));
  if(k==1.||k==14.){
    albedo*=.47+grain*1.28;
    albedo*=.94+.13*n2(st*.93);
    if(k==1.) {
      shine=.116;
      float shadeBand=texture2D(groundTex,st*.44).g;
      albedo*=.784+.441*shadeBand;
      albedo*=.955+.066*n2(st*5.5);
    }
  }else if(k==2.){
    vec2 uvp=st/vec2(4.95,4.87);
    uvp.x+=.137*floor(uvp.y);
    vec3 tile=texture2D(flagstoneTex,uvp).rgb;
    vec2 dx=vec2(.00122,0.);
    float x=texture2D(flagstoneTex,uvp+dx).r-texture2D(flagstoneTex,uvp-dx).r;
    float y=texture2D(flagstoneTex,uvp+dx.yx).r-texture2D(flagstoneTex,uvp-dx.yx).r;
    vec3 bump=texture2D(cragNorm,st*.52).rgb*2.-vec3(1.,1.,2.);
    vec3 dirt=texture2D(groundTex,st*.193).rgb;
    float seepage=ridge(st*.506);
    wetness=smoothstep(.37,.72,seepage+.097*(grain-.43));
    float stain=1.-smoothstep(.168,.392,tile.g);
    float grit=texture2D(mossTex,st*.44).r;
    albedo*=tile*1.152*(1.16+grain*.32+grit*.12);
    albedo*=.724+.49*grain+.224*dirt.g;
    albedo*=1.-wetness*.217;
    albedo=mix(albedo,vec3(.197,.218,.104)*(.46+grit),stain*.45);
    n=normalize(n+vec3(-x,0.,y)*1.53+vec3(bump.x,0.,bump.y)*.332);
    shine=.138+wetness*.271;
  }else if(k==3.){
    vec3 t=texture2D(brickTex,st/5.7).rgb;
    albedo*=mix(t,vec3(t.g),.69)*1.58;
  }else if(k==4.||k==5.||k==12.){
    float pores=n2(st*vec2(73.,97.));
    float streak=n2(st*vec2(11.,.68))*.56+.24*n2(st*vec2(91.,1.46))+.2*pores;
    float weather=.38*n2(st*vec2(6.,4.))+.34*n2(st*1.52)+.28*n2(st*vec2(42.,22.));
    float peel=smoothstep(.678,.819,weather+.134*streak+.13*(pores-.5));
    float grainPhase=ridge(st*vec2(2.17,.42));
    peel+=.68*smoothstep(.58,.83,grainPhase*.63+weather*.61-.043);
#ifdef BARGE
    if(k==4.){
      vec2 line=st.yx*vec2(.283,.629);
      if(vUv.x>1.992 && vUv.y>1.976){
        float course=vUv.x-2.;
        float index=floor(vUv.y);
        vec2 uv=vec2(vObject.z*.21+index*.5247,course*.244+index*.394);
        float v=texture2D(brickTex,uv).g;
        float seam=smoothstep(.0,.08,min(course,1.-course));
        float joints=abs(fract(vObject.z*.206+index*.376)-.5);
        float j=smoothstep(.0,.003,joints);
        float notch=length(vec2((min(course,1.-course)-.12)*.468,(joints-.014)*4.866));
        float nail=1.-smoothstep(.009,.017,notch);
        albedo*=clamp(.121+v*1.791,.25,1.38)*(.65+.26*seam)*(.55+.45*j);
        albedo=mix(albedo,vec3(.146,.109,.073),.72*nail);
        ao*=.871-.148*smoothstep(1.6,2.7,abs(vObject.x));
        float sail=1.-smoothstep(.918,1.34,abs(vObject.x-.338*vObject.z-.31+.108*sin(uTime*.76)));
        ao*=1.-sail*.191;
      }else{
         float v=texture2D(brickTex,line).g;
         albedo*=.298+1.04*v+.19*pores;
      }
      shine=.149;
    } else albedo*=.738+.338*grain+.138*streak;
#else
    if(k==4.){
      albedo*=.45+.55*grain+.45*streak+.157*pores;
      // Indoor joinery is regularly oiled. A little of the raised grain
      // catches the light, the strong flaking belongs on the exposed posts.
      float wear=mix(.18,.72,smoothstep(.16,.83,abs(p.z-79.)/83.));
      float fibre=n2(st*vec2(123.,1.17));
      albedo*=.832+.337*fibre;
      albedo=mix(albedo,pattern*vec3(1.32,1.11,.95),min(.49,peel*(.518-.49*wear)));
      albedo*=.8+.36*grainPhase;
      n=normalize(n+(texture2D(cragNorm,st*vec2(1.11,.371)).rgb*2.-vec3(1.,1.,2.))*(.21+peel*.31));
      ao*=.88+.18*streak;
    }else {
      albedo*=.47+.82*grain+.25*streak;
    }
#endif
    shine=k==5.?.82:.128;
    if(k==5.)glow=.115;
#ifdef BARGE
    if(k==5.){
       float metal=.578+grain*.458+.158*streak+.101*pores;
       albedo*=metal*.812;
       glow=.035;
       shine=.78;
    }else albedo*=vec3(.873,.846,.811);
#endif
  }else if(k==6.){
    // Cylindrical tile courses. Attenuate the ridges below a pixel.
    float a=6.2831853*vUv.x;
    float fine=1.-smoothstep(.18,.8,fwidth(vUv.x));
    float course=1.-smoothstep(.015,.115,fract(vUv.y));
    float crest=pow(max(.0,cos(a)),.72);
    albedo*=(.95+fine*((crest-.25)*.48-course*.27))*(.78+.44*grain);
    n=normalize(n+fine*(sin(a)*vec3(abs(n.z),.02,-abs(n.x))*.39+vec3(0.,course*.2,0.)));
    shine=.30;
  }else if(k==7.){
    float center=abs(vUv.y-.5);
    bool paper=vColor.g<.425;
    float falloff=paper?1.-smoothstep(.019,.55,center):pow(sat(1.-length((vUv-.5)*1.56)),1.53);
    float weave=.5+.5*cos(vUv.x*75.39822);
    float cord=paper?(1.-smoothstep(.018,.074,weave))*(1.-smoothstep(.014,.047,fwidth(vUv.x))):0.;
    albedo*=.68+falloff*.44;
    albedo+=vec3(.154,.275,.221)*falloff;
    albedo*=1.-.38*cord;
    if(paper) albedo*=1.-.21*smoothstep(.419,.45,center);
    glow=.99;
  }
  else if(k==8.) albedo*=texture2D(carvingTex,vUv).rgb*1.36;
  else if(k==9.){
    vec3 bark=texture2D(barkTex,vUv).rgb;
    albedo*=bark*1.88;
  }else if(k==10.||k==13.){
    vec2 t=vUv*vec2(7.,10.);
    vec2 w=abs(fract(t+.5)-.5);
    float mask=smoothstep(.037,.078,min(w.x,w.y));
    vec2 d=abs(vUv-.5);
    float frame=smoothstep(.448,.48,max(d.x,d.y));
    mask=mix(mask,.72,smoothstep(.35,.95,fwidth(t.x)))*(1.-frame);
    float light=.66+uNight*.29;
    albedo=mix(vec3(.21,.095,.045),albedo*light,mask);
    glow=(k==10.?.45:.12+.79*max(uDusk,uNight))*mask;
  }else if(k==11.){
    vec4 text=texture2D(boardTex,vec2((vUv.x+floor(vUv.y*.125))/3.,fract(vUv.y*.125)));
    albedo=text.rgb*(.822+.365*grain);
    glow=.26+.34*text.r;
    shine=.38*text.r;
  }else if(k==15.) albedo*=texture2D(groundTex,st*.44).rgb*1.21;
  else if(k==16.) {
    albedo*=texture2D(jadeTex,vUv).rgb*1.38;shine=.062;
  }else if(k==17.){
    vec3 deco=texture2D(polychromeTex,vUv).rgb;
    albedo*=deco*1.38;shine=.39*deco.r;glow=.185*deco.r;
  }else if(k==18.) {
    float edge=min(vUv.x,1.-vUv.x);
    float line=1.-smoothstep(.004,.011,abs(edge-.065));
    vec3 textile=texture2D(polychromeTex,vec2(vUv.y,vUv.x)).rgb;
    albedo=mix(albedo,vec3(1.,.692,.202),max(line,.515*textile.r));
    albedo*=.83+.45*grain;
    translucency=.196;
  }
  if(k==19.){
    albedo*=.74+grain*.43+.197*n2(st*133.);
    shine=.013;
  }
  if(k==1.||k==8.||k==16.||k==14.){
    vec3 patina=texture2D(mossTex,st*.66).rgb;
    float detail=n2(st*64.);
    float moss=smoothstep(.185,.405,patina.g-patina.b+.27*n2(st*.91)+detail*.11-.096);
    albedo=mix(albedo,patina*vec3(.53,.624,.434),moss*.85);
    albedo*=.806+.32*detail+.12*(grain-.36);
    n=normalize(n+.31*(texture2D(cragNorm,st*.81).rgb*2.-vec3(1.,1.,2.)));
    shine*=1.-moss;
  }
#endif
#ifdef LEAF
  vec4 sampleLeaf=branch();
  float m=smoothstep(12.,127.,D);
  float cut=mix(.35,.155,m);
  if(k==30.||k==31.||k==37.)sampleLeaf.a*=mix(smoothstep(.008,.151,abs(dot(n,look))),1.,m);
  float cusp=min(.34,.61*fwidth(sampleLeaf.a)+.11);
  coverage=smoothstep(max(.038,cut-cusp),cut+cusp,sampleLeaf.a);
  #ifdef ALPHA_TO_COVERAGE
   if(coverage<.04) discard;
  #else
   if(coverage<.4) discard;
  #endif
  albedo*=sampleLeaf.rgb*min(1.38,1./max(sampleLeaf.a,.001));
  if(k==30.){
    albedo*=vec3(.92,.959,1.02);
    translucency=.185;
  }else if(k==34.||k==32.||k==36.){
    albedo*=vec3(.96,.893,.95);
    translucency=.293;
  }else if(k==35.){
    translucency=.14;
  }else{
    translucency=.396;
    albedo*=vec3(.93,.917,.929);
  }
  n=normalize(n*.31+vec3(0.,.76,.0));
  ao=k==35.?.88:mix(.58,1.12,smoothstep(.02,.91,vUv.y));
#endif
  float path=smoothstep(14.,53.,p.z)*(1.-smoothstep(160.,198.,p.z))*(1.-smoothstep(23.,56.,abs(p.x)));
#ifdef WILD
  path=0.;
#endif
  vec3 key=normalize(mix(uKey,uBounce,path));
  float dotL=dot(n,key);
  float lit=shadows(p,n,dot(n,uKey));
  if(path>.001) {
    vec3 pp=(pathProj*vec4(p+n*(.024+.037*(1.-sat(dotL)))+uBounce*.021,1.)).xyz*.5+.5;
    float top=pcf(pathDepth,pp,pathTexel);
    float mottling=smoothstep(.204,.59,ridge((p.xz+vec2(1.08,-.495)*p.y)*.077+vec2(7.3,3.1)));
    float link=1.-smoothstep(.46,.498,max(abs(pp.x-.5),abs(pp.y-.5)));
    lit=mix(lit,top*(.15+.85*mottling),path*link);
  }
  float incidence=max(0.,dotL);
  float facing=pow(sat(dot(-look,uSun)),3.);
  float rim=translucency*(.28+facing);
  float hemi=sat(.5+.5*n.y);
  vec3 ambient=palette(vec3(.485,.552,.616),vec3(.501,.443,.438),vec3(.172,.248,.351));
  vec3 sun=palette(vec3(1.03,.826,.54),vec3(.912,.48,.225),vec3(.344,.438,.548));
  vec3 fill=ambient*mix(.54,1.11,hemi);
  fill+=vec3(.157,.111,.074)*(1.-hemi)*(1.-uNight);
  float spec=pow(sat(dot(normalize(look+key),n)),28.);
  float lambert=pow(incidence,.67);
  vec3 rgb=albedo*(ao*fill+sun*((lambert+rim)*lit+rim*.54));
  if(path>.01){
    float dapple=ridge((p.xz+vec2(1.07,-.489)*p.y)*.59);
    float bounced=(.076+.223*smoothstep(.26,.82,dapple))*(.31+.69*hemi);
    rgb+=bounced*path*albedo*sun*(1.-.51*lit);
  }
  // The eastern hollow is open to a slit of warm light over the western
  // shoulder. Scattered light and caustics reach into the water passage.
  if(p.x>315. && p.x<381. && p.z< -134. && p.z> -224.){
    vec3 q=p-vec3(350.,11.2,-162.);
    float garden=1.-smoothstep(12.,21.,length((q.xz+vec2(0.,26.))*vec2(1.36,1.)));
    float canopy=ridge((q.xz+q.y*vec2(-.61,.16))*.463+sin(uTime*.471)*.08);
    float sunhole=smoothstep(.381,.74,canopy)*(.71+.367*n.y);
    float dawn=1.-uNight*.93;
    vec3 hue=mix(vec3(1.,.845,.466),vec3(1.,.58,.267),uDusk);
    rgb+=garden*dawn*albedo*(vec3(.233,.272,.152)+sunhole*hue*.512);
    if(k==0.){
       // Radially mapped coat with irregular spots and a pale belly.
       if(vUv.y>2.21){
          float back=abs(vUv.x-.5);
          vec2 flank=vec2(vUv.y*9.4,back*19.71);
          flank.y+=.35*sin(vUv.y*9.);
          flank.x+=.34*sin(flank.y*1.549);
          vec2 cell=floor(flank);
          vec2 shift=vec2(n2(cell+51.),n2(cell*3.17))*.587;
          float mask=length(fract(flank)-(.176+shift));
          float spot=(1.-smoothstep(.037,.22,mask))*(1.-smoothstep(.20,.258,back))*smoothstep(.056,.112,back);
          rgb=mix(rgb,vec3(.86,.74,.531)*daylight(),spot*.881);
          rgb=mix(rgb,vec3(.616,.479,.374)*daylight(),smoothstep(.355,.44,back)*.83);
       }
       rgb*=.716+.161*n2(vUv*397.);
    }
    vec3 room=(q-vec3(-19.,2.4,-26.61))/vec3(10.,6.5,8.);
    rgb+=vec3(1.,.654,.347)*albedo*(.46+.11*canopy)*(1.-smoothstep(.64,1.29,length(room)));
    float shower=1.-smoothstep(.37,1.,length((q-vec3(0.,1.,.77))/vec3(10.,8.,12.)));
    vec2 wave=q.xz*.72+q.y*.48;
    rgb+=shower*vec3(.172,.48,.546)*(.33+.83*albedo)*(.47+ridge(wave+uTime*.491)+.2*ridge(wave*4.11-uTime));
  }
  // Light wraps from individual lanterns onto the surrounding wood and stone.
  vec3 lightUV=(p+n*.34-lampOrigin)/lampExtent;
  float field=texture(radiance,lightUV).r;
  if(field>.002) {
    float warmRoom=1.-smoothstep(.82,1.47,length((p-vec3(168.,6.,-31.))/vec3(8.,5.,5.)));
    warmRoom+=smoothstep(277.,282.,p.x)*(1.-smoothstep(298.,299.,p.x))*smoothstep(-47.,-35.,p.y)*(1.-smoothstep(-34.,-29.,p.y));
    float lampPower=.103+.396*uDusk+.687*uNight+.264*warmRoom;
    vec3 flame=vec3(1.,.494,.162)*(.983+.017*sin(3.47*uTime+p.z*.52));
    rgb+=flame*field*lampPower*(albedo*1.54+.158)*(.81+.19*hemi);
  }
  if(p.z>-6.&&p.z<29.&&abs(p.x)<9.){
    vec2 pTree=p.xz+vec2(1.6,-.62)*p.y;
    float flecks=ridge(pTree*3.23+.094*sin(uTime*.83));
    float shafts=smoothstep(.44,.68,flecks)*(.49+.51*sin(pTree.y*1.69+pTree.x*.65+.26));
    rgb+=albedo*vec3(1.,.72,.36)*shafts*(1.-uNight)*(.52+.27*n.y)*(.94-.71*lit);
  }
#ifdef HALL
  if(p.z< -163. && p.z> -180. && abs(p.x-68.)<8.){
    vec3 toOrb=celestialCenter-p;
    float jadeLight=(.62+.078*sin(uTime*2.14))/(1.+.29*dot(toOrb,toOrb));
    float q=max(.0,dot(normalize(toOrb),n));
    vec3 mint=vec3(.273,.863,.858);
    rgb+=mint*(.28+.72*q)*jadeLight*(.41+1.48*albedo+.41*shine);
  }
#endif
  rgb+=sun*(spec+.18*fres)*shine*lit;
  if(wetness>0.) {
    vec3 r=reflect(-look,n);
    float water=wetness*(.042+.56*fres);
    float fleck=pow(sat(dot(r,normalize(vec3(-.48,.228,-.845)))),42.);
    rgb=mix(rgb,horizon(r)*(.56+.42*lit),water*.66);
    rgb+=daylight()*fleck*wetness*.42*(.32+.68*lit);
  }
  rgb+=vec3(.016,.024,.031)*(.5+hemi*.5)*(1.-uNight*.6);
  rgb=mix(rgb,albedo*(1.3-.18*uNight),glow);
#ifdef WILD
  // The uncharted side of the pass, with banks of rising mist.
  vec3 air=palette(vec3(.751,.845,.869),vec3(.95,.655,.495),vec3(.136,.22,.342));
  float cloudHeight=ridge(p.xz*.087+vec2(-.091,.04)*uTime)*9.-6.;
  float fogbank=1.-smoothstep(-6.,9.,p.y-cloudHeight);
  float vapour=1.-exp(-D*(.0049+.024*fogbank));
  float backlight=pow(sat(dot(-look,uSun)),14.);
  float sunny=pow(sat(dot(-look,uSun)),32.);
  rgb=mix(rgb,air,vapour*.817);
  rgb+=palette(vec3(1.,.687,.34),vec3(1.,.38,.125),vec3(.14,.32,.46))*(.084*backlight+.136*sunny)*smoothstep(3.,24.,D);
#endif
  gl_FragColor=vec4(atmosphere(rgb,p),coverage);
}`

export const skyFrag =
  common +
  /* glsl */ `
varying vec3 direction;
uniform sampler2D skyTex;
float hash21(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
void main(){
  vec3 d=normalize(direction);
  float el=asin(d.y)+cameraPosition.y*.00062;
  float az=atan(d.x,-d.z);
  vec2 uv=vec2(.457+az*.3183099,.276+el*.975);
  vec3 mountain=texture2D(skyTex,uv).rgb;
  vec3 blue=vec3(.22,.55,.735)+.19*(1.-sat(el));
  float gray=dot(mountain,vec3(.3,.54,.16));
  vec3 sky=mix(mountain*vec3(1.,1.03,.995),blue,smoothstep(.44,1.19,el));
  sky=mix(sky,horizon(d),.07+.91*smoothstep(.08,.48,-el));
  float sunDot=max(0.,dot(uSun,d)), r=length(uSun-d);
  sky=mix(sky,vec3(1.0,.878,.723),.21*sunDot*sunDot*sunDot);
  vec3 evening=mix(mountain*vec3(1.03,.72,.54),vec3(.26,.34,.44),smoothstep(.12,.74,el));
  evening+=vec3(.4,.18,.05)*pow(sunDot,6.);
  vec3 dark=mix(vec3(.14,.28,.359)*gray+vec3(.026,.06,.097),vec3(.018,.063,.116),smoothstep(.12,.58,el));
  vec2 starCoord=vec2(az*220.,el*220.);
  float star=smoothstep(.993,.9998,hash21(floor(starCoord)))*(1.-smoothstep(0.,.33,length(fract(starCoord)-.5)));
  dark+=star*smoothstep(.15,.52,el)*(.82+.16*sin(uTime*2.+az*970.));
  // Preserve layered detail in the bright sky; let the sun be the only clipped white.
  sky=mix(sky,sky*vec3(.774,.905,.979),smoothstep(.03,.56,el)*.97);
  sky=mix(sky,vec3(.28,.62,.825)+vec3(.43,.28,.09)*(1.-smoothstep(.14,.78,el)),smoothstep(.75,1.44,el));
  sky=palette(sky,evening,dark);
  vec3 solar=palette(vec3(1.,.86,.59),vec3(1.,.69,.31),vec3(.55,.83,1.));
  sky+=solar*mix(.092,.059,uNight)*(pow(sunDot,24.)+.97*pow(sunDot,192.));
  sky+=solar*.115*exp(-16.*r);
  float disk=mix(.021,.041,uNight);
  float maria=ridge(vec2(d.x+d.z*.17,d.y)*72.);
  vec3 moon=vec3(.827,.903,.934)*(.964-.482*maria);
  sky+=solar*uNight*(.155*exp(-6.*r)+.25*exp(-31.*r));
  sky=mix(sky,mix(vec3(1.),moon,uNight),1.-smoothstep(disk,disk+.0022,r));
  float curtain=uSeal*smoothstep(9.,12.,cameraPosition.z)*(1.-smoothstep(14.,28.,cameraPosition.z));
  sky=mix(sky,horizon(d),curtain*.23);
  gl_FragColor=vec4(sky,1.);
}`

export const fullVert = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv=position.xy*.5+.5;
  gl_Position=vec4(position.xy,.5,1.);
}`

export const raysFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D source,depthMap;
uniform vec2 light;
uniform float strength;
void main(){
  vec2 dir=light-vUv;
  vec2 uv=vUv;
  float weight=1.;
  float lit=0.;
  vec3 c=texture2D(source,uv).rgb;
  if(strength>0.){
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
    uv+=dir*(.038*jitter);
    for(int i=0;i<26;i++){
      float z=texture2D(depthMap,uv).x;
      lit+=weight*smoothstep(.99951,.99994,z);
      weight*=.972;
      uv+=dir*.038;
    }
  }
  float hot=max(c.r*.81+c.g*.19,dot(c,vec3(.25,.57,.18)));
  gl_FragColor=vec4(c*smoothstep(.76,1.,hot)*.65,lit*.053*strength);
}`

export const postFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D source,scattered,fogMap,depthMap;
uniform sampler2D passage,noiseTex;
uniform float unmask,uTime;
float cloudNoise(vec2 p){return texture2D(noiseTex,p/256.).r;}
uniform vec2 plane;
uniform float uDusk,uNight,glare,speed;
uniform vec2 delta,light;
float sat(float x){return clamp(x,0.,1.);}
${skyline}
void main(){
  vec3 col=texture2D(source,vUv).rgb;
  vec2 from=vUv-.5;
  float radius=dot(from,from);
  if(speed>.12){
    vec2 dir=from*radius*.023*speed;
    col=mix(col,.5*(texture2D(source,vUv-dir).rgb+texture2D(source,vUv-dir*2.).rgb),sat(radius*speed*1.67));
  }
  float z=texture2D(depthMap,vUv).x;
  float limit=.065*1800./(1800.-z*(1800.-.065));
  vec4 fog=texture2D(fogMap,vUv);
  vec3 p=vec3(from*2.*plane,-1.)*limit;
  float d=length(p);
  float ao=0.;
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  if(d<135.){
    float radius=clamp(.65+.061*d,.45,4.);
    vec2 k=vec2(.651,.758);
    for(int i=0;i<10;i++){
      k=mat2(-.737,.675,-.675,-.737)*k;
      vec2 off=k*(float(i)+1.)*.1*min(.047,.46*radius/limit)/plane;
      float q=texture2D(depthMap,vUv+off).x;
      vec3 neighbor=vec3((from+off)*2.*plane,-1.)*(.065*1800./(1800.-q*(1800.-.065)));
      vec3 diff=neighbor-p;
      float r=length(diff);
      ao+=max(0.,dot(n,diff)/max(.002,r)-.15)*(1.-smoothstep(radius*.2,radius*1.5,r));
    }
    ao*=.096*(1.-smoothstep(60.,135.,d));
  }
  col*=1.-min(.45,ao);
  if(approach==0.)col=col*(1.-fog.a)+fog.rgb;
  vec4 bloom=texture2D(scattered,vUv)*.25;
  for (int i=0;i<8;i++){
    float a=float(i)*2.39996;
    vec2 d=vec2(cos(a),sin(a))*delta*(3.+float(i)*1.35);
    bloom+=texture2D(scattered,vUv+d)*.09375;
  }
  vec2 dir=(vUv-light)*vec2(delta.y/delta.x,1.);
  float skyVis=smoothstep(33.,322.,d);
  float beams=bloom.a*exp(-2.32*length(dir))*(.85-.59*skyVis);
  vec3 tone=mix(vec3(1.,.735-.24*uDusk,.424-.27*uDusk),vec3(.54,.83,1.),uNight);
  col+=bloom.rgb*(.093+uNight*.38)+tone*beams*.58;
  col+=tone*bloom.a*.29*exp(-6.82*length(dir));
  if(unmask>0.){
    // A ragged wave front travels across the view like ink across wet silk.
    vec2 uv=(vUv-.5)*vec2(delta.y/delta.x,1.);
    float r=length(uv);
    vec2 a=uv/(r+.00001);
    float reach=.64*length(vec2(delta.y/delta.x,1.))+.23;
    float f=cloudNoise(uv*6.4-uTime*.73)*.45+cloudNoise(uv*16.72+a*2.+uTime*.45)*.31+
            cloudNoise(uv*39.13+a*6.)*.15+cloudNoise(uv*129.-uTime*.38)*.09-.5;
    float cut=r-(reach*unmask-.031)+(.021+.341*smoothstep(.012,.54,r))*f;
    float mask=1.-smoothstep(-.063,.054,cut);
    float wave=exp(-20.*abs(cut));
    vec2 bend=vec2(a.x*delta.x/delta.y,a.y);
    vec2 pull=bend*(wave*.037+.002*sin(r*74.-unmask*21.)*wave);
    vec3 other=texture2D(passage,vUv+pull).rgb;
    float stream=sin(28.*cut+f*10.);
    vec3 edge=mix(vec3(.25,.849,.805),vec3(1.14,.749,.23),.52+.48*stream);
    col=mix(col,other,mask);
    col+=wave*(edge*.67+vec3(.273,.236,.122))*(.69+.9*f);
    col+=vec3(1.,.864,.57)*(.34*exp(-121.*abs(cut))+.18*exp(-95.*abs(cut-.066)));
  }
  // Cool ambient in the shade, honey-coloured speculars, gentle shoulder.
  float lum=dot(col,vec3(.267,.628,.105));
  vec3 cool=vec3(-.007,.011,.028)*(1.-smoothstep(.045,.47,lum));
  col+=cool*(1.-uNight);
  col=mix(vec3(lum),col,1.035-0.11*uDusk);
  vec3 hi=max(col-.79,vec3(0.));
  col-=hi;
  col+=hi/(1.+2.0*hi);
  col+=vec3(.03,.003,-.018)*smoothstep(.42,1.,lum)*(1.-uNight);
  col+=glare*vec3(1.,.91,.73);
  col=(col-.45)*1.137+.46;
  col+=vec3(.009,.008,.009)*sat(1.-col.r*2.);
  col*=1.-.46*radius*radius-.119*radius;
  col+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5)*.009;
  if(approach>0.){
    vec3 ray=mat3(eyeMatrix)*vec3(from*2.*plane,-1.);
    float ground=eye.z+ray.z*limit;
    float high=smoothstep(96.,134.,eye.y);
    vec4 peak=peaks(ray);
    float farMask=high*peak.a*(1.-smoothstep(171.,180.,ground)*(1.-smoothstep(151.,169.,eye.y))) * (1.-smoothstep(309.,325.,ground));
    float sunlit=exp(-length((from+vec2(.04,.04))*vec2(3.,.8)));
    vec3 mist=mix(vec3(.44,.59,.66),vec3(1.04,.887,.732),sunlit);
    col=mix(col,mist,smoothstep(91.,165.,eye.y)*smoothstep(72.,275.,d));
    col=mix(col,peak.rgb,farMask);
    col=col*(1.-fog.a)+fog.rgb;
  }
  gl_FragColor=vec4(col,1.);
}`

export const fogFrag =
  common +
  /* glsl */ `
varying vec2 vUv;
uniform mat4 eyeMatrix;
uniform sampler2D depthMap;
uniform vec3 eye;
uniform vec2 plane;
uniform highp sampler3D weather;
uniform float quality;
uniform highp sampler2DShadow farShadow;
uniform mat4 farProj;
${passageCloud}
// Wind pushes the broad banks and fine wisps at different speeds. A second
// sample up the light ray approximates the cloud's own shadow in its folds.
float cloudBody(vec3 p) {
  vec3 wind=vec3(uTime*.49,0.,uTime*.139);
  vec3 q=(p+wind)*.000329;
  float field=texture(weather,q*.57).r;
  float form=texture(weather,q+vec3(0.,.1,.4)).r;
  float lobe=texture(weather,2.24*q+.11).r;
  float top=abs(p.y+38.+(field-.5)*13.+(form-.5)*9.)*.042;
  return (field*.49+form*.48+lobe*.281-.544-.497*top*top);
}
float density(vec3 p) {
  vec3 q=p*.00138+vec3(uTime*.001187,.0,0.);
  float edge=.143*texture(weather,q).r+.073*texture(weather,q*2.48).r+.046*texture(weather,q*5.17).r;
  return sat((cloudBody(p)+edge-.166)*4.19);
}
void main(){
  if(eye.y< -143.){gl_FragColor=vec4(0.);return;}
  float z=texture2D(depthMap,vUv).x;
  float limit=.065*1800./(1800.-z*(1800.-.065));
  vec3 slope=vec3((vUv*2.-1.)*plane,-1.);
  vec3 d=mat3(eyeMatrix)*normalize(slope);
  limit=min(487.,limit*length(slope));
  if(approach>0.){gl_FragColor=passClouds(d,limit);return;}
  float lo=(-69.-eye.y)/d.y,hi=(-3.5-eye.y)/d.y;
  float begin=max(0.,min(lo,hi)),end=min(max(lo,hi),limit);
  if(begin>=end){gl_FragColor=vec4(0.);return;}
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
  float len=(end-begin)/quality;
  float trans=1.;
  vec3 col=vec3(0.);
  vec3 sun=palette(vec3(1.03,1.016,1.),vec3(1.,.743,.596),vec3(.34,.47,.572));
  vec3 shade=palette(vec3(.467,.586,.704),vec3(.461,.368,.42),vec3(.054,.128,.207));
  float phase=pow(sat(dot(d,uSun)),5.);
  for(int i=0;i<42;i++){
    float t=begin+len*(float(i)+jitter);
    if(t>end||trans<.018)break;
    vec3 p=eye+t*d;
    float a=density(p)*(1.-smoothstep(328.,487.,t))*(.034+.82*smoothstep(150.,350.,length(p.xz+vec2(0.,68.))));
    if(a<.007)continue;
    a*=.019+.981*smoothstep(27.,81.,abs(p.x-285.));
    float alpha=1.-exp(-a*len*.116);
    float h=sat((p.y+58.)*.025);
    float shadow=cloudBody(p+uKey*8.67);
    float sunlit=sat(.822-2.46*shadow+.26*a);
    vec3 q=(farProj*vec4(p,1.)).xyz*.5+.5;
    float rock=texture(farShadow,q);
    float atten=mix(1.,rock,1.-smoothstep(.37,.5,max(abs(q.x-.5),abs(q.y-.5))));
    float illumination=sat(.12+.335*h+(.593*sunlit+.078*(1.-a))*(.61+.39*atten));
    vec3 rgb=mix(shade,sun,illumination);
    rgb+=sun*(.077*phase+.024)*(1.-a);
    col+=trans*alpha*rgb;
    trans*=1.-alpha;
  }
  gl_FragColor=vec4(col,1.-trans);
}`

// Ripples remove high-frequency detail, so the mirror can skip the fine
// stone, patina and wood layers. Only this pass clips at the water plane.
export const reflectedSurface =
  common +
  head +
  /* glsl */ `
#ifdef HALL
uniform sampler2D boardTex,polychromeTex;
#endif
uniform highp sampler3D radiance;
uniform vec3 lampOrigin,lampExtent;
uniform float clipY;
void main(){
  vec3 p=vWorld;
  if(p.y<clipY) discard;
  vec3 n=normalize(vNormal);
  if(dot(n,cameraPosition-p)<0.)n=-n;
  float k=vKind,illum=0.;
  vec3 color=vColor;
#ifdef LEAF
  vec4 foliage=branch();
  if(foliage.a<.272)discard;
  color*=foliage.rgb*1.19;
  n=normalize(n*.27+vec3(0.,.76,0.));
#endif
#ifdef HALL
  if(k==7.)illum=1.;
  if(k==11.){color=texture2D(boardTex,vec2((vUv.x+floor(vUv.y*.125))/3.,fract(vUv.y*.125))).rgb;illum=.397;}
  if(k==17.)color*=texture2D(polychromeTex,vUv).rgb;
  if(k==6.)color*=.921;
#endif
#if defined(ROCK) || defined(SLOPE)
  color*=mix(vec3(.49,.48,.46),vec3(.36,.41,.22),smoothstep(.36,.9,n.y));
#endif
  float incidence=sat(dot(n,uBounce));
  vec3 rgb=color*palette(vec3(.64,.693,.746),vec3(.52,.391,.36),vec3(.167,.246,.337));
  rgb+=color*daylight()*(.15+.38*incidence);
  float field=texture(radiance,(p+n*.37-lampOrigin)/lampExtent).r;
  rgb+=field*vec3(.74,.357,.101)*(.14+.51*uDusk+.79*uNight);
  gl_FragColor=vec4(atmosphere(mix(rgb,color*1.37,illum),p),1.);
}`
