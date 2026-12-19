'use strict';
/* Địa Thế – đọc thế đất trước khi vẽ (thuần client, dữ liệu OpenStreetMap + Open-Meteo) */
const $ = s => document.querySelector(s);

/* ---------- trạng thái ---------- */
const state = {
  lat: 21.0285, lon: 105.8542, radius: 400,
  floors: 3, siteOn: true, siteW: 20, siteD: 30,
  style: 'thin', diagram: 'context',
  date: '2026-06-21', hour: 10,
  data: null, dataId: 0, view: '2d', wind: null, windKey: null, name: '@site',
};

/* ---------- phong cách ---------- */
const STYLES = {
  thin:   { name:'Bút chì',   bg:'#ffffff', land:'#ffffff', ink:'#222', bld:'#ffffff', bldLine:'#222', road:'#ffffff', roadLine:'#999', green:'#e3efd9', greenDk:'#8fb77a', water:'#d6e8f5', site:'#e8483a', hLo:'#f1f1f1', hHi:'#333', shadow:'#000', roads:['#222','#555','#888','#aaa'], cat:['#f4c7a1','#e8483a','#4a8fd0','#777','#ddd'], muted:'#eee' },
  dark:   { name:'Đêm',    bg:'#14161a', land:'#14161a', ink:'#e8e8e8', bld:'#2b2f36', bldLine:'#4a505a', road:'#23272d', roadLine:'#3a3f47', green:'#1f3a2a', greenDk:'#3f8a5b', water:'#16314a', site:'#ffb020', hLo:'#2b2f36', hHi:'#f2f2f2', shadow:'#000', roads:['#ffb020','#e8e8e8','#9aa0a8','#5d636c'], cat:['#e6a15a','#ff5a4d','#4aa3ff','#9aa0a8','#555b64'], muted:'#22262c' },
  blue:   { name:'Xanh cobalt',bg:'#154a8a', land:'#154a8a', ink:'#e8f1ff', bld:'#154a8a', bldLine:'#e8f1ff', road:'#154a8a', roadLine:'#7ea8dc', green:'#1c5a9c', greenDk:'#9fc2ee', water:'#0f3a70', site:'#ffd84a', hLo:'#1d5da6', hHi:'#ffffff', shadow:'#021a38', roads:['#ffffff','#cfe0f7','#9fc2ee','#7ea8dc'], cat:['#ffd84a','#ff8a6a','#9ff0ff','#cfe0f7','#5f8fc9'], muted:'#1a539a' },
  pastel: { name:'Phấn màu',     bg:'#faf7f2', land:'#faf7f2', ink:'#4a4a4a', bld:'#f1d6c8', bldLine:'#d9b8a6', road:'#ffffff', roadLine:'#e2dccf', green:'#cfe7c4', greenDk:'#8dc07d', water:'#bfdff0', site:'#ee6a8a', hLo:'#fbe5d9', hHi:'#c9694a', shadow:'#5b4b6e', roads:['#f2a65a','#f6c88f','#e2dccf','#d5cdbd'], cat:['#f6c7a8','#f08a9a','#9cc6ee','#c2b6a3','#e8e1d4'], muted:'#efe9de' },
  kraft:  { name:'Giấy nâu', bg:'#d9c3a0', land:'#d9c3a0', ink:'#3b2a17', bld:'#f3e8d3', bldLine:'#3b2a17', road:'#e9d9bb', roadLine:'#a98c60', green:'#b9bf87', greenDk:'#7c8a4a', water:'#9fb6b8', site:'#a8321f', hLo:'#eadcc0', hHi:'#4a331b', shadow:'#3b2a17', roads:['#3b2a17','#6b4f2c','#9b7b4b','#b49868'], cat:['#e2b67c','#a8321f','#4f7f8c','#8a7a62','#c9b48e'], muted:'#cdb48d' },
  bw:     { name:'Mực in',  bg:'#ffffff', land:'#ffffff', ink:'#000', bld:'#000000', bldLine:'#000', road:'#ffffff', roadLine:'#fff', green:'#ffffff', greenDk:'#000', water:'#d9d9d9', site:'#ffffff', hLo:'#d9d9d9', hHi:'#000', shadow:'#000', roads:['#000','#444','#888','#bbb'], cat:['#555','#000','#999','#333','#ccc'], muted:'#e4e4e4', siteLine:'#000' },
  neon:   { name:'Đèn màu',       bg:'#0b0620', land:'#0b0620', ink:'#f4e9ff', bld:'#1a1040', bldLine:'#ff3df0', road:'#0b0620', roadLine:'#2a1a66', green:'#0f3a46', greenDk:'#19f0c4', water:'#10206a', site:'#ffee00', hLo:'#1a1040', hHi:'#ff3df0', shadow:'#000', roads:['#19f0c4','#ff3df0','#6b8cff','#3b3a8a'], cat:['#ffee00','#ff3df0','#19f0c4','#6b8cff','#3b3a8a'], muted:'#150c36' },
  sepia:  { name:'Địa đồ xưa',  bg:'#f1e4c3', land:'#f1e4c3', ink:'#5a3b1c', bld:'#d9b98a', bldLine:'#5a3b1c', road:'#f8f0da', roadLine:'#b79561', green:'#cdd3a0', greenDk:'#8c9a5a', water:'#b8cfd0', site:'#9c2a1a', hLo:'#efdcb0', hHi:'#6b3d17', shadow:'#5a3b1c', roads:['#9c2a1a','#6b3d17','#a98450','#c4a574'], cat:['#d9b98a','#9c2a1a','#6a8c92','#8a7a5a','#cdb68a'], muted:'#e8d7ae' },
  mint:   { name:'Trà xanh', bg:'#f4f8f1', land:'#f4f8f1', ink:'#26453a', bld:'#ffffff', bldLine:'#26453a', road:'#e4ede0', roadLine:'#c6d5c0', green:'#bfe3c8', greenDk:'#4fa874', water:'#a9d8e6', site:'#e8603a', hLo:'#e4f2e8', hHi:'#1f5c45', shadow:'#26453a', roads:['#26453a','#4a7a68','#88ad9c','#b4cbbf'], cat:['#f2cfa0','#e8603a','#6fb2d6','#a3b5ab','#dbe6d8'], muted:'#e6eee2' },
};
const STYLE_EN = {"thin": "Pencil", "dark": "Night", "blue": "Cobalt", "pastel": "Chalk", "kraft": "Brown paper", "bw": "Ink", "neon": "Neon", "sepia": "Old map", "mint": "Green tea"};
const styleName = k => tr(STYLES[k].name, STYLE_EN[k]);
const catNames = () => [tr('Ở','Residential'), tr('Thương mại / văn phòng','Commercial / office'), tr('Giáo dục / y tế / công cộng','Education / health / public'), tr('Công nghiệp / kho','Industrial / storage'), tr('Khác','Other')];
const pname = () => state.name === '@site' ? tr('Khu đất','Plot') : state.name === '@demo' ? tr('Khu giả lập (dữ liệu mẫu)','Sample area (synthetic data)') : state.name;

