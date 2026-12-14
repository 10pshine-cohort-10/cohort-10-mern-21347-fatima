import { useEffect, useMemo, useRef } from 'react';
import type { ReactElement } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CanvasTexture } from 'three';
import type { Points } from 'three';
import { hasWebGL, prefersReducedMotion } from '../utils/webgl';

// a soft round dot, so the stars are not square pixels
const createStarTexture = (): CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;

  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.85)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }

  return new CanvasTexture(canvas);
};

interface StarsProps {
  count: number;
  size: number;
  color: string;
  speed: number;
}

function Stars({ count, size, color, speed }: StarsProps): ReactElement {
  const ref = useRef<Points>(null);
  const texture = useMemo(createStarTexture, []);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  // random points spread on a big sphere around the camera
  const positions = useMemo(() => {
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 18 + Math.random() * 60;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      data[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      data[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      data[i * 3 + 2] = radius * Math.cos(phi);
    }
    return data;
  }, [count]);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * speed;
    ref.current.rotation.x += delta * speed * 0.25;

    // small parallax: the camera drifts toward the mouse
    state.camera.position.x += (state.pointer.x * 2.5 - state.camera.position.x) * 0.03;
    state.camera.position.y += (state.pointer.y * 2.5 - state.camera.position.y) * 0.03;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={size}
        sizeAttenuation
        color={color}
        transparent
        opacity={0.9}
        depthWrite={false}
      />
    </points>
  );
}

export default function SpaceBackground(): ReactElement | null {
  // the cursor glow in the css follows these two variables
  useEffect(() => {
    let frame = 0;

    const handleMove = (e: PointerEvent): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--cx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--cy', `${e.clientY}px`);
      });
    };

    window.addEventListener('pointermove', handleMove);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!hasWebGL()) {
    return null;
  }

  return (
    <div className="space-bg" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 30], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        frameloop={prefersReducedMotion() ? 'demand' : 'always'}
        eventSource={document.documentElement}
        eventPrefix="client"
      >
        <Stars count={1400} size={0.1} color="#ffffff" speed={0.012} />
        <Stars count={400} size={0.22} color="#c4b5fd" speed={0.02} />
        <Stars count={150} size={0.3} color="#f0abfc" speed={0.03} />
      </Canvas>
    </div>
  );
}
