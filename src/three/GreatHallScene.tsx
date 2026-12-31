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
}

// Custom Cinematic Color Grading + Vignette Shader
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
        // Split-tone: cool indigo shadows, warm golden highlights
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 shadowTint = vec3(0.03, 0.05, 0.14);
        vec3 highlightTint = vec3(1.06, 0.96, 0.80);
        col = mix(col + shadowTint * (1.0 - luma) * 0.45, col * highlightTint, smoothstep(0.35, 0.95, luma));

        // Warmth & Contrast
        col.r += uWarmth * luma * 0.5;
        col.b -= uWarmth * luma * 0.25;
        col = (col - 0.5) * uContrast + 0.5;

        // Saturation
        float gray = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(gray), col, uSaturation);

        // Cinematic Vignette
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

  // Subtle stone tiles & golden veins
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.08)';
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

export function GreatHallScene({ fx, burstTrigger, wizardTrigger }: GreatHallSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef(fx);
  fxRef.current = fx;

  const triggerSpellRef = useRef<((colorHex?: number) => void) | null>(null);
  const triggerWizardRef = useRef<(() => void) | null>(null);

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
    const container = containerRef.current;
    if (!container) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    // 1. SCENE & NIGHT SKY ATMOSPHERE
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040611);
    scene.fog = new THREE.FogExp2(0x050818, 0.022);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 180);
    camera.position.set(0, 3.6, 17);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 2. POST-PROCESSING (Bloom + Motion Blur + Color Grading)
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.85, 0.45, 0.65);
    composer.addPass(bloomPass);

    const afterimagePass = new AfterimagePass(0.82);
    afterimagePass.enabled = fxRef.current.motionBlur;
    composer.addPass(afterimagePass);

    const colorPass = new ShaderPass(ColorGradingShader);
    composer.addPass(colorPass);

    // 3. LIGHTING (Moonlight + Warm Candle Glow + Dynamic Spell Light)
    const ambientLight = new THREE.AmbientLight(0x283566, 1.1);
    scene.add(ambientLight);

    const moonLight = new THREE.DirectionalLight(0x7dd3fc, 1.1);
    moonLight.position.set(-12, 22, 10);
    scene.add(moonLight);

    const warmHallLight = new THREE.PointLight(0xffb84d, 3.2, 42, 1.4);
    warmHallLight.position.set(0, 9.5, 0);
    scene.add(warmHallLight);

    const spellFlashLight = new THREE.PointLight(0x7dd3fc, 0, 28, 1.5);
    spellFlashLight.position.set(0, 4, 2);
    scene.add(spellFlashLight);

    // 4. REFLECTIVE OBSIDIAN GREAT HALL FLOOR
    const floorGeo = new THREE.PlaneGeometry(46, 70);
    const reflector = new Reflector(floorGeo, {
      clipBias: 0.003,
      textureWidth: Math.floor(width * 0.5),
      textureHeight: Math.floor(height * 0.5),
      color: 0x333b55,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.y = -2.2;
    scene.add(reflector);

    // Subtle tiled marble overlay above reflector for texture
    const floorOverlayMat = new THREE.MeshStandardMaterial({
      map: createMarbleFloorTexture(),
      transparent: true,
      opacity: 0.55,
      roughness: 0.25,
      metalness: 0.6,
    });
    const floorOverlay = new THREE.Mesh(floorGeo, floorOverlayMat);
    floorOverlay.rotation.x = -Math.PI / 2;
    floorOverlay.position.y = -2.18;
    scene.add(floorOverlay);

    // 5. PROCEDURAL GREAT HALL PILLARS & GOTHIC ARCHES
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x161b2e,
      roughness: 0.85,
      metalness: 0.15,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.3,
      metalness: 0.85,
      emissive: 0x332200,
    });

    const pillarGeo = new THREE.CylinderGeometry(0.45, 0.58, 16, 8);
    const archGeo = new THREE.TorusGeometry(9.5, 0.24, 8, 28, Math.PI);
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

    // 6. STARRY NIGHT SKY DOME (2,200 Stars)
    const starCount = 2200;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.55;
      const r = 45 + Math.random() * 35;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 10;

      const c = new THREE.Color().setHSL(0.58 + Math.random() * 0.14, 0.65, 0.72 + Math.random() * 0.28);
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.28,
      vertexColors: true,
      map: createGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(180,220,255,0.4)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // 7. FLOATING GREAT HALL CANDLES (160 Instanced Candles + Flames)
    const candleCount = 160;
    const candleBodyGeo = new THREE.CylinderGeometry(0.06, 0.065, 0.65, 8);
    const candleBodyMat = new THREE.MeshStandardMaterial({
      color: 0xf7eed7,
      roughness: 0.6,
      emissive: 0x3b2810,
      emissiveIntensity: 0.4,
    });
    const candleBodies = new THREE.InstancedMesh(candleBodyGeo, candleBodyMat, candleCount);

    const flameGeo = new THREE.ConeGeometry(0.065, 0.22, 6);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffcc55 });
    const candleFlames = new THREE.InstancedMesh(flameGeo, flameMat, candleCount);

    const candleData = Array.from({ length: candleCount }, () => ({
      x: (Math.random() - 0.5) * 18,
      y: 2.2 + Math.random() * 8.5,
      z: 11 - Math.random() * 44,
      speed: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.65,
    }));
    scene.add(candleBodies);
    scene.add(candleFlames);

    // 8. FLOATING HOGWARTS GHOSTS (4 Translucent Glowing Spirits)
    const ghosts: { group: THREE.Group; basePos: THREE.Vector3; speed: number; phase: number }[] = [];
    const ghostMat = new THREE.MeshBasicMaterial({
      color: 0xa5f3fc,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), ghostMat);
      head.position.y = 0.85;
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 12, 1, true), ghostMat);
      robe.position.y = 0.05;
      g.add(head, robe);
      const basePos = new THREE.Vector3((i % 2 === 0 ? -1 : 1) * (4 + i * 1.3), 2.5 + i * 0.9, 4 - i * 7);
      g.position.copy(basePos);
      scene.add(g);
      ghosts.push({ group: g, basePos, speed: 0.45 + i * 0.12, phase: i * 1.6 });
    }

    // 9. WIZARDS CASTING MAGIC + SPELL BEAMS
    const wizardCasters: { group: THREE.Group; wandTip: THREE.Vector3; nextCast: number; color: number }[] = [];
    const casterMat = new THREE.MeshStandardMaterial({ color: 0x0b0d1a, roughness: 0.9 });
    const casterPositions = [
      new THREE.Vector3(-5.8, -1.2, 3),
      new THREE.Vector3(5.8, -1.2, 2),
      new THREE.Vector3(-6.2, -1.2, -8),
      new THREE.Vector3(6.2, -1.2, -9),
    ];
    const spellColors = [0xff4d4d, 0x38bdf8, 0xfbbf24, 0x34d399];
    casterPositions.forEach((pos, idx) => {
      const wg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.85, 10), casterMat);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), casterMat);
      head.position.y = 1.05;
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 10), casterMat);
      hat.position.y = 1.52;
      const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.7, 6), goldTrimMat);
      wand.rotation.z = pos.x < 0 ? -0.9 : 0.9;
      wand.position.set(pos.x < 0 ? 0.45 : -0.45, 0.75, 0.25);

      const tipGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 8),
        new THREE.MeshBasicMaterial({ color: spellColors[idx] })
      );
      tipGlow.position.set(pos.x < 0 ? 0.72 : -0.72, 0.96, 0.25);
      wg.add(body, head, hat, wand, tipGlow);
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
      color: number;
    }
    const activeBolts: SpellBolt[] = [];

    function spawnSpellBurst(origin: THREE.Vector3, target: THREE.Vector3, colorHex: number) {
      const boltGeo = new THREE.SphereGeometry(0.14, 8, 8);
      const boltMat = new THREE.MeshBasicMaterial({ color: colorHex });
      const mesh = new THREE.Mesh(boltGeo, boltMat);
      mesh.position.copy(origin);
      scene.add(mesh);
      const vel = target.clone().sub(origin).normalize().multiplyScalar(0.36);
      activeBolts.push({ mesh, vel, life: 55, color: colorHex });

      spellFlashLight.color.setHex(colorHex);
      spellFlashLight.position.copy(origin);
      spellFlashLight.intensity = 6.5;
    }

    triggerSpellRef.current = (colorHex = 0xf5c451) => {
      const randomOrigin = new THREE.Vector3((Math.random() - 0.5) * 8, 0.5, 5);
      const target = new THREE.Vector3((Math.random() - 0.5) * 6, 4.5 + Math.random() * 2, -6);
      spawnSpellBurst(randomOrigin, target, colorHex);
    };

    // 10. GOLDEN SNITCH ORBITING HERO
    const snitchGroup = new THREE.Group();
    const snitchBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.15, emissive: 0x664400 })
    );
    const wingGeo = new THREE.PlaneGeometry(0.65, 0.22);
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.x = -0.42;
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.x = 0.42;
    snitchGroup.add(snitchBall, leftWing, rightWing);
    scene.add(snitchGroup);

    // 11. RANDOMLY FLYING WIZARD ON BROOMSTICK
    const broomWizard = new THREE.Group();
    const broomStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 2.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 })
    );
    broomStick.rotation.z = Math.PI / 2;
    const broomBristles = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.65, 8),
      new THREE.MeshStandardMaterial({ color: 0x8b6534, roughness: 0.9 })
    );
    broomBristles.rotation.z = Math.PI / 2;
    broomBristles.position.x = -1.35;
    const riderCloak = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 10), casterMat);
    riderCloak.position.set(0.1, 0.55, 0);
    riderCloak.rotation.z = -0.35;
    const riderHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), casterMat);
    riderHead.position.set(0.32, 1.15, 0);
    const riderHat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.58, 10), casterMat);
    riderHat.position.set(0.3, 1.52, 0);
    riderHat.rotation.z = -0.2;
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    lantern.position.set(1.15, 0.12, 0);
    broomWizard.add(broomStick, broomBristles, riderCloak, riderHead, riderHat, lantern);
    broomWizard.visible = false;
    scene.add(broomWizard);

    let wizardFlight = {
      active: false,
      progress: 0,
      dir: 1,
      startY: 5,
      endY: 6.5,
      z: -2,
      cooldown: 2.5,
    };

    function launchFlyingWizard() {
      wizardFlight = {
        active: true,
        progress: 0,
        dir: Math.random() > 0.5 ? 1 : -1,
        startY: 3.5 + Math.random() * 4.5,
        endY: 4.0 + Math.random() * 4.5,
        z: -6 + Math.random() * 10,
        cooldown: 6 + Math.random() * 7,
      };
      broomWizard.visible = true;
      broomWizard.scale.x = wizardFlight.dir;
    }
    triggerWizardRef.current = launchFlyingWizard;

    // 12. MAGIC PARTICLES (1,200 Ambient Embers & Sparks)
    const particleCount = 1200;
    const pPos = new Float32Array(particleCount * 3);
    const pCol = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 26;
      pPos[i * 3 + 1] = -2 + Math.random() * 15;
      pPos[i * 3 + 2] = 12 - Math.random() * 42;
      const c = new THREE.Color().setHSL(0.11 + Math.random() * 0.08, 0.9, 0.65);
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      map: createGlowSpriteTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const magicDust = new THREE.Points(pGeo, pMat);
    scene.add(magicDust);

    // Mouse Parallax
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

      // Sync FX toggles
      bloomPass.enabled = fxRef.current.bloom;
      afterimagePass.enabled = fxRef.current.motionBlur;
      reflector.visible = fxRef.current.reflections;
      colorPass.uniforms.uEnabled.value = fxRef.current.colorGrading ? 1.0 : 0.0;

      // Scroll-driven camera glide + mouse parallax
      const scrollRatio = Math.min(1, window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight));
      camera.position.x += (targetMouseX * 1.6 - camera.position.x) * 0.04;
      camera.position.y += (3.6 - targetMouseY * 0.8 - scrollRatio * 1.1 - camera.position.y) * 0.04;
      camera.position.z += (17 - scrollRatio * 12 - camera.position.z) * 0.04;
      camera.lookAt(0, 2.2, -6);

      // Update Floating Candles
      for (let i = 0; i < candleCount; i++) {
        const c = candleData[i];
        const bob = Math.sin(elapsed * c.speed + c.phase) * 0.25;
        dummy.position.set(c.x, c.y + bob, c.z);
        dummy.scale.setScalar(c.scale);
        dummy.updateMatrix();
        candleBodies.setMatrixAt(i, dummy.matrix);

        const flicker = 0.85 + Math.sin(elapsed * 12 + c.phase) * 0.2;
        dummy.position.set(c.x, c.y + bob + 0.44 * c.scale, c.z);
        dummy.scale.set(c.scale, c.scale * flicker, c.scale);
        dummy.updateMatrix();
        candleFlames.setMatrixAt(i, dummy.matrix);
      }
      candleBodies.instanceMatrix.needsUpdate = true;
      candleFlames.instanceMatrix.needsUpdate = true;

      // Update Ghosts
      ghosts.forEach((g) => {
        g.group.position.x = g.basePos.x + Math.sin(elapsed * g.speed + g.phase) * 2.2;
        g.group.position.y = g.basePos.y + Math.cos(elapsed * g.speed * 1.3 + g.phase) * 0.65;
        g.group.rotation.y = Math.sin(elapsed * 0.5 + g.phase) * 0.4;
      });

      // Golden Snitch Orbit
      snitchGroup.position.set(
        Math.sin(elapsed * 1.8) * 6.5,
        4.2 + Math.sin(elapsed * 3.1) * 1.6,
        3 + Math.cos(elapsed * 1.4) * 5
      );
      leftWing.rotation.y = Math.sin(elapsed * 36) * 0.7;
      rightWing.rotation.y = -Math.sin(elapsed * 36) * 0.7;

      // Random Flying Wizard on Broomstick
      if (!wizardFlight.active) {
        wizardFlight.cooldown -= dt;
        if (wizardFlight.cooldown <= 0) launchFlyingWizard();
      } else {
        wizardFlight.progress += dt * 0.28;
        const p = wizardFlight.progress;
        const xSpan = 22;
        broomWizard.position.x = wizardFlight.dir * (-xSpan + p * xSpan * 2);
        broomWizard.position.y =
          THREE.MathUtils.lerp(wizardFlight.startY, wizardFlight.endY, p) + Math.sin(p * Math.PI * 3) * 0.65;
        broomWizard.position.z = wizardFlight.z;
        broomWizard.rotation.z = Math.cos(p * Math.PI * 3) * 0.08 * wizardFlight.dir;
        if (p >= 1) {
          wizardFlight.active = false;
          broomWizard.visible = false;
        }
      }

      // Wizards Casting Spells Periodically
      wizardCasters.forEach((wc) => {
        wc.nextCast -= dt;
        if (wc.nextCast <= 0) {
          wc.nextCast = 2.8 + Math.random() * 4.0;
          const target = new THREE.Vector3((Math.random() - 0.5) * 6, 3.5 + Math.random() * 3, -5 - Math.random() * 6);
          spawnSpellBurst(wc.wandTip, target, wc.color);
        }
      });

      // Active Spell Bolts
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

      // Drifting Magic Embers
      const posArr = pGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArr[i * 3 + 1] += dt * 0.35;
        if (posArr[i * 3 + 1] > 13) posArr[i * 3 + 1] = -2;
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
