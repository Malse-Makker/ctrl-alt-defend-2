// The materials: rooms, floor, glass, puppets, and their shadow versions. All share the stage's uniforms.
import * as THREE from 'three';
import { COMMON, FADE, LIGHT, PUPPET } from './glsl';

type U = Record<string, THREE.IUniform>;

const POS = /* glsl */ `
uniform vec3 uLo, uSpan;
vec3 local(){ return uLo+(position*32767.0+32768.0)/65535.0*uSpan; }
`;

const base = (u: U, extra: U = {}): { uniforms: U } => ({ uniforms: { ...u, ...extra } });

export function roomMaterial(u: U, g: THREE.BufferGeometry): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...base(u, { uLo: { value: new THREE.Vector3(...g.userData.lo) }, uSpan: { value: new THREE.Vector3(...g.userData.span) } }),
    vertexShader: `${COMMON}${POS}
      attribute vec2 aSurf; attribute vec4 aCol; attribute vec3 aSky, aLamp;
      varying vec3 vP,vN,vC,vSky,vLamp; varying float vS;
      void main(){ vec3 p=local(); vP=p; vN=normal; vC=aCol.rgb; vSky=aSky*aSky; vLamp=aLamp*aLamp; vS=aSurf.y; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }`,
    fragmentShader: `${COMMON}uniform vec3 uOut0,uOut1;${LIGHT}
      varying vec3 vP,vN,vC,vSky,vLamp; varying float vS;
      vec4 pane(vec3 p){
        // the world outside: a sky and a row of roofs, never in focus
        float a=(abs(vN.z)>0.5?p.x:p.z);
        float y=clamp((p.y-0.4)/1.8,0.0,1.0);
        vec3 c=mix(uOut0,uOut1,y*y);
        float b=texture(uNoise,vec2(floor(a*1.35)/37.0,0.31)).a;
        float roof=0.72+b*0.75;
        float k=smoothstep(0.02,-0.02,p.y-roof);
        vec3 bc=mix(uOut1*0.42,uOut0*0.55,0.35+0.3*b);
        float w=step(0.45,texture(uNoise,vec2(floor(a*9.0)/64.0,floor(p.y*11.0)/64.0)).a);
        bc+=vec3(1.0,0.72,0.36)*w*uLamp*0.55*step(0.25,fract(a*9.0))*step(0.35,fract(p.y*11.0));
        c=mix(c,bc,k*0.85);
        return vec4(c*1.45,0.18*(1.0-k)*min(1.0,uSunCol.r));
      }
      void main(){
        int s=int(vS+0.5);
        vec4 c;
        if(s==12) c=pane(vP);
        else { Px q; q.p=vP; q.n=vN; q.alb=lin(vC); q.sky=vSky; q.lamp=vLamp*2.0; q.ao=1.0; q.surf=s; q.obj=vP; c=shade(q); }
        gl_FragColor=vec4(tone(c.rgb),c.a);
      }`,
  });
}

export function glassMaterial(u: U, g: THREE.BufferGeometry): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...base(u, { uLo: { value: new THREE.Vector3(...g.userData.lo) }, uSpan: { value: new THREE.Vector3(...g.userData.span) } }),
    vertexShader: `${COMMON}${POS} varying vec3 vP,vN; void main(){ vec3 p=local(); vP=p; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }`,
    fragmentShader: `${COMMON}${LIGHT} varying vec3 vP,vN; ${GLASS_FRAG}`,
    transparent: true,
    depthWrite: false,
    ...GLASS_BLEND,
  });
}

const GLASS_FRAG = /* glsl */ `
void main(){
  vec3 v=normalize(uEye-vP), n=normalize(vN);
  if(dot(n,v)<0.0) discard;
  float f=pow(1.0-clamp(dot(n,v),0.0,1.0),3.0);
  float st=smoothstep(0.30,0.34,fract((vP.x+vP.z)*0.55+vP.y*0.42))*(1.0-smoothstep(0.44,0.48,fract((vP.x+vP.z)*0.55+vP.y*0.42)));
  vec3 e=envLook(reflect(-v,n),0.08);
  vec3 c=vec3(0.55,0.78,0.74)*uSkyCol*0.35+e*(0.25+f)+uSunCol*sunWin(vP)*0.12+uSkyCol*st*0.22;
  gl_FragColor=vec4(tone(c),0.14+f*0.4+st*0.07);
}`;

const GLASS_BLEND = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;

