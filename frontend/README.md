# 💻 FuchsiaBeats - Frontend

Thành phần Frontend cho dự án **FuchsiaBeats**, được xây dựng bằng **Next.js 15 (React 19)**, sử dụng **Turbopack** cho tốc độ phát triển và biên dịch cực nhanh.

---

## 🛠️ Hướng dẫn cài đặt & Khởi chạy Local

### 1. Cài đặt các thư viện cần thiết
Đảm bảo bạn đang ở trong thư mục `frontend/`, chạy lệnh sau:
```bash
npm install
```

### 2. Thiết lập biến môi trường
Tạo file `.env.local` tại thư mục gốc của `/frontend` với các cấu hình kết nối:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

# Đăng nhập Google
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_JWT_SECRET=

# Cổng thanh toán Stripe
NEXT_PUBLIC_STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# Trợ lý AI Gemini
NEXT_PUBLIC_GEMINI_API_KEY=
```

### 3. Khởi chạy Giao diện ở môi trường Development
Khởi chạy dự án Next.js kết hợp Turbopack:
```bash
npm run dev
```
Truy cập giao diện tại: **`http://localhost:3000`**

### 4. Build sản phẩm hoàn chỉnh
```bash
npm run build
npm start
```

---

## 📁 Các Scripts khả dụng

Trong file `package.json`, bạn có các lệnh:
*   `npm run dev`: Khởi chạy development server với Turbopack (`next dev --turbopack`).
*   `npm run build`: Tạo bản build tối ưu hóa cho sản phẩm (`next build --turbopack`).
*   `npm run start`: Chạy bản build sản phẩm đã tạo (`next start`).
*   `npm run lint`: Chạy trình kiểm tra cú pháp và chất lượng mã nguồn ESLint (`eslint`).
