// One lighting model for everything on screen, so a stapler and a wall sit in the same room.
//
// Light has four sources: skylight (baked, tinted by the hour), a key light with a live shadow,
// the sun through the actual windows of the room (worked out per pixel, so the patches slide over
// the floor while the day passes), and the lamps (baked, faded in towards the evening).

export const SURF = { matte: 0, gloss: 1, metal: 2, wood: 3, fabric: 4, glow: 5, skin: 6, leaf: 7, paper: 8, screen: 9, lamp: 10, glass: 11, pane: 12, floor: 13 } as const;

export const COMMON = /* glsl */ `
precision highp float;
precision highp sampler2DShadow;
#define MAXW 6
uniform float uTime;
uniform vec3 uEye;
uniform vec3 uKeyDir, uKeyCol, uSkyCol, uGndCol;
uniform vec3 uSunDir, uSunCol;
uniform float uLamp, uExpo, uSat;
uniform vec3 uLift;
uniform vec4 uWinR[MAXW];   // from, to, sill, head
uniform vec4 uWinS[MAXW];   // side (0 n, 1 w, 2 e), panes, wall position, 0
uniform int uWinN;
uniform mat4 uShMat;
uniform sampler2DShadow uShadow;
uniform sampler2D uNoise;
uniform sampler2D uFloorL;
uniform vec4 uRoom;         // width, height in tiles, shadow texel, quality
uniform float uDark;        // lights out (0..1)
`;

