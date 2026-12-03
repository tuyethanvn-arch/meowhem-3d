# MEOWHEM 3D · Pate Rush

Game arcade ba làn trên trình duyệt. Hứng cá để tăng điểm và combo, nhặt hộp pate, né thùng gỗ. Ba lần va chạm kết thúc ván. Bàn phím dùng ←/→ hoặc A/D. Trên màn hình cảm ứng, vuốt trong đường đua hoặc chạm hai nút mũi tên.

Tủ mèo có 20 biến thể 3D cách điệu dùng chung bộ khung nhẹ. Một số mèo mở bằng kỷ lục, các mèo sau cần thêm pate kiếm khi chơi. Điểm, pate và lựa chọn mèo lưu theo trình duyệt qua localStorage. Bản MVP không có tài khoản, gacha, thanh toán hay quảng cáo.

## Chạy và kiểm tra

Yêu cầu Node.js 24 và trình duyệt hỗ trợ WebGL 2.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

## Netlify

Nhập repo vào Netlify, chọn nhánh main. Cấu hình trong netlify.toml đặt Node 24, lệnh build là npm run build và thư mục xuất bản là dist. Không cần biến môi trường hay máy chủ riêng.
