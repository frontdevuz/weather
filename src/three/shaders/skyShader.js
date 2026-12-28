import * as THREE from 'three';

export function createSkyGradientMaterial({ topColor, bottomColor, horizonColor }) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(topColor) },
      uBottomColor: { value: new THREE.Color(bottomColor) },
      uHorizonColor: { value: new THREE.Color(horizonColor) },
      uFlash: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      uniform vec3 uHorizonColor;
      uniform float uFlash;
      varying vec3 vWorldPos;

      void main() {
        float h = normalize(vWorldPos).y;
        float midMix = smoothstep(-0.25, 0.22, h);
        float topMix = smoothstep(0.15, 0.85, h);
        vec3 col = mix(uHorizonColor, uBottomColor, midMix);
        col = mix(col, uTopColor, topMix);
        col += vec3(0.75, 0.82, 1.0) * uFlash;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createAtmosphereGlowMaterial(color = '#38bdf8') {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      uGlowColor: { value: new THREE.Color(color) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uGlowColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float intensity = pow(0.66 - dot(vNormal, -vViewDir), 3.2);
        gl_FragColor = vec4(uGlowColor, clamp(intensity, 0.0, 0.85));
      }
    `,
  });
}
