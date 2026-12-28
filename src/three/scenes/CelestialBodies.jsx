import { Stars } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function triggerSynthesizedThunder() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 2.2;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.7));
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.onended = () => ctx.close();
  } catch {
    // Web Audio API restricted or unavailable
  }
}

export function CelestialBodies({
  sunVisible = false,
  sunPosition = [5, 4, -6],
  sunColor = '#fde047',
  moonVisible = false,
  moonPosition = [-4.5, 4, -6.5],
  starsVisible = false,
  lightning = false,
  rippleVisible = false,
  thunderAudio = false,
  reducedMotion = false,
  skyMaterial = null,
}) {
  const sunRef = useRef(null);
  const flashLightRef = useRef(null);
  const flashState = useRef({ nextAt: 2.5, intensity: 0 });
  const rippleRef = useRef(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (sunRef.current && sunVisible && !reducedMotion) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.04;
      sunRef.current.scale.setScalar(pulse);
    }

    if (lightning && !reducedMotion) {
      flashState.current.nextAt -= dt;
      if (flashState.current.nextAt <= 0) {
        flashState.current.intensity = 2.6;
        flashState.current.nextAt = 3.2 + Math.random() * 5.0;
        if (thunderAudio) {
          triggerSynthesizedThunder();
        }
      } else {
        flashState.current.intensity = Math.max(0, flashState.current.intensity - dt * 7.5);
      }

      if (flashLightRef.current) {
        flashLightRef.current.intensity = flashState.current.intensity * 3.5;
      }
      if (skyMaterial?.uniforms?.uFlash) {
        skyMaterial.uniforms.uFlash.value = flashState.current.intensity * 0.25;
      }
    } else {
      if (flashLightRef.current) flashLightRef.current.intensity = 0;
      if (skyMaterial?.uniforms?.uFlash) skyMaterial.uniforms.uFlash.value = 0;
    }

    if (rippleRef.current && rippleVisible && !reducedMotion) {
      rippleRef.current.rotation.z += dt * 0.15;
    }
  });

  useEffect(() => {
    return () => {
      if (skyMaterial?.uniforms?.uFlash) {
        skyMaterial.uniforms.uFlash.value = 0;
      }
    };
  }, [skyMaterial]);

  return (
    <group>
      {starsVisible && (
        <Stars
          radius={26}
          depth={14}
          count={reducedMotion ? 350 : 900}
          factor={2.5}
          saturation={0.2}
          fade
          speed={reducedMotion ? 0 : 0.4}
        />
      )}

      {sunVisible && (
        <group position={sunPosition}>
          <mesh ref={sunRef}>
            <sphereGeometry args={[1.05, 24, 24]} />
            <meshBasicMaterial color={sunColor} />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.45, 24, 24]} />
            <meshBasicMaterial color={sunColor} transparent opacity={0.2} depthWrite={false} />
          </mesh>
          <pointLight color={sunColor} intensity={2.2} distance={30} />
        </group>
      )}

      {moonVisible && (
        <group position={moonPosition}>
          <mesh>
            <sphereGeometry args={[0.85, 24, 24]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#94a3b8" emissiveIntensity={0.45} />
          </mesh>
          <pointLight color="#93c5fd" intensity={1.1} distance={26} />
        </group>
      )}

      <directionalLight ref={flashLightRef} position={[2, 7, 2]} intensity={0} color="#e0e7ff" />

      {rippleVisible && (
        <mesh ref={rippleRef} position={[0, -2.85, -2]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 6.5, 48]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
