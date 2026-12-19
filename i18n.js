'use strict';
/* Ngôn ngữ: vi / en. tr(vi, en) chọn chuỗi theo ngôn ngữ hiện tại; giao diện tĩnh dịch qua bảng EN bên dưới. */
const LANG = { v: (localStorage.getItem('dt-lang') || ((navigator.language || 'vi').slice(0, 2) === 'vi' ? 'vi' : 'en')) };
const tr = (vi, en) => (LANG.v === 'en' ? en : vi);

const EN = {
  'đọc thế đất trước khi vẽ': 'read the land before you draw',
  'Vị trí': 'Location', 'Loại bản vẽ': 'Drawing type', 'Màu và nét': 'Colour & line', 'Lưu ra file': 'Export',
  'Tìm': 'Search', 'Vĩ độ': 'Latitude', 'Kinh độ': 'Longitude', 'Bán kính': 'Radius', 'Số tầng mặc định': 'Default floors',
  'Đánh dấu lô đất': 'Show plot', 'Rộng (m)': 'Width (m)', 'Sâu (m)': 'Depth (m)',
  'Lấy dữ liệu quanh đây': 'Load nearby data', 'Thử với khu giả lập': 'Try a sample area',
  'Ngày': 'Date', 'Xuân phân': 'Spring eq.', 'Hạ chí': 'Summer sol.', 'Thu phân': 'Autumn eq.', 'Đông chí': 'Winter sol.',
  'Giờ mặt trời:': 'Solar time:', 'Vẽ ranh lô đất': 'Draw plot boundary', 'Hoàn tất': 'Finish', 'Hoàn tác': 'Undo', 'Xoá ranh': 'Clear', 'Phóng to / thu nhỏ bản đồ': 'Enlarge / shrink map', 'Khoảng thời gian': 'Period', 'Một ngày (ngày đã chọn)': 'One day (selected date)', 'Trung bình cả năm': 'Yearly average', 'Tháng 12–2': 'Dec–Feb', 'Tháng 3–5': 'Mar–May', 'Tháng 6–8': 'Jun–Aug', 'Tháng 9–11': 'Sep–Nov', 'Cây che nắng': 'Trees block sun', 'Phóng đại độ cao (3D):': 'Terrain exaggeration (3D):', 'Cả bộ (PNG)': 'All (PNG)', 'Mô hình 3D': '3D model',
  'Địa thế': 'Lay of the Land', 'Địa Thế': 'Lay of the Land', 'Vị trí của tôi': 'My location', 'Đất nằm ở đâu, nắng gió ra sao, hàng xóm cao thấp thế nào.': 'Where the plot sits, how sun and wind reach it, how tall the neighbours are.',
  'Chọn một điểm trên bản đồ rồi bấm ': 'Pick a point on the map and click ', ', hoặc bấm ': ', or click ', ' để xem trước.': ' for a preview.',
  'Kéo chuột để xoay · cuộn để zoom · chuột phải để di chuyển': 'Drag to orbit · scroll to zoom · right-drag to pan',
  'Gõ địa chỉ, hoặc dán toạ độ / link Google Maps': 'Type an address, or paste coordinates / a Google Maps link',
  'Bản vẽ CAD chia layer cho AutoCAD': 'Layered CAD drawing for AutoCAD',
  'Mô hình 3D cho Blender, 3ds Max, SketchUp (qua GLB)': '3D model for Blender, 3ds Max, SketchUp (via GLB)',
  'Dữ liệu bản đồ © OpenStreetMap contributors (ODbL). Khí hậu: Open-Meteo (ERA5).\n      Chiều cao nhà thiếu số liệu được ước tính theo số tầng mặc định. Chỉ dùng cho giai đoạn ý tưởng, không dùng để xin phép xây dựng.':
    'Map data © OpenStreetMap contributors (ODbL). Climate: Open-Meteo (ERA5). Building heights missing from the data are estimated from the default floor count. For concept stage only, not for building permits.',
  'Đang tải…': 'Loading…',
};
const SKIP = new Set(['SCRIPT', 'STYLE']);
const orig = new WeakMap();
function normKey(s) { return s.replace(/\s+/g, ' ').trim(); }
const ENN = Object.fromEntries(Object.entries(EN).map(([k, v]) => [normKey(k), v]));
function applyStatic() {
  document.documentElement.lang = LANG.v;
  document.title = tr('Địa Thế – đọc thế đất trước khi vẽ', 'Lay of the Land – read the land before you draw');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement.closest('#pick,#canvas,.leaflet-container') || SKIP.has(n.parentElement.tagName) || !n.nodeValue.trim()) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for (let n; (n = w.nextNode());) {
    if (!orig.has(n)) orig.set(n, n.nodeValue);
    const o = orig.get(n), key = normKey(o), lead = o.match(/^\s*/)[0], trail = o.match(/\s*$/)[0];
    n.nodeValue = LANG.v === 'en' && ENN[key] ? lead + ENN[key] + trail : o;
  }
  document.querySelectorAll('[placeholder],[title]').forEach(e => {
    for (const a of ['placeholder', 'title']) if (e.hasAttribute(a)) {
      if (!e.dataset['o' + a]) e.dataset['o' + a] = e.getAttribute(a);
      const o = e.dataset['o' + a]; e.setAttribute(a, LANG.v === 'en' && ENN[normKey(o)] ? ENN[normKey(o)] : o);
    }
  });
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === LANG.v));
}
