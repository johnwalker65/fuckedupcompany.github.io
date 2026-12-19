import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { GLTFExporter } from './vendor/three/GLTFExporter.js';

/* Xem 3D: dựng cảnh từ mô hình khu đất (x = Đông, y = Nam trong dữ liệu 2D -> x, z trong three, y là chiều cao) */
let renderer, camera, controls, host, ro, raf = 0;
let built = null;      // { scene, sun, key }
let lastCtx = null, built_hAt = () => 0;

const col = c => new THREE.Color(c);

function shapeOf(pts) {
  const s = new THREE.Shape();
  pts.forEach((p, i) => (i ? s.lineTo(p[0], -p[1]) : s.moveTo(p[0], -p[1])));
  return s;
}
function flat(pts, color, y, mats) {
  const g = new THREE.ShapeGeometry(shapeOf(pts)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  const m = new THREE.Mesh(g, mats(color)); m.receiveShadow = true; return m;
}
function ribbons(lines, widthOf, color, y, mats) {
  const pos = [], idx = [];
  for (const l of lines) {
    const w = widthOf(l) / 2;
    for (let i = 0; i < l.pts.length - 1; i++) {
      let [x0, z0] = l.pts[i], [x1, z1] = l.pts[i + 1];
      const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz); if (len < 0.01) continue;
      const ux = dx / len, uz = dz / len, nx = -uz * w, nz = ux * w, e = w * .5;
      x0 -= ux * e; z0 -= uz * e; x1 += ux * e; z1 += uz * e;
      const b = pos.length / 3;
      pos.push(x0 + nx, y, z0 + nz, x0 - nx, y, z0 - nz, x1 - nx, y, z1 - nz, x1 + nx, y, z1 + nz);
      idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mats(color)); m.receiveShadow = true; return m;
}

function buildScene(c) {
  const { S, data: d, R } = c;
  const scene = new THREE.Scene(); scene.background = col(S.bg);
  const cache = {}; const mats = hex => cache[hex] || (cache[hex] = new THREE.MeshStandardMaterial({ color: col(hex), roughness: .9, metalness: 0, side: THREE.DoubleSide }));
  const root = new THREE.Group(); root.name = 'khu-dat'; scene.add(root);
  const add = (o, name) => { o.name = name; root.add(o); return o; };

  // địa hình: độ cao nội suy từ lưới (đã trừ cao độ thấp nhất, nhân hệ số phóng đại)
  const T = c.terrain, ex = c.ex || 1;
  const hAt = T ? (x, y) => {
    const fx = Math.min(Math.max((x + R) / T.cs, 0), T.n - 1.001), fy = Math.min(Math.max((y + R) / T.cs, 0), T.n - 1.001), i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j, n = T.n, z = T.z;
    return ((z[j * n + i] * (1 - tx) + z[j * n + i + 1] * tx) * (1 - ty) + (z[(j + 1) * n + i] * (1 - tx) + z[(j + 1) * n + i + 1] * tx) * ty - T.min) * ex;
  } : () => 0;
  built_hAt = hAt;
  if (T) {
    const n = T.n, pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), idx = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; pos[k * 3] = -R + i * T.cs; pos[k * 3 + 1] = (T.z[k] - T.min) * ex; pos[k * 3 + 2] = -R + j * T.cs; uv[k * 2] = i / (n - 1); uv[k * 2 + 1] = 1 - j / (n - 1); }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, d2 = a + n, e = d2 + 1; idx.push(a, d2, b, b, d2, e); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
    const tex = new THREE.CanvasTexture(c.getGround()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const tm = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0, side: THREE.DoubleSide })); tm.receiveShadow = true; add(tm, 'dia-hinh');
  }
  // nền
  const gr = T ? new THREE.Object3D() : new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2).rotateX(-Math.PI / 2), mats(S.land)); gr.receiveShadow = true; if (!T) add(gr, 'nen');
  const inb = p => Math.abs(p[0]) < R * 1.2 && Math.abs(p[1]) < R * 1.2;
  const near = pts => pts.some(inb);
  // sử dụng (landuse) chỉ tô khi diagram công năng
  if (!T && c.mode === 'landuse') d.landuse.filter(l => near(l.pts)).forEach(l => add(flat(l.pts, c.mixLand(l.cat), .08, mats), 'cong-nang'));
  if (!T) {
  d.water.filter(near).forEach(p => add(flat(p, S.water, .12, mats), 'nuoc'));
  add(ribbons(d.waterways.map(w => ({ pts: w.pts, w: w.w })), l => l.w, S.water, .14, mats), 'kenh');
  d.greens.filter(near).forEach(p => add(flat(p, S.green, .16, mats), 'co'));
  }
  // đường
  const RW = [16, 12, 8, 2.5, 4];
  if (!T) for (const k of [4, 3, 2, 1, 0]) {
    const g = d.roads.filter(r => r.cls === k && near(r.pts)); if (!g.length) continue;
    add(ribbons(g, () => RW[k], k === 3 ? S.roadLine : S.road === S.bg ? S.roadLine : S.road, .2 + (4 - k) * .02, mats), 'duong-' + k);
  }
  // nhà
  const groups = {};
  d.buildings.filter(b => near(b.pts)).forEach(b => {
    const color = c.bldColor(b), h = Math.max(b.h, 2.5);
    let y0 = 0, dep = h;
    if (T) { let lo = 1e9, hi = -1e9; for (const p of b.pts) { const q = hAt(p[0], p[1]); lo = Math.min(lo, q); hi = Math.max(hi, q); } y0 = lo - .5; dep = h + (hi - lo) + .5; }
    const g = new THREE.ExtrudeGeometry(shapeOf(b.pts), { depth: dep, bevelEnabled: false }); g.rotateX(-Math.PI / 2); if (y0) g.translate(0, y0, 0);
    (groups[color] || (groups[color] = [])).push(g);
  });
  const bg = new THREE.Group(); bg.name = 'cong-trinh';
  for (const [color, gs] of Object.entries(groups)) {
    gs.forEach((g, i) => { const m = new THREE.Mesh(g, mats(color)); m.castShadow = true; m.receiveShadow = true; m.name = 'nha'; bg.add(m); });
  }
  root.add(bg);
  // cây
  const trees = d.trees.filter(p => Math.abs(p[0]) < R && Math.abs(p[1]) < R);
  if (trees.length) {
    const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(3.4, 1), mats(S.greenDk), trees.length);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.25, .35, 3, 6), mats('#6b4f2c'), trees.length);
    const M = new THREE.Matrix4();
    trees.forEach((p, i) => { const gy = hAt(p[0], p[1]); M.makeTranslation(p[0], gy + 5.2, p[1]); crown.setMatrixAt(i, M); M.makeTranslation(p[0], gy + 1.5, p[1]); trunk.setMatrixAt(i, M); });
    crown.castShadow = trunk.castShadow = true; add(crown, 'cay-tan'); add(trunk, 'cay-than');
  }
  // khu đất
  if (c.siteOn) {
    const sp = c.sitePts;
    if (!T) add(flat(sp, S.site, .5, mats), 'khu-dat-san');
    const sy = T ? Math.min(...sp.map(p => hAt(p[0], p[1]))) : 0;
    const bg2 = new THREE.ExtrudeGeometry(shapeOf(sp), { depth: 14, bevelEnabled: false }); bg2.rotateX(-Math.PI / 2); bg2.translate(0, sy, 0);
    const box = new THREE.Mesh(bg2, new THREE.MeshStandardMaterial({ color: col(S.site), transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide }));
    box.name = 'khu-dat-khoi'; root.add(box);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(bg2), new THREE.LineBasicMaterial({ color: col(S.site) })); root.add(edges);
  }
  // ánh sáng
  const amb = new THREE.HemisphereLight(0xffffff, 0x8a8f99, .75); scene.add(amb);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true;
  const sc = sun.shadow.camera, r = R * 1.15; sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = R * 6;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .4;
  scene.add(sun); scene.add(sun.target);
  return { scene, sun, amb, key: c.key, gy: hAt(0, 0) };
}

