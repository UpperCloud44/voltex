import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getModel } from './buildModels.js';

// Интерактивный просмотр 3D-модели: вращение мышью и колесом, медленное автоматическое вращение.
export default function ModelViewer({ modelKey }) {
  const mountRef = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setError(true);
      return undefined;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(4.2, 2.2, 6.2);

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 5, 4);
    scene.add(key);
    const warm = new THREE.PointLight(0xff6a24, 9, 14);
    warm.position.set(-3, 1.5, 2.5);
    scene.add(warm);
    const rim = new THREE.PointLight(0xff8a4c, 4, 12);
    rim.position.set(3, -1, -3);
    scene.add(rim);

    const model = new THREE.Group();
    getModel(modelKey).build(model);
    model.position.y = -0.1;
    scene.add(model);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 4;
    controls.maxDistance = 12;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 1.1;

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    let raf = 0;
    const loop = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) [].concat(obj.material).forEach((m) => m.dispose());
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [modelKey]);

  if (error) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center text-sm text-text-muted">
        3D-просмотр недоступен в этом браузере. Список оборудования — слева.
      </div>
    );
  }
  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label={`3D-модель: ${getModel(modelKey).label}`}
    />
  );
}
