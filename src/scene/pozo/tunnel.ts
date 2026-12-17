import * as THREE from 'three';
import { LENGTH, TUBE_R, type Path } from './path';
import { DISPLACE_GLSL, ROCK_GLSL, type RockUniforms } from './rock';
import { glowSprite } from '../kit';

/**
 * El pozo visto desde adentro: un tubo a lo largo de la trayectoria con la
 * roca de cada capa, fronteras de brasas que se encienden al cruzarlas y,
 * al final, la cámara del núcleo con el núcleo interno flotando.
 */
export function createTunnel(scene: THREE.Scene, path: Path, u: RockUniforms, small: boolean) {
  const geo = new THREE.TubeGeometry(path.curve, small ? 420 : LENGTH, TUBE_R, small ? 36 : 56, false);

  const carve = {
    uCarveC: { value: new THREE.Vector3(0, 9999, 0) },
    uCarveD: { value: new THREE.Vector3(1, 0, 0) },
    uCarve: { value: 0 },
  };

  const wall = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { ...u, ...carve, uLen: { value: LENGTH } },
      vertexShader: /* glsl */ `${DISPLACE_GLSL}
        uniform float uLen;varying vec3 vW;varying float vS;
        void main(){vec3 p=displace(position,normal,${(TUBE_R * 0.42).toFixed(2)});
          vW=p;vS=uv.x*uLen;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: /* glsl */ `${ROCK_GLSL}
        uniform vec3 uCarveC,uCarveD;uniform float uCarve;varying vec3 vW;varying float vS;
        void main(){
          // Boca de la galería lateral (proyectos): se abre un hueco con borde encendido
          vec3 rel=vW-uCarveC;float along=dot(rel,uCarveD);float off=length(rel-uCarveD*along);
          float hole=uCarve*${(TUBE_R * 0.62).toFixed(2)}*(1.+.15*(vn3(vW*1.5)-.5));
          if(along>0.&&off<hole)discard;
          float rim=along>0.?exp(-max(off-hole,0.)*2.)*step(.01,uCarve):0.;
          vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(n,uCam-vW)<0.)n=-n;
          float edge;int i=layerAt(vW,vS,edge);
          float em,spec;vec3 alb=rock(i,vW,vS,em,spec);
          vec3 col=light(alb,n,vW,vS,em+rim*2.,spec,edge);
          col+=vec3(1.,.45,.15)*rim*1.4;
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  wall.frustumCulled = false;
  scene.add(wall);

  // Cámara del núcleo: una caverna esférica al final del pozo
  const end = new THREE.Vector3();
  const tan = new THREE.Vector3();
  path.frameAt(LENGTH, end, tan);
  const CH_R = 34;
  const chamberC = end.clone().addScaledVector(tan, CH_R * 0.82);
  const chamber = new THREE.Mesh(
    new THREE.SphereGeometry(CH_R, small ? 64 : 96, small ? 48 : 72),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { ...u, uC: { value: chamberC }, uEndS: { value: LENGTH } },
      vertexShader: /* glsl */ `${DISPLACE_GLSL}
        varying vec3 vW;uniform vec3 uC;
        void main(){vec3 w=(modelMatrix*vec4(position,1.)).xyz;vec3 p=displace(w,normalize(w-uC),3.2);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: /* glsl */ `${ROCK_GLSL}
        uniform vec3 uC;uniform float uEndS;varying vec3 vW;
        void main(){
          vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(n,uCam-vW)<0.)n=-n;
          // La boca del pozo se abre en la cúpula
          float em,spec;vec3 alb=rock(5,vW,uEndS+40.,em,spec);
          vec3 col=light(alb,n,vW,uEndS+40.,em,spec,0.);
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  chamber.position.copy(chamberC);
  chamber.frustumCulled = false;
  scene.add(chamber);

  // Núcleo interno: esfera incandescente con corrientes y un halo grande
  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(7.5, small ? 4 : 6),
    new THREE.ShaderMaterial({
      uniforms: { uT: u.uT },
      vertexShader: /* glsl */ `varying vec3 vP;varying vec3 vN;varying vec3 vV;
        void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: /* glsl */ `uniform float uT;varying vec3 vP;varying vec3 vN;varying vec3 vV;
        float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}
        float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
          return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
        void main(){float n=n3(vP*.5+uT*.25)*.6+n3(vP*1.3-uT*.3)*.4;
          float rim=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),2.);
          vec3 col=mix(vec3(1.,.55,.18),vec3(1.,.95,.82),smoothstep(.4,.8,n))+vec3(1.,.6,.3)*rim;
          gl_FragColor=vec4(col*.95,1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  orb.position.copy(chamberC);
  scene.add(orb);
  const halo = glowSprite(44, 'rgba(255,236,210,1)', 'rgba(255,140,60,.45)');
  halo.position.copy(chamberC);
  scene.add(halo);

  return {
    carve,
    chamberC,
    update(T: number, camS: number) {
      const near = camS > LENGTH - 140;
      chamber.visible = orb.visible = halo.visible = near;
      orb.rotation.y = T * 0.12;
      orb.rotation.x = T * 0.05;
      halo.material.opacity = 0.45 + 0.12 * Math.sin(T * 1.7);
    },
  };
}
