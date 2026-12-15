# Dino-Cia
PWA học tiếng Đức và đếm số 1–10 qua ba trò khủng long.
GitHub → Settings → Pages → Deploy from a branch.
Chọn `main` và `/ (root)`, rồi Save.
Mở https://vanvietit-star.github.io/Dino-Cia/ bằng Safari trên iPad.
Chia sẻ → Zum Home-Bildschirm; mở một lần khi có mạng rồi thử offline.
## Cập nhật
Mỗi lần sửa phải tăng đồng thời APP_VERSION trong index.html và CACHE trong sw.js. Phiên bản hiện tại: v1.8.1.

Kiểm thử: node tests/regression.cjs (không cần dependency).

Dino World: 24 mẫu album, 6 nhân vật, 4 bối cảnh; giữ nguyên dữ liệu dinocia.v1.

Dino-Paare: ghép cặp hình giống nhau, 2–4 cặp, mọi hình lật ngửa; mức tăng trong phiên chơi, không thay đổi dữ liệu album.
