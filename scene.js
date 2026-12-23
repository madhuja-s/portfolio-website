/* =====================================================
   3D background scene (Three.js r128)
   Glowing gyroscope + particle starfield + moving grid.
   Exposes window.Scene3D.setFocus(0|1) and .warp(amount)
   ===================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("scene");
  var noop = { setFocus: function () {}, warp: function () {} };

  if (!canvas || typeof THREE === "undefined") {
    document.body.classList.add("no-webgl");
    window.Scene3D = noop;
    return;
  }

  var isMobile = window.matchMedia("(max-width: 850px)").matches || /Mobi|Android/i.test(navigator.userAgent);
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PINK = 0xff6fb1;
  var ICE = 0x7fd8ff;
  var BG = 0x05070f;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !isMobile, powerPreference: "high-performance" });
  } catch (e) {
    document.body.classList.add("no-webgl");
    window.Scene3D = noop;
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setClearColor(BG, 1);

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(BG, 0.038);

  var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 120);
  camera.position.set(0, 0.4, 8);

  /* ---------- soft round sprite for particles ---------- */
  function makeSprite() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d");
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  /* ---------- particle starfield ---------- */
  var COUNT = isMobile ? 900 : 1800;
  var pPos = new Float32Array(COUNT * 3);
  var pCol = new Float32Array(COUNT * 3);
  var cPink = new THREE.Color(PINK);
  var cIce = new THREE.Color(ICE);
  var cWhite = new THREE.Color(0xffffff);

  for (var i = 0; i < COUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 44;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
    pPos[i * 3 + 2] = -42 + Math.random() * 51;
    var r = Math.random();
    var col = r < 0.4 ? cPink : r < 0.8 ? cIce : cWhite;
    pCol[i * 3] = col.r;
    pCol[i * 3 + 1] = col.g;
    pCol[i * 3 + 2] = col.b;
  }

  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));

  var pMat = new THREE.PointsMaterial({
    size: isMobile ? 0.16 : 0.13,
    map: makeSprite(),
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  var points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  /* ---------- glowing gyroscope ---------- */
  var fadeables = []; // [material, baseOpacity]

  function wire(geo, color, opacity) {
    var m = new THREE.MeshBasicMaterial({
      color: color,
      wireframe: true,
      transparent: true,
      opacity: opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    fadeables.push([m, opacity]);
    return new THREE.Mesh(geo, m);
  }

  function ring(radius, color, opacity, seg) {
    var pts = [];
    for (var s = 0; s < seg; s++) {
      var a = (s / seg) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
    }
    var g = new THREE.BufferGeometry().setFromPoints(pts);
    var m = new THREE.LineBasicMaterial({
      color: color,
      transparent: true,
      opacity: opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    fadeables.push([m, opacity]);
    return new THREE.LineLoop(g, m);
  }

  var gyro = new THREE.Group();
  var core = wire(new THREE.IcosahedronGeometry(1.25, 1), PINK, 0.6);
  var shell = wire(new THREE.IcosahedronGeometry(1.9, 2), ICE, 0.2);
  var r1 = ring(2.7, ICE, 0.85, 140);
  var r2 = ring(3.2, PINK, 0.8, 140);
  var r3 = ring(3.75, ICE, 0.55, 160);
  r1.rotation.x = Math.PI / 2;
  r2.rotation.y = Math.PI / 2.4;
  r3.rotation.x = Math.PI / 3;
  r3.rotation.y = Math.PI / 5;
  gyro.add(core, shell, r1, r2, r3);
  gyro.scale.setScalar(1.3);
  scene.add(gyro);

  /* ---------- floating wire shapes ---------- */
  var floaters = [];
  for (var f = 0; f < (isMobile ? 6 : 12); f++) {
    var geo = f % 2 ? new THREE.OctahedronGeometry(0.2) : new THREE.TetrahedronGeometry(0.24);
    var mesh = wire(geo, f % 3 ? ICE : PINK, 0.7);
    var ang = Math.random() * Math.PI * 2;
    var rad = 5 + Math.random() * 5;
    mesh.position.set(Math.cos(ang) * rad, (Math.random() - 0.5) * 7, Math.sin(ang) * rad - 4);
    mesh.userData = { sx: 0.2 + Math.random() * 0.6, sy: 0.2 + Math.random() * 0.6, bob: Math.random() * 6, y0: mesh.position.y };
    floaters.push(mesh);
    scene.add(mesh);
  }

  /* ---------- moving grid floor ---------- */
  var grid = new THREE.GridHelper(90, 90, ICE, ICE);
  grid.position.y = -3.4;
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  grid.material.depthWrite = false;
  scene.add(grid);
  fadeables.push([grid.material, 0.16]);

  /* ---------- state ---------- */
  var focus = 0, focusT = 0, warp = 0;
  var mx = 0, my = 0, tmx = 0, tmy = 0;
  var gridZ = 0;
  var last = performance.now();
  var clock = 0;
  var fovNow = 60;

  window.addEventListener("pointermove", function (e) {
    tmx = (e.clientX / window.innerWidth - 0.5) * 2;
    tmy = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  function frame(now) {
    requestAnimationFrame(frame);

    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    var k = reduce ? 0.25 : 1;

    focus += (focusT - focus) * Math.min(1, dt * 3);
    warp = Math.max(0, warp - dt * 1.4);

    if (isMobile) {
      tmx = Math.sin(clock * 0.25) * 0.5;
      tmy = Math.cos(clock * 0.2) * 0.3;
    }
    mx += (tmx - mx) * Math.min(1, dt * 3);
    my += (tmy - my) * Math.min(1, dt * 3);

    /* particles rush toward the camera, faster during a warp */
    var speed = 0.7 * k + warp * 55;
    var arr = pGeo.attributes.position.array;
    for (var p = 0; p < COUNT; p++) {
      var z = arr[p * 3 + 2] + speed * dt;
      if (z > 9) {
        z -= 51;
        arr[p * 3] = (Math.random() - 0.5) * 44;
        arr[p * 3 + 1] = (Math.random() - 0.5) * 26;
      }
      arr[p * 3 + 2] = z;
    }
    pGeo.attributes.position.needsUpdate = true;

    gridZ += speed * dt * 0.6;
    grid.position.z = gridZ % 1;

    /* gyroscope motion + shift aside when a panel is open */
    core.rotation.y += dt * 0.35 * k;
    core.rotation.x += dt * 0.2 * k;
    shell.rotation.y -= dt * 0.18 * k;
    shell.rotation.z += dt * 0.12 * k;
    r1.rotation.z += dt * 0.5 * k;
    r2.rotation.x += dt * 0.38 * k;
    r3.rotation.y -= dt * 0.28 * k;
    r3.rotation.z += dt * 0.15 * k;

    var portrait = camera.aspect < 1.2;
    var side = portrait ? 0 : Math.min(7.6, camera.aspect * 4.2);
    var base = portrait ? 0.62 : 1.3;
    gyro.position.set(side * focus, 0.3 + (portrait ? 1.2 * focus : 0), -4.5 * focus);
    gyro.scale.setScalar(base - 0.22 * base * focus);

    for (var q = 0; q < floaters.length; q++) {
      var m = floaters[q];
      m.rotation.x += dt * m.userData.sx * k;
      m.rotation.y += dt * m.userData.sy * k;
      m.position.y = m.userData.y0 + Math.sin(clock * 0.6 + m.userData.bob) * 0.4;
    }

    var dim = 1 - 0.6 * focus;
    for (var d = 0; d < fadeables.length; d++) {
      fadeables[d][0].opacity = fadeables[d][1] * dim;
    }
    pMat.opacity = 1 - 0.35 * focus;

    /* camera: parallax + push in + warp stretch */
    camera.position.x = mx * 0.9;
    camera.position.y = 0.4 + my * 0.5 + Math.sin(clock * 0.3) * 0.08;
    camera.position.z = 8 - focus * 1.2;
    var fov = 60 + warp * 16;
    if (Math.abs(fov - fovNow) > 0.01) {
      fovNow = fov;
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  window.Scene3D = {
    setFocus: function (v) { focusT = v; },
    warp: function (a) { if (!reduce) warp = Math.max(warp, a); }
  };
})();