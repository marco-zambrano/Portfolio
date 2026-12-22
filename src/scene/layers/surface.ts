import * as THREE from 'three';
import { NOISE, TERRAIN } from '../shaders';
import { ACC, themed } from '../palette';
import type { Layer, SceneContext } from '../types';

/**
 * Superficie topográfica: terreno con curvas de nivel, cráter de perforación
 * encendido en el centro y ondas que siguen al puntero.
 */
export function createSurface(ctx: SceneContext): Layer & { setCut(z: number): void; setHole(r: number): void; setVisible(v: boolean): void } {
  const seg = ctx.small ? 140 : 220;
  const geo = new THREE.PlaneGeometry(170, 170, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const mouse = new THREE.Vector2(999, 999);
  const mouseTarget = new THREE.Vector2(999, 999);

  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { ...ctx.uniforms, ...ctx.fogUniforms, uMouse: { value: mouse }, uCut: { value: 999 }, uHole: { value: 0 }, ...themed, uAcc: { value: ACC } },
      vertexShader: /* glsl */ `${NOISE}${TERRAIN}
      uniform float uT;uniform vec2 uMouse;varying float vH;varying float vD;varying vec2 vXZ;
      void main(){vec3 p=position;
        float h=terrain(p.xz,uT);
        float md=length(p.xz-uMouse);h+=sin(md*.85-uT*3.2)*.75*exp(-md*.11);
        p.y=h;vH=h;vXZ=p.xz;vec4 mv=modelViewMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: /* glsl */ `uniform vec3 uFog,uSand,uInk,uAcc;uniform float uDark,uFogD,uT,uCut,uHole;varying float vH;varying float vD;varying vec2 vXZ;
      void main(){if(vXZ.y>uCut||length(vXZ)<uHole)discard;float k=vH*1.15;float l=abs(fract(k)-.5)/fwidth(k);float ln=1.-min(l,1.);
        float k2=vH*.23;float l2=abs(fract(k2)-.5)/fwidth(k2);float mj=1.-min(l2*.55,1.);
        vec3 col=mix(uSand,uSand*.93,smoothstep(-8.,6.,-vH));
        col=mix(col,uInk,clamp(ln*mix(.5,.12,uDark)+mj*mix(.45,.2,uDark),0.,1.));
        float r=length(vXZ);float ring=smoothstep(.35,0.,abs(r-5.2-sin(uT*1.5)*.4));
        col=mix(col,uAcc,clamp((1.-smoothstep(1.,3.2,r))+ring*.85,0.,1.));
        if(!gl_FrontFacing)col=mix(vec3(.17,.14,.12),vec3(.08,.065,.055),uDark);
        float f=1.-exp(-uFogD*uFogD*vD*vD);gl_FragColor=vec4(mix(col,uFog,clamp(f,0.,1.)),1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  ctx.scene.add(mesh);

  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();

  const { uCut, uHole } = (mesh.material as THREE.ShaderMaterial).uniforms;

  return {
    /** Corta el terreno por delante de z (para revelar el corte lateral). */
    setCut(z: number) {
      uCut.value = z;
    },
    /** Abre el fondo del cráter para que la cámara entre al pozo. */
    setHole(r: number) {
      uHole.value = r;
    },
    setVisible(v: boolean) {
      mesh.visible = v;
    },
    update({ camera, pointer }) {
      if (!mesh.visible) return;
      ray.setFromCamera(pointer, camera);
      if (ray.ray.intersectPlane(plane, hit)) mouseTarget.set(hit.x, hit.z);
      mouse.lerp(mouseTarget, 0.08);
    },
  };
}
