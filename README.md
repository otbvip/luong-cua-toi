# Lương của tôi – 勤怠管理 (PWA)

Web app chấm công và ước tính lương dành cho iPhone, chạy trên GitHub Pages và dùng được offline sau lần mở đầu tiên.

## Đăng lên GitHub Pages

1. Tạo repo công khai (Public) trên GitHub, ví dụ `luong-cua-toi`.
2. Giải nén ZIP này trên điện thoại hoặc máy tính. Upload **các file bên trong** thư mục giải nén vào **thư mục gốc repo** (không upload nguyên file ZIP): `index.html`, `app.js`, `engine.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `README.md` và thư mục `icons/`.
3. Trong repo mở **Settings → Pages → Build and deployment → Source → Deploy from a branch**. Chọn `main` và `/(root)`, rồi **Save**.
4. Khi GitHub Pages triển khai xong, mở `https://TEN-GITHUB.github.io/luong-cua-toi/` trên **Safari** iPhone → **Chia sẻ** → **Thêm vào Màn hình chính**.

Lưu ý: Tên URL theo tên repo thực tế. Nếu repo tên `TEN-GITHUB.github.io` thì URL khác.

## Riêng tư và dữ liệu

- Mã nguồn được đăng công khai khi dùng repo Public và mọi người có thể xem trang web.
- **Không upload** bảng chấm công, CSV/JSON sao lưu hoặc thông tin cá nhân lên repo.
- App lưu dữ liệu nhập của **mỗi người trên thiết bị đó** qua localStorage, không lưu chấm công trên GitHub. Đổi máy/xoá dữ liệu web/cài lại có thể mất dữ liệu.
- Hãy dùng mục xuất JSON để sao lưu định kỳ, giữ tệp ở nơi riêng tư.
- Đây là ước tính lương trước khấu trừ, không thay thế bảng lương chính thức; hệ thống giờ làm biến đổi hoặc phụ cấp đặc biệt cần kiểm tra riêng.

## IPA

GitHub Pages chỉ chạy app dạng web (PWA), **không** tạo ra file IPA; muốn IPA phải build và ký dự án iOS bằng Xcode trên macOS.