/* ---------- toạ độ ---------- */
function makeProj(lat0, lon0) {
  const kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110540;
  return (lat, lon) => [(lon - lon0) * kx, -(lat - lat0) * ky];
}

/* ---------- lấy dữ liệu OSM (Overpass) ---------- */
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];

async function fetchOSM(lat, lon, R) {
  const a = `(around:${R + 40},${lat},${lon})`;
  const q = `[out:json][timeout:30];(
    way["building"]${a};way["building:part"]${a};
    way["highway"]${a};
    way["natural"~"^(water|wood|scrub|grassland)$"]${a};
    way["waterway"~"^(river|stream|canal|riverbank|drain)$"]${a};
    way["landuse"]${a};
    way["leisure"~"^(park|garden|playground|pitch|recreation_ground|nature_reserve)$"]${a};
    way["amenity"~"^(school|university|college|hospital|kindergarten|place_of_worship)$"]${a};
    node["natural"="tree"]${a};
  );out geom tags;`;
  let lastErr;
  for (const url of OVERPASS) {
    try {
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error(tr('Không kết nối được Overpass','Cannot reach Overpass'));
}

function parseHeight(t, dflt) {
  if (t.height) { const h = parseFloat(String(t.height).replace(',', '.')); if (h > 0) return h; }
  if (t['building:levels']) { const l = parseFloat(t['building:levels']); if (l > 0) return l * 3.3; }
  return dflt;
}
function buildingCat(t) {
  const b = t.building, am = t.amenity;
  if (['school','university','college','hospital','kindergarten','public','civic','government','church','mosque','temple','cathedral','chapel','religious'].includes(b) || ['school','university','college','hospital','kindergarten','place_of_worship'].includes(am)) return 2;
  if (['commercial','retail','office','hotel','supermarket','mall'].includes(b) || t.shop || t.office) return 1;
  if (['industrial','warehouse','factory','garage','garages','hangar'].includes(b)) return 3;
  if (['residential','house','apartments','detached','terrace','semidetached_house','dormitory','bungalow','villa'].includes(b)) return 0;
  return 4;
}

function buildModel(osm, lat, lon, defFloors) {
  const P = makeProj(lat, lon);
  const m = { buildings: [], roads: [], water: [], waterways: [], greens: [], landuse: [], trees: [] };
  const dh = defFloors * 3.3;
  for (const e of osm.elements || []) {
    const t = e.tags || {};
    if (e.type === 'node') { if (t.natural === 'tree') m.trees.push(P(e.lat, e.lon)); continue; }
    if (!e.geometry || e.geometry.length < 2) continue;
    const pts = e.geometry.map(g => P(g.lat, g.lon));
    const closed = pts.length > 3 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1];
    if (t.building || t['building:part']) {
      if (closed && t.building) m.buildings.push({ pts, h: parseHeight(t, dh), cat: buildingCat(t), est: !(t.height || t['building:levels']) });
    } else if (t.highway) {
      if (!['proposed', 'construction', 'raceway'].includes(t.highway)) m.roads.push({ pts, cls: roadClass(t.highway), area: closed && t.area === 'yes' });
    } else if (t.waterway) {
      if (t.waterway === 'riverbank' && closed) m.water.push(pts);
      else m.waterways.push({ pts, w: t.waterway === 'river' ? 14 : t.waterway === 'canal' ? 8 : 3 });
    } else if (t.natural === 'water' || t.landuse === 'reservoir' || t.landuse === 'basin') {
      if (closed) m.water.push(pts);
    } else if (closed && (['park','garden','playground','pitch','recreation_ground','nature_reserve'].includes(t.leisure) || ['grass','forest','meadow','village_green','orchard','cemetery','flowerbed'].includes(t.landuse) || ['wood','scrub','grassland'].includes(t.natural))) {
      m.greens.push(pts);
    } else if (closed && (t.landuse || t.amenity)) {
      const u = t.landuse, am = t.amenity;
      let c = null;
      if (['residential'].includes(u)) c = 0;
      else if (['commercial', 'retail'].includes(u)) c = 1;
      else if (['school', 'university', 'college', 'hospital', 'kindergarten', 'place_of_worship'].includes(am) || ['education', 'institutional', 'religious'].includes(u)) c = 2;
      else if (['industrial', 'railway', 'garages'].includes(u)) c = 3;
      if (c !== null) m.landuse.push({ pts, cat: c });
    }
  }
  return m;
}
function roadClass(h) {
  if (['motorway', 'trunk', 'primary', 'motorway_link', 'trunk_link', 'primary_link'].includes(h)) return 0;
  if (['secondary', 'secondary_link'].includes(h)) return 1;
  if (['tertiary', 'tertiary_link', 'residential', 'unclassified', 'living_street', 'road'].includes(h)) return 2;
  if (['service'].includes(h)) return 4;
  return 3; // footway, path, pedestrian, cycleway, steps, track
}
const ROAD_W = [16, 12, 8, 2, 4];       // bề rộng mặt đường (m) theo cấp
const ROAD_NAMES = ['Trục chính', 'Đường chính', 'Đường nội khu / khu vực', 'Đường bộ, hẻm nhỏ', 'Đường dịch vụ'];

/* ---------- khu giả lập (sinh ngẫu nhiên có seed) ---------- */
function demoModel(R, defFloors) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const m = { buildings: [], roads: [], water: [], waterways: [], greens: [], landuse: [], trees: [] };
  const L = R + 60, step = 110;
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
  for (let g = -Math.ceil(L / step) * step; g <= L; g += step) {
    const cls = Math.abs(g) < 1 ? 0 : (Math.round(g / step) % 2 ? 2 : 1);
    m.roads.push({ pts: [[g, -L], [g, L]], cls }); m.roads.push({ pts: [[-L, g], [L, g]], cls: Math.abs(g) < 1 ? 1 : 2 });
  }
  m.water.push([[-L, 150], [-60, 190], [80, 170], [L, 200], [L, L], [-L, L], [-L, 150]]);
  m.greens.push(rect(110 + 10, -110 + 10, 220 - 10, -10 - 10));
  m.greens.push(rect(-220 + 10, 0 + 10, -110 - 10, 110 - 10));
  for (let bx = -Math.ceil(L / step) * step; bx < L; bx += step) for (let by = -Math.ceil(L / step) * step; by < L; by += step) {
    if (by > 120) continue;
    const park = (bx === 110 && by === -110) || (bx === -220 && by === 0);
    const cat = rnd() < .6 ? 0 : rnd() < .5 ? 1 : rnd() < .5 ? 2 : 3;
    m.landuse.push({ pts: rect(bx + 8, by + 8, bx + step - 8, by + step - 8), cat });
    if (park) { for (let i = 0; i < 40; i++) m.trees.push([bx + 15 + rnd() * 80, by + 15 + rnd() * 80]); continue; }
    const n = 4;
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
      if (rnd() < .12) continue;
      const w = 90 / n - 3, d = 28, x0 = bx + 12 + i * (90 / n), y0 = by + 12 + j * 32;
      const fl = cat === 0 ? 2 + Math.floor(rnd() * 5) : cat === 1 ? 4 + Math.floor(rnd() * 14) : cat === 2 ? 2 + Math.floor(rnd() * 3) : 1 + Math.floor(rnd() * 2);
      m.buildings.push({ pts: rect(x0, y0, x0 + w, y0 + d), h: fl * 3.3, cat, est: false });
    }
    for (let i = 0; i < 6; i++) m.trees.push([bx + 8 + rnd() * 94, by + 8 + rnd() * 94]);
  }
  for (let t = -L; t < L; t += 14) m.trees.push([t, 112]);
  m.waterways.push({ pts: [[-L, 140], [-80, 180], [0, 160], [L, 190]], w: 6 });
  return m;
}

