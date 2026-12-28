import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { ClothingIllustration } from '../common/ClothingIllustration.jsx';

const StageBox = styled.div`
  width: 100%;
  height: clamp(240px, 42vw, 330px);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.16), rgba(8, 13, 36, 0.85));
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: center;
`;

function MannequinRig({ items = [], reducedMotion = false }) {
  const groupRef = useRef(null);
  const upper = items.find((i) => i.slot === 'upper');
  const lower = items.find((i) => i.slot === 'lower');
  const footwear = items.find((i) => i.slot === 'footwear');
  const hasHat = items.some((i) => i.id === 'hat' || i.id === 'cap');
  const hasScarf = items.some((i) => i.id === 'scarf');
  const hasUmbrella = items.some((i) => i.id === 'umbrella');

  useFrame((_, delta) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  const upperColor = upper?.color || '#3b82f6';
  const lowerColor = lower?.id === 'jeans' ? '#1e40af' : lower?.id === 'shorts' ? '#2563eb' : '#334155';
  const shoeColor = footwear?.id === 'waterproofFootwear' ? '#0284c7' : '#475569';
  const isShorts = lower?.id === 'shorts';

  return (
    <group ref={groupRef} position={[0, -0.35, 0]}>
      {/* Head */}
      <mesh position={[0, 1.55, 0]}>
        <sphereGeometry args={[0.24, 20, 20]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>

      {/* Hat / Cap */}
      {hasHat && (
        <mesh position={[0, 1.76, 0]}>
          <cylinderGeometry args={[0.24, 0.27, 0.16, 18]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.6} />
        </mesh>
      )}

      {/* Scarf */}
      {hasScarf && (
        <mesh position={[0, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.21, 0.065, 12, 24]} />
          <meshStandardMaterial color="#a855f7" roughness={0.75} />
        </mesh>
      )}

      {/* Upper garment torso */}
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.32, 0.28, 0.78, 20]} />
        <meshStandardMaterial color={upperColor} roughness={0.65} />
      </mesh>

      {/* Arms / Sleeves */}
      <mesh position={[-0.44, 0.86, 0]} rotation={[0, 0, 0.18]}>
        <cylinderGeometry args={[0.09, 0.08, 0.68, 12]} />
        <meshStandardMaterial color={upperColor} roughness={0.65} />
      </mesh>
      <mesh position={[0.44, 0.86, 0]} rotation={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.09, 0.08, 0.68, 12]} />
        <meshStandardMaterial color={upperColor} roughness={0.65} />
      </mesh>

      {/* Lower garment legs */}
      <mesh position={[-0.14, isShorts ? 0.28 : 0.12, 0]}>
        <cylinderGeometry args={[0.12, 0.1, isShorts ? 0.36 : 0.74, 14]} />
        <meshStandardMaterial color={lowerColor} roughness={0.7} />
      </mesh>
      <mesh position={[0.14, isShorts ? 0.28 : 0.12, 0]}>
        <cylinderGeometry args={[0.12, 0.1, isShorts ? 0.36 : 0.74, 14]} />
        <meshStandardMaterial color={lowerColor} roughness={0.7} />
      </mesh>

      {/* Footwear */}
      <mesh position={[-0.14, -0.32, 0.06]}>
        <boxGeometry args={[0.16, 0.12, 0.28]} />
        <meshStandardMaterial color={shoeColor} roughness={0.5} />
      </mesh>
      <mesh position={[0.14, -0.32, 0.06]}>
        <boxGeometry args={[0.16, 0.12, 0.28]} />
        <meshStandardMaterial color={shoeColor} roughness={0.5} />
      </mesh>

      {/* Optional Umbrella */}
      {hasUmbrella && (
        <group position={[0.68, 1.35, 0]} rotation={[0, 0, -0.15]}>
          <mesh position={[0, 0.35, 0]}>
            <coneGeometry args={[0.55, 0.24, 16]} />
            <meshStandardMaterial color="#6366f1" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.0, 8]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function VirtualWardrobe3D({ items = [], reducedMotion = false }) {
  const { t } = useTranslation();
  const webgl = useWebGLSupport();
  const [isMobile, setIsMobile] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  );
  const [isTabActive, setIsTabActive] = useState(
    () => (typeof document !== 'undefined' ? document.visibilityState === 'visible' : true)
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const onVis = () => setIsTabActive(document.visibilityState === 'visible');
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  if (!webgl) {
    return (
      <StageBox>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', padding: '1rem', justifyContent: 'center' }}>
          {items.slice(0, 5).map((item) => (
            <div key={item.id} style={{ textAlign: 'center' }}>
              <ClothingIllustration itemId={item.id} color={item.color} accent={item.accent} size={48} />
              <div style={{ fontSize: '0.75rem' }}>{t(item.itemKey)}</div>
            </div>
          ))}
        </div>
      </StageBox>
    );
  }

  return (
    <StageBox aria-label={t('outfit.wardrobeTitle')}>
      <Canvas
        frameloop={!reducedMotion && isTabActive ? 'always' : 'demand'}
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        camera={{ position: [0, 0.9, 3.3], fov: 44 }}
        gl={{
          powerPreference: isMobile ? 'low-power' : 'high-performance',
          antialias: !isMobile,
        }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[3, 5, 4]} intensity={1.4} />
        <pointLight position={[-3, 2, -2]} intensity={0.8} color="#a855f7" />
        <MannequinRig items={items} reducedMotion={reducedMotion} />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </StageBox>
  );
}
