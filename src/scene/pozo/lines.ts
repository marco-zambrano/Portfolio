import * as THREE from 'three';
import { ACC, themed } from '../palette';
import { LENGTH, TUBE_R, type Path } from './path';

const RING_STEP = 2.6;
const RING_SEG = 72;
const RIBS = 6;
/** Capas que tienen frontera dentro del pozo (corteza … centro). */
export const MAX_B = 7;

/**
 * Uniformes compartidos por todo lo que se dibuja con líneas: color del
 * fondo (niebla), cámara, fronteras de capa (en longitud del pozo) y el
 * pulso que recorre el pozo al abrir un proyecto o al hacer clic.
 */
export function lineUniforms() {
  return {
    uT: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uBg: { value: new THREE.Color('#e8e0d0') },
    uInk: themed.uInk,
    uDark: themed.uDark,
    uAcc: { value: ACC.clone() },
    uFogD: { value: 0.02 },
    uB: { value: new Array<number>(MAX_B).fill(-1e5) },
    uCamS: { value: 0 },
    uWave: { value: -1e4 },
    uWaveA: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uScrim: { value: 0 },
    uOut: { value: 0 },
  };
}
export type LineUniforms = ReturnType<typeof lineUniforms>;

/** Trozos de GLSL comunes: niebla hacia el fondo y lado del texto más suave. */
export const LINE_GLSL = /* glsl */ `
uniform float uDark,uT,uFogD,uCamS,uWave,uWaveA,uScrim,uOut;uniform vec3 uCam,uBg,uInk,uAcc;uniform vec2 uRes;
uniform float uB[${MAX_B}];
float boundary(float s){float b=0.;${Array.from({ length: MAX_B }, (_, k) => `b=max(b,exp(-abs(s-uB[${k}])*.9));`).join('')}return b;}
float fogOf(vec3 w){float d=length(w-uCam);return 1.-exp(-pow(uFogD*d,2.));}
// En escritorio el texto va a la izquierda: ahí las líneas se atenúan
float textSide(){return mix(1.,mix(.28,1.,smoothstep(.08,.62,gl_FragCoord.x/uRes.x)),uScrim);}
`;

/**
 * El pozo dibujado solo con líneas: un anillo cada pocos metros (con un
 * contorno apenas irregular, como hecho a mano) y unas pocas costillas a lo
 * largo. Las fronteras entre capas son anillos de acento. Desde adentro se
 * ven como curvas de nivel que se pierden en el punto de fuga; desde afuera,
 * como un resorte que baja entre los estratos.
 */
