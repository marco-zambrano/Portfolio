import * as THREE from 'three';
import { ACC } from '../palette';
import type { Layer, SceneContext } from '../types';

/** Pozo de perforación: un eje de luz con pulsos que bajan hasta el núcleo. */
export function createShaft(ctx: SceneContext): Layer {
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 170, 10, 1, true),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...ctx.uniforms, uAcc: { value: ACC } },
      vertexShader: /* glsl */ `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: /* glsl */ `uniform float uT;uniform vec3 uAcc;varying vec2 vUv;void main(){float p=smoothstep(.82,1.,fract(vUv.y*14.+uT*.55));gl_FragColor=vec4(uAcc,.25+p*.75);}`,
    }),
  );
  shaft.position.y = -85;
  ctx.scene.add(shaft);
  return { update() {} };
}