export const LIGHT = /* glsl */ `
vec3 lin(vec3 c){ return c*c*(c*0.305306011+0.682171111)+c*0.012522878; }

float bar(float d, float w, float s){ return smoothstep(w-s, w+s, d); }

/** How much sun reaches p through the windows: 0 or 1 with edges that soften with distance. */
float sunWin(vec3 p){
  float lit = 0.0;
  for(int i=0;i<MAXW;i++){
    if(i>=uWinN) break;
    vec4 r=uWinR[i], s=uWinS[i];
    float t, a;
    if(s.x<0.5){ if(uSunDir.z>-0.05) continue; t=(s.z-p.z)/uSunDir.z; a=p.x+uSunDir.x*t; }
    else if(s.x<1.5){ if(uSunDir.x>-0.05) continue; t=(s.z-p.x)/uSunDir.x; a=p.z+uSunDir.z*t; }
    else { if(uSunDir.x<0.05) continue; t=(s.z-p.x)/uSunDir.x; a=p.z+uSunDir.z*t; }
    if(t<0.0) continue;
    float y=p.y+uSunDir.y*t;
    float e=0.012+t*0.011;
    float m=smoothstep(r.x-e,r.x+e,a)*(1.0-smoothstep(r.y-e,r.y+e,a))*smoothstep(r.z-e,r.z+e,y)*(1.0-smoothstep(r.w-e,r.w+e,y));
    if(m<=0.001) continue;
    float pw=(r.y-r.x)/s.y;
    float d=abs(fract((a-r.x)/pw+0.5)-0.5)*pw;
    m*=mix(1.0,bar(d,0.045,e),0.92);
    m*=mix(1.0,bar(abs(y-mix(r.z,r.w,0.7)),0.03,e),0.9);
    lit=max(lit,m);
  }
  return lit;
}

float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }

float shadow(vec3 p, vec3 n){
  vec4 q=uShMat*vec4(p+n*0.028,1.0);
  vec3 c=q.xyz/q.w*0.5+0.5;
  if(c.x<=0.0||c.x>=1.0||c.y<=0.0||c.y>=1.0||c.z>=1.0) return 1.0;
  c.z-=0.0012;
  float tx=uRoom.z;
  if(uRoom.w<0.5) return texture(uShadow,c);
  float a=ign(gl_FragCoord.xy)*6.2832;
  vec2 u=vec2(cos(a),sin(a))*tx*1.5;
  float s=texture(uShadow,c)*0.28;
  s+=texture(uShadow,vec3(c.xy+u,c.z))*0.18;
  s+=texture(uShadow,vec3(c.xy-u,c.z))*0.18;
  s+=texture(uShadow,vec3(c.xy+vec2(-u.y,u.x)*1.5,c.z))*0.18;
  s+=texture(uShadow,vec3(c.xy+vec2(u.y,-u.x)*1.5,c.z))*0.18;
  return s;
}

/** What a shiny thing sees: floor below, a bright band of windows, a calm ceiling. */
vec3 envLook(vec3 r, float rough){
  float e=0.06+rough*0.5;
  vec3 c=mix(uGndCol*0.55, uSkyCol*0.9, smoothstep(-e,e,r.y));
  float band=smoothstep(0.12-e,0.16+e,r.y)*(1.0-smoothstep(0.62-e,0.7+e,r.y))*smoothstep(0.1,-0.5-rough,r.z);
  c+=(uSkyCol*0.9+uSunCol*0.35)*band*(1.0-rough*0.55);
  c+=vec3(1.0,0.78,0.5)*uLamp*0.35*smoothstep(0.3,0.9,r.y);
  return c;
}

vec3 tone(vec3 x){
  x*=uExpo;
  // Half the curve per channel, half on the brightest channel, so mustard in the sun stays mustard.
  float pk=max(max(x.r,x.g),max(x.b,1e-4));
  float tp=(pk*(2.51*pk+0.03))/(pk*(2.43*pk+0.59)+0.14);
  x=mix((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), x*(tp/pk), 0.62);
  float l=dot(x,vec3(0.2126,0.7152,0.0722));
  x=clamp(mix(vec3(l),x,uSat),0.0,1.0);
  x=mix(x,x*(1.0-uLift)+uLift,0.6*(1.0-l));
  return pow(x,vec3(1.0/2.2));
}

struct Px { vec3 p, n, alb, sky, lamp; float ao; int surf; vec3 obj; };

/** Colour in light, and how much it should glow in a. */
vec4 shade(Px s){
  vec3 v=normalize(uEye-s.p);
  vec3 n=normalize(s.n);
  float nv=clamp(dot(n,v),0.0,1.0);
  vec3 alb=s.alb;
  float spec=0.0, gloss=24.0, refl=0.0, rough=0.5, wrap=0.18, rim=0.14;
  if(s.surf==1){ spec=0.55; gloss=70.0; refl=0.16; rough=0.12; }
  else if(s.surf==2){ spec=1.3; gloss=90.0; refl=1.0; rough=0.1; }
  else if(s.surf==3){
    float g=texture(uNoise,s.obj.xy*vec2(0.55,0.09)+s.obj.z*vec2(0.55,0.3)).r;
    float g2=texture(uNoise,s.obj.xz*vec2(0.21,2.3)+s.obj.y*0.7).g;
    alb*=0.80+0.42*g*g2*1.6;
    spec=0.3; gloss=34.0; refl=0.07; rough=0.35;
  }
  else if(s.surf==4){
    float w=texture(uNoise,(s.obj.xy+s.obj.z*0.7)*5.0).b;
    alb*=0.90+0.2*w; wrap=0.34; rim=0.32;
  }
  else if(s.surf==6){ wrap=0.42; rim=0.26; spec=0.12; gloss=16.0; }
  else if(s.surf==7){ wrap=0.5; spec=0.22; gloss=20.0; }
  else if(s.surf==8){ wrap=0.3; }

  float nl=dot(n,uKeyDir);
  float kd=clamp((nl+wrap)/(1.0+wrap),0.0,1.0);
  float sh=shadow(s.p,n);
  float hemi=0.5+0.5*n.y;
  vec3 light=s.sky*s.ao*mix(uGndCol,uSkyCol,hemi);
  light+=uKeyCol*kd*mix(1.0,sh,0.86)*(0.45+0.55*s.ao);
  light+=s.lamp*uLamp*mix(0.6,1.0,s.ao);
  float sw=0.0;
  if(uSunCol.r+uSunCol.g>0.02){
    float sd=clamp((dot(n,uSunDir)+wrap*0.6)/(1.0+wrap*0.6),0.0,1.0);
    if(sd>0.0){ sw=sunWin(s.p)*sh; light+=uSunCol*sw*(0.25+0.95*sd); }
  }
  vec3 c=alb*light;
  float f=pow(1.0-nv,4.0);
  if(refl>0.0){
    vec3 e=envLook(reflect(-v,n),rough)*mix(0.45,1.0,s.ao)*max(dot(s.sky,vec3(0.45)),0.25);
    c = s.surf==2 ? alb*(light*0.28+e*1.25) + e*f*0.5 : c+e*(refl*0.35+f*0.55);
  }
  if(spec>0.0){
    vec3 h=normalize(v+uKeyDir);
    float sp=pow(max(dot(n,h),0.0),gloss)*spec;
    c+=(uKeyCol*sh+uSunCol*sw)*sp*(s.surf==2?alb*1.6:vec3(0.9));
  }
  c+=uSkyCol*f*rim*s.ao*max(s.sky.g,0.3);
  float glow=0.0;
  if(s.surf==5){ c=alb*2.1; glow=0.85; }
  else if(s.surf==10){ float on=0.18+0.95*uLamp; c=alb*(0.55*light+on*1.75); glow=uLamp*0.8; }
  else if(s.surf==9){
    float ln=0.86+0.14*sin(s.obj.y*420.0);
    float tx=texture(uNoise,floor(vec2(s.obj.x*46.0,s.obj.y*26.0+floor(uTime*1.7)))/64.0).r;
    float rows=step(0.35,fract(s.obj.y*26.0));
    c=alb*(0.34+0.95*step(0.52,tx)*rows)*ln*1.35+envLook(reflect(-v,n),0.05)*(0.05+f*0.5);
    glow=0.5;
  }
  return vec4(c,glow);
}
`;

