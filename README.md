# Địa Thế

Đọc thế đất trước khi vẽ: công cụ phân tích khu đất cho kiến trúc sư, chạy hoàn toàn trên trình duyệt (GitHub Pages, không cần server).

- Chọn vị trí: tìm địa chỉ, dán link Google Maps / toạ độ, hoặc click trên bản đồ.
- Dữ liệu: OpenStreetMap (Overpass API) cho nhà, đường, cây, nước, công năng; Open-Meteo (ERA5) cho gió.
- 10 loại bản vẽ: tổng quan, đặc và rỗng, mạng lưới đường, mảng xanh, sông hồ, chức năng lân cận, tầng cao, nắng và bóng (chọn ngày/giờ), hoa gió, chồng lớp.

- Xuất DXF (AutoCAD, R12 ASCII, đơn vị mét): chia layer NHA (có thickness = chiều cao), DUONG_*, NUOC, THAM_XANH, CAY, CHUC_NANG, RANH_DAT; gốc (0,0) là tâm khu đất, Bắc hướng +Y.
- Xem 3D (three.js): xoay/zoom bằng chuột, bóng đổ theo ngày giờ, tô màu theo diagram đang chọn; xuất PNG và GLB (mở được trong Blender, 3ds Max).
- Hai ngôn ngữ Việt / English (nút VI / EN ở đầu panel; áp dụng cho giao diện, bản vẽ xuất ra và tên layer DXF).
- "Thử với khu giả lập" chạy offline để thử giao diện.

Chạy thử: `python3 -m http.server` rồi mở http://localhost:8000 (xem 3D cần chạy qua http, không mở thẳng file). Leaflet và three.js nằm trong `vendor/`.
Chỉ dùng cho giai đoạn ý tưởng, không dùng để xin phép xây dựng.