/** The table the model stands on, with the soft shadow of the plinth. */
export function tableMaterial(u: U): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...base(u),
    vertexShader: `${COMMON} varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }`,
    fragmentShader: `${COMMON} uniform vec3 uBg; ${LIGHT} varying vec3 vP;
      float box(vec2 p, vec2 b, float r){ vec2 d=abs(p)-b+r; return length(max(d,0.0))+min(max(d.x,d.y),0.0)-r; }
      void main(){
        vec2 c=uRoom.xy*0.5, p=vP.xz-c;
        float d0=box(p,c+0.45,0.1);
        float d1=box(p+uKeyDir.xz/max(uKeyDir.y,0.3)*0.9,c+0.4,0.4);
        float ao=1.0-0.75*exp(-max(d0,0.0)*1.5)-0.10*exp(-max(d0,0.0)*0.35);
        float sh=mix(0.62,1.0,smoothstep(-0.5,1.6,d1));
        float g=texture(uNoise,vP.xz*0.8).a*0.5+texture(uNoise,vP.xz*0.13).r*0.5;
        vec3 v=normalize(uEye-vP);
        vec3 col=uBg*(0.92+0.22*g);
        float pool=exp(-dot(p,p)/(dot(c,c)*2.4));
        col*=(0.55+1.15*pool)*ao*sh;
        col+=uSunCol*0.018*pool*sh;
        gl_FragColor=vec4(tone(col*1.5),0.0);
      }`,
  });
}

/** Things added on top of the picture (light shafts, sparks). */
export const ADD_BLEND = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true, depthWrite: false } as const;

export function floorMaterial(u: U, map: THREE.Texture, gloss: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...base(u, { uMap: { value: map }, uGloss: { value: gloss } }),
    vertexShader: `${COMMON} varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }`,
    fragmentShader: `${COMMON}${LIGHT} varying vec3 vP; uniform sampler2D uMap; uniform float uGloss; uniform vec3 uOut0,uOut1;
      /** The windows, mirrored in a polished floor. */
      vec3 mirror(vec3 p, vec3 r, float gl){
        vec3 o=vec3(0.0);
        for(int i=0;i<MAXW;i++){
          if(i>=uWinN) break;
          vec4 w=uWinR[i], s=uWinS[i];
          float t,a;
          if(s.x<0.5){ if(r.z>-0.02) continue; t=(s.z-p.z)/r.z; a=p.x+r.x*t; }
          else { if((s.x<1.5?-r.x:r.x)<0.02) continue; t=(s.z-p.x)/r.x; a=p.z+r.z*t; }
          if(t<0.0) continue;
          float y=p.y+r.y*t, e=0.05+t*0.10;
          float m=smoothstep(w.x-e,w.x+e,a)*(1.0-smoothstep(w.y-e,w.y+e,a))*smoothstep(w.z-e,w.z+e,y)*(1.0-smoothstep(w.w-e,w.w+e,y));
          float pw=(w.y-w.x)/s.y; float d=abs(fract((a-w.x)/pw+0.5)-0.5)*pw;
          m*=mix(1.0,smoothstep(0.0,0.05+e,d),0.6);
          o+=mix(uOut0,uOut1,0.4)*m;
        }
        return o*gl;
      }
      void main(){
        vec2 uv=vec2(vP.x/uRoom.x,vP.z/uRoom.y);
        vec4 m=texture(uMap,vec2(uv.x,1.0-uv.y));
        vec3 alb=lin(m.rgb);
        vec3 sky=texture(uFloorL,vec2(uv.x,1.0-uv.y*0.5)).rgb; sky*=sky;
        vec3 lamp=texture(uFloorL,vec2(uv.x,0.5-uv.y*0.5)).rgb; lamp*=lamp;
        vec3 n=vec3(0.0,1.0,0.0);
        vec3 v=normalize(uEye-vP);
        float sh=shadow(vP,n);
        vec3 L=sky*uSkyCol+uKeyCol*uKeyDir.y*mix(1.0,sh,0.86)*mix(0.6,1.0,sky.g)+lamp*2.0*uLamp;
        float sw=0.0;
        if(uSunCol.r+uSunCol.g>0.02){ sw=sunWin(vP)*sh; L+=uSunCol*sw*(0.35+uSunDir.y); }
        vec3 c=alb*L;
        float gl=uGloss*m.a;
        vec3 r=reflect(-v,n);
        float f=0.10+0.9*pow(1.0-v.y,4.0);
        c+=mirror(vP,r,gl)*f*2.4*mix(0.5,1.0,sh);
        c+=uSkyCol*gl*0.05*f*sky;
        vec3 h=normalize(v+uKeyDir);
        c+=uKeyCol*sh*pow(max(h.y,0.0),60.0)*gl*0.18;
        gl_FragColor=vec4(tone(c),smoothstep(1.4,2.6,dot(uSunCol*sw,vec3(0.4))*alb.g)*0.12);
      }`,
  });
}

