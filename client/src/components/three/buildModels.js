// Процедурные 3D-модели по фотографиям оборудования: собраны из примитивов Three.js, внешние файлы не нужны.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.2, ...o });
const glow = (color, intensity = 1.6) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.3 });

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  return m;
}

function rounded(w, h, d, radius, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, radius), material);
  m.position.set(x, y, z);
  return m;
}

function cylinder(r, h, material, x = 0, y = 0, z = 0, axis = 'y') {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), material);
  m.position.set(x, y, z);
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  return m;
}

// Простой детерминированный генератор, чтобы жгуты выглядели одинаково при каждом открытии.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Электрощит (фото 1): белый металлический корпус, открытая дверца, автоматы и УЗО на DIN-рейке, провода к клеммам.
function panel(group) {
  const white = std(0xe9ecec, { roughness: 0.45, metalness: 0.15 });
  group.add(box(2.4, 2.9, 0.42, white, 0, 0, -0.05));
  group.add(box(2.14, 2.64, 0.05, std(0xd7dcdc, { roughness: 0.6 }), 0, 0, 0.19));

  // Дверца на петлях слева, открыта примерно на 70 градусов.
  const hinge = new THREE.Group();
  hinge.position.set(-1.2, 0, 0.2);
  hinge.rotation.y = -1.2;
  const door = box(2.36, 2.86, 0.05, std(0xf4f6f6, { roughness: 0.25, metalness: 0.1 }), 1.18, 0, 0);
  hinge.add(door);
  group.add(hinge);
  group.add(box(0.12, 0.3, 0.06, std(0xbfc6c6, { metalness: 0.6 }), -1.06, 0.1, 0.25));

  group.add(box(2.0, 0.05, 0.05, std(0xb8c0c0, { metalness: 0.8, roughness: 0.3 }), 0, 0.02, 0.22));
  group.add(box(2.0, 0.05, 0.05, std(0xb8c0c0, { metalness: 0.8, roughness: 0.3 }), 0, -1.2, 0.22));

  // Ряд однополюсных автоматов (синие и оранжевые) и УЗО сверху.
  const colors = [0x2a6fdb, 0x2a6fdb, 0xff7a1a, 0x2a6fdb, 0x2a6fdb, 0x2a6fdb, 0xff7a1a, 0x2a6fdb];
  colors.forEach((c, i) => {
    group.add(box(0.2, 0.46, 0.22, std(c, { roughness: 0.35 }), -0.8 + i * 0.23, 0.28, 0.36));
    group.add(box(0.14, 0.12, 0.02, std(0xffffff), -0.8 + i * 0.23, 0.48, 0.48));
  });
  group.add(box(1.0, 0.44, 0.3, std(0xdfe4e4, { roughness: 0.4 }), 0, 0.83, 0.38));
  group.add(box(0.1, 0.1, 0.03, glow(0xff7a1a, 0.6), 0.3, 0.83, 0.54));

  // Провода от автоматов к клеммам внизу: синие, коричневые, чёрные и жёлто-зелёные (заземление).
  const rnd = seeded(42);
  const wireColors = [0x2a6fdb, 0x7a4a22, 0x111111, 0xc8e02a, 0x2a6fdb, 0x111111, 0x7a4a22, 0xc8e02a];
  wireColors.forEach((c, i) => {
    const x0 = -0.8 + i * 0.23;
    const pts = [
      new THREE.Vector3(x0, 0.04, 0.4),
      new THREE.Vector3(x0 + (rnd() - 0.5) * 0.3, -0.25, 0.5),
      new THREE.Vector3(x0 + (rnd() - 0.5) * 0.5, -0.6, 0.45),
      new THREE.Vector3(x0 * 0.9 + 0.05, -0.92, 0.42),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 8), std(c, { roughness: 0.7 })));
  });

  // Клеммы внизу (серые) и заземляющая клемма (зелёно-жёлтая).
  for (let i = 0; i < 4; i += 1) {
    group.add(box(0.2, 0.32, 0.22, std(0x9a9a9a, { roughness: 0.6 }), -0.6 + i * 0.4, -1.0, 0.36));
  }
  group.add(box(0.5, 0.14, 0.2, std(0x3fb34f, { roughness: 0.5 }), 1.0, 0.95, 0.2));
  group.add(cylinder(0.08, 0.18, std(0x888888, { metalness: 0.7 }), -0.6, -1.25, 0.1));
}