/* ---------- mặt trời ---------- */
function sunPos(ms, lat, lon) {
  const rad = Math.PI / 180, d = ms / 86400000 + 2440587.5 - 2451545.0;
  const g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
  const Ls = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * rad, e = 23.439 * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(Ls), Math.cos(Ls)), dec = Math.asin(Math.sin(e) * Math.sin(Ls));
  const H = (280.16 + 360.9856235 * d) * rad + lon * rad - ra, phi = lat * rad;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)) + Math.PI;
  return { alt: alt / rad, az: ((az / rad) % 360 + 360) % 360 };
}
function sunAt(dateStr, hour) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const ms = Date.UTC(y, mo - 1, d) + (hour - state.lon / 15) * 3600000; // giờ mặt trời trung bình
  return sunPos(ms, state.lat, state.lon);
}

/* ---------- gió (Open-Meteo, ERA5) ---------- */
async function loadWind() {
  const key = state.lat.toFixed(2) + ',' + state.lon.toFixed(2);
  if (state.windKey === key && state.wind) return;
  const end = new Date(Date.now() - 10 * 86400000), start = new Date(end.getTime() - 365 * 86400000);
  const f = d => d.toISOString().slice(0, 10);
  const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${state.lat}&longitude=${state.lon}&start_date=${f(start)}&end_date=${f(end)}&hourly=wind_speed_10m,wind_direction_10m&wind_speed_unit=ms&timezone=auto`;
  const r = await fetch(url); if (!r.ok) throw new Error('Open-Meteo HTTP ' + r.status);
  const j = await r.json(), sp = j.hourly.wind_speed_10m, dr = j.hourly.wind_direction_10m;
  const bins = [3, 6, 10, Infinity], tbl = Array.from({ length: 16 }, () => [0, 0, 0, 0]); let n = 0, calm = 0;
  for (let i = 0; i < sp.length; i++) {
    if (sp[i] == null || dr[i] == null) continue; n++;
    if (sp[i] < 0.5) { calm++; continue; }
    const k = Math.round(dr[i] / 22.5) % 16, b = bins.findIndex(x => sp[i] < x); tbl[k][b]++;
  }
  state.wind = { tbl, n, calm, range: [f(start), f(end)] }; state.windKey = key;
}

/* ---------- vẽ SVG ---------- */
const r1 = v => Math.round(v * 10) / 10;
const path = (pts, close = true) => 'M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + (close ? 'Z' : '');
const mix = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

function inView(pts, R) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  return !(x1 < -R || x0 > R || y1 < -R || y0 > R);
}

function layerWater(S, d, R) {
  let o = `<g fill="${S.water}" stroke="none">` + d.water.filter(p => inView(p, R)).map(p => `<path d="${path(p)}"/>`).join('') + '</g>';
  o += `<g fill="none" stroke="${S.water}" stroke-linecap="round" stroke-linejoin="round">` + d.waterways.map(w => `<path d="${path(w.pts, false)}" stroke-width="${w.w}"/>`).join('') + '</g>';
  return o;
}
function layerGreen(S, d, R, trees = true) {
  let o = `<g fill="${S.green}">` + d.greens.filter(p => inView(p, R)).map(p => `<path d="${path(p)}"/>`).join('') + '</g>';
  if (trees) o += `<g fill="${S.greenDk}" fill-opacity=".75">` + d.trees.filter(p => Math.abs(p[0]) < R && Math.abs(p[1]) < R).map(p => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="3.2"/>`).join('') + '</g>';
  return o;
}
function layerRoads(S, d, R, colored = false) {
  const rs = d.roads.filter(r => inView(r.pts, R)).sort((a, b) => b.cls - a.cls);
  const ord = [4, 3, 2, 1, 0];
  let o = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
  if (!colored) {
    for (const c of ord) { const g = rs.filter(r => r.cls === c); if (!g.length) continue;
      if (c === 3) o += `<g stroke="${S.roadLine}" stroke-width="1" stroke-dasharray="3 2">` + g.map(r => `<path d="${path(r.pts, false)}"/>`).join('') + '</g>';
      else o += `<g stroke="${S.roadLine}" stroke-width="${ROAD_W[c] + 2}">` + g.map(r => `<path d="${path(r.pts, false)}"/>`).join('') + '</g>';
    }
    for (const c of ord) { if (c === 3) continue; const g = rs.filter(r => r.cls === c); if (!g.length) continue;
      o += `<g stroke="${S.road}" stroke-width="${ROAD_W[c]}">` + g.map(r => `<path d="${path(r.pts, false)}"/>`).join('') + '</g>'; }
  } else {
    for (const c of ord) { const g = rs.filter(r => r.cls === c); if (!g.length) continue;
      o += `<g stroke="${S.roads[Math.min(c, 3)]}" stroke-width="${c === 3 ? 1.6 : ROAD_W[c] * (c === 4 ? 1 : 1.15)}"${c === 3 ? ' stroke-dasharray="4 2"' : ''}>` + g.map(r => `<path d="${path(r.pts, false)}"/>`).join('') + '</g>'; }
  }
  return o + '</g>';
}
function layerLanduse(S, d, R, op = .35) {
  return `<g fill-opacity="${op}">` + d.landuse.filter(l => inView(l.pts, R)).map(l => `<path d="${path(l.pts)}" fill="${S.cat[l.cat]}"/>`).join('') + '</g>';
}
function layerBuildings(S, d, R, fillFn, opts = {}) {
  const sw = opts.stroke ?? Math.max(R / 700, .4);
  return `<g stroke="${opts.line || S.bldLine}" stroke-width="${r1(sw * 10) / 10}" stroke-linejoin="round">` +
    d.buildings.filter(b => inView(b.pts, R)).map(b => `<path d="${path(b.pts)}" fill="${fillFn(b)}"/>`).join('') + '</g>';
}
function layerSite(S, R, u) {
  if (!state.siteOn) return '';
  const w = state.siteW / 2, h = state.siteD / 2, fl = S.siteLine || S.site;
  return `<g><path d="M${-w} ${-h}H${w}V${h}H${-w}Z" fill="${S.site}" fill-opacity="${S.siteLine ? 0 : .35}" stroke="${fl}" stroke-width="${r1(Math.max(R / 250, 1))}"/>` +
    `<circle r="${r1(R / 2.5)}" fill="none" stroke="${fl}" stroke-width="${r1(R / 900)}" stroke-dasharray="${r1(R / 60)} ${r1(R / 90)}" opacity=".7"/></g>`;
}
function layerRings(S, R, u) {
  let o = `<g fill="none" stroke="${S.ink}" stroke-width="${r1(R / 900)}" stroke-dasharray="${r1(R / 90)} ${r1(R / 90)}" opacity=".55" font-size="${r1(u * 2.6)}" fill="${S.ink}" font-family="inherit">`;
  for (const [m, lbl] of [[400, tr('5 phút đi bộ','5 min walk')], [800, tr('10 phút đi bộ','10 min walk')]]) if (m <= R * 1.05) o += `<circle r="${m}"/><text x="${r1(u)}" y="${-m - r1(u * .6)}" stroke="none" fill="${S.ink}">${lbl}</text>`;
  return o + '</g>';
}

