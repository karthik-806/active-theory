import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ENVIRONMENTS } from '../data/projects';
import type { EnvironmentId, ViewRoute } from '../types';
import {
  MAX_PARTICLE_BUDGET,
  MAX_SPINE_RIB_BUDGET,
  PerformanceManager,
  type QualityProfile,
  detectHardwareTier,
  probeBrowserHardwareSignals,
} from '../utils/performanceManager';
import { detectWebGLCapability } from '../utils/webglDetect';

interface WebGLStageProps {
  environmentId: EnvironmentId;
  activeRoute: ViewRoute;
  scrollProgressRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

// Module-scope reusable scratch objects (zero GC inside animation loop)
const _targetBg = new THREE.Color();
const _targetFog = new THREE.Color();
const _targetPrimary = new THREE.Color();
const _targetSecondary = new THREE.Color();
const _targetAccent = new THREE.Color();
const _dummy = new THREE.Object3D();
const _vec3 = new THREE.Vector3();

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.72)');
    grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.16)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createBrushedBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const shade = 112 + Math.floor(Math.sin(y * 1.7) * 14 + ((y * 37) % 19));
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function createActiveTheoryPrismGeometry(): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  const r = 1.72;
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) outer.moveTo(x, y);
    else outer.lineTo(x, y);
  }
  outer.closePath();

  const hole = new THREE.Path();
  const rIn = 1.24;
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 2;
    const x = Math.cos(angle) * rIn;
    const y = Math.sin(angle) * rIn;
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  outer.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(outer, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geom.center();
  return geom;
}