export function createTunnel(scene: THREE.Scene, path: Path, u: LineUniforms) {
  /** Vértices de un conjunto de líneas: el pozo en sí, o las copias del pulso. */
  const bucket = () => ({ pos: [] as number[], s: [] as number[], kind: [] as number[], center: [] as number[], copy: [] as number[] });
  const main = bucket();
  const copies = bucket();
  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const ringPoint = (s: number, a: number, out: THREE.Vector3) => {
    path.frameAt(s, P, undefined, N, B);
    const r = TUBE_R * (1 + 0.05 * Math.sin(3 * a + s * 0.3) + 0.03 * Math.sin(7 * a - s * 0.17));
    return out.copy(P).addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r);
  };
  const a0 = new THREE.Vector3();
  const a1 = new THREE.Vector3();
  const c0 = new THREE.Vector3();
  const c1 = new THREE.Vector3();
  /** Un segmento: sus dos puntos, el centro del pozo en cada uno y la copia a la que pertenece. */
  const seg = (s0: number, s1: number, k: number, o: number) => {
    const b = o === 0 ? main : copies;
    b.pos.push(a0.x, a0.y, a0.z, a1.x, a1.y, a1.z);
    b.center.push(c0.x, c0.y, c0.z, c1.x, c1.y, c1.z);
    b.s.push(s0, s1);
    b.kind.push(k, k);
    b.copy.push(o, o);
  };
  // Anillos. Las copias (o ≠ 0) son el mismo anillo un poco más adentro y más afuera:
  // solo aparecen donde pasa el pulso y hacen que ahí la línea se vea más gruesa.
  const COPIES = [0, -1.5, -0.5, 0.5, 1.5];
  for (let s = 0; s <= LENGTH; s += RING_STEP) {
    path.frameAt(s, c0);
    c1.copy(c0);
    for (let k = 0; k < RING_SEG; k++) {
      ringPoint(s, (k / RING_SEG) * Math.PI * 2, a0);
      ringPoint(s, ((k + 1) / RING_SEG) * Math.PI * 2, a1);
      for (const o of COPIES) seg(s, s, 0, o);
    }
  }
  for (let r = 0; r < RIBS; r++) {
    const a = (r / RIBS) * Math.PI * 2 + 0.3;
    for (let s = 0; s < LENGTH; s += RING_STEP) {
      ringPoint(s, a, a0);
      ringPoint(s + RING_STEP, a, a1);
      path.frameAt(s, c0);
      path.frameAt(s + RING_STEP, c1);
      seg(s, s + RING_STEP, 1, 0);
    }
  }
  const vertexShader = /* glsl */ `attribute float aS,aK,aO;attribute vec3 aC;
    uniform float uT,uWave,uWaveA;uniform vec2 uRes;
    varying float vS,vK,vO,vW8;varying vec3 vW;
    void main(){
      vS=aS;vK=aK;vO=aO;
      // Pulso en este punto: un frente con estela detrás (lo mismo que en el fragmento)
      float ahead=aS-uWave;
      float w=clamp(exp(-pow(ahead*.085,2.))+(ahead<0.?exp(ahead*.045)*.55:0.),0.,1.)*uWaveA;
      vW8=w;
      // Las copias que el pulso no alcanza se mandan fuera de la pantalla y no se pintan
      if(aO!=0.&&w<.04){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec3 rad=position-aC;
      // Donde pasa el pulso el anillo se ensancha y se recoge, como una onda que empuja la pared
      float breathe=1.+w*(.07+.06*sin(uT*7.-aS*.32));
      vec3 p=aC+rad*breathe;
      // Las copias van separadas un píxel real de pantalla (sea cual sea la distancia o la
      // resolución): lo que mide un píxel a esta profundidad sale de la proyección y de uRes
      float depth=max(-(modelViewMatrix*vec4(p,1.)).z,.05);
      float px=2.*depth/(projectionMatrix[1][1]*uRes.y);
      p+=normalize(rad)*aO*px*smoothstep(.04,.3,w);
      vW=p;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`;
  // Las copias se mezclan con lo que ya hay detrás (no lo tapan con color de fondo)
  const fragmentShader = (isCopy: boolean) => /* glsl */ `${LINE_GLSL}varying float vS,vK,vO,vW8;varying vec3 vW;
    void main(){
      ${isCopy ? 'if(vW8<.04)discard;' : ''}
      float b=boundary(vS);
      // Pulso: un frente ancho y brillante con una estela detrás, que se lee bajando
      float ahead=vS-uWave;
      float front=exp(-pow(ahead*.085,2.));
      float w=vW8;
      float acc=${isCopy ? 'w' : 'max(b,w)'};
      float k=${isCopy ? 'w*(1.-abs(vO)*.25)' : 'mix(mix(.42,.2,vK),mix(.13,.06,vK),uDark)*(1.-acc)+acc'};
      vec3 c=mix(uInk,uAcc,acc);
      c=mix(c,vec3(1.,.8,.55),front*uWaveA*.55);
      float a=k*(1.-fogOf(vW))*textSide();
      gl_FragColor=${isCopy ? 'vec4(c,a)' : 'vec4(mix(uBg,c,a),1.)'};
      #include <colorspace_fragment>
    }`;
  for (const [b, isCopy] of [[main, false], [copies, true]] as const) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    geo.setAttribute('aS', new THREE.Float32BufferAttribute(b.s, 1));
    geo.setAttribute('aK', new THREE.Float32BufferAttribute(b.kind, 1));
    geo.setAttribute('aC', new THREE.Float32BufferAttribute(b.center, 3));
    geo.setAttribute('aO', new THREE.Float32BufferAttribute(b.copy, 1));
    const lines = new THREE.LineSegments(
      geo,
      new THREE.ShaderMaterial({
        uniforms: u,
        transparent: isCopy,
        depthWrite: !isCopy,
        vertexShader,
        fragmentShader: fragmentShader(isCopy),
      }),
    );
    lines.frustumCulled = false;
    scene.add(lines);
  }

  // Eje perforado: una línea de acento hasta donde va la cámara (se lee desde afuera)
  const axis: number[] = [];
  const axisS: number[] = [];
  for (let s = 0; s < LENGTH; s += 1) {
    path.frameAt(s, a0);
    path.frameAt(s + 1, a1);
    axis.push(a0.x, a0.y, a0.z, a1.x, a1.y, a1.z);
    axisS.push(s, s + 1);
  }
  const axisGeo = new THREE.BufferGeometry();
  axisGeo.setAttribute('position', new THREE.Float32BufferAttribute(axis, 3));
  axisGeo.setAttribute('aS', new THREE.Float32BufferAttribute(axisS, 1));
  const drilled = new THREE.LineSegments(
    axisGeo,
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      vertexShader: /* glsl */ `attribute float aS;varying float vS;varying vec3 vW;void main(){vS=aS;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: /* glsl */ `${LINE_GLSL}varying float vS;varying vec3 vW;
        void main(){if(vS>uCamS)discard;gl_FragColor=vec4(uAcc,uOut*(1.-fogOf(vW)));
          #include <colorspace_fragment>
        }`,
    }),
  );
  drilled.frustumCulled = false;
  scene.add(drilled);

  // Punta: un punto de acento en la posición actual (solo se ve desde afuera)
  const tipGeo = new THREE.BufferGeometry();
  tipGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const tip = new THREE.Points(
    tipGeo,
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthTest: false,
      vertexShader: /* glsl */ `void main(){gl_PointSize=14.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: /* glsl */ `${LINE_GLSL}
        void main(){vec2 q=gl_PointCoord-.5;float d=length(q);
          float dot=1.-smoothstep(.16,.22,d);float ring=(1.-smoothstep(.02,.06,abs(d-.38+sin(uT*3.)*.04)))*.6;
          float a=max(dot,ring)*uOut;if(a<.01)discard;gl_FragColor=vec4(uAcc,a);
          #include <colorspace_fragment>
        }`,
    }),
  );
  tip.frustumCulled = false;
  scene.add(tip);

  return {
    setTip(p: THREE.Vector3) {
      tip.position.copy(p);
    },
  };
}
