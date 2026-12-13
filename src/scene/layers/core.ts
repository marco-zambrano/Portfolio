import * as THREE from 'three';
import { NOISE } from '../shaders';
import { BONE, EMB } from '../palette';
import { dotTexture } from '../textures';
import type { Layer, SceneContext } from '../types';

function glowSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,140,60,.9)');
  r.addColorStop(0.25, 'rgba(255,90,31,.45)');
  r.addColorStop(1, 'rgba(255,90,31,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }),
  );
  s.scale.setScalar(46);
  return s;
}

/**
 * Estrato Núcleo: esfera de magma deformada por ruido y una red de agentes
 * (nodos, conexiones y pulsos de mensajes viajando entre ellos).
 */
export function createCore(ctx: SceneContext): Layer {
  const Y = -130;
  const light = new THREE.PointLight(0xff5a1f, 900, 140, 1.6);
  light.position.set(0, Y, 0);
  ctx.scene.add(light);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(6.2, ctx.small ? 24 : 48),
    new THREE.ShaderMaterial({
      uniforms: { ...ctx.uniforms },
      vertexShader: /* glsl */ `${NOISE}uniform float uT;varying float vN;varying vec3 vNorm;varying vec3 vView;
      void main(){float n=fbm3(normal*2.6+vec3(0.,uT*.22,uT*.1));vN=n;vec3 p=position+normal*(n-.5)*2.6;
      vec4 mv=modelViewMatrix*vec4(p,1.);vView=normalize(-mv.xyz);vNorm=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: /* glsl */ `varying float vN;varying vec3 vNorm;varying vec3 vView;
      void main(){vec3 crust=vec3(.035,.008,.004),hot=vec3(.95,.18,.04),white=vec3(1.,.7,.35);
      vec3 c=mix(crust,hot,smoothstep(.5,.6,vN));c=mix(c,white,smoothstep(.68,.78,vN));
      float fr=pow(1.-max(dot(vNorm,vView),0.),2.5);c+=hot*fr*.9;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
    }),
  );
  core.position.y = Y;
  ctx.scene.add(core);

  const glow = glowSprite();
  glow.position.y = Y;
  ctx.scene.add(glow);

  // Red de agentes: nodos en un cascarón, cada uno unido a sus 3 vecinos más cercanos
  const net = new THREE.Group();
  net.position.y = Y;
  ctx.scene.add(net);
  const NN = ctx.small ? 44 : 72;
  const nodes = Array.from({ length: NN }, () => {
    const u = Math.random() * 2 - 1;
    const t = Math.random() * 6.283;
    const r = 11 + Math.random() * 11;
    const s = Math.sqrt(1 - u * u);
    return new THREE.Vector3(Math.cos(t) * s * r, u * r * 0.75, Math.sin(t) * s * r);
  });
  const edges: [number, number][] = [];
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => [a.distanceToSquared(b), j] as const)
      .sort((x, y) => x[0] - y[0])
      .slice(1, 4)
      .forEach(([, j]) => {
        if (i < j) edges.push([i, j]);
      });
  });
  {
    const g = new THREE.BufferGeometry();
    const a = new Float32Array(edges.length * 6);
    edges.forEach(([i, j], k) => {
      nodes[i].toArray(a, k * 6);
      nodes[j].toArray(a, k * 6 + 3);
    });
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    net.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: EMB, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })));
  }
  const dummy = new THREE.Object3D();
  const nodeMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshBasicMaterial({ color: BONE }), NN);
  nodes.forEach((p, i) => {
    dummy.position.copy(p);
    dummy.scale.setScalar(0.7 + ((i * 13) % 7) * 0.12);
    dummy.updateMatrix();
    nodeMesh.setMatrixAt(i, dummy.matrix);
  });
  net.add(nodeMesh);

  // Pulsos: mensajes que recorren las conexiones
  const NP = ctx.small ? 36 : 70;
  const pg = new THREE.BufferGeometry();
  const pa = new Float32Array(NP * 3);
  pg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
  const pulses = Array.from({ length: NP }, () => ({ e: (Math.random() * edges.length) | 0, t: Math.random(), v: 0.25 + Math.random() * 0.5, d: Math.random() < 0.5 }));
  net.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: EMB, size: 0.75, map: dotTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
  const tmp = new THREE.Vector3();

  return {
    update({ T, dt, cy }) {
      core.visible = glow.visible = net.visible = cy < -60;
      if (!net.visible) return;
      net.rotation.y = T * 0.07;
      core.rotation.y = -T * 0.05;
      glow.material.opacity = 0.6 + Math.sin(T * 2) * 0.08;
      pulses.forEach((p, i) => {
        p.t += dt * p.v;
        if (p.t > 1) {
          p.t = 0;
          p.e = (Math.random() * edges.length) | 0;
          p.d = Math.random() < 0.5;
        }
        const [x, y] = edges[p.e];
        tmp.copy(nodes[p.d ? x : y]).lerp(nodes[p.d ? y : x], p.t);
        tmp.toArray(pa, i * 3);
      });
      pg.attributes.position.needsUpdate = true;
    },
  };
}
