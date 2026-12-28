import { Canvas } from '@react-three/fiber';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import * as THREE from 'three';
import { WEATHER_SCENES } from '../../constants/weatherCodes.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { getSceneConfig } from '../controllers/weatherSceneConfig.js';
import { InstancedPrecipitation } from '../particles/InstancedPrecipitation.jsx';
import { createSkyGradientMaterial } from '../shaders/skyShader.js';
import { CelestialBodies } from './CelestialBodies.jsx';
import { WeatherClouds } from './WeatherClouds.jsx';

const SceneWrapper = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 320px;
  overflow: hidden;
  border-radius: inherit;
`;

const FallbackBackdrop = styled.div`
  position: absolute;
  inset: 0;
  background: ${({ $top, $bottom, $horizon }) =>
    `linear-gradient(180deg, ${$top} 0%, ${$bottom} 58%, ${$horizon} 100%)`};
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 0.75rem 1rem;
`;

const FallbackBadge = styled.span`
  font-size: 0.74rem;
  color: rgba(255, 255, 255, 0.86);
  background: rgba(15, 23, 42, 0.55);
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  backdrop-filter: blur(8px);
`;

class WebGLErrorBoundary extends React.Component {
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

function WeatherSceneContent({
  sceneId,
  themeMode,
  windSpeed,
  reducedMotion,
  quality,
  thunderAudio,
}) {
  const config = useMemo(() => getSceneConfig(sceneId, themeMode), [sceneId, themeMode]);

  const skyMaterial = useMemo(
    () =>
      createSkyGradientMaterial({
        topColor: config.skyTop,
        bottomColor: config.skyBottom,
        horizonColor: config.skyHorizon,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    skyMaterial.uniforms.uTopColor.value.set(config.skyTop);
    skyMaterial.uniforms.uBottomColor.value.set(config.skyBottom);
    skyMaterial.uniforms.uHorizonColor.value.set(config.skyHorizon);
  }, [config.skyTop, config.skyBottom, config.skyHorizon, skyMaterial]);

  useEffect(() => {
    return () => skyMaterial.dispose();
  }, [skyMaterial]);

  return (
    <>
      <fogExp2 attach="fog" args={[config.fogColor, config.fogDensity]} />
      <ambientLight intensity={config.ambientIntensity} />
      <directionalLight position={[4, 8, 4]} intensity={0.85} color="#ffffff" />

      {/* Sky dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[32, 24, 24]} />
      </mesh>

      <CelestialBodies
        sunVisible={config.sunVisible}
        sunPosition={config.sunPosition}
        sunColor={config.sunColor}
        moonVisible={config.moonVisible}
        moonPosition={config.moonPosition}
        starsVisible={config.starsVisible}
        lightning={config.lightning}
        rippleVisible={config.rippleVisible}
        thunderAudio={thunderAudio}
        reducedMotion={reducedMotion}
        skyMaterial={skyMaterial}
      />

      <WeatherClouds
        count={quality === 'low' ? Math.min(4, config.cloudCount) : config.cloudCount}
        color={config.cloudColor}
        opacity={config.cloudOpacity}
        speed={config.cloudSpeed}
        reducedMotion={reducedMotion}
      />

      <InstancedPrecipitation
        type={config.precipType}
        count={config.precipCount}
        windSpeed={windSpeed}
        reducedMotion={reducedMotion}
        quality={quality}
      />
    </>
  );
}

export function WeatherSceneCanvas({
  sceneId = WEATHER_SCENES.PARTLY_CLOUDY,
  themeMode = 'dark',
  windSpeed = 12,
  reducedMotionOverride = false,
  qualityPreset = 'auto',
  thunderAudio = false,
}) {
  const { t } = useTranslation();
  const webglSupported = useWebGLSupport();
  const reducedMotion = usePrefersReducedMotion(reducedMotionOverride);
  const wrapperRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isLowEnd, setIsLowEnd] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(
    () => (typeof document !== 'undefined' ? document.visibilityState === 'visible' : true)
  );

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768);
      const cores = navigator.hardwareConcurrency || 8;
      const mem = navigator.deviceMemory || 8;
      setIsLowEnd(cores <= 4 || mem <= 4);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabActive(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const resolvedQuality =
    qualityPreset === 'auto' ? (isMobile || isLowEnd ? 'low' : 'high') : qualityPreset;

  const shouldAnimate = !reducedMotion && isVisible && isTabActive;

  const config = useMemo(() => getSceneConfig(sceneId, themeMode), [sceneId, themeMode]);

  const fallback = (
    <FallbackBackdrop
      $top={config.skyTop}
      $bottom={config.skyBottom}
      $horizon={config.skyHorizon}
      role="img"
      aria-label={t(`weather.scenes.${sceneId}`)}
    >
      {!webglSupported && <FallbackBadge>{t('status.webglUnavailable')}</FallbackBadge>}
    </FallbackBackdrop>
  );

  if (!webglSupported) {
    return <SceneWrapper ref={wrapperRef}>{fallback}</SceneWrapper>;
  }

  return (
    <SceneWrapper ref={wrapperRef} aria-hidden="true">
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas
          frameloop={shouldAnimate ? 'always' : 'demand'}
          camera={{ position: [0, 0.4, 8.2], fov: 50, near: 0.1, far: 80 }}
          dpr={resolvedQuality === 'low' ? [1, 1.2] : [1, 1.75]}
          gl={{
            antialias: resolvedQuality !== 'low',
            powerPreference: resolvedQuality === 'low' ? 'low-power' : 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
          }}
        >
          <WeatherSceneContent
            sceneId={sceneId}
            themeMode={themeMode}
            windSpeed={windSpeed}
            reducedMotion={!shouldAnimate}
            quality={resolvedQuality}
            thunderAudio={thunderAudio}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </SceneWrapper>
  );
}