/* tiêu đề, bắc, thước tỉ lệ, chú giải */
function frame(S, R, u, title, legend, extra = '') {
  const top = -R - 16 * u, W = 2 * R, bottomY = R + 4 * u;
  let o = `<text x="${-R}" y="${r1(top + 7 * u)}" font-size="${r1(5 * u)}" font-weight="700" fill="${S.ink}">${title}</text>`;
  o += `<text x="${-R}" y="${r1(top + 12 * u)}" font-size="${r1(2.8 * u)}" fill="${S.ink}" opacity=".7">${esc(pname())} · ${tr('bán kính','radius')} ${state.radius} m · ${state.lat.toFixed(5)}, ${state.lon.toFixed(5)}${extra}</text>`;
  // khung bản đồ
  o += `<rect x="${-R}" y="${-R}" width="${W}" height="${W}" fill="none" stroke="${S.ink}" stroke-width="${r1(u * .25)}"/>`;
  // bắc
  const nx = R - 6 * u, ny = -R + 12 * u;
  o += `<g transform="translate(${r1(nx)} ${r1(ny)})"><circle r="${r1(4.2 * u)}" fill="${S.bg}" fill-opacity=".85" stroke="${S.ink}" stroke-width="${r1(u * .2)}"/><path d="M0 ${r1(-3.5 * u)}L${r1(1.5 * u)} ${r1(1.8 * u)}L0 ${r1(.8 * u)}L${r1(-1.5 * u)} ${r1(1.8 * u)}Z" fill="${S.ink}"/><text y="${r1(-4.9 * u)}" font-size="${r1(2.8 * u)}" text-anchor="middle" font-weight="700" fill="${S.ink}">${tr('B', 'N')}</text></g>`;
  // thước
  const nice = [10, 20, 50, 100, 200, 500].find(v => v >= R / 4) || 500;
  const sy = R - 3 * u, sx = -R + 4 * u;
  o += `<g stroke="${S.ink}" stroke-width="${r1(u * .3)}" fill="${S.ink}" font-size="${r1(2.4 * u)}"><rect x="${r1(sx - u)}" y="${r1(sy - 5 * u)}" width="${r1(nice + 12 * u)}" height="${r1(7.5 * u)}" fill="${S.bg}" fill-opacity=".85" stroke="none"/><path d="M${sx} ${sy}H${sx + nice}M${sx} ${r1(sy - u)}V${sy}M${sx + nice} ${r1(sy - u)}V${sy}M${sx + nice / 2} ${r1(sy - .6 * u)}V${sy}" fill="none"/><text stroke="none" x="${sx}" y="${r1(sy - 1.8 * u)}">0</text><text stroke="none" x="${sx + nice}" y="${r1(sy - 1.8 * u)}" text-anchor="middle">${nice} m</text></g>`;
  // chú giải
  let lx = -R; const ly = bottomY + 5 * u;
  for (const [col, lbl, kind] of legend) {
    const sw = kind === 'line' ? `<rect x="${r1(lx)}" y="${r1(ly - 1.2 * u)}" width="${r1(5 * u)}" height="${r1(u * .8)}" fill="${col}"/>` :
      kind === 'dot' ? `<circle cx="${r1(lx + 1.6 * u)}" cy="${r1(ly - u * .4)}" r="${r1(1.4 * u)}" fill="${col}"/>` :
      `<rect x="${r1(lx)}" y="${r1(ly - 2 * u)}" width="${r1(3.2 * u)}" height="${r1(3.2 * u)}" fill="${col}" stroke="${S.ink}" stroke-width="${r1(u * .12)}"/>`;
    o += sw + `<text x="${r1(lx + (kind === 'line' ? 6 : 4.2) * u)}" y="${r1(ly + .6 * u)}" font-size="${r1(2.5 * u)}" fill="${S.ink}">${lbl}</text>`;
    lx += (lbl.length * 1.45 + 9) * u;
  }
  return o;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- các diagram ---------- */
const DIAGRAMS = {
  context: { name: 'Tổng quan khu vực', en: 'Area overview', draw(S, d, R, u) {
    return { svg: layerWater(S, d, R) + layerGreen(S, d, R) + layerRoads(S, d, R) + layerBuildings(S, d, R, () => S.bld) + layerRings(S, R, u) + layerSite(S, R, u),
      legend: [[S.bld, tr('Công trình','Buildings')], [S.green, tr('Cây xanh','Greenery')], [S.water, tr('Mặt nước','Water')], [S.site, tr('Khu đất','Plot')]] }; } },
  figure: { name: 'Đặc và rỗng', en: 'Solid and void', draw(S, d, R, u) {
    const fg = S.bg === '#ffffff' || S.bld === S.bg ? S.ink : S.bld;
    const fill = S.bldLine === S.bld ? S.bld : (S.bg === '#ffffff' || S.bld === S.bg ? S.ink : S.bldLine);
    return { svg: layerBuildings(S, d, R, () => fill, { line: fill }) + layerSite(S, R, u), legend: [[fill, tr('Đặc (công trình)','Solid (buildings)')], [S.bg, tr('Rỗng (khoảng trống)','Void (open space)')], [S.site, tr('Khu đất','Plot')]] }; } },
  roads: { name: 'Mạng lưới đường', en: 'Street network', draw(S, d, R, u) {
    return { svg: layerBuildings(S, d, R, () => S.muted, { line: S.muted, stroke: .1 }) + layerRoads(S, d, R, true) + layerSite(S, R, u),
      legend: [[S.roads[0], tr('Trục chính','Arterial'), 'line'], [S.roads[1], tr('Đường chính','Main street'), 'line'], [S.roads[2], tr('Đường khu vực','Local street'), 'line'], [S.roads[3], tr('Đường bộ / hẻm','Footpath / alley'), 'line'], [S.site, tr('Khu đất','Plot')]] }; } },
  green: { name: 'Mảng xanh', en: 'Green space', draw(S, d, R, u) {
    return { svg: layerBuildings(S, d, R, () => S.muted, { line: S.muted, stroke: .1 }) + layerRoads(S, d, R) + layerGreen(S, d, R, true) + layerSite(S, R, u),
      legend: [[S.green, tr('Thảm cỏ, công viên','Lawn, parks')], [S.greenDk, tr('Cây (tán ước tính)','Trees (est. canopy)'), 'dot'], [S.site, tr('Khu đất','Plot')]] }; } },
  water: { name: 'Sông hồ, kênh rạch', en: 'Water bodies', draw(S, d, R, u) {
    return { svg: layerBuildings(S, d, R, () => S.muted, { line: S.muted, stroke: .1 }) + layerRoads(S, d, R) + layerWater(S, d, R) + layerSite(S, R, u),
      legend: [[S.water, tr('Sông, hồ, kênh','River, lake, canal')], [S.site, tr('Khu đất','Plot')]] }; } },
  landuse: { name: 'Chức năng lân cận', en: 'Surrounding uses', draw(S, d, R, u) {
    return { svg: layerLanduse(S, d, R, .3) + layerRoads(S, d, R) + layerBuildings(S, d, R, b => S.cat[b.cat]) + layerSite(S, R, u),
      legend: catNames().map((n, i) => [S.cat[i], n]).concat([[S.site, tr('Khu đất','Plot')]]) }; } },
  heights: { name: 'Tầng cao lân cận', en: 'Neighbouring heights', draw(S, d, R, u) {
    const cl = h => mix(S.hLo, S.hHi, Math.min(1, Math.sqrt(h / 60)));
    return { svg: layerRoads(S, d, R) + layerBuildings(S, d, R, b => cl(b.h)) + layerSite(S, R, u),
      legend: [[cl(3), '≤ 3 m'], [cl(10), '10 m'], [cl(25), '25 m'], [cl(60), '≥ 60 m'], [S.site, tr('Khu đất','Plot')]], extra: tr(' · chiều cao thiếu số liệu = ' + state.floors + ' tầng', ' · missing heights = ' + state.floors + ' floors') }; } },
  sun: { name: 'Nắng và bóng', en: 'Sun and shadow', needsSun: true, draw(S, d, R, u) {
    const sp = sunAt(state.date, state.hour);
    let sh = '';
    if (sp.alt > 2) {
      const sa = (sp.az + 180) * Math.PI / 180, tn = Math.tan(sp.alt * Math.PI / 180);
      const parts = [];
      for (const b of d.buildings) {
        if (!inView(b.pts, R * 1.5)) continue;
        const L = Math.min(b.h / tn, R * .7), vx = Math.sin(sa) * L, vy = -Math.cos(sa) * L, p = b.pts;
        for (let i = 0; i < p.length - 1; i++) parts.push(`M${r1(p[i][0])} ${r1(p[i][1])}L${r1(p[i + 1][0])} ${r1(p[i + 1][1])}L${r1(p[i + 1][0] + vx)} ${r1(p[i + 1][1] + vy)}L${r1(p[i][0] + vx)} ${r1(p[i][1] + vy)}Z`);
        parts.push(path(p.map(q => [q[0] + vx, q[1] + vy])));
      }
      sh = `<g fill="${S.shadow}" fill-opacity=".38">${parts.map(x => `<path d="${x}"/>`).join('')}</g>`;
    }
    // quỹ đạo mặt trời
    const ro = R * .92; let arc = '', dots = '', cur = '';
    const proj = (alt, az) => { const rr = (90 - alt) / 90 * ro, a = az * Math.PI / 180; return [rr * Math.sin(a), -rr * Math.cos(a)]; };
    const pts = []; for (let h = 4; h <= 20; h += .25) { const q = sunAt(state.date, h); if (q.alt > 0) pts.push(proj(q.alt, q.az)); }
    if (pts.length > 1) arc = `<path d="${path(pts, false)}" fill="none" stroke="${S.site}" stroke-width="${r1(R / 400)}" stroke-dasharray="${r1(R / 70)} ${r1(R / 120)}"/>`;
    for (let h = 6; h <= 18; h++) { const q = sunAt(state.date, h); if (q.alt > 0) { const p = proj(q.alt, q.az); dots += `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(R / 190)}" fill="${S.site}"/><text x="${r1(p[0] + R / 90)}" y="${r1(p[1] - R / 90)}" font-size="${r1(2.3 * u)}" fill="${S.ink}">${h}h</text>`; } }
    if (sp.alt > 0) { const p = proj(sp.alt, sp.az); cur = `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(R / 55)}" fill="#ffc400" stroke="${S.ink}" stroke-width="${r1(R / 500)}"/>`; }
    const ring = `<circle r="${r1(ro)}" fill="none" stroke="${S.ink}" stroke-width="${r1(R / 1000)}" opacity=".4"/>`;
    return { svg: layerWater(S, d, R) + layerGreen(S, d, R, false) + layerRoads(S, d, R) + sh + layerBuildings(S, d, R, () => S.bld) + ring + arc + dots + cur + layerSite(S, R, u),
      legend: [[S.shadow, tr('Bóng đổ','Shadow'), 'sq'], [S.site, tr('Quỹ đạo mặt trời','Sun path'), 'line'], ['#ffc400', tr('Mặt trời hiện tại','Current sun'), 'dot']],
      extra: ` · ${state.date} ${fmtHour(state.hour)} (${tr('giờ mặt trời','solar time')}) · ${tr('cao','alt')} ${sp.alt.toFixed(0)}° · ${tr('phương vị','azimuth')} ${sp.az.toFixed(0)}°` }; } },
  wind: { name: 'Hoa gió', en: 'Wind rose', needsWind: true, draw(S, d, R, u) {
    let rose = '', extra = '';
    const W = state.wind;
    if (W) {
      const tot = W.n, cols = [mix(S.bg, S.site, .3), mix(S.bg, S.site, .55), mix(S.bg, S.site, .8), S.site];
      const maxF = Math.max(...W.tbl.map(r => r.reduce((a, b) => a + b, 0))) / tot, rmax = R * .72;
      for (let k = 0; k < 16; k++) {
        let acc = 0;
        for (let b = 0; b < 4; b++) {
          const f0 = acc / tot, f1 = (acc + W.tbl[k][b]) / tot; acc += W.tbl[k][b];
          if (f1 === f0) continue;
          const r0 = f0 / maxF * rmax, r2 = f1 / maxF * rmax, a0 = (k * 22.5 - 9) * Math.PI / 180, a1 = (k * 22.5 + 9) * Math.PI / 180;
          const P = (rr, a) => [rr * Math.sin(a), -rr * Math.cos(a)];
          const A = P(r0, a0), B = P(r2, a0), C = P(r2, a1), D = P(r0, a1);
          rose += `<path d="M${r1(A[0])} ${r1(A[1])}L${r1(B[0])} ${r1(B[1])}L${r1(C[0])} ${r1(C[1])}L${r1(D[0])} ${r1(D[1])}Z" fill="${cols[b]}" stroke="${S.ink}" stroke-width="${r1(R / 1200)}"/>`;
        }
      }
      let grid = ''; for (const f of [.25, .5, .75, 1]) grid += `<circle r="${r1(rmax * f)}" fill="none" stroke="${S.ink}" stroke-width="${r1(R / 1500)}" opacity=".3"/>`;
      grid += `<text x="${r1(R / 90)}" y="${r1(-rmax - R / 90)}" font-size="${r1(2.2 * u)}" fill="${S.ink}">${(maxF * 100).toFixed(0)}% ${tr('giờ / hướng','of hours / direction')}</text>`;
      const dirs = tr(['B', 'ĐB', 'Đ', 'ĐN', 'N', 'TN', 'T', 'TB'], ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
      dirs.forEach((n, i) => { const a = i * 45 * Math.PI / 180, rr = rmax + 5 * u; grid += `<text x="${r1(rr * Math.sin(a))}" y="${r1(-rr * Math.cos(a) + u)}" font-size="${r1(2.6 * u)}" text-anchor="middle" font-weight="700" fill="${S.ink}">${n}</text>`; });
      const best = W.tbl.map((r, i) => [r.reduce((a, b) => a + b, 0), i]).sort((a, b) => b[0] - a[0])[0][1];
      extra = ` · ${tr('hướng gió chủ đạo: từ','prevailing wind from')} ${dirs[Math.round(best * 22.5 / 45) % 8]} (${(best * 22.5).toFixed(0)}°) · ${W.range[0]} → ${W.range[1]}`;
      rose = `<g opacity=".92"><circle r="${r1(rmax + 9 * u)}" fill="${S.bg}" fill-opacity=".7"/>${grid}${rose}</g>`;
      return { svg: layerWater(S, d, R) + layerGreen(S, d, R, false) + layerRoads(S, d, R) + layerBuildings(S, d, R, () => S.bld) + rose + layerSite(S, R, u),
        legend: [[cols[0], '< 3 m/s'], [cols[1], '3–6 m/s'], [cols[2], '6–10 m/s'], [cols[3], '> 10 m/s'], [S.site, tr('Khu đất','Plot')]], extra };
    }
    return { svg: layerRoads(S, d, R) + layerBuildings(S, d, R, () => S.bld) + `<text y="0" font-size="${r1(4 * u)}" text-anchor="middle" fill="${S.ink}">${tr('Chưa có số liệu gió (cần kết nối Internet)','No wind data (internet connection required)')}</text>`, legend: [] };
  } },
  stack: { name: 'Chồng lớp', en: 'Layer stack', draw(S, d, R, u) {
    return { svg: layerLanduse(S, d, R, .22) + layerWater(S, d, R) + layerGreen(S, d, R) + layerRoads(S, d, R, true) + layerBuildings(S, d, R, b => mix(S.bg, S.cat[b.cat], .55), { stroke: .3 }) + layerRings(S, R, u) + layerSite(S, R, u),
      legend: [[S.roads[0], tr('Giao thông','Traffic'), 'line'], [S.green, tr('Cây xanh','Greenery')], [S.water, tr('Nước','Water')], [S.cat[0], tr('Công trình','Buildings')], [S.site, tr('Khu đất','Plot')]] }; } },
};
const fmtHour = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0');

function buildSVG(key) {
  const S = STYLES[state.style], d = state.data, R = state.radius, u = R / 100, D = DIAGRAMS[key];
  const out = D.draw(S, d, R, u);
  const vb = [-R, -R - 16 * u, 2 * R, 2 * R + 16 * u + 12 * u];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(r1).join(' ')}" width="1600" height="${Math.round(1600 * vb[3] / vb[2])}" font-family="system-ui,'Segoe UI',Roboto,Arial,sans-serif">` +
    `<defs><clipPath id="c"><rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}"/></clipPath></defs>` +
    `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${S.bg}"/>` +
    `<rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" fill="${S.land}"/>` +
    `<g clip-path="url(#c)">${out.svg}</g>` + frame(S, R, u, tr(D.name, D.en), out.legend, out.extra || '') + '</svg>';
}

/* ---------- UI ---------- */
function setStatus(t, err) { const e = $('#status'); e.textContent = t || ''; e.className = 'status' + (err ? ' err' : ''); }
function busy(on, t) { $('#busy').classList.toggle('hidden', !on); if (t) $('#busyTxt').textContent = t; }

let renderToken = 0;
async function render() {
  if (!state.data) return;
  $('#empty').classList.add('hidden');
  const D = DIAGRAMS[state.diagram], is3d = state.view === '3d';
  $('#canvas').classList.toggle('hidden', is3d); $('#canvas3d').classList.toggle('hidden', !is3d); $('#hint3d').classList.toggle('hidden', !is3d);
  $('#sunCtl').classList.toggle('hidden', !(D.needsSun || is3d));
  if (is3d) {
    if (!window.View3D) { busy(true, tr('Đang nạp three.js…','Loading three.js…')); await new Promise(r => window.addEventListener('view3d-ready', r, { once: true })); busy(false); }
    View3D.show($('#canvas3d'), ctx3d());
    const sp = sunAt(state.date, state.hour); $('#hourLbl').textContent = fmtHour(state.hour); $('#sunInfo').textContent = sunTxt(sp);
    return;
  }
  if (D.needsWind && !state.wind) {
    const tok = ++renderToken; busy(true, tr('Đang tải số liệu gió…','Loading wind data…'));
    try { await loadWind(); } catch (e) { setStatus(tr('Không tải được số liệu gió: ','Could not load wind data: ') + e.message, true); }
    busy(false); if (tok !== renderToken) return;
  }
  $('#canvas').innerHTML = buildSVG(state.diagram);
  if (D.needsSun) { const sp = sunAt(state.date, state.hour); $('#hourLbl').textContent = fmtHour(state.hour); $('#sunInfo').textContent = sunTxt(sp); }
}

const sunTxt = sp => tr(`Độ cao ${sp.alt.toFixed(1)}° · phương vị ${sp.az.toFixed(0)}° (từ Bắc, theo kim đồng hồ)`, `Altitude ${sp.alt.toFixed(1)}° · azimuth ${sp.az.toFixed(0)}° (clockwise from north)`);
function ctx3d() {
  const S = STYLES[state.style], m = state.diagram;
  const cl = h => mix(S.hLo, S.hHi, Math.min(1, Math.sqrt(h / 60)));
  const bldColor = m === 'heights' ? b => cl(b.h) : m === 'landuse' || m === 'stack' ? b => (m === 'stack' ? mix(S.bg, S.cat[b.cat], .55) : S.cat[b.cat]) : () => (S.bld === S.bg ? mix(S.bg, S.ink, .08) : S.bld);
  return { S, data: state.data, R: state.radius, mode: m, bldColor, mixLand: c => mix(S.bg, S.cat[c], .4), sun: sunAt(state.date, state.hour),
    siteOn: state.siteOn, siteW: state.siteW, siteD: state.siteD,
    key: [state.dataId, state.style, m, state.siteOn, state.siteW, state.siteD, state.radius].join('|') };
}

function buildLists() {
  $('#diagrams').innerHTML = Object.entries(DIAGRAMS).map(([k, v]) => `<button data-k="${k}" class="${k === state.diagram ? 'on' : ''}">${tr(v.name, v.en)}</button>`).join('');
  $('#styles').innerHTML = Object.entries(STYLES).map(([k, s]) => `<button class="sw ${k === state.style ? 'on' : ''}" data-k="${k}" title="${styleName(k)}"><i><s style="background:${s.bg}"></s><s style="background:${s.bld}"></s><s style="background:${s.green}"></s><s style="background:${s.site}"></s></i><span>${styleName(k)}</span></button>`).join('');
}

/* bản đồ chọn vị trí (Leaflet) */
let map, marker, circle;
function initMap() {
  map = L.map('pick').setView([state.lat, state.lon], 15);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
  marker = L.marker([state.lat, state.lon], { draggable: true }).addTo(map);
  circle = L.circle([state.lat, state.lon], { radius: state.radius, color: '#e8483a', weight: 1, fillOpacity: .06 }).addTo(map);
  map.on('click', e => setLoc(e.latlng.lat, e.latlng.lng, false));
  marker.on('dragend', () => { const p = marker.getLatLng(); setLoc(p.lat, p.lng, false); });
}
function setLoc(lat, lon, pan = true, name) {
  state.lat = +lat; state.lon = +lon; if (name) state.name = name;
  $('#lat').value = state.lat.toFixed(5); $('#lon').value = state.lon.toFixed(5);
  marker.setLatLng([lat, lon]); circle.setLatLng([lat, lon]).setRadius(state.radius);
  if (pan) map.setView([lat, lon], Math.max(map.getZoom(), 15));
}

function parseLocation(txt) {
  txt = txt.trim();
  let m = txt.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || txt.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/) || txt.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || txt.match(/^(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)$/);
  return m ? [parseFloat(m[1]), parseFloat(m[2])] : null;
}
async function search() {
  const q = $('#q').value.trim(); if (!q) return;
  const ll = parseLocation(q);
  if (ll) { setLoc(ll[0], ll[1]); state.name = '@site'; return setStatus(tr('Đã đặt vị trí từ toạ độ / link.','Location set from coordinates / link.')); }
  if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)/.test(q)) return setStatus(tr('Link rút gọn không đọc được. Hãy mở link rồi dán link dài hoặc toạ độ.','Short links cannot be read. Open the link and paste the long URL or coordinates.'), true);
  setStatus(tr('Đang tìm…','Searching…'));
  try {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(q), { headers: { 'Accept-Language': LANG.v } });
    const j = await r.json();
    if (!j.length) return setStatus(tr('Không tìm thấy địa chỉ.','Address not found.'), true);
    setLoc(+j[0].lat, +j[0].lon, true, j[0].display_name.split(',').slice(0, 3).join(','));
    setStatus(tr('Đã tìm thấy: ','Found: ') + j[0].display_name);
  } catch (e) { setStatus(tr('Lỗi tìm kiếm: ','Search error: ') + e.message, true); }
}

