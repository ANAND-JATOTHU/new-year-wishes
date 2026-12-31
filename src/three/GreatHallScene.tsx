import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { AfterimagePass } from 'three/examples/jsm/postprocessing/AfterimagePass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

export interface SceneFXSettings {
  bloom: boolean;
  motionBlur: boolean;
  reflections: boolean;
  colorGrading: boolean;
  houseGlowHex: number;
}

interface GreatHallSceneProps {
  fx: SceneFXSettings;
  burstTrigger: number;
  wizardTrigger: number;
  finaleTrigger: number;
  onFinaleStateChange?: (active: boolean) => void;
}

const ColorGradingShader = {
  uniforms: {
    tDiffuse: { value: null },
    uEnabled: { value: 1.0 },
    uWarmth: { value: 0.08 },
    uContrast: { value: 1.12 },
    uSaturation: { value: 1.15 },
    uVignette: { value: 0.42 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uEnabled;
    uniform float uWarmth;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;
      if (uEnabled > 0.5) {
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 shadowTint = vec3(0.03, 0.05, 0.14);
        vec3 highlightTint = vec3(1.06, 0.96, 0.80);
        col = mix(col + shadowTint * (1.0 - luma) * 0.45, col * highlightTint, smoothstep(0.35, 0.95, luma));
        col.r += uWarmth * luma * 0.5;
        col.b -= uWarmth * luma * 0.25;
        col = (col - 0.5) * uContrast + 0.5;
        float gray = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(gray), col, uSaturation);
        float dist = distance(vUv, vec2(0.5));
        col *= smoothstep(0.92, 0.92 - uVignette, dist);
      }
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
    }
  `,
};

function createGlowSpriteTexture(innerColor = 'rgba(255,240,190,1)', midColor = 'rgba(255,190,80,0.45)'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createMarbleFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#070914';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.09)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 12);
  return tex;
}

function createStoneMasonryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1b2136';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 32;
    for (let x = -32; x < 256; x += 64) {
      const shade = 24 + Math.floor(Math.random() * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 22})`;
      ctx.fillRect(x + offset + 2, r * rowH + 2, 60, rowH - 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  return tex;
}

function createRealisticCandleGeometry(): THREE.LatheGeometry {
  // Sculpted beeswax profile with melted lip at top
  const pts = [
    new THREE.Vector2(0.0, -0.36),
    new THREE.Vector2(0.068, -0.36),
    new THREE.Vector2(0.066, 0.22),
    new THREE.Vector2(0.074, 0.28),
    new THREE.Vector2(0.062, 0.34),
    new THREE.Vector2(0.032, 0.31),
    new THREE.Vector2(0.0, 0.30),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

function createFlameTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 128);

  // Outer warm amber halo
  const outer = ctx.createRadialGradient(32, 82, 2, 32, 72, 30);
  outer.addColorStop(0, 'rgba(255, 215, 110, 0.95)');
  outer.addColorStop(0.45, 'rgba(255, 130, 20, 0.55)');
  outer.addColorStop(1, 'rgba(255, 80, 0, 0)');
  ctx.fillStyle = outer;
  ctx.fillRect(0, 10, 64, 118);

  // Teardrop flame body
  ctx.beginPath();
  ctx.moveTo(32, 14);
  ctx.quadraticCurveTo(50, 68, 32, 104);
  ctx.quadraticCurveTo(14, 68, 32, 14);
  const bodyGrad = ctx.createLinearGradient(32, 14, 32, 104);
  bodyGrad.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
  bodyGrad.addColorStop(0.55, 'rgba(255, 185, 55, 0.95)');
  bodyGrad.addColorStop(0.85, 'rgba(130, 195, 255, 0.85)');
  bodyGrad.addColorStop(1, 'rgba(80, 140, 255, 0.0)');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function GreatHallScene({
  fx,
  burstTrigger,
  wizardTrigger,
  finaleTrigger,
  onFinaleStateChange,
}: GreatHallSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef(fx);
  fxRef.current = fx;
  const onFinaleRef = useRef(onFinaleStateChange);
  onFinaleRef.current = onFinaleStateChange;

  const triggerSpellRef = useRef<((colorHex?: number) => void) | null>(null);
  const triggerWizardRef = useRef<(() => void) | null>(null);
  const triggerFinaleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (burstTrigger > 0 && triggerSpellRef.current) {
      triggerSpellRef.current(fxRef.current.houseGlowHex);
    }
  }, [burstTrigger]);

  useEffect(() => {
    if (wizardTrigger > 0 && triggerWizardRef.current) {
      triggerWizardRef.current();
    }
  }, [wizardTrigger]);

  useEffect(() => {
    if (finaleTrigger > 0 && triggerFinaleRef.current) {
      triggerFinaleRef.current();
    }
  }, [finaleTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    // 1. SCENE & NIGHT SKY
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030510);
    scene.fog = new THREE.FogExp2(0x050818, 0.011);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 280);
    camera.position.set(0, 3.6, 17);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 2. POST-PROCESSING
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.85, 0.45, 0.65);
    composer.addPass(bloomPass);

    const afterimagePass = new AfterimagePass(0.58);
    afterimagePass.enabled = fxRef.current.motionBlur;
    composer.addPass(afterimagePass);

    const colorPass = new ShaderPass(ColorGradingShader);
    composer.addPass(colorPass);

    // 3. LIGHTING
    const ambientLight = new THREE.AmbientLight(0x283566, 1.15);
    scene.add(ambientLight);

    const moonLight = new THREE.DirectionalLight(0x93c5fd, 1.35);
    moonLight.position.set(-18, 32, -25);
    scene.add(moonLight);

    const warmHallLight = new THREE.PointLight(0xffb84d, 3.4, 46, 1.4);
    warmHallLight.position.set(0, 9.5, 0);
    scene.add(warmHallLight);

    const spellFlashLight = new THREE.PointLight(0x7dd3fc, 0, 36, 1.3);
    spellFlashLight.position.set(0, 4, 2);
    scene.add(spellFlashLight);

    // 4. FULL MOON IN NIGHT SKY
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xeef6ff })
    );
    moonMesh.position.set(-28, 34, -110);
    scene.add(moonMesh);

    // 5. REFLECTIVE OBSIDIAN FLOOR & BLACK LAKE
    const floorGeo = new THREE.PlaneGeometry(140, 200);
    const reflector = new Reflector(floorGeo, {
      clipBias: 0.003,
      textureWidth: Math.floor(width * 0.5),
      textureHeight: Math.floor(height * 0.5),
      color: 0x333b55,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(0, -2.2, -40);
    scene.add(reflector);

    const floorOverlayMat = new THREE.MeshStandardMaterial({
      map: createMarbleFloorTexture(),
      transparent: true,
      opacity: 0.48,
      roughness: 0.25,
      metalness: 0.6,
    });
    const floorOverlay = new THREE.Mesh(new THREE.PlaneGeometry(46, 70), floorOverlayMat);
    floorOverlay.rotation.x = -Math.PI / 2;
    floorOverlay.position.y = -2.18;
    scene.add(floorOverlay);

    // 6. TEXTURED GREAT HALL STONE PILLARS & GOTHIC ARCHES
    const stoneTex = createStoneMasonryTexture();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      bumpMap: stoneTex,
      bumpScale: 0.08,
      color: 0x262d47,
      roughness: 0.85,
      metalness: 0.12,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.25,
      metalness: 0.88,
      emissive: 0x332200,
    });

    const pillarGeo = new THREE.CylinderGeometry(0.45, 0.58, 16, 10);
    const archGeo = new THREE.TorusGeometry(9.5, 0.26, 8, 28, Math.PI);
    for (let i = 0; i < 6; i++) {
      const z = 10 - i * 8;
      [-9.5, 9.5].forEach((x) => {
        const pillar = new THREE.Mesh(pillarGeo, stoneMat);
        pillar.position.set(x, 5.8, z);
        scene.add(pillar);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.07, 6, 16), goldTrimMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, 1.2, z);
        scene.add(ring);
      });

      const arch = new THREE.Mesh(archGeo, stoneMat);
      arch.position.set(0, 13.5, z);
      scene.add(arch);
    }

    // 7. HOGWARTS-STYLE CASTLE AT NIGHT (Revealed on Midnight Zoom-Out!)
    const castleGroup = new THREE.Group();
    castleGroup.position.set(0, -2.2, -62);
    const castleWallMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0x2e395e,
      emissive: 0x0b1226,
      emissiveIntensity: 0.65,
      roughness: 0.85,
      metalness: 0.15,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x182242,
      emissive: 0x080e20,
      emissiveIntensity: 0.5,
      roughness: 0.68,
      metalness: 0.28,
    });
    const windowGlowMat = new THREE.MeshBasicMaterial({ color: 0xffc864 });

    // Rocky cliff base
    const cliff = new THREE.Mesh(new THREE.ConeGeometry(28, 12, 9), roofMat);
    cliff.position.set(0, 3.5, 0);
    cliff.scale.set(1.4, 0.6, 0.9);
    castleGroup.add(cliff);

    // Main Great Hall Keep
    const mainKeep = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 10), castleWallMat);
    mainKeep.position.set(0, 10.5, 0);
    const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(11.5, 6.5, 4), roofMat);
    mainRoof.rotation.y = Math.PI / 4;
    mainRoof.position.set(0, 19.2, 0);
    castleGroup.add(mainKeep, mainRoof);

    // Iconic Hogwarts Towers & Spires
    const towers = [
      { x: -11, z: 2, r: 2.3, h: 19, spire: 7.5 },
      { x: 11, z: 2, r: 2.2, h: 18, spire: 7.0 },
      { x: -6.5, z: -4, r: 2.8, h: 25, spire: 9.5 }, // Astronomy / Main Tall Tower
      { x: 6.5, z: -3.5, r: 2.5, h: 22, spire: 8.2 },
      { x: -17, z: -2, r: 1.8, h: 14, spire: 5.5 },
      { x: 16.5, z: -1, r: 1.9, h: 15, spire: 6.0 },
      { x: 0, z: -6, r: 3.1, h: 28, spire: 10.5 },
    ];
    towers.forEach((t) => {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(t.r * 0.92, t.r, t.h, 12), castleWallMat);
      cyl.position.set(t.x, 5 + t.h / 2, t.z);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r * 1.15, t.spire, 12), roofMat);
      cone.position.set(t.x, 5 + t.h + t.spire / 2, t.z);
      castleGroup.add(cyl, cone);

      // Warm lit gothic windows around each tower
      for (let w = 0; w < 5; w++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.95), windowGlowMat);
        const angle = (w / 5) * Math.PI - Math.PI / 2;
        win.position.set(
          t.x + Math.sin(angle) * (t.r + 0.05),
          8 + (w % 3) * 3.8 + t.h * 0.25,
          t.z + Math.cos(angle) * (t.r + 0.05)
        );
        win.rotation.y = angle;
        castleGroup.add(win);
      }
    });

    // Viaduct Bridge extending forward
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 24), castleWallMat);
    bridge.position.set(0, 5.5, 14);
    castleGroup.add(bridge);

    // Warm windows on main keep
    for (let wx = -6; wx <= 6; wx += 2.4) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 1.6), windowGlowMat);
      win.position.set(wx, 11.2, 5.06);
      castleGroup.add(win);
    }
    scene.add(castleGroup);

    // 8. STARRY NIGHT SKY DOME (2,400 Stars)
    const starCount = 2400;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.55;
      const r = 65 + Math.random() * 55;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 35;
      const c = new THREE.Color().setHSL(0.58 + Math.random() * 0.14, 0.65, 0.72 + Math.random() * 0.28);
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 0.34,
        vertexColors: true,
        map: createGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(180,220,255,0.4)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(starField);

    // 9. REALISTIC FLOATING CANDLES (Sculpted Wax + Braided Wick + Teardrop Flame Sprite)
    const candleCount = 150;
    const candleBodyGeo = createRealisticCandleGeometry();
    const candleBodyMat = new THREE.MeshStandardMaterial({
      color: 0xf4e7c8,
      roughness: 0.42,
      metalness: 0.02,
      emissive: 0x4a2a08,
      emissiveIntensity: 0.42,
    });
    const candleBodies = new THREE.InstancedMesh(candleBodyGeo, candleBodyMat, candleCount);

    const wickGeo = new THREE.CylinderGeometry(0.008, 0.01, 0.1, 5);
    const wickMat = new THREE.MeshBasicMaterial({ color: 0x1a120d });
    const candleWicks = new THREE.InstancedMesh(wickGeo, wickMat, candleCount);

    // Crossed billboarded planes for volumetric-looking teardrop flame
    const flamePlaneGeo = new THREE.PlaneGeometry(0.24, 0.46);
    const flameMat = new THREE.MeshBasicMaterial({
      map: createFlameTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const candleFlamesA = new THREE.InstancedMesh(flamePlaneGeo, flameMat, candleCount);
    const candleFlamesB = new THREE.InstancedMesh(flamePlaneGeo, flameMat, candleCount);

    const candleData = Array.from({ length: candleCount }, () => ({
      x: (Math.random() - 0.5) * 18,
      y: 2.2 + Math.random() * 8.5,
      z: 11 - Math.random() * 44,
      speed: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      scale: 0.8 + Math.random() * 0.6,
    }));
    scene.add(candleBodies, candleWicks, candleFlamesA, candleFlamesB);

    // 10. FRESNEL-GLOWING HOGWARTS GHOSTS
    const ghostShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0xa5f3fc) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
          float alpha = clamp(0.14 + fresnel * 0.62, 0.0, 0.78);
          gl_FragColor = vec4(uColor * (0.9 + fresnel * 0.8), alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const ghosts: { group: THREE.Group; basePos: THREE.Vector3; speed: number; phase: number }[] = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), ghostShaderMat);
      head.position.y = 0.88;
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.62, 1.55, 16, 1, true), ghostShaderMat);
      torso.position.y = 0.02;
      g.add(head, torso);
      const basePos = new THREE.Vector3((i % 2 === 0 ? -1 : 1) * (4 + i * 1.3), 2.5 + i * 0.9, 4 - i * 7);
      g.position.copy(basePos);
      scene.add(g);
      ghosts.push({ group: g, basePos, speed: 0.45 + i * 0.12, phase: i * 1.6 });
    }

    // 11. ROBED WIZARDS CASTING MAGIC
    const casterMat = new THREE.MeshStandardMaterial({ color: 0x101428, roughness: 0.85 });
    const wizardCasters: { group: THREE.Group; wandTip: THREE.Vector3; nextCast: number; color: number }[] = [];
    const casterPositions = [
      new THREE.Vector3(-5.8, -1.2, 3),
      new THREE.Vector3(5.8, -1.2, 2),
      new THREE.Vector3(-6.2, -1.2, -8),
      new THREE.Vector3(6.2, -1.2, -9),
    ];
    const spellColors = [0xff5a36, 0x38bdf8, 0xfbbf24, 0x34d399];
    casterPositions.forEach((pos, idx) => {
      const wg = new THREE.Group();
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.54, 1.85, 12), casterMat);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 12), casterMat);
      head.position.y = 1.06;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 14), casterMat);
      brim.position.y = 1.25;
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.65, 12), casterMat);
      hat.position.y = 1.56;
      const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.72, 6), goldTrimMat);
      wand.rotation.z = pos.x < 0 ? -0.9 : 0.9;
      wand.position.set(pos.x < 0 ? 0.45 : -0.45, 0.75, 0.25);

      const tipGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 8),
        new THREE.MeshBasicMaterial({ color: spellColors[idx] })
      );
      tipGlow.position.set(pos.x < 0 ? 0.72 : -0.72, 0.96, 0.25);
      wg.add(robe, head, brim, hat, wand, tipGlow);
      wg.position.copy(pos);
      scene.add(wg);

      wizardCasters.push({
        group: wg,
        wandTip: pos.clone().add(tipGlow.position),
        nextCast: 1.5 + idx * 1.4,
        color: spellColors[idx],
      });
    });

    interface SpellBolt {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      life: number;
    }
    const activeBolts: SpellBolt[] = [];

    function spawnSpellBurst(origin: THREE.Vector3, target: THREE.Vector3, colorHex: number) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        new THREE.MeshBasicMaterial({ color: colorHex })
      );
      mesh.position.copy(origin);
      scene.add(mesh);
      const vel = target.clone().sub(origin).normalize().multiplyScalar(0.36);
      activeBolts.push({ mesh, vel, life: 55 });

      spellFlashLight.color.setHex(colorHex);
      spellFlashLight.position.copy(origin);
      spellFlashLight.intensity = 7.0;
    }

    triggerSpellRef.current = (colorHex = 0xf5c451) => {
      const randomOrigin = new THREE.Vector3((Math.random() - 0.5) * 8, 0.5, 5);
      const target = new THREE.Vector3((Math.random() - 0.5) * 6, 4.5 + Math.random() * 2, -6);
      spawnSpellBurst(randomOrigin, target, colorHex);
    };

    // 12. BRUSHED PBR GOLDEN SNITCH
    const snitchGroup = new THREE.Group();
    const snitchBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.96, roughness: 0.16, emissive: 0x664400 })
    );
    const snitchSeam = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.015, 6, 20), goldTrimMat);
    const wingGeo = new THREE.PlaneGeometry(0.72, 0.22);
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xfff6d6, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.x = -0.46;
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.x = 0.46;
    snitchGroup.add(snitchBall, snitchSeam, leftWing, rightWing);
    scene.add(snitchGroup);

    // 13. HERO FLYING WIZARD ON BROOMSTICK + STARDUST TRAIL
    const broomWizard = new THREE.Group();
    broomWizard.scale.setScalar(1.65); // Hero scale so clearly visible!
    const broomStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 2.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.75 })
    );
    broomStick.rotation.z = Math.PI / 2;
    const broomBristles = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.7, 10),
      new THREE.MeshStandardMaterial({ color: 0xb08446, roughness: 0.9 })
    );
    broomBristles.rotation.z = Math.PI / 2;
    broomBristles.position.x = -1.4;
    const riderCloakMat = new THREE.MeshStandardMaterial({
      color: 0x1e2547,
      roughness: 0.65,
      emissive: 0x2b1d08,
      emissiveIntensity: 0.5,
    });
    const riderCloak = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.2, 10), riderCloakMat);
    riderCloak.position.set(0.08, 0.55, 0);
    riderCloak.rotation.z = -0.35;
    const riderHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), riderCloakMat);
    riderHead.position.set(0.32, 1.15, 0);
    const riderHatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 12), riderCloakMat);
    riderHatBrim.position.set(0.32, 1.32, 0);
    riderHatBrim.rotation.z = -0.18;
    const riderHat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 10), riderCloakMat);
    riderHat.position.set(0.3, 1.62, 0);
    riderHat.rotation.z = -0.2;

    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe082 })
    );
    lantern.position.set(1.22, 0.14, 0);
    const wizardLanternLight = new THREE.PointLight(0xffd166, 4.5, 14);
    wizardLanternLight.position.set(1.22, 0.14, 0);

    broomWizard.add(broomStick, broomBristles, riderCloak, riderHead, riderHatBrim, riderHat, lantern, wizardLanternLight);
    broomWizard.visible = false;
    scene.add(broomWizard);

    // Wizard Stardust Trail (160 particles)
    const trailCount = 160;
    const trailPos = new Float32Array(trailCount * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    const trailPoints = new THREE.Points(
      trailGeo,
      new THREE.PointsMaterial({
        size: 0.42,
        color: 0xffd166,
        map: createGlowSpriteTexture('rgba(255,245,200,1)', 'rgba(255,190,60,0.6)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(trailPoints);
    let trailHead = 0;

    let wizardFlight = {
      active: false,
      progress: 0,
      dir: 1,
      startY: 5.5,
      endY: 6.5,
      z: 2,
      cooldown: 1.5,
    };

    function launchFlyingWizard() {
      wizardFlight = {
        active: true,
        progress: 0,
        dir: Math.random() > 0.5 ? 1 : -1,
        startY: 4.2 + Math.random() * 2.5,
        endY: 5.0 + Math.random() * 2.5,
        z: 1.5 + Math.random() * 3.5,
        cooldown: 7 + Math.random() * 6,
      };
      broomWizard.visible = true;
      broomWizard.scale.x = 1.65 * wizardFlight.dir;
    }
    triggerWizardRef.current = launchFlyingWizard;

    // 14. MIDNIGHT FINALE SHOCKWAVE & CASTLE ZOOM-OUT STATE
    const shockwaveRing = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.14, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.9 })
    );
    shockwaveRing.rotation.x = Math.PI / 2;
    shockwaveRing.visible = false;
    scene.add(shockwaveRing);

    let finaleState = {
      active: false,
      elapsed: 0,
      duration: 10.5,
    };

    triggerFinaleRef.current = () => {
      finaleState = { active: true, elapsed: 0, duration: 10.5 };
      shockwaveRing.visible = true;
      shockwaveRing.scale.setScalar(0.5);
      shockwaveRing.position.set(0, 2.5, 2);
      onFinaleRef.current?.(true);
      // Launch dramatic spell volley
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          triggerSpellRef.current?.(spellColors[i % spellColors.length]);
        }, i * 280);
      }
    };

    // 15. AMBIENT MAGIC DUST (1,200 Particles)
    const particleCount = 1200;
    const pPos = new Float32Array(particleCount * 3);
    const pCol = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 30;
      pPos[i * 3 + 1] = -2 + Math.random() * 16;
      pPos[i * 3 + 2] = 14 - Math.random() * 55;
      const c = new THREE.Color().setHSL(0.11 + Math.random() * 0.08, 0.9, 0.65);
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const magicDust = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: 0.17,
        vertexColors: true,
        map: createGlowSpriteTexture(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(magicDust);

    let targetMouseX = 0;
    let targetMouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouseMove);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ANIMATION LOOP
    const dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      bloomPass.enabled = fxRef.current.bloom;
      afterimagePass.enabled = fxRef.current.motionBlur;
      reflector.visible = fxRef.current.reflections;
      colorPass.uniforms.uEnabled.value = fxRef.current.colorGrading ? 1.0 : 0.0;

      // CAMERA CHOREOGRAPHY (Normal Scroll vs. Hogwarts Midnight Castle Zoom-Out)
      if (finaleState.active) {
        finaleState.elapsed += dt;
        const t = finaleState.elapsed / finaleState.duration;

        // Expanding Magic Shockwave (0 -> 0.25)
        if (t < 0.25) {
          const st = t / 0.25;
          shockwaveRing.scale.setScalar(0.5 + st * 28);
          (shockwaveRing.material as THREE.MeshBasicMaterial).opacity = 1 - st;
        } else {
          shockwaveRing.visible = false;
        }

        // Smooth Zoom-Out to Hogwarts Castle at Night (0.15 -> 0.72) & Return (0.72 -> 1.0)
        let zoomFactor = 0;
        if (t < 0.15) {
          zoomFactor = 0;
        } else if (t < 0.55) {
          const p = (t - 0.15) / 0.4;
          zoomFactor = p * p * (3 - 2 * p);
        } else if (t < 0.78) {
          zoomFactor = 1;
        } else {
          const p = (t - 0.78) / 0.22;
          zoomFactor = 1 - p * p * (3 - 2 * p);
        }

        const camX = Math.sin(t * Math.PI * 2) * 8 * zoomFactor;
        const camY = THREE.MathUtils.lerp(3.6, 17.5, zoomFactor);
        const camZ = THREE.MathUtils.lerp(17, 36, zoomFactor);
        camera.position.set(camX, camY, camZ);
        camera.lookAt(0, THREE.MathUtils.lerp(2.2, 9.0, zoomFactor), THREE.MathUtils.lerp(-6, -58, zoomFactor));

        if (finaleState.elapsed >= finaleState.duration) {
          finaleState.active = false;
          shockwaveRing.visible = false;
          onFinaleRef.current?.(false);
        }
      } else {
        const scrollRatio = Math.min(1, window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight));
        camera.position.x += (targetMouseX * 1.6 - camera.position.x) * 0.04;
        camera.position.y += (3.6 - targetMouseY * 0.8 - scrollRatio * 1.1 - camera.position.y) * 0.04;
        camera.position.z += (17 - scrollRatio * 12 - camera.position.z) * 0.04;
        camera.lookAt(0, 2.2, -6);
      }

      // Realistic Floating Candles + Wicks + Crossed Flames
      for (let i = 0; i < candleCount; i++) {
        const c = candleData[i];
        const bob = Math.sin(elapsed * c.speed + c.phase) * 0.24;
        dummy.position.set(c.x, c.y + bob, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(c.scale);
        dummy.updateMatrix();
        candleBodies.setMatrixAt(i, dummy.matrix);

        dummy.position.set(c.x, c.y + bob + 0.34 * c.scale, c.z);
        dummy.updateMatrix();
        candleWicks.setMatrixAt(i, dummy.matrix);

        const flicker = 0.86 + Math.sin(elapsed * 14 + c.phase) * 0.18;
        dummy.position.set(c.x, c.y + bob + 0.54 * c.scale, c.z);
        dummy.scale.set(c.scale, c.scale * flicker, c.scale);
        dummy.rotation.set(0, 0, Math.sin(elapsed * 9 + c.phase) * 0.06);
        dummy.updateMatrix();
        candleFlamesA.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(0, Math.PI / 2, Math.sin(elapsed * 9 + c.phase) * 0.06);
        dummy.updateMatrix();
        candleFlamesB.setMatrixAt(i, dummy.matrix);
      }
      candleBodies.instanceMatrix.needsUpdate = true;
      candleWicks.instanceMatrix.needsUpdate = true;
      candleFlamesA.instanceMatrix.needsUpdate = true;
      candleFlamesB.instanceMatrix.needsUpdate = true;

      // Fresnel Ghosts
      ghosts.forEach((g) => {
        g.group.position.x = g.basePos.x + Math.sin(elapsed * g.speed + g.phase) * 2.2;
        g.group.position.y = g.basePos.y + Math.cos(elapsed * g.speed * 1.3 + g.phase) * 0.65;
        g.group.rotation.y = Math.sin(elapsed * 0.5 + g.phase) * 0.4;
      });

      // Golden Snitch
      snitchGroup.position.set(
        Math.sin(elapsed * 1.8) * 6.5,
        4.2 + Math.sin(elapsed * 3.1) * 1.6,
        3 + Math.cos(elapsed * 1.4) * 5
      );
      leftWing.rotation.y = Math.sin(elapsed * 36) * 0.7;
      rightWing.rotation.y = -Math.sin(elapsed * 36) * 0.7;

      // Hero Flying Wizard + Stardust Trail
      if (!wizardFlight.active) {
        wizardFlight.cooldown -= dt;
        if (wizardFlight.cooldown <= 0) launchFlyingWizard();
      } else {
        wizardFlight.progress += dt * 0.19; // Graceful 5.2s flight across screen
        const p = wizardFlight.progress;
        const xSpan = 16;
        broomWizard.position.x = wizardFlight.dir * (-xSpan + p * xSpan * 2);
        broomWizard.position.y =
          THREE.MathUtils.lerp(wizardFlight.startY, wizardFlight.endY, p) + Math.sin(p * Math.PI * 2.5) * 0.8;
        broomWizard.position.z = wizardFlight.z;
        broomWizard.rotation.z = Math.cos(p * Math.PI * 2.5) * 0.1 * wizardFlight.dir;

        // Emit stardust particle at broom tail
        trailPos[trailHead * 3] = broomWizard.position.x - wizardFlight.dir * 1.8 + (Math.random() - 0.5) * 0.3;
        trailPos[trailHead * 3 + 1] = broomWizard.position.y + (Math.random() - 0.5) * 0.3;
        trailPos[trailHead * 3 + 2] = broomWizard.position.z + (Math.random() - 0.5) * 0.3;
        trailHead = (trailHead + 1) % trailCount;
        trailGeo.attributes.position.needsUpdate = true;

        if (p >= 1) {
          wizardFlight.active = false;
          broomWizard.visible = false;
        }
      }

      // Wizards Casting Spells
      wizardCasters.forEach((wc) => {
        wc.nextCast -= dt;
        if (wc.nextCast <= 0) {
          wc.nextCast = 2.8 + Math.random() * 4.0;
          const target = new THREE.Vector3((Math.random() - 0.5) * 6, 3.5 + Math.random() * 3, -5 - Math.random() * 6);
          spawnSpellBurst(wc.wandTip, target, wc.color);
        }
      });

      for (let i = activeBolts.length - 1; i >= 0; i--) {
        const b = activeBolts[i];
        b.mesh.position.add(b.vel);
        b.life -= 1;
        b.mesh.scale.setScalar(0.6 + (b.life / 55) * 0.8);
        if (b.life <= 0) {
          scene.remove(b.mesh);
          activeBolts.splice(i, 1);
        }
      }
      spellFlashLight.intensity *= 0.92;

      const posArr = pGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArr[i * 3 + 1] += dt * 0.35;
        if (posArr[i * 3 + 1] > 14) posArr[i * 3 + 1] = -2;
      }
      pGeo.attributes.position.needsUpdate = true;
      starField.rotation.y += dt * 0.008;

      composer.render();
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" />;
}
