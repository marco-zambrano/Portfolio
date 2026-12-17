import * as THREE from 'three';
import { DISPLACE_GLSL, ROCK_GLSL, type RockUniforms } from './rock';
import { glowSprite } from '../kit';

export const GAL_LEN = 46;
const GAL_R = 3.4;

/**
 * Galería lateral de un proyecto: al abrirlo, la pared del pozo se perfora
 * hacia un costado, la broca avanza por un túnel horizontal y la cámara gira
 * y entra. Al fondo, una cámara encendida donde aparece la vista del proyecto.
 */
export function createGallery(scene: THREE.Scene, u: RockUniforms) {
  const geo = new THREE.CylinderGeometry(GAL_R, GAL_R, GAL_LEN, 40, 80, true);
  // El eje del cilindro va de 0 a GAL_LEN en +y
  geo.translate(0, GAL_LEN / 2, 0);
  const local = {
    uBore: { value: 0 },
    uLayer: { value: 1 },
    uS: { value: 0 },
    uOrigin: { value: new THREE.Vector3() },
    uDir: { value: new THREE.Vector3(1, 0, 0) },
  };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { ...u, ...local },
      vertexShader: /* glsl */ `${DISPLACE_GLSL}
        varying vec3 vW;varying float vA;
        void main(){vec3 w=(modelMatrix*vec4(position,1.)).xyz;vec3 n=normalize((modelMatrix*vec4(normal,0.)).xyz);
          vA=position.y;vW=displace(w,n,1.1);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: /* glsl */ `${ROCK_GLSL}
        uniform float uBore,uLayer,uS;varying vec3 vW;varying float vA;
        void main(){
          // Solo existe lo ya perforado, y nada dentro del pozo principal
          float front=uBore*${GAL_LEN.toFixed(1)};
          if(vA>front||vA<4.5)discard;
          vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(n,uCam-vW)<0.)n=-n;
          float em,spec;vec3 alb=rock(int(uLayer+.5),vW,uS+vA*.3,em,spec);
          float tip=exp(-(front-vA)*.35);
          vec3 col=light(alb,n,vW,uS,em+tip*1.5,spec,0.);
          col+=vec3(1.,.5,.2)*tip*.8;
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);

  // Frente de perforación (avanza) y cámara iluminada al fondo
  const cap = glowSprite(9, 'rgba(255,240,220,1)', 'rgba(255,120,40,.6)');
  cap.visible = false;
  scene.add(cap);
  const up = new THREE.Vector3(0, 1, 0);

  return {
    /** Coloca la galería saliendo del pozo en el punto o hacia dir. */
    place(origin: THREE.Vector3, dir: THREE.Vector3, layer: number, s: number) {
      mesh.position.copy(origin);
      mesh.quaternion.setFromUnitVectors(up, dir);
      local.uOrigin.value.copy(origin);
      local.uDir.value.copy(dir);
      local.uLayer.value = Math.min(5, layer);
      local.uS.value = s;
    },
    update(bore: number) {
      local.uBore.value = bore;
      mesh.visible = cap.visible = bore > 0.001;
      cap.position.copy(local.uOrigin.value).addScaledVector(local.uDir.value, Math.max(6, bore * GAL_LEN - 1.5));
      cap.material.opacity = Math.min(1, bore * 3);
    },
  };
}
