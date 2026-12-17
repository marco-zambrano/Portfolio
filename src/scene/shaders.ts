/** Ruido de valor 2D/3D y fBm compartidos por la superficie y el núcleo. */
export const NOISE = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=p*2.03+17.1;a*=.5;}return v;}
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn3(p);p*=2.02;a*=.5;}return v;}`;

/**
 * Altura del terreno (sin las ondas del puntero). La usan la superficie y el
 * corte lateral, para que el borde superior del corte calce con el terreno.
 */
export const TERRAIN = /* glsl */ `
float terrain(vec2 p,float t){float r=length(p);
  float h=fbm(p*.045+vec2(0.,t*.012))*11.-5.5;
  h-=9.*exp(-r*r/42.);h+=2.2*exp(-pow(r-7.5,2.)/7.);return h;}`;
