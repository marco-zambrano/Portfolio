import * as THREE from 'three';
import { LAYERS } from '../../lib/geology';
import { LOCALE, pageLang } from '../../lib/i18n';
import type { Theme } from '../../lib/theme';
import { canvasTexture } from '../kit';
import { LINE_GLSL, MAX_B, type LineUniforms } from './lines';
import { LENGTH, type Path } from './path';

/** Dirección desde la que mira la vista exterior (horizontal). */
export const OUT_DIR = new THREE.Vector3(1, 0, 0.42).normalize();
const PLANE_BACK = 34;
export const CORE_R = 40;

/**
 * Vista exterior: un corte de la Tierra detrás del pozo, dibujado como un
 * mapa (curvas de estrato muy tenues y una línea de acento en cada frontera,
 * con su nombre). Solo aparece cuando la cámara sale del pozo.
 */
export function createStrata(scene: THREE.Scene, path: Path, u: LineUniforms) {
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), OUT_DIR).normalize();
  const center = new THREE.Vector3();
  path.frameAt(LENGTH / 2, center);
  const top = 8;
  const bottom = -LENGTH - CORE_R * 2 - 20;
  const geo = new THREE.PlaneGeometry(420, top - bottom, 1, 1);
  const uY = { value: new Array<number>(MAX_B).fill(1e5) };
  const plane = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { ...u, uBY: uY, uRight: { value: right } },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: /* glsl */ `${LINE_GLSL}uniform float uBY[${MAX_B}];uniform vec3 uRight;varying vec3 vW;
        float wave(float h,float k){return 2.6*sin(h*.03+k*1.7)+1.2*sin(h*.081+k*.9);}
        void main(){
          float h=dot(vW,uRight);
          // Curvas de estrato tenues
          float c=vW.y*.32+wave(h,0.)*.4;
          float ln=1.-min(abs(fract(c)-.5)/fwidth(c)*.9,1.);
          float a=ln*mix(.13,.05,uDark);
          vec3 col=uInk;
          // Fronteras de capa: línea de acento
          float bd=0.;${Array.from({ length: MAX_B }, (_, k) => `{float d=vW.y-(uBY[${k}]+wave(h,${k}.));bd=max(bd,1.-min(abs(d)/fwidth(vW.y)*.6,1.));}`).join('')}
          a=max(a,bd*.75);col=mix(col,uAcc,step(.01,bd)*bd);
          a*=smoothstep(200.,120.,abs(h-dot(uCam,uRight)))*smoothstep(${top.toFixed(1)},-4.,vW.y);
          a*=uOut*(1.-fogOf(vW)*.6)*textSide();
          if(a<.004)discard;
          gl_FragColor=vec4(col,a);
          #include <colorspace_fragment>
        }`,
    }),
  );
  plane.position.copy(center).addScaledVector(OUT_DIR, -PLANE_BACK);
  plane.position.y = (top + bottom) / 2;
  plane.rotation.y = Math.atan2(OUT_DIR.x, OUT_DIR.z);
  plane.frustumCulled = false;
  scene.add(plane);

  // Nombre de cada capa, junto a su frontera
  /** El rótulo se dibuja una vez por tema: tinta sobre claro y hueso sobre oscuro. */
  const draw = (l: (typeof LAYERS)[number]) => {
    const lang = pageLang();
    const fmt = new Intl.NumberFormat(LOCALE[lang]);
    const label = (km: string, name: string) =>
      canvasTexture(1024, 128, (g, w, h) => {
        g.font = '600 46px "JetBrains Mono", monospace';
        g.textBaseline = 'middle';
        g.textAlign = 'right';
        const depth = `${fmt.format(l.km)} km`;
        g.fillStyle = km;
        g.fillText(depth, w - 4, h / 2 - 2);
        g.fillStyle = name;
        g.fillText(l.name[lang].toUpperCase(), w - 4 - g.measureText(depth + '   ').width, h / 2 - 2);
      });
    return { light: label('#b63c0c', '#1b1612'), dark: label('#ff8a4c', '#efe7da') };
  };
  const labels = LAYERS.slice(1, -1).map((l) => {
    const maps = draw(l);
    const mat = new THREE.SpriteMaterial({
      map: maps.light,
      transparent: true,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.center.set(1, 0);
    sp.scale.set(24, 3, 1);
    scene.add(sp);
    return { l, sp, maps };
  });

  return {
    /** Coloca las fronteras (altura en el mundo) y las etiquetas. */
    setBounds(ys: number[], at: (i: number, out: THREE.Vector3) => THREE.Vector3) {
      ys.forEach((y, i) => (uY.value[i] = y));
      const p = new THREE.Vector3();
      labels.forEach(({ sp }, k) => {
        at(k + 1, p);
        sp.position.copy(p).addScaledVector(right, -8).addScaledVector(OUT_DIR, -PLANE_BACK * 0.5);
        sp.position.y += 0.9;
      });
    },
    /** Rótulos en el idioma actual. Hay que llamar a paint después. */
    relabel() {
      labels.forEach((it) => {
        it.maps.light.dispose();
        it.maps.dark.dispose();
        it.maps = draw(it.l);
      });
    },
    /** Rótulos con los colores del tema que se va a dibujar. */
    paint(theme: Theme) {
      labels.forEach(({ sp, maps }) => (sp.material.map = maps[theme]));
    },
    update(out: number) {
      labels.forEach(({ sp }) => {
        sp.visible = out > 0.01;
        sp.material.opacity = out;
      });
      plane.visible = out > 0.01;
    },
  };
}

/**
 * El núcleo, al final del pozo: una esfera de líneas (paralelos y
 * meridianos) en tinta que gira despacio; una banda de acento la recorre.
 */
export function createCore(scene: THREE.Scene, path: Path, u: LineUniforms) {
  const end = new THREE.Vector3();
  const tan = new THREE.Vector3();
  path.frameAt(LENGTH, end, tan);
  const center = end.clone().addScaledVector(tan, CORE_R + 12);
  const pos: number[] = [];
  const SEG = 96;
  const pushCircle = (fn: (a: number) => THREE.Vector3) => {
    for (let k = 0; k < SEG; k++) {
      const p0 = fn((k / SEG) * Math.PI * 2);
      const p1 = fn(((k + 1) / SEG) * Math.PI * 2);
      pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
    }
  };
  for (let lat = -75; lat <= 75; lat += 15) {
    const phi = (lat * Math.PI) / 180;
    pushCircle((a) => new THREE.Vector3(Math.cos(a) * Math.cos(phi), Math.sin(phi), Math.sin(a) * Math.cos(phi)).multiplyScalar(CORE_R));
  }
  for (let m = 0; m < 12; m++) {
    const th = (m / 12) * Math.PI;
    pushCircle((a) => new THREE.Vector3(Math.cos(a) * Math.cos(th), Math.sin(a), Math.cos(a) * Math.sin(th)).multiplyScalar(CORE_R));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const core = new THREE.LineSegments(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { ...u, uC: { value: center } },
      vertexShader: /* glsl */ `varying vec3 vW,vN,vL;void main(){vL=position/${CORE_R.toFixed(1)};vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*position);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: /* glsl */ `${LINE_GLSL}uniform vec3 uC;varying vec3 vW,vN,vL;
        void main(){float front=step(0.,dot(vN,normalize(uCam-vW)));
          // Tinta, no brasa: la esfera es de trazo oscuro y solo una banda
          // de acento la recorre de polo a polo, como un escaneo lento.
          float scan=exp(-pow((vL.y-sin(uT*.32)*.92)*9.,2.));
          float k=(mix(mix(.14,.5,front),mix(.03,.15,front),uDark)+scan*.5)*(1.-fogOf(vW)*.7);
          vec3 c=mix(uInk,uAcc,scan);
          gl_FragColor=vec4(mix(uBg,c,min(k,1.)),1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  core.position.copy(center);
  core.frustumCulled = false;
  scene.add(core);


  return {
    center,
    update(T: number, _near: number) {
      core.rotation.y = T * 0.06;
      core.rotation.x = Math.sin(T * 0.05) * 0.15;
    },
  };
}
