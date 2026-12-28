import { Html, OrbitControls, Stars } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import * as THREE from 'three';
import { GLOBAL_HUB_CITIES } from '../../constants/cities.js';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { createAtmosphereGlowMaterial } from '../shaders/skyShader.js';
import { generateProceduralEarthCanvasTexture } from './worldLandPolygons.js';

class GlobeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const GlobeContainer = styled.div`
  position: relative;
  width: 100%;
  height: clamp(270px, 46vh, 480px);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: radial-gradient(circle at 50% 45%, #0e1d49 0%, #050a1e 75%);
  border: 1px solid ${({ theme }) => theme.colors.border};
  touch-action: none;
`;

const FallbackList = styled.div`
  padding: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 0.75rem;
`;

const FallbackCityBtn = styled.button`
  padding: 0.75rem;
  border-radius: var(--radius-sm);
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: left;
  cursor: pointer;
`;

const GLOBE_RADIUS = 2.05;

export function latLonToVector3(lat, lon, radius = GLOBE_RADIUS) {
  const phi = (90 - Number(lat)) * (Math.PI / 180);
  const theta = (Number(lon) + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export function vector3ToLatLon(point) {
  const normalized = point.clone().normalize();
  const lat = 90 - Math.acos(THREE.MathUtils.clamp(normalized.y, -1, 1)) * (180 / Math.PI);
  const theta = Math.atan2(normalized.z, -normalized.x);
  let lon = theta * (180 / Math.PI) - 180;
  if (lon < -180) lon += 360;
  if (lon > 180) lon -= 360;
  return {
    latitude: Number(lat.toFixed(3)),
    longitude: Number(lon.toFixed(3)),
  };
}

function getSolarSunVector() {
  const now = new Date();
  const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
  const subsolarLon = (12 - utcHours) * 15;
  return latLonToVector3(12, subsolarLon, 12);
}

function CameraFlyController({ targetLocation, controlsRef }) {
  const { camera } = useThree();
  const desiredPos = useRef(null);

  useEffect(() => {
    if (!targetLocation) return;
    const vec = latLonToVector3(targetLocation.latitude, targetLocation.longitude, 5.15);
    desiredPos.current = vec;
  }, [targetLocation]);

  useFrame((_, delta) => {
    if (!desiredPos.current) return;
    camera.position.lerp(desiredPos.current, Math.min(1, delta * 3.2));
    if (controlsRef.current) {
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.08) {
      desiredPos.current = null;
    }
  });

  return null;
}

function GlobeScene({
  selectedLocation,
  markers,
  cityWeatherMap,
  onSelectCity,
  onSelectCoordinates,
  reducedMotion,
}) {
  const controlsRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);

  const earthTexture = useMemo(() => {
    const canvas = generateProceduralEarthCanvasTexture();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  const atmosphereMat = useMemo(() => createAtmosphereGlowMaterial('#38bdf8'), []);

  useEffect(() => {
    return () => {
      earthTexture.dispose();
      atmosphereMat.dispose();
    };
  }, [earthTexture, atmosphereMat]);

  const sunVec = useMemo(() => getSolarSunVector(), []);

  const handleGlobeClick = (e) => {
    e.stopPropagation();
    if (!e.point || !onSelectCoordinates) return;
    const coords = vector3ToLatLon(e.point);
    onSelectCoordinates(coords);
  };

  return (
    <>
      <ambientLight intensity={0.34} color="#93c5fd" />
      <directionalLight position={[sunVec.x, sunVec.y, sunVec.z]} intensity={2.15} color="#fff7ed" />
      <Stars radius={40} depth={20} count={reducedMotion ? 300 : 1000} factor={2.5} fade speed={0} />

      {/* Earth Sphere */}
      <mesh onClick={handleGlobeClick}>
        <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
        <meshStandardMaterial map={earthTexture} roughness={0.78} metalness={0.08} />
      </mesh>

      {/* Atmospheric Fresnel Halo */}
      <mesh material={atmosphereMat} scale={1.08}>
        <sphereGeometry args={[GLOBE_RADIUS, 36, 36]} />
      </mesh>

      {/* City & Selected Location Markers */}
      {markers.map((city) => {
        const pos = latLonToVector3(city.latitude, city.longitude, GLOBE_RADIUS + 0.035);
        const isSelected =
          selectedLocation &&
          Math.abs(selectedLocation.latitude - city.latitude) < 0.1 &&
          Math.abs(selectedLocation.longitude - city.longitude) < 0.1;
        const live = cityWeatherMap?.[city.id];
        const markerColor = isSelected ? '#fbbf24' : live?.temperature >= 26 ? '#f97316' : '#38bdf8';

        return (
          <group key={city.id} position={pos}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectCity(city);
              }}
              onPointerOver={() => setHoveredId(city.id)}
              onPointerOut={() => setHoveredId(null)}
            >
              <sphereGeometry args={[isSelected ? 0.068 : 0.048, 12, 12]} />
              <meshStandardMaterial
                color={markerColor}
                emissive={markerColor}
                emissiveIntensity={isSelected ? 1.4 : 0.8}
              />
            </mesh>
            {(isSelected || hoveredId === city.id) && (
              <Html distanceFactor={7} style={{ pointerEvents: 'none' }}>
                <div
                  style={{
                    background: 'rgba(6, 11, 30, 0.88)',
                    color: '#f8fafc',
                    padding: '4px 9px',
                    borderRadius: '999px',
                    fontSize: '11px',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    border: '1px solid rgba(56, 189, 248, 0.5)',
                  }}
                >
                  {city.name}
                  {live?.temperature !== undefined && live?.temperature !== null
                    ? ` ${Math.round(live.temperature)}°`
                    : ''}
                </div>
              </Html>
            )}
          </group>
        );
      })}

      <CameraFlyController targetLocation={selectedLocation} controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        minDistance={3.1}
        maxDistance={9.5}
        rotateSpeed={0.65}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.28}
      />
    </>
  );
}

