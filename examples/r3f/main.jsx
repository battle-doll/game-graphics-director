import React from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { fixture } from '../fixture.js';
import { threeStats } from '../../skills/game-graphics-director/scripts/adapters.mjs';
import { MeshToonMaterial, REVISION } from 'three';
const root = document.createElement('div');
root.id = 'react';
document.querySelector('main').append(root);
createRoot(root).render(
  <Canvas
    frameloop="never"
    camera={{ position: [0, 0, 4] }}
    onCreated={({ gl, scene, camera }) => {
      const m = scene.getObjectByName('knot'),
        original = m.material,
        toon = new MeshToonMaterial({ color: '#ff8877' });
      fixture({
        engine: 'React Three Fiber / Three r' + REVISION,
        gl: gl.getContext(),
        title: 'KNOT / LAB',
        effects: ['light', 'toon'],
        styles: ['anime', 'toon'],
        metrics: () => threeStats(gl),
        draw(s, e) {
          m.rotation.y = s.x;
          m.material = e.has('toon') ? toon : original;
          scene.getObjectByName('key').intensity = e.has('light') ? 4 : 0;
          gl.render(scene, camera);
        },
      });
    }}
  >
    <ambientLight intensity={1.1} />
    <directionalLight name="key" position={[3, 4, 2]} />
    <mesh name="knot">
      <torusKnotGeometry args={[0.92, 0.25, 128, 16]} />
      <meshStandardMaterial color="#ff8877" />
    </mesh>
  </Canvas>,
);
