import * as THREE from 'three';
import { NOISE, TERRAIN } from '../shaders';
import { ACC, EMB } from '../palette';
import { dotTexture } from '../textures';
import type { SceneContext } from '../types';

const MAX_BOUNDS = 10;

/**
 * Centro horizontal de la perforación a cada profundidad: serpentea a izquierda
 * y derecha, y arranca recta desde el cráter. Igual en GLSL y en JS (las
 * chispas salen de la punta).
 */
const HOLE_X_GLSL = /* glsl */ `float holeX(float y){float k=1.-smoothstep(-34.,-9.,y);
  return k*(3.6*sin(y*.043+.6)+2.1*sin(y*.107+1.3)+.9*sin(y*.26+4.));}`;
export function holeX(y: number) {
  const t = Math.min(1, Math.max(0, (y + 9) / -25));
  const k = t * t * (3 - 2 * t);
  return k * (3.6 * Math.sin(y * 0.043 + 0.6) + 2.1 * Math.sin(y * 0.107 + 1.3) + 0.9 * Math.sin(y * 0.26 + 4));
}
/** Radio del núcleo: grande, para que se lea como la curvatura del centro de la Tierra. */
const CORE_R = 140;
const HALF_W = 110;

export interface SectionOptions {
  /** Profundidad de la cima del núcleo. */
  coreY: number;
}

/**
 * Corte lateral de la Tierra en el plano z = 0: estratos ondulados (cada uno
 * con su textura), fronteras de acento donde empieza cada sección, la
 * perforación que baja desde el cráter y el núcleo al fondo. El borde superior
 * sigue la misma función de altura que la superficie, así que calza con ella.
 */
