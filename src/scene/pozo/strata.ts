import * as THREE from 'three';
import { LAYERS } from '../../lib/geology';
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
          float a=ln*.13;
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
  const fmt = new Intl.NumberFormat('es-EC');
  const labels = LAYERS.slice(1, -1).map((l) => {
    const mat = new THREE.SpriteMaterial({
      map: canvasTexture(1024, 128, (g, w, h) => {
        g.font = '600 46px "JetBrains Mono", monospace';
        g.textBaseline = 'middle';
        g.textAlign = 'right';
        const km = `${fmt.format(l.km)} km`;
        g.fillStyle = '#b63c0c';
        g.fillText(km, w - 4, h / 2 - 2);
        g.fillStyle = '#1b1612';
        g.fillText(l.name.toUpperCase(), w - 4 - g.measureText(km + '   ').width, h / 2 - 2);
      }),
      transparent: true,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.center.set(1, 0);
    sp.scale.set(24, 3, 1);
    scene.add(sp);
    return sp;
  });

  return {
    /** Coloca las fronteras (altura en el mundo) y las etiquetas. */
    setBounds(ys: number[], at: (i: number, out: THREE.Vector3) => THREE.Vector3) {
      ys.forEach((y, i) => (uY.value[i] = y));
      const p = new THREE.Vector3();
      labels.forEach((sp, k) => {
        at(k + 1, p);
        sp.position.copy(p).addScaledVector(right, -8).addScaledVector(OUT_DIR, -PLANE_BACK * 0.5);
        sp.position.y += 0.9;
      });
    },
    update(out: number) {
      labels.forEach((sp) => {
        sp.visible = out > 0.01;
        sp.material.opacity = out;
      });
      plane.visible = out > 0.01;
    },
  };
}

/**
 * El núcleo, al final del pozo: una esfera de líneas (paralelos y
 * meridianos) en color de acento que gira despacio, con un halo suave.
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
      vertexShader: /* glsl */ `varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*position);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: /* glsl */ `${LINE_GLSL}uniform vec3 uC;varying vec3 vW,vN;
        void main(){float front=step(0.,dot(vN,normalize(uCam-vW)));
          float k=mix(.12,.45,front)*(1.-fogOf(vW)*.7);
          gl_FragColor=vec4(mix(uBg,uAcc,k),1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  core.position.copy(center);
  core.frustumCulled = false;
  scene.add(core);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: canvasTexture(256, 256, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,140,80,.55)');
        gr.addColorStop(0.45, 'rgba(255,120,60,.18)');
        gr.addColorStop(1, 'rgba(255,120,60,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      }),
      transparent: true,
      depthWrite: false,
    }),
  );
  halo.scale.setScalar(CORE_R * 2.6);
  halo.position.copy(center);
  scene.add(halo);

  return {
    center,
    update(T: number, near: number) {
      core.rotation.y = T * 0.06;
      core.rotation.x = Math.sin(T * 0.05) * 0.15;
      halo.material.opacity = 0.35 + near * 0.65;
    },
  };
}
