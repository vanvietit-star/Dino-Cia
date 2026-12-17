# Dino-Cia — v1.9.0 Stable
PWA cá nhân học nghe tiếng Đức và đếm 1–10 qua bốn trò khủng long.
Phát hành từ bản dev.2 đã kiểm tra CI. Rollback source: nhánh `rollback/v1.8.1`.

## Trải nghiệm mới
- Nở trứng: vector phẳng pastel, đếm và nở Dino; sửa kích thước một Dino.
- Cho ăn: bộ hình đất sét; nghe tên món ăn, đếm bằng chấm.
- Bong bóng: Dino màu nước, mặc định chơi tự do 1–5, ít bóng và chậm hơn; giữ các bóng khi xoay màn hình.
- Dino-Paare: thẻ kiểu sticker viền đậm, ghép đúng biến mất ngay, mặc định 2–3 cặp.
- Chạm nhiều ngón: chỉ nhận pointer chính; đếm ở Egg/Feed cách nhau ít nhất 450 ms, chạm nhanh vẫn có bounce.
- Hình mới là sprite atlas WebP nội bộ (offline), không tải tài nguyên ngoài.

## Góc phụ huynh
Giữ nhãn phiên bản 3 giây: chọn 1–3 / 1–5 / 1–10, bật/tắt giọng đọc, chỉnh âm lượng, bật/tắt tìm số.
Thay đổi độ khó bắt đầu lại các lượt đang chơi; dữ liệu album và thống kê được giữ.
Cài đặt nằm riêng tại `dinocia.settings.v1`, không thay đổi schema `dinocia.v1`.
Trong góc phụ huynh có mã JSON để sao lưu/khôi phục; nhập và reset yêu cầu xác nhận.
Dùng cùng biểu tượng Home Screen khi chơi; không dựa vào việc Safari và Home Screen luôn chia sẻ kho lưu trữ.

## Kiểm thử
```sh
node tests/regression.cjs
node tests/sw.cjs
```
Kiểm tra trình duyệt bổ sung (nếu có Playwright và Chromium):
```sh
CHROMIUM_PATH=/usr/bin/chromium node tests/browser.cjs
```
Cần nghiệm thu iPad thật: âm thanh và giọng Đức, đa điểm, hình dọc/ngang,
ghép cặp, giữ thiết lập, sao lưu/khôi phục, và mở app offline từ Home Screen.
Bộ test mô phỏng không thay thế nghiệm thu này.

## Phát hành
Trang production dùng GitHub Pages từ `main`; nhánh dev không được dùng để deploy production.
Mỗi lần sửa tài nguyên đã cache phải tăng đồng thời APP_VERSION trong index.html và CACHE trong sw.js.
