import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const BASE = import.meta.env.BASE_URL || '/';

interface SortingHat3DProps {
  thinking: boolean;
  accentHex?: number;
}

export function SortingHat3D({ thinking, accentHex = 0xf6c453 }: SortingHat3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const thinkingRef = useRef(thinking);
  thinkingRef.current = thinking;
  const accentRef = useRef(accentHex);
  accentRef.current = accentHex;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const w = mount.clientWidth || 260;
    const h = mount.clientHeight || 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 50);
    camera.position.set(0, 0.8, 3.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffe9b5, 0x261a0e, 1.8));
    const keyLight = new THREE.DirectionalLight(0xffcf78, 2.4);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);
    const houseLight = new THREE.PointLight(accentRef.current, 3.5, 10);
    houseLight.position.set(-2, 1.5, 2.5);
    scene.add(houseLight);

    const loader = new GLTFLoader();
    let hatRoot: THREE.Group | null = null;

    loader.load(
      `${BASE}assets/models/sorting-hat/scene.gltf`,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.01);
        const scale = 2.1 / maxDim;
        model.scale.setScalar(scale);
        model.position.sub(center.multiplyScalar(scale));
        const wrap = new THREE.Group();
        wrap.add(model);
        scene.add(wrap);
        hatRoot = wrap;
      },
      undefined,
      (err) => console.warn('Sorting Hat model skipped:', err)
    );

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      houseLight.color.setHex(accentRef.current);

      if (hatRoot) {
        if (thinkingRef.current) {
          hatRoot.rotation.y = Math.sin(t * 7) * 0.65;
          hatRoot.rotation.z = Math.sin(t * 11) * 0.14;
          hatRoot.position.y = Math.abs(Math.sin(t * 9)) * 0.18;
        } else {
          hatRoot.rotation.y = t * 0.55;
          hatRoot.rotation.z = Math.sin(t * 1.4) * 0.05;
          hatRoot.position.y = Math.sin(t * 1.8) * 0.08;
        }
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="mx-auto h-56 w-64 sm:h-64 sm:w-72" aria-label="Sorting Hat" />;
}