function readInputs() {
  state.lat = parseFloat($('#lat').value) || state.lat; state.lon = parseFloat($('#lon').value) || state.lon;
  state.radius = +$('#radius').value; state.floors = Math.max(1, +$('#floors').value || 3);
  state.siteOn = $('#siteOn').checked; state.siteW = +$('#siteW').value || 20; state.siteD = +$('#siteD').value || 30;
}

async function load(demo) {
  readInputs();
  setStatus(''); busy(true, demo ? tr('Đang dựng khu giả lập…','Building sample area…') : tr('Đang tải dữ liệu OpenStreetMap…','Loading OpenStreetMap data…'));
  try {
    if (demo) { state.dataId++; state.data = demoModel(state.radius, state.floors); state.name = '@demo'; state.lat = 21.0285; state.lon = 105.8542; setLoc(state.lat, state.lon); state.wind = null; }
    else {
      const osm = await fetchOSM(state.lat, state.lon, state.radius);
      state.dataId++; state.data = buildModel(osm, state.lat, state.lon, state.floors);
      const n = state.data.buildings.length;
      setStatus(tr(`Đã tải: ${n} công trình, ${state.data.roads.length} đoạn đường, ${state.data.trees.length} cây.` + (n === 0 ? ' Khu vực này gần như chưa có dữ liệu nhà trên OSM.' : ''), `Loaded: ${n} buildings, ${state.data.roads.length} road segments, ${state.data.trees.length} trees.` + (n === 0 ? ' This area has almost no building data on OSM.' : '')));
      state.wind = null;
    }
    await render();
  } catch (e) { setStatus(tr('Không tải được dữ liệu: ','Could not load data: ') + e.message + tr('. Thử lại sau ít phút hoặc giảm bán kính.','. Try again in a few minutes or reduce the radius.'), true); }
  busy(false);
}

