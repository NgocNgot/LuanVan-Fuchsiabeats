# 🚀 FuchsiaBeats - Backend API

Thành phần Backend cho ứng dụng **FuchsiaBeats**, được xây dựng trên nền tảng **Express (Node.js)** và sử dụng **MongoDB** làm cơ sở dữ liệu chính.

---

## 🛠️ Hướng dẫn cài đặt & Khởi chạy Local

### 1. Cài đặt các thư viện cần thiết
Đảm bảo bạn đang ở trong thư mục `backend/`, chạy lệnh sau để tải các packages:
```bash
npm install
```

### 2. Thiết lập biến môi trường
Tạo file `.env` tại thư mục gốc của `/backend` với các nội dung sau:
```env
PORT=8000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database_name>

# Cấu hình lưu trữ Cloudflare R2
CLOUDFLARE_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
CLOUDFLARE_BUCKET_PUBLIC_ID=

# Đăng nhập Google & JWT
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
JWT_SECRET=

# Cổng thanh toán Stripe
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=

# Dịch vụ gửi email SendGrid
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=
```

### 3. Chạy Server ở môi trường Development
Để chạy server với tính năng tự động reload khi thay đổi code (sử dụng `nodemon`):
```bash
npm run dev
```
Server của bạn sẽ lắng nghe tại: **`http://localhost:8000`**

### 4. Chạy Server ở môi trường Production
```bash
npm start
```

---

## 📁 Các Scripts khả dụng

Trong file `package.json`, bạn có các script hỗ trợ sau:
*   `npm run dev`: Chạy server ở chế độ phát triển thông qua `nodemon`.
*   `npm start`: Chạy server chính thức thông qua `node ./bin/www`.