// Зарядная станция (фото 2): тёмный корпус с ручками, LCD-экран, USB, DC и три розетки AC, синяя подсветка.
function charger(group) {
  const body = std(0x1e2224, { roughness: 0.55, metalness: 0.2 });
  group.add(rounded(2.8, 1.8, 1.6, 0.12, body));

  // Ручки сверху и выемки под них.
  for (const x of [-1.0, 1.0]) {
    group.add(rounded(0.7, 0.14, 0.5, 0.05, std(0x0c0e0f), x, 0.98, 0));
  }
  // Боковая вентиляционная решётка.
  for (let i = 0; i < 6; i += 1) {
    group.add(box(0.03, 0.06, 1.0, std(0x080a0b), -1.41, 0.45 - i * 0.2, 0));
  }

  // Передняя панель.
  group.add(box(2.6, 1.6, 0.02, std(0x2a3033, { roughness: 0.4 }), 0, 0, 0.81));

  // Экран: тёмный, с зелёными «цифрами».
  group.add(box(1.2, 0.56, 0.03, std(0x0b1414, { roughness: 0.2 }), -0.5, 0.42, 0.84));
  group.add(box(1.0, 0.16, 0.02, glow(0x58d68d, 0.6), -0.5, 0.3, 0.86));
  group.add(box(1.0, 0.1, 0.02, glow(0x58d68d, 0.6), -0.5, 0.5, 0.86));

  // Светодиодные индикаторы у экрана.
  for (const y of [0.55, 0.3]) group.add(cylinder(0.04, 0.02, glow(0xffffff, 0.8), 0.25, y, 0.85, 'z'));

  // Левый блок: USB-A/C.
  group.add(box(0.5, 0.5, 0.02, std(0x101415), -1.0, -0.4, 0.84));
  for (const x of [-1.1, -0.9]) group.add(box(0.12, 0.08, 0.04, std(0x2f3436, { metalness: 0.4 }), x, -0.4, 0.86));

  // Центр: DC 12 В (круглый порт).
  group.add(cylinder(0.24, 0.04, std(0x111111), -0.12, -0.4, 0.84, 'z'));
  group.add(cylinder(0.14, 0.05, std(0x333333, { metalness: 0.4 }), -0.12, -0.4, 0.86, 'z'));

  // Правый блок: три розетки AC с белым ободом.
  for (const x of [0.5, 0.9, 1.3]) {
    group.add(cylinder(0.19, 0.04, std(0xeaeaea, { roughness: 0.4 }), x, -0.4, 0.84, 'z'));
    group.add(cylinder(0.12, 0.05, std(0x121212), x, -0.4, 0.86, 'z'));
    group.add(box(0.05, 0.14, 0.04, std(0x050505), x, -0.4, 0.88));
  }

  // Синяя подсветка по нижнему краю, как на фото.
  group.add(rounded(2.5, 0.05, 0.05, 0.02, glow(0x33d6ff, 2.2), 0, -0.82, 0.86));
  group.add(box(2.6, 0.02, 1.6, std(0x0c0f10), 0, -0.92, 0));
}

// Аккумулятор (фото 4): красный корпус, чёрная крышка, клеммы «+» и «−», ручка и чёрная наклейка с полосой.
function battery(group) {
  const red = std(0xc8102e, { roughness: 0.45, metalness: 0.05 });
  group.add(rounded(2.0, 1.3, 1.3, 0.08, red));

  // Чёрная крышка сверху и выступ для ручки.
  group.add(rounded(2.0, 0.16, 1.3, 0.04, std(0x1b1b1b, { roughness: 0.5 }), 0, 0.73, 0));
  group.add(rounded(0.9, 0.24, 0.5, 0.05, red, 0, 0.9, 0));
  group.add(box(0.5, 0.06, 0.2, std(0x7a0a1c), 0, 1.04, 0));

  // Клеммы: «+» (красный ободок) и «−» (чёрный).
  group.add(cylinder(0.12, 0.2, std(0xb8c0c0, { metalness: 0.8, roughness: 0.3 }), -0.7, 0.9, 0.3));
  group.add(cylinder(0.14, 0.04, std(0xd42a2a), -0.7, 0.8, 0.3));
  group.add(cylinder(0.12, 0.2, std(0xb8c0c0, { metalness: 0.8, roughness: 0.3 }), 0.7, 0.9, -0.3));
  group.add(cylinder(0.14, 0.04, std(0x111111), 0.7, 0.8, -0.3));

  // Чёрная этикетка с белой полосой на передней стороне, как на фото.
  group.add(box(1.1, 0.7, 0.02, std(0x111111, { roughness: 0.5 }), 0.25, -0.05, 0.67));
  group.add(box(1.1, 0.06, 0.02, std(0xf5f5f5), 0.25, 0.12, 0.69));
  group.add(box(0.5, 0.2, 0.02, std(0xf5f5f5), 0.25, -0.22, 0.69));

  // Ребристое дно (имитация выводов).
  group.add(box(1.8, 0.06, 1.1, std(0x6b0817), 0, -0.68, 0));
}

export const MODELS = [
  { key: 'panel', label: 'Электрощит', text: 'Щиток с автоматами, УЗО и DIN-рейкой. Сборка, замена и подключение под нагрузку дома или офиса.', build: panel },
  { key: 'charger', label: 'Зарядная станция', text: 'Станция с розетками AC, USB и DC и экраном. Подключение и установка резервного питания.', build: charger },
  { key: 'battery', label: 'Аккумулятор', text: 'Аккумулятор 12 В, 60 Ач. Проверка, замена и подключение АКБ.', build: battery },
];

export function getModel(key) {
  return MODELS.find((m) => m.key === key) ?? MODELS[0];
}
