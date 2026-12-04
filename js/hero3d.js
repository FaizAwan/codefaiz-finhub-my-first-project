import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// Commander City ka main gate 3D mein (pillars, lohe ke design wale panels, roshni, skyline)
export function init3DHero(container) {
  if (!container) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f2a44);
  scene.fog = new THREE.Fog(0x1f2a44, 14, 30);

  const width = container.clientWidth || 500;
  const height = container.clientHeight || 360;

  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.set(0, 2.6, 9);
  camera.lookAt(0, 1.8, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // ---------- Lights ----------
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const sun = new THREE.DirectionalLight(0xffe2b0, 1.1);
  sun.position.set(5, 10, 6);
  sun.castShadow = true;
  scene.add(sun);

  const glow = new THREE.PointLight(0xe8a33d, 1.4, 12);
  glow.position.set(0, 4, 2);
  scene.add(glow);

  // ---------- Ground & road ----------
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x2b3a5c, roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 12),
    new THREE.MeshStandardMaterial({ color: 0x333a48, roughness: 1 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.01, -2);
  scene.add(road);

  // ---------- Materials ----------
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd9c7a3, roughness: 0.7 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xc9b38a, roughness: 0.8 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0xa8956a, roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8a33d, metalness: 0.5, roughness: 0.35 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x141c30, metalness: 0.6, roughness: 0.35 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.5, roughness: 0.5 });

  // ---------- Main gate ----------
  const gate = new THREE.Group();

  // Pillars: stone shaft, base, cap, gold pyramid tip
  [-2.4, 2.4].forEach(x => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.4, 1.35), darkStoneMat);
    base.position.set(x, 0.2, 0);
    base.receiveShadow = true;
    gate.add(base);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.6, 1.0), stoneMat);
    shaft.position.set(x, 2.2, 0);
    shaft.castShadow = true;
    gate.add(shaft);

    // Pillar ki darmiyan ki patti (decorative band)
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 1.1), goldMat);
    band.position.set(x, 2.9, 0);
    gate.add(band);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.28, 1.3), wallMat);
    cap.position.set(x, 4.15, 0);
    cap.castShadow = true;
    gate.add(cap);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 4), goldMat);
    tip.rotation.y = Math.PI / 4;
    tip.position.set(x, 4.8, 0);
    tip.castShadow = true;
    gate.add(tip);

    // Pillar ke upar chhoti roshni
    const pillarLamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe6a0 })
    );
    pillarLamp.position.set(x, 3.9, 0.55);
    gate.add(pillarLamp);
  });

  // Upar ka arch-style cross bar
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.32, 0.3), goldMat);
  topBar.position.set(0, 3.85, 0);
  topBar.castShadow = true;
  gate.add(topBar);

  // Cross bar ke center mein chhota gold medallion
  const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 24), goldMat);
  medallion.rotation.x = Math.PI / 2;
  medallion.position.set(0, 3.85, 0.18);
  gate.add(medallion);

  // Sign plate: COMMANDER CITY (upar ki bar ke neeche)
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 128;
  const ctx = signCanvas.getContext("2d");
  ctx.fillStyle = "#1f2a44";
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = "#e8a33d";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = "#e8a33d";
  ctx.font = "bold 56px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("COMMANDER CITY", 256, 66);
  const signTex = new THREE.CanvasTexture(signCanvas);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 0.75),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  sign.position.set(0, 3.2, 0.2);
  gate.add(sign);

  // Lohe ke sliding gate ke do panels, design wale bars ke sath
  const barHeight = 2.9;
  const panelWidth = 2.0;
  for (let p = 0; p < 2; p++) {
    const side = p === 0 ? -1 : 1;
    const panelCenter = side * (panelWidth / 2 + 0.1);

    // Upar aur neeche ka frame
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(panelWidth, 0.08, 0.08), ironMat);
    frameTop.position.set(panelCenter, barHeight + 0.2, 0);
    gate.add(frameTop);

    const frameBot = frameTop.clone();
    frameBot.position.y = 0.2;
    gate.add(frameBot);

    // Side frame
    const frameSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, barHeight, 0.08), ironMat);
    frameSide.position.set(side * (panelWidth + 0.1), barHeight / 2 + 0.2, 0);
    gate.add(frameSide);

    // Vertical bars
    for (let j = 0; j < 10; j++) {
      const x = panelCenter - panelWidth / 2 + 0.1 + j * (panelWidth - 0.2) / 9;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, barHeight, 0.05), ironMat);
      bar.position.set(x, barHeight / 2 + 0.2, 0);
      bar.castShadow = true;
      gate.add(bar);
    }

    // Horizontal design bars (do patti)
    [1.0, 2.0].forEach(y => {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(panelWidth - 0.1, 0.05, 0.05), ironMat);
      hBar.position.set(panelCenter, y, 0);
      gate.add(hBar);
    });

    // Gold ka chhota design ornament (panel ke center mein)
    const ornament = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 24), goldMat);
    ornament.position.set(panelCenter, barHeight * 0.55, 0.04);
    gate.add(ornament);
  }

  // Gate ke neeche road ka curb
  const curb = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 0.7), wallMat);
  curb.position.set(0, 0.07, 0.5);
  gate.add(curb);

  scene.add(gate);

  // ---------- Boundary walls ----------
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(5, 2.4, 0.45), wallMat);
  wallLeft.position.set(-5.6, 1.2, 0);
  wallLeft.castShadow = true;
  scene.add(wallLeft);

  const wallRight = wallLeft.clone();
  wallRight.position.x = 5.6;
  scene.add(wallRight);

  // Deewar ki capping aur lamp posts ke sath panel design
  [-5.6, 5.6].forEach(x => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.16, 0.55), stoneMat);
    cap.position.set(x, 2.48, 0);
    scene.add(cap);

    // Deewar par chhoti pilasters
    for (let k = -2; k <= 2; k++) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.4, 0.2), stoneMat);
      pil.position.set(x + k * 1.0, 1.2, 0.3);
      scene.add(pil);
    }
  });

  // ---------- City skyline ----------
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

    // Windows (roshni wali khirkiyan)
    for (let w = 0; w < 3; w++) {
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(0.2, 0.3),
        new THREE.MeshBasicMaterial({ color: 0xffe6a0 })
      );
      win.position.set(b.position.x - 0.3 + w * 0.3, h * (0.35 + w * 0.2), b.position.z + 0.56);
      buildings.add(win);
    }
  });
  scene.add(buildings);

  // ---------- Lamp posts (gate ke dono taraf) ----------
  const bulbs = [];
  [-3.6, 3.6].forEach(x => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.6, 12), lampMat);
    post.position.set(x, 1.3, 1.6);
    post.castShadow = true;
    scene.add(post);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.05), lampMat);
    arm.position.set(x - Math.sign(x) * 0.17, 2.6, 1.6);
    scene.add(arm);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe6a0 })
    );
    bulb.position.set(x - Math.sign(x) * 0.35, 2.5, 1.6);
    scene.add(bulb);
    bulbs.push(bulb);
  });

  // ---------- Mouse parallax ----------
  let targetX = 0;
  let targetY = 0;
  container.addEventListener("mousemove", e => {
    const r = container.getBoundingClientRect();
    targetX = ((e.clientX - r.left) / r.width - 0.5) * 1.2;
    targetY = ((e.clientY - r.top) / r.height - 0.5) * 0.6;
  });

  // ---------- Resize ----------
  window.addEventListener("resize", () => {
    const w = container.clientWidth || 500;
    const h = container.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // ---------- Animate ----------
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (2.6 + targetY - camera.position.y) * 0.05;
    camera.lookAt(0, 1.9, 0);

    glow.intensity = 1.2 + Math.sin(t * 2) * 0.2;
    bulbs.forEach((b, i) => {
      b.material.color.setHSL(0.11, 0.9, 0.8 + Math.sin(t * 3 + i) * 0.05);
    });

    renderer.render(scene, camera);
  }
  animate();
}