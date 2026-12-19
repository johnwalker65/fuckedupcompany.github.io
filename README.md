# Site Diagram

Công cụ phân tích khu đất cho kiến trúc sư, chạy hoàn toàn trên trình duyệt (GitHub Pages, không cần server).

- Chọn vị trí: tìm địa chỉ, dán link Google Maps / toạ độ, hoặc click trên bản đồ.
- Dữ liệu: OpenStreetMap (Overpass API) cho nhà, đường, cây, nước, công năng; Open-Meteo (ERA5) cho gió.
- 9 diagram: bối cảnh, hình và nền, giao thông, cây xanh, mặt nước, công năng, chiều cao, nắng và bóng đổ (chọn ngày/giờ), gió, bóc lớp tổng hợp.
- 8 phong cách trình bày. Xuất SVG, PNG (hoặc toàn bộ PNG).
- "Khu đất mẫu" chạy offline để thử giao diện.

Chạy thử: mở `index.html` hoặc `python3 -m http.server`. Thư viện bản đồ Leaflet nằm trong `vendor/`.
Chỉ dùng cho giai đoạn ý tưởng, không dùng để xin phép xây dựng.
