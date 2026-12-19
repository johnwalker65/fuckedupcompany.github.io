# Site Diagram

Công cụ phân tích khu đất cho kiến trúc sư, chạy hoàn toàn trên trình duyệt (GitHub Pages, không cần server).

- Chọn vị trí: tìm địa chỉ, dán link Google Maps / toạ độ, hoặc click trên bản đồ.
- Dữ liệu: OpenStreetMap (Overpass API) cho nhà, đường, cây, nước, công năng; Open-Meteo (ERA5) cho gió.
- 9 diagram: bối cảnh, hình và nền, giao thông, cây xanh, mặt nước, công năng, chiều cao, nắng và bóng đổ (chọn ngày/giờ), gió, bóc lớp tổng hợp.
- 8 phong cách trình bày. Xuất SVG, PNG (hoặc toàn bộ PNG).
- Xem 3D (three.js): xoay/zoom bằng chuột, bóng đổ theo ngày giờ, tô màu theo diagram đang chọn; xuất PNG và GLB (mở được trong Blender, 3ds Max).
- "Khu đất mẫu" chạy offline để thử giao diện.

Chạy thử: `python3 -m http.server` rồi mở http://localhost:8000 (xem 3D cần chạy qua http, không mở thẳng file). Leaflet và three.js nằm trong `vendor/`.
Chỉ dùng cho giai đoạn ý tưởng, không dùng để xin phép xây dựng.