/* xuất file */
function download(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
function toPng(svgText, w = 3200) {
  return new Promise((res, rej) => {
    const vb = svgText.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), h = Math.round(w * vb[3] / vb[2]);
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h); c.toBlob(res, 'image/png'); };
    img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
  });
}
const fname = k => `diathe-${k}-${state.style}`;
async function exportAll() {
  busy(true, tr('Đang xuất…','Exporting…'));
  const keep = state.diagram;
  try {
    if (!state.wind) { try { await loadWind(); } catch (e) { /* bỏ qua */ } }
    for (const k of Object.keys(DIAGRAMS)) { if (k === 'wind' && !state.wind) continue; download(fname(k) + '.png', await toPng(buildSVG(k))); await new Promise(r => setTimeout(r, 250)); }
  } finally { state.diagram = keep; busy(false); }
}


/* ---------- xuất DXF (ASCII R12, đơn vị mét, Bắc hướng lên trên trục Y) ---------- */
const DXF_LAYERS = [
  ['RANH_DAT', 1], ['NHA', 7], ['DUONG_TRUC_CHINH', 5], ['DUONG_CHINH', 4], ['DUONG_KHU_VUC', 3], ['DUONG_BO_HEM', 8], ['DUONG_DICH_VU', 9],
  ['NUOC', 4], ['KENH_RACH', 4], ['THAM_XANH', 3], ['CAY', 92], ['CHUC_NANG', 6], ['GHI_CHU', 2],
];
const DXF_EN = { RANH_DAT: 'PLOT', NHA: 'BUILDING', DUONG_TRUC_CHINH: 'ROAD_ARTERIAL', DUONG_CHINH: 'ROAD_MAIN', DUONG_KHU_VUC: 'ROAD_LOCAL', DUONG_BO_HEM: 'PATH_ALLEY', DUONG_DICH_VU: 'ROAD_SERVICE', NUOC: 'WATER', KENH_RACH: 'WATERWAY', THAM_XANH: 'GREEN', CAY: 'TREE', CHUC_NANG: 'LANDUSE', GHI_CHU: 'NOTES' };
const ly = n => (LANG.v === 'en' ? DXF_EN[n] : n);
function buildDXF() {
  const d = state.data, R = state.radius, out = [];
  const g = (c, v) => out.push(String(c), String(v));
  const num = v => (Math.round(v * 1000) / 1000).toString();
  const pl = (layer, pts, closed, thick) => {
    if (pts.length < 2) return;
    g(0, 'POLYLINE'); g(8, layer); g(66, 1); g(10, 0); g(20, 0); g(30, 0); if (thick) g(39, num(thick)); g(70, closed ? 1 : 0);
    for (const p of pts) { g(0, 'VERTEX'); g(8, layer); g(10, num(p[0])); g(20, num(-p[1])); g(30, 0); }
    g(0, 'SEQEND'); g(8, layer);
  };
  const ring = pts => { // bỏ điểm cuối trùng điểm đầu
    const a = pts[0], b = pts[pts.length - 1]; return a[0] === b[0] && a[1] === b[1] ? pts.slice(0, -1) : pts;
  };
  const near = pts => pts.some(p => Math.abs(p[0]) < R * 1.2 && Math.abs(p[1]) < R * 1.2);
  // header + bảng layer
  g(0, 'SECTION'); g(2, 'HEADER'); g(9, '$ACADVER'); g(1, 'AC1009'); g(9, '$INSBASE'); g(10, 0); g(20, 0); g(30, 0); g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'TABLES');
  g(0, 'TABLE'); g(2, 'LTYPE'); g(70, 1); g(0, 'LTYPE'); g(2, 'CONTINUOUS'); g(70, 0); g(3, 'Solid line'); g(72, 65); g(73, 0); g(40, 0); g(0, 'ENDTAB');
  g(0, 'TABLE'); g(2, 'LAYER'); g(70, DXF_LAYERS.length);
  for (const [n, c] of DXF_LAYERS) { g(0, 'LAYER'); g(2, ly(n)); g(70, 0); g(62, c); g(6, 'CONTINUOUS'); }
  g(0, 'ENDTAB'); g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'ENTITIES');
  for (const b of d.buildings) if (near(b.pts)) pl(ly('NHA'), ring(b.pts), true, b.h);
  const roadLayer = ['DUONG_TRUC_CHINH', 'DUONG_CHINH', 'DUONG_KHU_VUC', 'DUONG_BO_HEM', 'DUONG_DICH_VU'];
  for (const r of d.roads) if (near(r.pts)) pl(ly(roadLayer[r.cls]), r.pts, false);
  for (const w of d.water) if (near(w)) pl(ly('NUOC'), ring(w), true);
  for (const w of d.waterways) if (near(w.pts)) pl(ly('KENH_RACH'), w.pts, false);
  for (const p of d.greens) if (near(p)) pl(ly('THAM_XANH'), ring(p), true);
  for (const l of d.landuse) if (near(l.pts)) pl(ly('CHUC_NANG'), ring(l.pts), true);
  for (const t of d.trees) if (Math.abs(t[0]) < R * 1.2 && Math.abs(t[1]) < R * 1.2) { g(0, 'CIRCLE'); g(8, ly('CAY')); g(10, num(t[0])); g(20, num(-t[1])); g(30, 0); g(40, 3); }
  if (state.siteOn) { const w = state.siteW / 2, h = state.siteD / 2; pl(ly('RANH_DAT'), [[-w, -h], [w, -h], [w, h], [-w, h]], true); }
  // ghi chú
  const txt = (y, t) => { g(0, 'TEXT'); g(8, ly('GHI_CHU')); g(10, num(-R)); g(20, num(y)); g(30, 0); g(40, num(Math.max(R / 60, 2))); g(1, t); };
  txt(R + R / 20, `Dia The - ${pname().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')} - ${tr('ban kinh','radius')} ${state.radius} m`);
  txt(R + R / 10, tr(`Tam: ${state.lat.toFixed(6)}, ${state.lon.toFixed(6)} (goc 0,0) - don vi: met - Bac huong len +Y`, `Centre: ${state.lat.toFixed(6)}, ${state.lon.toFixed(6)} (origin 0,0) - units: metres - North is +Y`));
  g(0, 'ENDSEC'); g(0, 'EOF');
  return out.join('\r\n') + '\r\n';
}

