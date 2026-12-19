# Địa Thế

Đọc thế đất trước khi vẽ: công cụ phân tích khu đất cho kiến trúc sư, chạy hoàn toàn trên trình duyệt (GitHub Pages, không cần server).

- Chọn vị trí: tìm địa chỉ, dán link Google Maps / toạ độ, hoặc click trên bản đồ.
- Vẽ ranh lô đất bằng polygon ngay trên bản đồ (nút "Vẽ ranh lô đất"): hiện diện tích, dùng cho mọi bản vẽ, 3D, giờ nắng trung bình của lô và layer PLOT trong DXF. Không vẽ thì dùng hình chữ nhật rộng x sâu.
- Dữ liệu: OpenStreetMap (Overpass API) cho nhà, đường, cây, nước, công năng; Open-Meteo (ERA5) cho gió.
- 13 loại bản vẽ: tổng quan, đặc và rỗng, mạng lưới đường, mảng xanh, sông hồ, chức năng lân cận, tầng cao, địa hình (đồng mức + tô độ cao + đổ bóng nổi), độ dốc (phân cấp % + chiều dốc xuống), số giờ nắng (tổng giờ nắng trực tiếp trong ngày có trừ bóng nhà), nắng và bóng (chọn ngày/giờ), hoa gió, chồng lớp.
- 3D có địa hình thật: mặt đất nhô theo cao độ, nhà, cây và khu đất đặt đúng cao độ, bóng đổ rơi lên sườn dốc, có thanh phóng đại độ cao; chọn bản vẽ "Địa hình" hoặc "Độ dốc" để tô màu mặt đất theo độ cao hoặc độ dốc.
- Số giờ nắng: một ngày, từng quý hoặc trung bình cả năm; cây (từ OSM) che 55% nắng mỗi cây.
- Cao độ lấy từ tile Terrarium (AWS Open Data; SRTM ~30 m). Với lô đất nhỏ nên dùng bản đo đạc riêng. Đường đồng mức được xuất kèm cao độ trong DXF.

- Xuất DXF (AutoCAD, R12 ASCII, đơn vị mét): chia layer NHA (có thickness = chiều cao), DUONG_*, NUOC, THAM_XANH, CAY, CHUC_NANG, RANH_DAT; gốc (0,0) là tâm khu đất, Bắc hướng +Y.
- Xem 3D (three.js): xoay/zoom bằng chuột, bóng đổ theo ngày giờ, tô màu theo diagram đang chọn; xuất PNG và GLB (mở được trong Blender, 3ds Max).
- Hai ngôn ngữ Việt / English (nút VI / EN ở đầu panel; áp dụng cho giao diện, bản vẽ xuất ra và tên layer DXF).
- "Thử với khu giả lập" chạy offline để thử giao diện.

Chạy thử: `python3 -m http.server` rồi mở http://localhost:8000 (xem 3D cần chạy qua http, không mở thẳng file). Leaflet và three.js nằm trong `vendor/`.
Chỉ dùng cho giai đoạn ý tưởng, không dùng để xin phép xây dựng.
