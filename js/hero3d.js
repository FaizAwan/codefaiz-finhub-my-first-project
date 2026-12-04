import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// Commander City ka main gate 3D mein (sirf gate, walls aur skyline)
export function init3DHero(container) {
  if (!container) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f2a44);
  scene.fog = new THREE.Fog(0x1f2a44, 14, 30);

  const width = container.clientWidth || 500;
  const height = container.clientHeight || 360;

  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.set(0, 2.6, 9);
  camera.lookAt(0, 1.6, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // Light
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const sun = new THREE.DirectionalLight(0xffe2b0, 1.1);
  sun.position.set(5, 10, 6);
  sun.castShadow = true;
  scene.add(sun);

  const glow = new THREE.PointLight(0xe8a33d, 1.4, 12);
  glow.position.set(0, 4, 2);
  scene.add(glow);

  // Ground
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x2b3a5c, roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Road
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 12),
    new THREE.MeshStandardMaterial({ color: 0x333a48, roughness: 1 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.01, -2);
  scene.add(road);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd9c7a3, roughness: 0.7 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xe8a33d, metalness: 0.4, roughness: 0.4 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x141c30, roughness: 0.6 });

  // Main gate: do pillars + top bar + sign
  const gate = new THREE.Group();

  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.6, 0.7), pillarMat);
  leftPillar.position.set(-1.6, 1.8, 0);
  leftPillar.castShadow = true;
  gate.add(leftPillar);

  const rightPillar = leftPillar.clone();
  rightPillar.position.x = 1.6;
  gate.add(rightPillar);

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.5, 0.6), pillarMat);
  topBar.position.set(0, 3.7, 0);
  topBar.castShadow = true;
  gate.add(topBar);

  // Gate sign board
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 128;
  const ctx = signCanvas.getContext("2d");
  ctx.fillStyle = "#1f2a44";
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = "#e8a33d";
  ctx.font = "bold 56px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("COMMANDER CITY", 256, 64);
  const signTex = new THREE.CanvasTexture(signCanvas);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.8),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  sign.position.set(0, 3.1, 0.36);
  gate.add(sign);

  // Iron bars
  for (let i = -1; i <= 1; i++) {
    for (let j = 0; j < 6; j++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.6, 0.06), darkMat);
      bar.position.set(-0.8 + i * 0.8 + (j % 2) * 0.1, 1.3, 0);
      gate.add(bar);
    }
  }
  scene.add(gate);

  // Boundary walls
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(6, 2.4, 0.5), wallMat);
  wallLeft.position.set(-4.6, 1.2, 0);
  wallLeft.castShadow = true;
  scene.add(wallLeft);

  const wallRight = wallLeft.clone();
  wallRight.position.x = 4.6;
  scene.add(wallRight);

  // City buildings (skyline)
  const buildings = new THREE.Group();
  const heights = [3, 5, 2.5, 6, 4, 3.5, 7, 4.5];
  heights.forEach((h, i) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, h, 1.1),
      new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.09, 0.2, 0.55 + (i % 3) * 0.05) })
    );
    b.position.set(-6 + i * 1.7, h / 2, -6 - (i % 2) * 1.2);
    b.castShadow = true;
    buildings.add(b);

    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, 0.3),
      new THREE.MeshBasicMaterial({ color: 0xffe6a0 })
    );
    win.position.set(b.position.x, h * 0.6, b.position.z + 0.56);
    buildings.add(win);
  });
  scene.add(buildings);

  // Lamp posts
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  [-2.6, 2.6].forEach(x => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 12), lampMat);
    post.position.set(x, 1.1, 1.6);
    scene.add(post);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe6a0 })
    );
    bulb.position.set(x, 2.3, 1.6);
    scene.add(bulb);
  });

  // Mouse parallax
  let targetX = 0;
  let targetY = 0;
  container.addEventListener("mousemove", e => {
    const r = container.getBoundingClientRect();
    targetX = ((e.clientX - r.left) / r.width - 0.5) * 1.2;
    targetY = ((e.clientY - r.top) / r.height - 0.5) * 0.6;
  });

  // Resize
  window.addEventListener("resize", () => {
    const w = container.clientWidth || 500;
    const h = container.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // Animate
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (2.6 + targetY - camera.position.y) * 0.05;
    camera.lookAt(0, 1.6, 0);

    glow.intensity = 1.2 + Math.sin(t * 2) * 0.2;
    renderer.render(scene, camera);
  }
  animate();
}