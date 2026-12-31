import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const BASE = import.meta.env.BASE_URL || '/';

interface WizardingSceneProps {
  houseGlowHex: number;
  finaleActive: boolean;
  fireworkTrigger: number;
}

function createSparkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,250,220,1)');
  g.addColorStop(0.3, 'rgba(255,205,90,0.7)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function createFlameTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const outer = ctx.createRadialGradient(32, 82, 2, 32, 74, 30);
  outer.addColorStop(0, 'rgba(255,220,120,0.95)');
  outer.addColorStop(0.5, 'rgba(255,140,25,0.45)');
  outer.addColorStop(1, 'rgba(255,80,0,0)');
  ctx.fillStyle = outer;
  ctx.fillRect(0, 10, 64, 118);

  ctx.beginPath();
  ctx.moveTo(32, 16);
  ctx.quadraticCurveTo(48, 68, 32, 102);
  ctx.quadraticCurveTo(16, 68, 32, 16);
  const g = ctx.createLinearGradient(32, 16, 32, 102);
  g.addColorStop(0, 'rgba(255,250,220,1)');
  g.addColorStop(0.55, 'rgba(255,180,50,0.95)');
  g.addColorStop(0.85, 'rgba(130,200,255,0.7)');
  g.addColorStop(1, 'rgba(80,140,255,0)');
  ctx.fillStyle = g;
  ctx.fill();
  return new THREE.CanvasTexture(c);
}