function init() {
  applyStatic(); buildLists(); initMap();
  document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { LANG.v = b.dataset.l; localStorage.setItem('dt-lang', LANG.v); applyStatic(); buildLists(); setStatus(''); if (state.data) render(); });
  $('#lat').value = state.lat.toFixed(5); $('#lon').value = state.lon.toFixed(5);
  $('#date').value = state.date;
  $('#btnSearch').onclick = search; $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') search(); });
  $('#btnLoad').onclick = () => load(false); $('#btnDemo').onclick = () => load(true);
  $('#lat').onchange = $('#lon').onchange = () => { readInputs(); setLoc(state.lat, state.lon); };
  $('#radius').onchange = () => { readInputs(); circle.setRadius(state.radius); };
  for (const id of ['floors']) $('#' + id).onchange = () => { readInputs(); };
  for (const id of ['siteOn', 'siteW', 'siteD']) $('#' + id).onchange = () => { readInputs(); render(); };
  $('#diagrams').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.diagram = b.dataset.k; buildLists(); render(); };
  $('#styles').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.style = b.dataset.k; buildLists(); render(); };
  $('#date').onchange = e => { state.date = e.target.value; render(); };
  $('#hour').oninput = e => { state.hour = +e.target.value; render(); };
  document.querySelectorAll('[data-date]').forEach(b => b.onclick = () => { state.date = new Date().getFullYear() + '-' + b.dataset.date; $('#date').value = state.date; render(); });
  $('#btnSvg').onclick = () => state.data && download(fname(state.diagram) + '.svg', new Blob([buildSVG(state.diagram)], { type: 'image/svg+xml' }));
  $('#btnPng').onclick = async () => { if (!state.data) return; if (state.view === '3d' && window.View3D) download(`diathe-3d-${state.style}.png`, await View3D.png()); else download(fname(state.diagram) + '.png', await toPng(buildSVG(state.diagram))); };
  $('#btnGlb').onclick = async () => { if (!state.data) return; if (!window.View3D) return setStatus(tr('three.js chưa nạp xong, thử lại.','three.js is still loading, try again.'), true); busy(true, tr('Đang xuất GLB…','Exporting GLB…')); try { download(`diathe-3d-${state.style}.glb`, await View3D.glb(ctx3d())); } catch (e) { setStatus(tr('Lỗi xuất GLB: ','GLB export error: ') + e.message, true); } busy(false); };
  const setView = v => { state.view = v; $('#v2d').classList.toggle('on', v === '2d'); $('#v3d').classList.toggle('on', v === '3d'); if (v === '2d' && window.View3D) View3D.hide(); render(); };
  $('#v2d').onclick = () => setView('2d'); $('#v3d').onclick = () => setView('3d');
  $('#btnDxf').onclick = () => { if (!state.data) return; download('diathe-cad.dxf', new Blob([buildDXF()], { type: 'application/dxf' })); setStatus(tr('Đã xuất DXF: gốc (0,0) là tâm khu đất, đơn vị mét, nhà có thickness = chiều cao.','DXF exported: origin (0,0) is the plot centre, units are metres, buildings carry thickness = height.')); };
  $('#btnAll').onclick = () => state.data && exportAll();
  $('#hourLbl').textContent = fmtHour(state.hour);
}
init();