export function createSection(ctx: SceneContext, { coreY }: SectionOptions) {
  const top = 14;
  const bottom = coreY - 80;
  const geo = new THREE.PlaneGeometry(HALF_W * 2, top - bottom, 1, 1);
  geo.translate(0, (top + bottom) / 2, 0);

  // Color de cada profundidad: lo calcula world.ts con la misma escala que el fondo de la página
  const GRAD = 256;
  const gradData = new Uint8Array(GRAD * 4);
  const grad = new THREE.DataTexture(gradData, GRAD, 1);
  grad.colorSpace = THREE.SRGBColorSpace;
  grad.magFilter = grad.minFilter = THREE.LinearFilter;

  const uniforms = {
    ...ctx.uniforms,
    uGrad: { value: grad },
    uTop: { value: top },
    uBottom: { value: bottom },
    uBounds: { value: new Array<number>(MAX_BOUNDS).fill(-9999) },
    uBoundN: { value: 0 },
    uTip: { value: -9 },
    uHoleW: { value: 1.05 },
    uHeat: { value: 0 },
    uCoreC: { value: coreY - CORE_R },
    uCoreR: { value: CORE_R },
    uAcc: { value: ACC },
    uEmb: { value: EMB },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: /* glsl */ `${NOISE}${TERRAIN}
      #define MAXB ${MAX_BOUNDS}
      uniform sampler2D uGrad;uniform float uT,uTop,uBottom,uTip,uHoleW,uHeat,uCoreC,uCoreR;
      uniform float uBounds[MAXB];uniform int uBoundN;uniform vec3 uAcc,uEmb;
      varying vec2 vP;
      float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
      // Línea antialias de grosor w píxeles sobre el valor v (cruza cero en la línea)
      float aline(float v,float w){return 1.-smoothstep(w*.5,w*.5+1.,abs(v)/fwidth(v));}
      ${HOLE_X_GLSL}
      void main(){
        float x=vP.x,y=vP.y;
        // El terreno nunca baja de -15: más abajo no hace falta calcular el borde
        if(y>-15.){if(y>terrain(vec2(x,0.),uT))discard;}

        vec3 base=texture2D(uGrad,vec2(clamp((uTop-y)/(uTop-uBottom),0.,1.),.5)).rgb;
        // Trazos: oscuros sobre roca clara, claros sobre roca oscura
        vec3 ink=mix(vec3(.85,.8,.74),vec3(.012,.008,.006),smoothstep(.12,.22,lum(base)));
        vec3 col=base;
        // Sobre roca oscura los trazos claros resaltan más: se atenúan
        float k0=mix(.45,1.,smoothstep(.12,.22,lum(base)));

        // Estrato actual y su textura
        int layer=0;
        for(int i=0;i<MAXB;i++){if(i>=uBoundN)break;
          float fi=float(i);
          // Ondulación con senos (barato) en vez de ruido fractal
          float by=uBounds[i]+sin(x*.06+fi*1.7)*1.6+sin(x*.11+fi*4.1)*.9+sin(x*.23+fi*2.3)*.45;
          if(y<by)layer=i+1;
          float d=y-by;
          col=mix(col,uAcc,aline(d,1.6)*.75);
          col=mix(col,uAcc,aline(d+1.1,.8)*.35);
        }
        float w=vn(vec2(x*.03,y*.02+float(layer)))*4.;
        int pat=layer-3*(layer/3);
        if(pat==0){float k=(y+w)*.55;col=mix(col,ink,aline(fract(k)-.5,.9)*.16*k0);}
        else if(pat==1){vec2 g=vec2(x,y+w)/2.2;vec2 c=fract(g)-.5;float hsh=fract(sin(dot(floor(g),vec2(12.9898,78.233)))*43758.5);
          float dd=length(c+vec2(hsh-.5,fract(hsh*7.1)-.5)*.5);col=mix(col,ink,(1.-smoothstep(.1,.16,dd))*step(.45,hsh)*.18*k0);}
        else{float k=(y+w*.6)*.9;float dash=step(.55,fract(x*.18+float(layer)*.37+floor(k)*.5));col=mix(col,ink,aline(fract(k)-.5,.8)*dash*.18*k0);}

        // Calor que sube del núcleo
        float dc=length(vec2(x,y-uCoreC))-uCoreR;
        col=mix(col,uAcc,exp(-max(dc,0.)/7.)*.16);

        // Perforación: un camino que serpentea desde el cráter hasta la punta,
        // con ancho variable, bordes dentados y fondo redondeado e irregular
        float fw=fwidth(x);
        float px=holeX(y);
        float dx=x-px;
        float hw=uHoleW*(.75+.6*vn(vec2(y*.16,2.)));
        float jag=(vn(vec2(y*1.8,dx<0.?5.:9.))-.5)*.55+(vn(vec2(y*3.2,dx<0.?1.:3.))-.5)*.12;
        float hwid=max(.35,hw+jag);
        float u=clamp(dx/hwid,-1.,1.);
        float bot=uTip-hwid*.95*sqrt(max(0.,1.-u*u))+(vn(vec2(x*2.2,7.))-.5)*.45;
        float side=hwid-abs(dx);
        float inHole=smoothstep(0.,fw*1.5,side)*smoothstep(0.,fw*1.5,y-bot);
        // Parpadeo de la luz de la punta
        float flick=1.+.07*sin(uT*13.)+.05*sin(uT*31.+1.);
        float heatUp=exp(-max(y-uTip,0.)/8.);

        // Grietas en la roca alrededor de la perforación, más vivas cerca de la punta
        float od=max(-side,0.);
        if(od<9.&&y>bot-3.){
          float mask=exp(-od/3.)*smoothstep(.22,.55,vn(vec2(x*.22,y*.16)+3.));
          float cr=max(aline(vn(vec2(x*.75,y*.5))-.5,1.1),aline(vn(vec2(x*1.6,y*1.1)+11.)-.5,.8)*.6)*mask;
          // En roca clara la grieta es una sombra; en roca oscura, un filo apenas iluminado
          float dk=1.-smoothstep(.12,.22,lum(base));
          col=mix(col,mix(base*.3,base*2.4+vec3(.03,.02,.015),dk),cr*.85);
          col+=uAcc*cr*exp(-length(vec2(dx,y-uTip))/4.5)*1.2*flick;
        }
        // Labio: la roca justo fuera del borde queda en sombra
        col*=1.-.35*exp(-od/.35)*(1.-inHole)*step(bot,y);

        // Interior: paredes en sombra, más oscuro en el centro y con el reflejo
        // naranja de la punta que se apaga hacia arriba
        float wall=pow(abs(u),2.2);
        vec3 inside=base*mix(.1,.38,wall);
        inside+=uAcc*heatUp*mix(.2,.6,wall)*flick;
        inside+=uEmb*(1.-smoothstep(0.,fw*3.,abs(side)))*mix(.15,.9,heatUp);
        col=mix(col,inside,inHole);

        // Luz de la punta sobre la roca cercana
        vec2 tv=vec2(x-holeX(uTip),y-uTip);
        float td=dot(tv,tv);
        col+=uAcc*exp(-td/(14.+uHeat*18.))*(.55+uHeat*.5)*flick;
        col+=uEmb*exp(-td/1.6)*.8*flick;

        // Núcleo: magma con ruido en movimiento
        if(dc<0.){vec2 q=vec2(x*.05,y*.05)+vec2(uT*.05,-uT*.08);float n=vn(q)*.65+vn(q*2.1+7.)*.35;
          vec3 m=mix(uAcc*.8,uEmb,smoothstep(.45,.75,n));m=mix(m,vec3(1.,.85,.6),smoothstep(-6.,-60.,dc)*.4);
          col=mix(m,uAcc,smoothstep(-3.,0.,dc)*.6);}
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  ctx.scene.add(mesh);

  // Chispas que salen de la punta de la perforación; más con el scroll rápido
  const NS = ctx.small ? 40 : 70;
  const sparks = Array.from({ length: NS }, () => ({ life: Math.random(), vx: 0, vy: 0, x: 0, y: 0 }));
  const spos = new Float32Array(NS * 3);
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
  const smat = new THREE.PointsMaterial({ color: EMB, size: 0.45, map: dotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const points = new THREE.Points(sgeo, smat);
  points.frustumCulled = false;
  ctx.scene.add(points);

  return {
    /** Profundidades (y) donde empieza cada estrato, una por sección. */
    setBounds(ys: number[]) {
      const b = uniforms.uBounds.value;
      for (let i = 0; i < MAX_BOUNDS; i++) b[i] = i < ys.length ? ys[i] : -9999;
      uniforms.uBoundN.value = Math.min(ys.length, MAX_BOUNDS);
    },
    /** Rellena el degradado de color por profundidad (y → color sRGB 0-255). */
    setGradient(colorAt: (y: number) => [number, number, number]) {
      for (let i = 0; i < GRAD; i++) {
        const y = top - (i / (GRAD - 1)) * (top - bottom);
        gradData.set([...colorAt(y), 255], i * 4);
      }
      grad.needsUpdate = true;
    },
    setVisible(v: boolean) {
      mesh.visible = points.visible = v;
    },
    update({ dt, velocity }: { dt: number; velocity: number }, tip: number) {
      uniforms.uTip.value = tip;
      const heat = Math.min(1, Math.abs(velocity) / 1500);
      uniforms.uHeat.value += (heat - uniforms.uHeat.value) * Math.min(1, dt * 4);
      const rate = 0.6 + uniforms.uHeat.value * 2.5;
      sparks.forEach((s, i) => {
        s.life += dt * rate * 0.9;
        if (s.life >= 1) {
          s.life = 0;
          s.x = holeX(tip) + (Math.random() - 0.5) * 1.2;
          s.y = tip;
          const a = Math.PI / 2 + (Math.random() - 0.5) * 1.6;
          const v = 2 + Math.random() * 4;
          s.vx = Math.cos(a) * v;
          s.vy = Math.sin(a) * v;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy -= 6 * dt;
        spos.set([s.x, s.y, 0.6 + (i % 5) * 0.1], i * 3);
      });
      sgeo.attributes.position.needsUpdate = true;
      smat.opacity = 0.5 + uniforms.uHeat.value * 0.5;
    },
  };
}