export function puppetMaterial(u: U, g: THREE.BufferGeometry): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...base(u, { uLo: { value: new THREE.Vector3(...g.userData.lo) }, uSpan: { value: new THREE.Vector3(...g.userData.span) } }),
    vertexShader: `${COMMON}${POS}
      attribute vec2 aSurf; attribute vec4 aCol;
      varying vec3 vP,vN,vC,vSky,vLamp,vO; varying float vS,vAo; varying vec4 vFx;
      ${PUPPET}
      void main(){
        vec3 p=local(), n=normal; vO=p;
        puppet(p,n);
        vP=p; vN=n; vC=aCol.rgb; vAo=aCol.a*aCol.a*(0.62+0.38*aCol.a)+0.05; vS=aSurf.y; vFx=iC;
        vec2 uv=clamp(vec2(iPos.x/uRoom.x,iPos.z/uRoom.y),0.01,0.99);
        vec3 a=textureLod(uFloorL,vec2(uv.x,1.0-uv.y*0.5),0.0).rgb, b=textureLod(uFloorL,vec2(uv.x,0.5-uv.y*0.5),0.0).rgb;
        vSky=mix(a*a,vec3(1.0),0.35+0.3*clamp(p.y,0.0,1.0)); vLamp=b*b*2.0;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);
      }`,
    fragmentShader: `${COMMON}${LIGHT}${FADE}
      varying vec3 vP,vN,vC,vSky,vLamp,vO; varying float vS,vAo; varying vec4 vFx;
      void main(){
        fadeOut(vFx.z);
        Px q; q.p=vP; q.n=vN; q.alb=lin(vC); q.sky=vSky; q.lamp=vLamp; q.ao=vAo; q.surf=int(vS+0.5); q.obj=vO;
        vec4 c=shade(q);
        float l=dot(c.rgb,vec3(0.3,0.55,0.15));
        c.rgb=mix(c.rgb,vec3(l)*vec3(0.72,0.86,1.1),vFx.y*0.8);
        c.a*=1.0-vFx.y;
        c.rgb=mix(c.rgb,vec3(1.7,1.6,1.4),vFx.x*0.75);
        gl_FragColor=vec4(tone(c.rgb),c.a);
      }`,
  });
}

export function puppetGlass(u: U, g: THREE.BufferGeometry): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...base(u, { uLo: { value: new THREE.Vector3(...g.userData.lo) }, uSpan: { value: new THREE.Vector3(...g.userData.span) } }),
    vertexShader: `${COMMON}${POS} varying vec3 vP,vN; ${PUPPET} void main(){ vec3 p=local(), n=normal; puppet(p,n); vP=p; vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }`,
    fragmentShader: `${COMMON}${LIGHT} varying vec3 vP,vN; ${GLASS_FRAG}`,
    transparent: true,
    depthWrite: false,
    ...GLASS_BLEND,
  });
}

export function roomCaster(u: U, g: THREE.BufferGeometry): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...base(u, { uLo: { value: new THREE.Vector3(...g.userData.lo) }, uSpan: { value: new THREE.Vector3(...g.userData.span) } }),
    vertexShader: `${POS} void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(local(),1.0); }`,
    fragmentShader: `void main(){ gl_FragColor=vec4(1.0); }`,
    side: THREE.DoubleSide,
    colorWrite: false,
  });
}

export function puppetCaster(u: U, g: THREE.BufferGeometry): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...base(u, { uLo: { value: new THREE.Vector3(...g.userData.lo) }, uSpan: { value: new THREE.Vector3(...g.userData.span) } }),
    vertexShader: `uniform float uTime; ${POS}${PUPPET} varying float vF; void main(){ vec3 p=local(), n=normal; puppet(p,n); vF=iC.z; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }`,
    fragmentShader: `varying float vF; void main(){ if(vF>0.6) discard; gl_FragColor=vec4(1.0); }`,
    colorWrite: false,
  });
}
