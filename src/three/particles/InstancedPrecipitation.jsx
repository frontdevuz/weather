import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Instanced particle renderer for rain, heavy rain, snow, wind streaks, mist, and dust.
 * Properly disposes GPU geometries/materials and adapts particle budget by quality preset.
 */
export function InstancedPrecipitation({
  type = 'none',
  count = 0,
  windSpeed = 10,
  reducedMotion = false,
  quality = 'high',
}) {
  const meshRef = useRef(null);
  const effectiveCount = useMemo(() => {
    if (type === 'none' || count <= 0) return 0;
    const scale = quality === 'low' ? 0.42 : 1;
    const motionScale = reducedMotion ? 0.3 : 1;
    return Math.max(12, Math.round(count * scale * motionScale));
  }, [type, count, quality, reducedMotion]);

  const { geometry, material } = useMemo(() => {
    if (type === 'snow') {
      return {
        geometry: new THREE.IcosahedronGeometry(0.045, 0),
        material: new THREE.MeshBasicMaterial({ color: '#f8fafc', transparent: true, opacity: 0.88 }),
      };
    }
    if (type === 'rain' || type === 'heavy-rain') {
      return {
        geometry: new THREE.CylinderGeometry(0.008, 0.008, type === 'heavy-rain' ? 0.55 : 0.4, 4),
        material: new THREE.MeshBasicMaterial({
          color: type === 'heavy-rain' ? '#93c5fd' : '#bae6fd',
          transparent: true,
          opacity: type === 'heavy-rain' ? 0.65 : 0.5,
        }),
      };
    }
    if (type === 'wind') {
      return {
        geometry: new THREE.BoxGeometry(0.45, 0.015, 0.015),
        material: new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.42 }),
      };
    }
    // dust / mist
    return {
      geometry: new THREE.SphereGeometry(0.032, 6, 6),
      material: new THREE.MeshBasicMaterial({
        color: type === 'mist' ? '#cbd5e1' : '#fef3c7',
        transparent: true,
        opacity: type === 'mist' ? 0.35 : 0.45,
      }),
    };
  }, [type]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < effectiveCount; i += 1) {
      arr.push({
        x: (Math.random() - 0.5) * 18,
        y: Math.random() * 11 - 2,
        z: (Math.random() - 0.5) * 12 - 1,
        speed: 0.7 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, [effectiveCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    if (!meshRef.current || effectiveCount === 0) return;
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.25 : 1);
    const windFactor = Math.min(2.5, Math.max(0.2, windSpeed / 22));

    for (let i = 0; i < effectiveCount; i += 1) {
      const p = particles[i];
      if (type === 'rain' || type === 'heavy-rain') {
        const fallSpeed = (type === 'heavy-rain' ? 14 : 9.5) * p.speed;
        p.y -= fallSpeed * dt;
        p.x += windFactor * 1.4 * dt;
        if (p.y < -3) {
          p.y = 8.5;
          p.x = (Math.random() - 0.5) * 18;
        }
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, -0.14 * windFactor);
      } else if (type === 'snow') {
        p.y -= 1.8 * p.speed * dt;
        p.x += (Math.sin(p.phase + p.y * 0.8) * 0.45 + windFactor * 0.55) * dt;
        if (p.y < -3) {
          p.y = 8.5;
          p.x = (Math.random() - 0.5) * 18;
        }
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.y * 0.4, p.x * 0.4, 0);
      } else if (type === 'wind') {
        p.x += 9.5 * windFactor * p.speed * dt;
        p.y += Math.sin(p.phase + p.x * 0.4) * 0.25 * dt;
        if (p.x > 10) {
          p.x = -10;
          p.y = Math.random() * 8 - 2;
        }
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, 0);
      } else {
        // mist / dust gentle drift
        p.phase += dt * 0.6;
        p.x += Math.cos(p.phase) * 0.22 * dt;
        p.y += Math.sin(p.phase * 0.8) * 0.16 * dt;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, 0);
      }

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (effectiveCount === 0) return null;

  return <instancedMesh ref={meshRef} args={[geometry, material, effectiveCount]} frustumCulled={false} />;
}
