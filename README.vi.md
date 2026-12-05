# BookStore — Web bán sách

Tính năng đã hoàn thành: **đăng ký, đăng nhập (email + Google), thông tin cá nhân, đổi mật khẩu**.
Phân quyền 2 vai trò: `user` và `admin`. Bảo mật bằng **JWT**.

- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Backend:** Node + Express + TypeScript + MongoDB (Mongoose)

## Cấu trúc
```
BookManager/
├── client/   # React frontend
└── server/   # Express + MongoDB backend
```

## Yêu cầu
- Node.js 18+
- MongoDB đang chạy (local `mongodb://127.0.0.1:27017` hoặc MongoDB Atlas)

## 1. Chạy Backend
```bash
cd server
npm install            # đã cài sẵn
cp .env.example .env    # (đã có .env mẫu) — chỉnh JWT_SECRET, MONGO_URI nếu cần
npm run seed            # tạo tài khoản admin đầu tiên
npm run dev             # chạy tại http://localhost:5000
```

Tài khoản admin mặc định (đổi trong `.env`):
- Email: `admin@bookmanager.com`
- Mật khẩu: `Admin@123`

## 2. Chạy Frontend
```bash
cd client
npm install
npm run dev             # chạy tại http://localhost:5173
```

Mở http://localhost:5173

## 3. Bật đăng nhập Google (tùy chọn)
1. Vào [Google Cloud Console](https://console.cloud.google.com/) → tạo **OAuth 2.0 Client ID** (Web).
2. Thêm `http://localhost:5173` vào **Authorized JavaScript origins**.
3. Dán Client ID vào:
   - `server/.env` → `GOOGLE_CLIENT_ID=...`
   - `client/.env` → `VITE_GOOGLE_CLIENT_ID=...`
4. Khởi động lại cả hai. Nút "Đăng nhập với Google" sẽ tự hiển thị.

## API (auth)
| Method | Route | Mô tả |
|---|---|---|
| POST | `/api/auth/register` | Đăng ký |
| POST | `/api/auth/login` | Đăng nhập |
| POST | `/api/auth/google` | Đăng nhập Google |
| GET | `/api/auth/me` | Thông tin cá nhân (cần token) |
| PUT | `/api/auth/profile` | Cập nhật tên/avatar (cần token) |
| PUT | `/api/auth/change-password` | Đổi mật khẩu (cần token) |

## Tính năng thương mại (đã hoàn thành)
- **Sách:** danh sách + tìm kiếm + lọc thể loại + sắp xếp + phân trang, trang chi tiết sách
- **Giỏ hàng:** thêm / cập nhật số lượng / xóa / tính tiền
- **Đặt hàng:** điền tên/SĐT/địa chỉ, áp mã giảm giá, chọn thanh toán
- **Thanh toán:** COD (chạy ngay) + MoMo/VNPay (chế độ giả lập test; điền key thật để bật cổng VNPay sandbox)
- **Đơn hàng:** lịch sử + theo dõi trạng thái (kiểu Shopee), hủy đơn, thanh toán lại
- **Đánh giá:** chỉ đánh giá được sách trong đơn đã giao
- **Yêu thích:** thêm/bỏ, trang danh sách yêu thích
- **Admin:** thống kê doanh thu + biểu đồ + top bán chạy, quản lý sách / thể loại / đơn hàng / khách hàng / đánh giá / mã giảm giá

## Seed dữ liệu
```bash
cd server
npm run seed          # tao admin
npm run seed:books    # crawl ~100 sach that tu Open Library + dong bo the loai
npm run seed:coupons  # tao ma giam gia mau (WELCOME10, SALE50K, FREESHIP, VIP20)
```

## Bật cổng thanh toán VNPay thật (tùy chọn)
Mặc định MoMo/VNPay chạy ở **chế độ giả lập** (trang test xác nhận thanh toán). Để dùng VNPay sandbox thật:
1. Đăng ký merchant tại https://sandbox.vnpayment.vn → lấy `vnp_TmnCode` và `Hash Secret`.
2. Điền vào `server/.env`: `VNP_TMN_CODE=...`, `VNP_HASH_SECRET=...`.
3. Khởi động lại server. Đơn VNPay sẽ chuyển sang cổng sandbox thật.

> Tài khoản admin mẫu để vào trang Quản trị: `admin@bookmanager.com` / `Admin@123`