function setSun(b, c) {
  const { alt, az } = c.sun, a = alt * Math.PI / 180, z = az * Math.PI / 180, R = c.R;
  const dir = new THREE.Vector3(Math.sin(z) * Math.cos(a), Math.sin(a), -Math.cos(z) * Math.cos(a));
  b.sun.position.copy(dir).multiplyScalar(R * 3);
  b.sun.intensity = alt > 1 ? Math.min(2.4, .6 + alt / 25) : 0;
  b.amb.intensity = alt > 1 ? .75 : .25;
  b.sun.castShadow = alt > 1;
}

function ensure(c) {
  if (!built || built.key !== c.key) {
    if (built) built.scene.traverse(o => { o.geometry && o.geometry.dispose(); });
    built = buildScene(c);
  }
  setSun(built, c); lastCtx = c;
  if (controls) { const dy = built.gy - controls.target.y; controls.target.y += dy; camera.position.y += dy; }
}

function loop() { raf = requestAnimationFrame(loop); controls.update(); renderer.render(built.scene, camera); }

function resize() {
  if (!renderer) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}

const View3D = {
  show(el, c) {
    host = el;
    if (View3D._camR && View3D._camR !== c.R && controls) { View3D._camR = 0; controls.target.set(0, 0, 0); }
    ensure(c);
    if (renderer && renderer.domElement.parentNode === el && raf) { if (!View3D._camR) { View3D._camR = c.R; camera.position.set(c.R * .85, built.gy + c.R * .75, c.R * 1.05); controls.target.set(0, built.gy, 0); controls.maxDistance = c.R * 4; } resize(); return; }
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;border-radius:4px;box-shadow:0 6px 30px rgba(0,0,0,.15)';
      camera = new THREE.PerspectiveCamera(42, 1, 2, 8000);
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true; controls.maxPolarAngle = Math.PI * .495; controls.screenSpacePanning = false;
      ro = new ResizeObserver(resize);
    }
    host.innerHTML = ''; host.appendChild(renderer.domElement); ro.observe(host);
    if (!View3D._camR || View3D._camR !== c.R) { View3D._camR = c.R; camera.position.set(c.R * .85, built.gy + c.R * .75, c.R * 1.05); controls.target.set(0, built.gy, 0); controls.maxDistance = c.R * 4; controls.minDistance = 20; }
    resize(); if (!raf) loop();
  },
  update(c) { if (!renderer || !raf) return; ensure(c); },
  hide() { if (raf) cancelAnimationFrame(raf); raf = 0; if (ro) ro.disconnect(); },
  async png() { renderer.render(built.scene, camera); return new Promise(r => renderer.domElement.toBlob(r, 'image/png')); },
  async glb(c) {
    ensure(c);
    const root = built.scene.getObjectByName('khu-dat');
    const out = new THREE.Scene(); out.add(root.clone());
    const ex = new GLTFExporter();
    const buf = await ex.parseAsync(out, { binary: true });
    return new Blob([buf], { type: 'model/gltf-binary' });
  },
};
window.View3D = View3D;
window.dispatchEvent(new Event('view3d-ready'));
