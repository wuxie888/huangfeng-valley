// Atmospheric scenery of the high pass. The summit is matte-painted on a
// distant plane. Terrain, cranes and the near canopy have independent depth.
export const skyline = /* glsl */ `
uniform float approach;
uniform mat4 eyeMatrix;
uniform vec3 eye;
uniform vec4 framing;
uniform sampler2D summitTex;
vec4 peaks(vec3 ray) {
  // Project onto a fixed, distant vista in world coordinates.
  vec2 hit = eye.xy + ray.xy * ((eye.z + 760.)/max(.01,-ray.z));
  vec2 uv = (hit-vec2(0.,170.))*framing.xy+framing.zw;
  // Continue distant ranges into the wings of a wide lens. Once the
  // camera tips down, its oblique rays can cover several horizon widths.
  float side=uv.x-.5;
  float wing=max(abs(side)-.385,0.);
  uv.x=.5+sign(side)*(min(abs(side),.385)+.114*(1.-exp(-wing/.114)));
  vec3 c = texture2D(summitTex,clamp(uv,.001,.999)).rgb;
  float sun=length((uv-vec2(.458,.789))*vec2(1.777,1.));
  c+=vec3(.092,.056,.024)*exp(-sun*10.)*(.88+.12*sin(.75*uTime));
  // The three falling ribbons on the south face catch the morning sun.
  float x=uv.x-.017*uv.y;
  float spray=exp(-abs(x-.665)*262.)+exp(-abs(x-.69)*216.)+exp(-abs(x-.789)*242.);
  float shimmer=cloudNoise(vec2(uv.x*984.,uv.y*104.+uTime*14.))-.5;
  c+=shimmer*spray*smoothstep(.54,.82,c.b)*smoothstep(.15,.28,uv.y)*(1.-smoothstep(.44,.56,uv.y))*.64;
  float drift=cloudNoise(uv*vec2(27.,46.)+vec2(-.06*uTime,0.));
  c+=vec3(.038,.027,.016)*(drift-.5)*smoothstep(.29,.68,c.b);
  float curl=.62*cloudNoise(uv*vec2(9.,13.)-vec2(.14*uTime,0.))
            +.31*cloudNoise(uv*vec2(15.,17.)-vec2(.21*uTime,0.))
            +.07*cloudNoise(uv*vec2(72.,62.));
  float shore=uv.y+.16*(curl-.5);
  float cover=smoothstep(-.042,.174,shore-.091*wing);
  cover*=1.-smoothstep(.14,.63,wing-.16*(curl-.5));
  cover=mix(cover,smoothstep(-.002,.069,uv.y),smoothstep(156.,169.6,eye.y));
  return vec4(c,cover);
}
`
export const passageCloud = /* glsl */ `
uniform float approach;
float billow(vec3 p){
  vec3 pos=p*vec3(.00051,.00071,.00051)+vec3(-.00087,0.,.00011)*uTime;
  float a=texture(weather,pos).r;
  float b=texture(weather,pos*2.32-vec3(.241,.13,.27)).r;
  float c=texture(weather,pos*5.2+vec3(.33,.28,.84)).r;
  return a*.57+b*.283+c*.147;
}
float head(vec3 p){
  float broad=billow(p);
  float h=abs(p.y-91.+(broad-.5)*40.)/33.;
  float mass=(broad-.435)*5.6+.36-h*.86;
  float outer=smoothstep(8.,55.,abs(p.x+.20*(p.z-280.)));
  return smoothstep(-.35,.65,mass+.13*outer);
}
vec4 passClouds(vec3 d,float limit){
  float lo=(44.-eye.y)/d.y,hi=(133.-eye.y)/d.y;
  float begin=max(0.,min(lo,hi)),end=min(max(lo,hi),min(limit,364.));
  if(begin>=end)return vec4(0.);
  float len=(end-begin)/clamp(quality*1.25,18.,42.);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
  float tr=1.;
  vec3 col=vec3(0.);
  float sun=pow(sat(dot(d,normalize(vec3(-.067,.31,-1.)))),5.);
  for(int i=0;i<42;i++){
    float t=begin+len*(float(i)+jitter);
    if(t>end||tr<.009)break;
    vec3 p=eye+d*t;
    float density=head(p);
    float edge=texture(weather,p*.0068+vec3(-uTime*.004,.11,.013)).r;
    density=sat(density+.23*(edge-.51));
    density*=smoothstep(43.,66.,p.y)*(1.-smoothstep(111.,132.,p.y));
    density*=1.-smoothstep(253.,362.,t);
    if(density<.009)continue;
    float occ=head(p+vec3(-4.,9.,-7.));
    float lighting=sat(.34+.42*smoothstep(60.,130.,p.y)+.4*(density-occ)
        +.19*sun+.25*(edge-.5)-.095*occ);
    vec3 light=mix(vec3(.275,.465,.587),vec3(1.077,.927,.766),lighting);
    light+=vec3(.047,.059,.069)*(1.-density);
    float a=1.-exp(-len*density*.029);
    col+=tr*a*light;
    tr*=1.-a;
  }
  float proximity=1.-smoothstep(127.,169.,eye.y);
  return vec4(col,1.-tr)*(.034+.966*proximity);
}
`
