# Địa Thế

Đọc thế đất trước khi vẽ: công cụ phân tích khu đất cho kiến trúc sư, chạy hoàn toàn trên trình duyệt (GitHub Pages, không cần server).

- Chọn vị trí: tìm địa chỉ, dán link Google Maps / toạ độ, hoặc click trên bản đồ.
- Dữ liệu: OpenStreetMap (Overpass API) cho nhà, đường, cây, nước, công năng; Open-Meteo (ERA5) cho gió.
- 10 loại bản vẽ: tổng quan, đặc và rỗng, mạng lưới đường, mảng xanh, sông hồ, chức năng lân cận, tầng cao, nắng và bóng (chọn ngày/giờ), hoa gió, chồng lớp.

- Xem 3D (three.js): xoay/zoom bằng chuột, bóng đổ theo ngày giờ, tô màu theo diagram đang chọn; xuất PNG và GLB (mở được trong Blender, 3ds Max).
- "Thử với khu giả lập" chạy offline để thử giao diện.

Chạy thử: `python3 -m http.server` rồi mở http://localhost:8000 (xem 3D cần chạy qua http, không mở thẳng file). Leaflet và three.js nằm trong `vendor/`.
Chỉ dùng cho giai đoạn ý tưởng, không dùng để xin phép xây dựng.