export function WebGLStage({
  environmentId,
  activeRoute,
  scrollProgressRef,
  scrollVelocityRef,
  reducedMotion,
}: WebGLStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  const envRef = useRef<EnvironmentId>(environmentId);
  const routeRef = useRef<ViewRoute>(activeRoute);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const renderNowRef = useRef<(() => void) | null>(null);

  envRef.current = environmentId;
  routeRef.current = activeRoute;
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    renderNowRef.current?.();
  }, [environmentId, activeRoute, reducedMotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const capability = detectWebGLCapability();
    if (!capability.supported) {
      setFallbackActive(true);
      return;
    }

    const { isSoftwareGl } = capability;
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const hardwareSignals = probeBrowserHardwareSignals(
      renderer.capabilities.maxTextureSize,
      isSoftwareGl,
    );
    const initialTier = detectHardwareTier(hardwareSignals);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    const onContextRestored = () => {
      setFallbackActive(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const initialPreset = ENVIRONMENTS[envRef.current - 1] ?? ENVIRONMENTS[0];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialPreset.bgHex);
    scene.fog = new THREE.FogExp2(initialPreset.fogHex, 0.048);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      120,
    );
    camera.position.set(0, 0.15, 7.6);

    // Mandatory studio environment map for metallic chrome & iridescent orb reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm / cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#94D2FF', '#120D1A', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFE4B8', 2.1);
    keyLight.position.set(5.5, 6.2, 6.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialPreset.primaryHex, 1.8);
    rimLight.position.set(-6.0, -2.5, -5.0);
    scene.add(rimLight);

    const corePointLight = new THREE.PointLight(initialPreset.secondaryHex, 3.2, 18);
    corePointLight.position.set(0.8, 0.6, 2.4);
    scene.add(corePointLight);

    const spinePointLight = new THREE.PointLight(initialPreset.primaryHex, 2.8, 22);
    spinePointLight.position.set(0, -10.5, 2.5);
    scene.add(spinePointLight);

    // Procedural textures
    const brushedBump = createBrushedBumpTexture();
    const particleTex = createSoftParticleTexture();

    // --- COMPOSITE 8-PART HERO SCULPTURAL CORE (THREE.Group) ---
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // Part 1: Iridescent Dark-Chrome Sculptural Orb (dual-tier shaders for dynamic scaling)
    const orbGeo = new THREE.IcosahedronGeometry(
      1.06,
      isSoftwareGl || initialTier === 'low' ? 3 : 4,
    );
    const orbPhysicalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#8FA3B8'),
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      iridescence: 0.92,
      iridescenceIOR: 1.38,
      emissive: new THREE.Color(initialPreset.primaryHex),
      emissiveIntensity: 0.08,
      bumpMap: brushedBump,
      bumpScale: 0.008,
      envMapIntensity: 1.12,
    });
    const orbStandardMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8FA3B8'),
      metalness: 0.9,
      roughness: 0.22,
      emissive: new THREE.Color(initialPreset.primaryHex),
      emissiveIntensity: 0.08,
      envMapIntensity: 0.9,
    });
    const orbMesh = new THREE.Mesh<THREE.IcosahedronGeometry, THREE.Material>(
      orbGeo,
      orbPhysicalMat,
    );
    heroGroup.add(orbMesh);

    // Part 2: Outer Refractive Wireframe Lattice Shell (prominent in Env 02 & 03)
    const shellGeo = new THREE.IcosahedronGeometry(1.36, 2);
    const shellMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(initialPreset.primaryHex),
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    heroGroup.add(shellMesh);

    // Part 3: Active Theory Beveled Geometric Triangle Prism Frame
    const prismGeo = createActiveTheoryPrismGeometry();
    const prismMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#202632'),
      metalness: 0.84,
      roughness: 0.38,
      emissive: new THREE.Color(initialPreset.primaryHex),
      emissiveIntensity: 0.18,
    });
    const prismMesh = new THREE.Mesh(prismGeo, prismMat);
    heroGroup.add(prismMesh);

    // Part 4: Equatorial Chrome-Gold Accent Ring
    const ringAGeo = new THREE.TorusGeometry(2.08, 0.024, 14, 72);
    const ringAMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialPreset.secondaryHex),
      metalness: 0.92,
      roughness: 0.16,
      emissive: new THREE.Color(initialPreset.secondaryHex),
      emissiveIntensity: 0.45,
    });
    const ringAMesh = new THREE.Mesh(ringAGeo, ringAMat);
    ringAMesh.rotation.x = Math.PI * 0.38;
    heroGroup.add(ringAMesh);

    // Part 5: Tilted Anodized Meridian Ring
    const ringBGeo = new THREE.TorusGeometry(2.42, 0.015, 12, 72);
    const ringBMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#475569'),
      metalness: 0.72,
      roughness: 0.48,
      emissive: new THREE.Color(initialPreset.primaryHex),
      emissiveIntensity: 0.35,
    });
    const ringBMesh = new THREE.Mesh(ringBGeo, ringBMat);
    ringBMesh.rotation.set(-Math.PI * 0.28, Math.PI * 0.22, 0);
    heroGroup.add(ringBMesh);

    // Part 6: Volumetric Halo Ribbon Ring
    const haloGeo = new THREE.TorusGeometry(1.62, 0.012, 10, 64);
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(initialPreset.secondaryHex),
      transparent: true,
      opacity: 0.55,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.y = Math.PI * 0.35;
    heroGroup.add(haloMesh);

    // Parts 7-9: Three Orbiting Satellite Nodes
    const satGeo = new THREE.OctahedronGeometry(0.085, 0);
    const satMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F5F5F7'),
      metalness: 0.9,
      roughness: 0.14,
      emissive: new THREE.Color(initialPreset.secondaryHex),
      emissiveIntensity: 0.95,
    });
    const satellites: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const sat = new THREE.Mesh(satGeo, satMat);
      heroGroup.add(sat);
      satellites.push(sat);
    }

    // --- CENTRAL LUMINOUS SPINAL COLUMN / DEPTH TUNNEL ---
    const spineGroup = new THREE.Group();
    scene.add(spineGroup);

    const spineRibs = new THREE.InstancedMesh(
      new THREE.TorusGeometry(1.05, 0.014, 8, 36),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#1E293B'),
        metalness: 0.8,
        roughness: 0.3,
        emissive: new THREE.Color(initialPreset.primaryHex),
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.68,
      }),
      MAX_SPINE_RIB_BUDGET,
    );
    const ribGeo = spineRibs.geometry as THREE.TorusGeometry;
    const ribMat = spineRibs.material as THREE.MeshStandardMaterial;
    spineRibs.frustumCulled = false;

    function layoutSpineRibs(activeCount: number) {
      const clamped = Math.max(2, Math.min(activeCount, MAX_SPINE_RIB_BUDGET));
      spineRibs.count = clamped;
      for (let i = 0; i < clamped; i++) {
        const t = i / (clamped - 1);
        const y = -3.4 - t * 21.5;
        const scale = 0.65 + Math.sin(t * Math.PI) * 1.15;
        _dummy.position.set(0, y, -0.6);
        _dummy.rotation.set(Math.PI * 0.5, 0, t * Math.PI * 2);
        _dummy.scale.set(scale, scale, 1);
        _dummy.updateMatrix();
        spineRibs.setMatrixAt(i, _dummy.matrix);
      }
      spineRibs.instanceMatrix.needsUpdate = true;
    }

    layoutSpineRibs(MAX_SPINE_RIB_BUDGET);
    spineGroup.add(spineRibs);

    // Double helical luminous spinal strands
    const createHelixCurve = (phase: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 44; i++) {
        const t = i / 44;
        const angle = t * Math.PI * 5 + phase;
        const radius = 0.72 + Math.sin(t * Math.PI) * 0.65;
        pts.push(
          new THREE.Vector3(
            Math.cos(angle) * radius,
            -2.4 - t * 22.5,
            Math.sin(angle) * radius - 0.6,
          ),
        );
      }
      return new THREE.CatmullRomCurve3(pts);
    };

    const helixGeoA = new THREE.TubeGeometry(createHelixCurve(0), 64, 0.018, 6, false);
    const helixGeoB = new THREE.TubeGeometry(createHelixCurve(Math.PI), 64, 0.014, 6, false);
    const helixMatA = new THREE.MeshBasicMaterial({
      color: new THREE.Color(initialPreset.primaryHex),
      transparent: true,
      opacity: 0.52,
    });
    const helixMatB = new THREE.MeshBasicMaterial({
      color: new THREE.Color(initialPreset.secondaryHex),
      transparent: true,
      opacity: 0.42,
    });
    spineGroup.add(new THREE.Mesh(helixGeoA, helixMatA));
    spineGroup.add(new THREE.Mesh(helixGeoB, helixMatB));

    // --- ABYSSAL DEPTH PARTICLE FIELD (pre-allocated for zero-GC drawRange scaling) ---
    const positions = new Float32Array(MAX_PARTICLE_BUDGET * 3);
    const colors = new Float32Array(MAX_PARTICLE_BUDGET * 3);
    const primaryCol = new THREE.Color(initialPreset.primaryHex);
    const secondaryCol = new THREE.Color(initialPreset.secondaryHex);

    for (let i = 0; i < MAX_PARTICLE_BUDGET; i++) {
      const i3 = i * 3;
      const radius = 2.6 + Math.random() * 14.5;
      const theta = Math.random() * Math.PI * 2;
      positions[i3] = Math.cos(theta) * radius;
      positions[i3 + 1] = 6.5 - Math.random() * 34;
      positions[i3 + 2] = Math.sin(theta) * radius - 2.5;

      const mix = i % 3 === 0 ? secondaryCol : primaryCol;
      colors[i3] = mix.r;
      colors[i3 + 1] = mix.g;
      colors[i3 + 2] = mix.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.14 : 0.16,
      map: particleTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- ADAPTIVE PERFORMANCE MANAGER (hardware detection + <55fps scaling) ---
    function applyQualityProfile(profile: QualityProfile) {
      particleGeo.setDrawRange(
        0,
        Math.min(profile.particleCount, MAX_PARTICLE_BUDGET),
      );
      layoutSpineRibs(profile.spineRibCount);
      spinePointLight.visible = profile.secondaryLightsEnabled;

      if (profile.shaderComplexity === 'physical-full') {
        orbMesh.material = orbPhysicalMat;
        orbPhysicalMat.iridescence = 0.92;
        orbPhysicalMat.clearcoat = 1.0;
        orbPhysicalMat.bumpScale = 0.008;
        orbPhysicalMat.envMapIntensity = profile.envMapIntensity;
      } else if (profile.shaderComplexity === 'physical-lite') {
        orbMesh.material = orbPhysicalMat;
        orbPhysicalMat.iridescence = 0;
        orbPhysicalMat.clearcoat = 0.35;
        orbPhysicalMat.bumpScale = 0;
        orbPhysicalMat.envMapIntensity = profile.envMapIntensity;
      } else {
        orbMesh.material = orbStandardMat;
        orbStandardMat.envMapIntensity = profile.envMapIntensity;
      }

      prismMat.envMapIntensity = profile.envMapIntensity;
      ringAMat.envMapIntensity = profile.envMapIntensity;
      ringBMat.envMapIntensity = profile.envMapIntensity;
      ribMat.envMapIntensity = profile.envMapIntensity;

      if (!isSoftwareGl) {
        const targetDpr = Math.min(
          window.devicePixelRatio || 1,
          profile.pixelRatioCap,
        );
        if (Math.abs(renderer.getPixelRatio() - targetDpr) > 0.01) {
          renderer.setPixelRatio(targetDpr);
          renderer.setSize(window.innerWidth, window.innerHeight);
        }
      }

      if (stageRef.current) {
        stageRef.current.setAttribute('data-quality-tier', profile.tier);
        stageRef.current.setAttribute(
          'data-particles',
          String(profile.particleCount),
        );
        stageRef.current.setAttribute(
          'data-shader-complexity',
          profile.shaderComplexity,
        );
      }
    }

    const performanceManager = new PerformanceManager({
      initialTier,
      maxTier: initialTier,
      downgradeThresholdFps: 55,
      upgradeThresholdFps: 58.5,
      disableDynamicScaling: isSoftwareGl,
      onProfileChange: (profile) => {
        applyQualityProfile(profile);
      },
    });

    applyQualityProfile(performanceManager.getProfile());

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer tracking
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Resize handler
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (reducedMotionRef.current) {
        renderer.render(scene, camera);
      }
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software-WebGL fence pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function applyEnvironmentColors(dt: number, immediate = false) {
      const preset = ENVIRONMENTS[envRef.current - 1] ?? ENVIRONMENTS[0];
      _targetBg.set(preset.bgHex);
      _targetFog.set(preset.fogHex);
      _targetPrimary.set(preset.primaryHex);
      _targetSecondary.set(preset.secondaryHex);
      _targetAccent.set(preset.accentHex);

      const alpha = immediate ? 1 : 1 - Math.exp(-9.5 * dt);

      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetBg, alpha);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetFog, alpha);
      }

      rimLight.color.lerp(_targetPrimary, alpha);
      corePointLight.color.lerp(_targetSecondary, alpha);
      spinePointLight.color.lerp(_targetPrimary, alpha);

      orbPhysicalMat.emissive.lerp(_targetPrimary, alpha);
      orbPhysicalMat.emissiveIntensity = THREE.MathUtils.lerp(
        orbPhysicalMat.emissiveIntensity,
        preset.id === 1 ? 0.08 : preset.id === 2 ? 0.34 : 0.42,
        alpha,
      );
      shellMat.color.lerp(_targetPrimary, alpha);
      prismMat.emissive.lerp(_targetPrimary, alpha);
      ringAMat.color.lerp(_targetSecondary, alpha);
      ringAMat.emissive.lerp(_targetSecondary, alpha);
      ringBMat.emissive.lerp(_targetPrimary, alpha);
      haloMat.color.lerp(_targetSecondary, alpha);
      satMat.emissive.lerp(_targetSecondary, alpha);
      ribMat.emissive.lerp(_targetPrimary, alpha);
      helixMatA.color.lerp(_targetPrimary, alpha);
      helixMatB.color.lerp(_targetSecondary, alpha);
      particleMat.color.lerp(_targetPrimary, alpha * 0.6);

      const targetShellOpacity = preset.latticeMode ? 0.72 : preset.wireframe ? 0.56 : 0.22;
      shellMat.opacity = THREE.MathUtils.lerp(shellMat.opacity, targetShellOpacity, alpha);
      orbPhysicalMat.wireframe = preset.latticeMode;
      orbStandardMat.emissive.copy(orbPhysicalMat.emissive);
      orbStandardMat.emissiveIntensity = orbPhysicalMat.emissiveIntensity;
      orbStandardMat.wireframe = preset.latticeMode;
    }

    function updateScene(dt: number) {
      elapsed += dt;
      applyEnvironmentColors(dt);

      const ptr = pointerRef.current;
      ptr.x = THREE.MathUtils.damp(ptr.x, ptr.targetX, 4.5, dt);
      ptr.y = THREE.MathUtils.damp(ptr.y, ptr.targetY, 4.5, dt);

      const route = routeRef.current;
      const scrollP = route === 'home' ? scrollProgressRef.current : 0;
      const vel = Math.min(Math.abs(scrollVelocityRef.current), 2.5);

      // Camera choreography per route and Home scroll depth
      let targetCamX = ptr.x * 0.55;
      let targetCamY = 0.15 + ptr.y * 0.32;
      let targetCamZ = 7.6;
      let lookY = 0;

      if (route === 'home') {
        targetCamY = 0.15 - scrollP * 17.5 + ptr.y * 0.28;
        targetCamZ = 7.6 - Math.sin(scrollP * Math.PI) * 1.45;
        lookY = targetCamY - 0.65;
      } else if (route === 'work') {
        targetCamY = -0.25 + ptr.y * 0.2;
        targetCamZ = 9.2;
        lookY = -0.35;
      } else if (route === 'case-study') {
        targetCamY = -5.5 + ptr.y * 0.2;
        targetCamZ = 8.4;
        lookY = -5.5;
      } else if (route === 'contact') {
        targetCamX = -1.1 + ptr.x * 0.35;
        targetCamY = 0.4 + ptr.y * 0.2;
        targetCamZ = 8.5;
        lookY = 0.15;
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 4.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.8, dt);
      _vec3.set(0, lookY, -0.5);
      camera.lookAt(_vec3);

      // Hero sculptural core animation
      const spinBoost = 1 + vel * 1.1;
      orbMesh.rotation.y += dt * 0.24 * spinBoost;
      orbMesh.rotation.x += dt * 0.11;
      shellMesh.rotation.y -= dt * 0.18 * spinBoost;
      shellMesh.rotation.z += dt * 0.09;
      prismMesh.rotation.z = Math.sin(elapsed * 0.45) * 0.28 + ptr.x * 0.32;
      prismMesh.rotation.y = elapsed * 0.22 + ptr.x * 0.45;
      prismMesh.rotation.x = ptr.y * 0.25;

      ringAMesh.rotation.z += dt * 0.34 * spinBoost;
      ringBMesh.rotation.y -= dt * 0.26 * spinBoost;
      haloMesh.rotation.x += dt * 0.22;

      heroGroup.position.y = (route === 'home' ? 0.55 : 0.25) + Math.sin(elapsed * 0.9) * 0.12;

      // Orbiting satellites
      for (let i = 0; i < satellites.length; i++) {
        const sat = satellites[i];
        const a = elapsed * (0.72 + i * 0.22) + (i * Math.PI * 2) / 3;
        const r = 2.08 + i * 0.28;
        sat.position.set(
          Math.cos(a) * r,
          Math.sin(a * 1.4) * 0.72,
          Math.sin(a) * r,
        );
        sat.rotation.y += dt * 1.8;
      }

      // Spinal column rotation
      spineGroup.rotation.y = elapsed * 0.16 + scrollP * 2.4;

      // Particle drift
      particles.rotation.y = elapsed * 0.032 + ptr.x * 0.08;
      particles.rotation.x = ptr.y * 0.04;
    }

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function renderStaticFrame() {
      applyEnvironmentColors(1, true);
      updateScene(0.016);
      renderer.render(scene, camera);
    }

    renderNowRef.current = () => {
      if (reducedMotionRef.current && !disposed) {
        renderStaticFrame();
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTime = performance.now();
        performanceManager.resetWindow();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    function tick() {
      if (disposed) return;
      if (reducedMotionRef.current) {
        renderStaticFrame();
        return;
      }
      const now = performance.now();
      const rawDeltaMs = now - lastTime;
      const dt = Math.min(rawDeltaMs / 1000, 0.05);
      lastTime = now;

      performanceManager.recordFrame(rawDeltaMs);

      updateScene(dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (reducedMotionRef.current) {
      renderStaticFrame();
    } else {
      tick();
    }

    return () => {
      disposed = true;
      renderNowRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      orbGeo.dispose();
      orbPhysicalMat.dispose();
      orbStandardMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      prismGeo.dispose();
      prismMat.dispose();
      ringAGeo.dispose();
      ringAMat.dispose();
      ringBGeo.dispose();
      ringBMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      satGeo.dispose();
      satMat.dispose();
      ribGeo.dispose();
      ribMat.dispose();
      helixGeoA.dispose();
      helixGeoB.dispose();
      helixMatA.dispose();
      helixMatB.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      brushedBump.dispose();
      particleTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [scrollProgressRef, scrollVelocityRef]);

  const activePreset = ENVIRONMENTS[environmentId - 1] ?? ENVIRONMENTS[0];

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      data-testid="webgl-stage"
      data-environment={activePreset.code}
      aria-hidden="true"
    >
      {/* Dedicated empty ref mount for WebGL canvas */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Graceful non-WebGL high-contrast architectural fallback */}
      {fallbackActive && (
        <div
          className="absolute inset-0 flex items-center justify-center transition-colors duration-700"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${activePreset.fogHex} 0%, ${activePreset.bgHex} 68%)`,
          }}
        >
          <svg
            viewBox="0 0 400 400"
            className="w-[340px] h-[340px] md:w-[460px] md:h-[460px] opacity-75"
          >
            <defs>
              <radialGradient id="fallbackOrb" cx="40%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#F5F5F7" stopOpacity="0.95" />
                <stop offset="48%" stopColor={activePreset.primaryHex} stopOpacity="0.55" />
                <stop offset="100%" stopColor={activePreset.bgHex} stopOpacity="0.1" />
              </radialGradient>
            </defs>
            <circle cx="200" cy="200" r="145" fill="none" stroke={activePreset.primaryHex} strokeOpacity="0.25" strokeWidth="1" />
            <circle cx="200" cy="200" r="115" fill="none" stroke={activePreset.secondaryHex} strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="4 6" />
            <polygon points="200,72 312,266 88,266" fill="none" stroke={activePreset.primaryHex} strokeWidth="1.5" strokeOpacity="0.7" />
            <circle cx="200" cy="200" r="68" fill="url(#fallbackOrb)" />
          </svg>
        </div>
      )}

      {/* Subtle atmospheric vignette for editorial text legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 25%, rgba(5, 7, 12, 0.52) 100%)',
        }}
      />
    </div>
  );
}