/** Moves the parts of people, towers and doors. See art/blender/people.py and towers.py for the numbers. */
export const PUPPET = /* glsl */ `
attribute vec4 aPivot;
attribute vec4 iPos;   // x, y, z, turn
attribute vec4 iA;     // step phase, stride, kick, squash
attribute vec4 iB;     // aim, spin, open, lean
attribute vec4 iC;     // flash, chill, fade, scale
vec3 rx(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);}
vec3 ry(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
vec3 rz(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
void puppet(inout vec3 p, inout vec3 n){
  int an=int(aPivot.w+0.5);
  vec3 pv=aPivot.xyz;
  vec3 q=p-pv;
  if(an>0 && an<16){
    float ph=iA.x, am=iA.y;
    if(an==5||an==6){
      float f=an==5?ph:ph+3.14159;
      float a=-sin(f)*0.78*am;
      q=rx(q,a); n=rx(n,a);
      q.y+=max(0.0,cos(f))*0.075*am;
      p=q+pv;
    } else {
      if(an==2){ float a=sin(ph*2.0+0.7)*0.06*am; float b=sin(ph)*0.09*am; q=rz(rx(q,a),b); n=rz(rx(n,a),b); }
      else if(an==3){ float a=sin(ph)*0.7*am; q=rx(q,a); n=rx(n,a); }
      else if(an==4){ float a=-sin(ph)*0.7*am; q=rx(q,a); n=rx(n,a); }
      else if(an==7){ float a=sin(ph*2.0)*0.06*am; q=rx(q,a); n=rx(n,a); }
      p=q+pv;
      float ln=iB.w, ro=sin(ph)*0.07*am;
      vec3 b=p-vec3(0.0,0.4,0.0);
      b=rz(rx(b,ln),ro); n=rz(rx(n,ln),ro);
      p=b+vec3(0.0,0.4,0.0);
      p.y+=(abs(cos(ph))-0.5)*0.055*am+iA.z*0.08;
    }
  } else if(an>=16){
    float k=iA.z;
    if(an==17){ q=rx(q,-k*0.13); n=rx(n,-k*0.13); q.z-=k*0.075; p=q+pv; }
    else if(an==18||an==24){ q=ry(q,iB.y); n=ry(n,iB.y); p=q+pv; }
    else if(an==19||an==25){ q=rz(q,iB.y); n=rz(n,iB.y); p=q+pv; }
    else if(an==23||an==28){ q=rx(q,iB.y); n=rx(n,iB.y); p=q+pv; }
    else if(an==20||an==26){ p.y+=sin(uTime*2.1+iPos.x*3.0)*0.006+k*0.035; }
    else if(an==21){ p.y+=k*0.1; }
    else if(an==27){ p.z+=0.05-k*0.16; }
    else if(an==22){ float a=sin(uTime*1.7+iPos.z*2.0)*0.02+sin(k*18.0)*k*0.14; q=rz(q,a); n=rz(n,a); p=q+pv; }
    else if(an==30){ float a=iB.z*1.35; q=ry(q,-a); n=ry(n,-a); p=q+pv; }
    else if(an==31){ float a=iB.z*1.35; q=ry(q,a); n=ry(n,a); p=q+pv; }
    else if(an==32){ q=rz(q,-iB.x); n=rz(n,-iB.x); p=q+pv; }
    else if(an==33){ q=rz(q,-iB.y); n=rz(n,-iB.y); p=q+pv; }
    else if(an==34){ q=rx(q,-iB.y); n=rx(n,-iB.y); p=q+pv; }
    else if(an==36){ float t=clamp(iB.z*2.0-0.6,0.0,1.0); float a=t*1.4; q=rx(q,a); n=rx(n,a); p=q+pv; }
    else if(an==37){ p.y=pv.y+q.y*mix(0.07,1.0,iB.z); }
    else if(an==38){ p.xz+=normalize(pv.xz)*iB.z; }
    else if(an==39){ vec2 d=normalize(pv.xz); p.xz+=d*iB.z*clamp(dot(p.xz,d)*3.4,0.0,1.0); }
    else if(an==35){ float a=iB.z*1.45; q=rx(q,a); n=rx(n,a); p=q+pv; }
    else if(an==40){ p.y+=pv.y*k*(2.0-k); }
    else if(an==41){ p.xz-=vec2(sin(iB.x),cos(iB.x))*iB.z; }
    if(an==16||an==17||an==35||an==36||(an>=24&&an<=28)){ p=ry(p,iB.x); n=ry(n,iB.x); }
  }
  float sq=iA.w;
  p*=vec3(1.0-sq*0.5,1.0+sq,1.0-sq*0.5)*iC.w;
  p=ry(p,iPos.w)+iPos.xyz;
  n=ry(n,iPos.w);
}
`;

export const FADE = /* glsl */ `
void fadeOut(float f){
  if(f<=0.0) return;
  if(ign(gl_FragCoord.xy)<f) discard;
}
`;
