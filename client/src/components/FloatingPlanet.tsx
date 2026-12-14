import { useRef } from 'react';
import type { ReactElement } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import { hasWebGL } from '../utils/webgl';

function Planet(): ReactElement {
  const planet = useRef<Group>(null);
  const moon = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (planet.current) {
      planet.current.rotation.y += delta * 0.35;
      planet.current.position.y = Math.sin(state.clock.elapsedTime) * 0.12;
    }
    if (moon.current) {
      const t = state.clock.elapsedTime * 0.9;
      moon.current.position.set(Math.cos(t) * 2.1, Math.sin(t * 0.5) * 0.5, Math.sin(t) * 2.1);
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[4, 3, 4]} intensity={70} color="#c4b5fd" />
      <pointLight position={[-4, -2, 3]} intensity={40} color="#f472b6" />

      <group ref={planet}>
        <mesh>
          <icosahedronGeometry args={[1.2, 2]} />
          <meshStandardMaterial
            color="#6366f1"
            emissive="#7c3aed"
            emissiveIntensity={0.7}
            roughness={0.35}
            metalness={0.4}
            flatShading
          />
        </mesh>
        <mesh scale={1.03}>
          <icosahedronGeometry args={[1.2, 2]} />
          <meshBasicMaterial color="#f0abfc" wireframe transparent opacity={0.35} />
        </mesh>
      </group>

      <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
        <torusGeometry args={[1.9, 0.02, 16, 120]} />
        <meshBasicMaterial color="#f472b6" />
      </mesh>

      <mesh ref={moon}>
        <sphereGeometry args={[0.17, 24, 24]} />
        <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.9} />
      </mesh>
    </>
  );
}

export default function FloatingPlanet(): ReactElement {
  if (!hasWebGL()) {
    return <div className="planet-fallback" aria-hidden="true" />;
  }

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      dpr={[1, 2]}
      gl={{ alpha: true }}
      aria-hidden="true"
    >
      <Planet />
    </Canvas>
  );
}
