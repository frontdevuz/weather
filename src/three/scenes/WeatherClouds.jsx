import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

function CloudCluster({ position, scale, speed, reducedMotion, material }) {
  const groupRef = useRef(null);
  const startX = useRef(position[0]);

  useFrame((_, delta) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.position.x += speed * Math.min(delta, 0.05);
    if (groupRef.current.position.x > 12) {
      groupRef.current.position.x = -12;
    }
  });

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.x = startX.current;
    }
  }, []);

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh material={material} position={[0, 0, 0]}>
        <sphereGeometry args={[0.9, 14, 14]} />
      </mesh>
      <mesh material={material} position={[0.78, -0.14, 0.1]}>
        <sphereGeometry args={[0.68, 12, 12]} />
      </mesh>
      <mesh material={material} position={[-0.75, -0.18, -0.05]}>
        <sphereGeometry args={[0.64, 12, 12]} />
      </mesh>
      <mesh material={material} position={[0.25, 0.35, -0.1]}>
        <sphereGeometry args={[0.58, 12, 12]} />
      </mesh>
    </group>
  );
}

export function WeatherClouds({
  count = 5,
  color = '#ffffff',
  opacity = 0.8,
  speed = 0.2,
  reducedMotion = false,
}) {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity,
        roughness: 0.92,
        metalness: 0.02,
      }),
    [color, opacity]
  );

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  const clouds = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i += 1) {
      const seed = (i * 1.6180339) % 1;
      items.push({
        id: i,
        position: [(seed - 0.5) * 18, 2.2 + ((i % 3) - 1) * 0.7, -3.5 - (i % 4) * 1.3],
        scale: 0.75 + (i % 3) * 0.26,
        speed: speed * (0.7 + seed * 0.6),
      });
    }
    return items;
  }, [count, speed]);

  return (
    <group>
      {clouds.map((cloud) => (
        <CloudCluster
          key={cloud.id}
          position={cloud.position}
          scale={cloud.scale}
          speed={cloud.speed}
          reducedMotion={reducedMotion}
          material={material}
        />
      ))}
    </group>
  );
}