export function WizardingScene({ houseGlowHex, finaleActive, fireworkTrigger }: WizardingSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef(finaleActive);
  finaleRef.current = finaleActive;
  const houseHexRef = useRef(houseGlowHex);
  houseHexRef.current = houseGlowHex;
  const burstFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (fireworkTrigger > 0) burstFnRef.current?.();
  }, [fireworkTrigger]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    // Transparent scene so rich high-res background images stay crystal clear!
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 150);
    camera.position.set(0, 1.2, 14);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    mount.appendChild(renderer.domElement);

    // Warm candlelight + cool moonlight lighting for PBR GLB models
    const hemi = new THREE.HemisphereLight(0xc7d8ff, 0x3b260c, 1.6);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffe0a3, 2.2);
    key.position.set(6, 10, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x88ccff, 1.4);
    rim.position.set(-8, 6, -6);
    scene.add(rim);

    const sparkTex = createSparkTexture();
    const flameTex = createFlameTexture();
    const loader = new GLTFLoader();

    // 1. REAL 3D CANDLES (Khronos PBR GlassHurricaneCandleHolder.glb) framing left & right edges
    interface FloatingCandle {
      group: THREE.Group;
      flame: THREE.Sprite;
      baseY: number;
      phase: number;
      speed: number;
    }
    const floatingCandles: FloatingCandle[] = [];
    const candleSpots = [
      { x: -6.4, y: 2.5, z: 2.2, s: 5.5 },
      { x: -4.8, y: 4.3, z: -1.5, s: 4.5 },
      { x: -7.2, y: -0.6, z: 1.5, s: 5.0 },
      { x: -5.4, y: -2.4, z: -0.5, s: 4.2 },
      { x: 6.4, y: 2.6, z: 2.0, s: 5.5 },
      { x: 4.9, y: 4.1, z: -1.8, s: 4.4 },
      { x: 7.3, y: -0.5, z: 1.4, s: 5.0 },
      { x: 5.6, y: -2.2, z: -0.8, s: 4.2 },
    ];

    loader.load(
      `${BASE}assets/models/candle/GlassHurricaneCandleHolder.glb`,
      (gltf) => {
        const template = gltf.scene;
        candleSpots.forEach((spot, i) => {
          const wrap = new THREE.Group();
          const clone = template.clone(true);
          clone.scale.setScalar(spot.s);
          // Warm inner wax glow
          clone.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat && mat.name?.toLowerCase().includes('wax')) {
                mat.emissive = new THREE.Color(0xff9b2e);
                mat.emissiveIntensity = 0.55;
              }
            }
          });
          wrap.add(clone);

          // Animated teardrop flame floating inside the glass hurricane
          const flameMat = new THREE.SpriteMaterial({
            map: flameTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const flame = new THREE.Sprite(flameMat);
          flame.scale.set(0.45, 0.82, 1);
          flame.position.set(0, spot.s * 0.19, 0);
          wrap.add(flame);

          // Subtle localized warm glow
          const glow = new THREE.PointLight(0xffb648, 2.2, 8, 1.8);
          glow.position.set(0, spot.s * 0.2, 0);
          wrap.add(glow);

          wrap.position.set(spot.x, spot.y, spot.z);
          scene.add(wrap);
          floatingCandles.push({
            group: wrap,
            flame,
            baseY: spot.y,
            phase: i * 1.15,
            speed: 0.7 + (i % 3) * 0.18,
          });
        });
      },
      undefined,
      (err) => console.warn('Candle GLB load skipped:', err)
    );

    // 2. REAL 3D PATRONUS STAG (MIT castle-walk stag.glb) — emerges during Midnight Finale!
    let stagGroup: THREE.Group | null = null;
    loader.load(
      `${BASE}assets/models/stag/stag.glb`,
      (gltf) => {
        const g = new THREE.Group();
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = 3.2 / Math.max(size.x, size.y, size.z, 0.01);
        model.scale.setScalar(scale);
        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            (obj as THREE.Mesh).material = new THREE.MeshStandardMaterial({
              color: 0xbceeff,
              emissive: 0x5cc9ff,
              emissiveIntensity: 1.4,
              transparent: true,
              opacity: 0.72,
              roughness: 0.2,
              metalness: 0.1,
            });
          }
        });
        g.add(model);
        g.position.set(-14, -2.0, -3);
        g.rotation.y = Math.PI / 2;
        g.visible = false;
        scene.add(g);
        stagGroup = g;
      },
      undefined,
      () => {}
    );

    // 3. FLOATING GOLDEN STARLIGHT DUST (850 crisp shimmering motes)
    const dustCount = 850;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 28;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        size: 0.22,
        color: 0xffe49e,
        map: sparkTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(dustPoints);

    // 4. MULTI-LAYER 3D FIREWORKS (Inspired by SRathinaGiri/Fireworks3D)
    interface FireworkParticle {
      pos: THREE.Vector3;
      vel: THREE.Vector3;
      life: number;
      maxLife: number;
      color: THREE.Color;
    }
    const fwMax = 900;
    const fwPos = new Float32Array(fwMax * 3);
    const fwCol = new Float32Array(fwMax * 3);
    const fwGeo = new THREE.BufferGeometry();
    fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3));
    fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));
    const fwPoints = new THREE.Points(
      fwGeo,
      new THREE.PointsMaterial({
        size: 0.34,
        vertexColors: true,
        map: sparkTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(fwPoints);
    const fwParticles: FireworkParticle[] = [];
    const palette = [0xf6c453, 0x7dd3fc, 0xfb7185, 0x6ee7b7, 0xd8b4fe, 0xfff3c4];

    function spawn3DFirework() {
      const origin = new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        1.5 + Math.random() * 4.5,
        -2 + (Math.random() - 0.5) * 4
      );
      const colorA = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
      const colorB = new THREE.Color(houseHexRef.current);
      const ringCount = 54;
      for (let i = 0; i < ringCount; i++) {
        if (fwParticles.length >= fwMax) fwParticles.shift();
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.4 + Math.random() * 3.6;
        fwParticles.push({
          pos: origin.clone(),
          vel: new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.cos(phi) * speed,
            Math.sin(phi) * Math.sin(theta) * speed
          ),
          life: 1.0,
          maxLife: 1.4 + Math.random() * 0.6,
          color: i % 3 === 0 ? colorB : colorA,
        });
      }
    }

    burstFnRef.current = () => {
      spawn3DFirework();
      setTimeout(spawn3DFirework, 220);
      setTimeout(spawn3DFirework, 520);
    };

    const autoFw = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        spawn3DFirework();
      }
    }, 4200);

    // Subtle mouse parallax
    let mx = 0;
    let my = 0;
    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let stagProgress = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      camera.position.x += (mx * 0.7 - camera.position.x) * 0.03;
      camera.position.y += (1.2 - my * 0.45 - camera.position.y) * 0.03;
      camera.lookAt(0, 0.5, 0);

      // Animate Real 3D Candles
      floatingCandles.forEach((c) => {
        c.group.position.y = c.baseY + Math.sin(t * c.speed + c.phase) * 0.32;
        c.group.rotation.y = Math.sin(t * 0.35 + c.phase) * 0.25;
        const flick = 0.9 + Math.sin(t * 15 + c.phase) * 0.14;
        c.flame.scale.set(0.45 * flick, 0.84 * flick, 1);
      });

      // Animate Patronus Stag during Finale
      if (stagGroup) {
        if (finaleRef.current) {
          stagGroup.visible = true;
          stagProgress = (stagProgress + dt * 0.14) % 1;
          stagGroup.position.x = -12 + stagProgress * 24;
          stagGroup.position.y = -2.1 + Math.abs(Math.sin(stagProgress * Math.PI * 6)) * 0.55;
        } else {
          stagGroup.visible = false;
          stagProgress = 0;
        }
      }

      // Drifting golden dust
      const dArr = dustGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < dustCount; i++) {
        dArr[i * 3 + 1] += dt * 0.25;
        if (dArr[i * 3 + 1] > 8) dArr[i * 3 + 1] = -8;
      }
      dustGeo.attributes.position.needsUpdate = true;

      // Update 3D Fireworks
      for (let i = fwParticles.length - 1; i >= 0; i--) {
        const p = fwParticles[i];
        p.vel.y -= 2.2 * dt;
        p.vel.multiplyScalar(0.985);
        p.pos.addScaledVector(p.vel, dt);
        p.life -= dt / p.maxLife;
        if (p.life <= 0) fwParticles.splice(i, 1);
      }
      for (let i = 0; i < fwMax; i++) {
        if (i < fwParticles.length) {
          const p = fwParticles[i];
          fwPos[i * 3] = p.pos.x;
          fwPos[i * 3 + 1] = p.pos.y;
          fwPos[i * 3 + 2] = p.pos.z;
          const fade = Math.max(0, p.life);
          fwCol[i * 3] = p.color.r * fade;
          fwCol[i * 3 + 1] = p.color.g * fade;
          fwCol[i * 3 + 2] = p.color.b * fade;
        } else {
          fwPos[i * 3 + 1] = -9999;
        }
      }
      fwGeo.attributes.position.needsUpdate = true;
      fwGeo.attributes.color.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(autoFw);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-10 pointer-events-none" aria-hidden="true" />;
}
