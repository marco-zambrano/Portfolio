import * as THREE from 'three';
import { NOISE } from '../shaders';

/**
 * Roca de cada capa, iluminación (linterna + luz de día que entra por la boca
 * + calor propio) y ondas sísmicas. La comparten el túnel principal, la
 * cámara del núcleo y la galería lateral de los proyectos.
 */
export const MAXL = 8;

/** Uniforms compartidos por todo lo que es roca. */
export function rockUniforms() {
  return {
    uT: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uLDir: { value: new THREE.Vector3(0, -1, 0) },
    uLamp: { value: 1 },
    uFog: { value: new THREE.Color('#0d0806') },
    uFogD: { value: 0.03 },
    uHeat: { value: 0 },
    /** Longitud (s) en la que empieza cada capa; las que sobran quedan muy abajo. */
    uB: { value: new Array<number>(MAXL).fill(1e5) },
    /** Fuerza de la frontera más cercana a la cámara (se enciende al cruzarla). */
    uBurn: { value: 0 },
    uQ: { value: new THREE.Vector3(0, 9999, 0) },
    uQt: { value: -99 },
  };
}

export type RockUniforms = ReturnType<typeof rockUniforms>;

/** GLSL: albedo y emisión de la roca de la capa i en el punto p (s = longitud del pozo). */
export const ROCK_GLSL = /* glsl */ `${NOISE}
#define MAXL ${MAXL}
uniform float uT,uLamp,uFogD,uHeat,uBurn,uQt;uniform vec3 uCam,uLDir,uFog,uQ;uniform float uB[MAXL];
float cell(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z);vec3 r=o+vec3(h31(i+o),h31(i+o+3.1),h31(i+o+7.7))-f;d=min(d,dot(r,r));}
  return sqrt(d);}
vec3 rock(int i,vec3 p,float s,out float em,out float spec){
  em=0.;spec=.15;
  float n=vn3(p*.35),n2=vn3(p*1.3+4.),n3=vn3(p*3.7);
  if(i==0){ // Suelo: tierra con raíces y piedras
    vec3 c=mix(vec3(.42,.32,.22),vec3(.58,.46,.32),n);
    float root=1.-smoothstep(0.,.04,abs(vn3(p*vec3(.6,.15,.6))-.5));
    c=mix(c,vec3(.2,.14,.09),root*.8);
    float peb=smoothstep(.28,.2,cell(p*.9));c=mix(c,vec3(.66,.62,.56),peb*.7);
    return c*(.8+.35*n2);
  }
  if(i==1){ // Corteza: estratos sedimentarios con cantos rodados
    float b=fract(-s*.09+n*1.4);
    vec3 a=mix(vec3(.74,.62,.44),vec3(.55,.5,.46),step(.5,fract(b*3.)));
    a=mix(a,vec3(.62,.38,.24),smoothstep(.7,.95,b));
    float peb=smoothstep(.22,.14,cell(p*1.4+9.));a=mix(a,vec3(.82,.78,.7),peb*.8);spec+=peb*.4;
    return a*(.78+.3*n2);
  }
  if(i==2){ // Manto superior: peridotita verde oliva con cristales de olivino
    vec3 c=mix(vec3(.2,.24,.14),vec3(.36,.38,.2),n)*(.75+.4*n2);
    float xl=smoothstep(.2,.1,cell(p*2.2));c=mix(c,vec3(.62,.72,.28),xl);spec+=xl*1.6;
    float hot=1.-smoothstep(0.,.03,abs(n-.5));em+=hot*.35;
    return c;
  }
  if(i==3){ // Manto inferior: roca densa con red de grietas encendidas
    vec3 c=mix(vec3(.18,.08,.05),vec3(.32,.14,.08),n2)*(.7+.5*n3);
    float cr=1.-smoothstep(0.,.035,abs(vn3(p*.28+uT*.01)-.5));
    float cr2=1.-smoothstep(0.,.03,abs(vn3(p*.9+2.)-.5));
    em+=(cr*.9+cr2*.4)*(.75+.25*sin(uT*2.+s*.2));
    return c;
  }
  if(i==4){ // Núcleo externo: hierro líquido que fluye
    float f=vn3(vec3(p.x*.3,s*.12-uT*.6,p.z*.3))*.6+vn3(p*.8-vec3(0.,uT*.9,0.))*.4;
    vec3 c=mix(vec3(.5,.12,.02),vec3(1.,.55,.15),smoothstep(.35,.75,f));
    em+=.55+.6*smoothstep(.5,.9,f);spec=1.2;
    return c*.6;
  }
  // Núcleo interno y centro: hierro cristalino, facetas al rojo blanco
  float c0=cell(p*.55);float edge=smoothstep(.06,0.,abs(c0-cell(p*.55+.02))*8.);
  vec3 c=mix(vec3(.55,.2,.06),vec3(1.,.7,.35),h31(floor(p*.55)));
  em+=.5+edge*1.2+.2*sin(uT*1.3+h31(floor(p*.55))*6.);spec=1.;
  return c*.5;
}
int layerAt(vec3 p,float s,out float edge){
  int idx=0;edge=0.;
  float j=(vn3(p*.3)-.5)*7.+(vn3(p*1.4)-.5)*2.;
  for(int k=1;k<MAXL;k++){float b=uB[k]+j;if(s>b)idx=k;edge=max(edge,exp(-abs(s-b)*1.4));}
  return idx;
}
vec3 light(vec3 alb,vec3 n,vec3 w,float s,float em,float spec,float edge){
  vec3 L=w-uCam;float d=length(L);L/=d;
  float cone=smoothstep(.72,.93,dot(L,uLDir));
  float att=1./(1.+.006*d*d);
  float lam=max(dot(n,-L),0.);
  float sp=pow(max(dot(reflect(L,n),-L),0.),24.)*spec;
  float day=exp(-max(s,0.)/18.)*.8+.035;
  vec3 lamp=vec3(1.,.88,.72)*uLamp*(cone*att*(lam*1.05+sp*1.4)+att*lam*.07);
  vec3 col=alb*(day+lamp)*.85+alb*em*1.3+vec3(1.,.42,.12)*em*.25;
  // Frontera entre capas: un borde de brasas, más vivo cuando la cámara la cruza
  col+=vec3(1.,.4,.1)*edge*(.4+uBurn*2.)*(.7+.3*sin(uT*5.+w.x));
  col+=vec3(1.,.5,.2)*uHeat*.12*alb;
  // Onda sísmica: anillo que se expande desde el clic
  float age=uT-uQt;float qd=length(w-uQ);
  col+=vec3(1.,.6,.3)*exp(-pow(qd-age*16.,2.)*.25)*exp(-age*1.4)*1.4;
  float f=1.-exp(-uFogD*uFogD*d*d);
  return mix(col,uFog,clamp(f,0.,1.));
}`;

/** GLSL del vertex shader: desplaza la pared con ruido y con la onda sísmica. */
export const DISPLACE_GLSL = /* glsl */ `${NOISE}
uniform float uT,uQt;uniform vec3 uQ;
vec3 displace(vec3 p,vec3 n,float amp){
  float d=(vn3(p*.32)*.9+vn3(p*1.1+3.)*.35+vn3(p*3.)*.12-.68)*amp;
  float age=uT-uQt;float qd=length(p-uQ);
  d+=sin(qd*1.2-age*16.)*.5*exp(-age*1.4)*exp(-abs(qd-age*16.)*.25);
  return p+n*d;
}`;