export function EarthGlobeCanvas({
  selectedLocation,
  markers = GLOBAL_HUB_CITIES,
  cityWeatherMap = {},
  onSelectCity,
  onSelectCoordinates,
  reducedMotion = false,
}) {
  const { t } = useTranslation();
  const webglSupported = useWebGLSupport();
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

  const mergedMarkers = useMemo(() => {
    if (!selectedLocation) return markers;
    const exists = markers.some(
      (m) =>
        Math.abs(m.latitude - selectedLocation.latitude) < 0.1 &&
        Math.abs(m.longitude - selectedLocation.longitude) < 0.1
    );
    return exists ? markers : [selectedLocation, ...markers];
  }, [markers, selectedLocation]);

  const fallbackUI = (
    <GlobeContainer style={{ overflowY: 'auto' }}>
      <div style={{ padding: '1rem 1.5rem 0', fontSize: '0.86rem', color: '#cbd5e1' }}>
        {t('status.webglUnavailable')}
      </div>
      <FallbackList>
        {mergedMarkers.map((city) => (
          <FallbackCityBtn key={city.id} type="button" onClick={() => onSelectCity(city)}>
            <strong>{city.name}</strong>
            <div style={{ fontSize: '0.78rem', opacity: 0.75 }}>{city.country}</div>
          </FallbackCityBtn>
        ))}
      </FallbackList>
    </GlobeContainer>
  );

  if (!webglSupported) {
    return fallbackUI;
  }

  return (
    <GlobeErrorBoundary fallback={fallbackUI}>
      <GlobeContainer>
        <Canvas
          frameloop={isTabActive ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0, 1.4, isMobile ? 5.9 : 5.2], fov: 44 }}
          gl={{
            powerPreference: isMobile ? 'low-power' : 'high-performance',
            antialias: !isMobile,
          }}
        >
          <GlobeScene
            selectedLocation={selectedLocation}
            markers={mergedMarkers}
            cityWeatherMap={cityWeatherMap}
            onSelectCity={onSelectCity}
            onSelectCoordinates={onSelectCoordinates}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </GlobeContainer>
    </GlobeErrorBoundary>
  );
}
