# 🎵 FuchsiaBeats - Dự án Luận văn Tốt nghiệp

Chào mừng bạn đến với **FuchsiaBeats**! Đây là dự án ứng dụng web nghe nhạc hoàn chỉnh bao gồm cả **Backend (Express/Node.js)** và **Frontend (Next.js/React)**.

Dưới đây là hướng dẫn chi tiết để thiết lập và chạy dự án ở môi trường local.

---

## 🛠️ Yêu cầu hệ thống (Prerequisites)

Trước khi bắt đầu, hãy đảm bảo máy tính của bạn đã cài đặt:
- **Node.js**: Phiên bản khuyến nghị `v20.x` hoặc `v22.x` (Đã được kiểm tra chạy tốt trên Node `v22.22.0`).
- **NPM** hoặc các package manager tương tự.

---

## 🚀 Hướng dẫn chạy Local nhanh

Dự án được chia làm 2 phần chính chạy song song:

### 1. Khởi chạy Backend (Port 8000)

Backend sử dụng Express và kết nối với MongoDB Atlas, Cloudflare R2, Stripe, SendGrid.

1. Di chuyển vào thư mục backend và cài đặt các thư viện:
   ```bash
   cd backend
   npm install
   ```
2. Đảm bảo bạn đã có tệp cấu hình môi trường `.env` nằm trong thư mục `backend/` với đầy đủ các biến:
   * `PORT=8000`
   * `MONGO_URI` (Link kết nối cơ sở dữ liệu MongoDB Atlas)
   * `CLOUDFLARE_*` và `R2_*` (Cấu hình Cloudflare R2 để lưu trữ nhạc và hình ảnh)
   * `STRIPE_*` (Cấu hình cổng thanh toán Stripe)
   * `SENDGRID_*` (Dịch vụ gửi Email xác nhận/thông báo)
3. Khởi chạy Backend ở chế độ phát triển:
   ```bash
   npm run dev
   ```
   *Backend sẽ chạy tại: [http://localhost:8000](http://localhost:8000)*

---

### 2. Khởi chạy Frontend (Port 3000)

Frontend được xây dựng bằng Next.js 15 sử dụng Turbopack.

1. Di chuyển vào thư mục frontend và cài đặt các thư viện:
   ```bash
   cd frontend
   npm install
   ```
2. Đảm bảo bạn đã có tệp cấu hình môi trường `.env.local` nằm trong thư mục `frontend/`:
   * `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` (Địa chỉ kết nối đến Backend)
   * `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (Đăng nhập Google)
   * `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (Thanh toán Stripe ở frontend)
   * `NEXT_PUBLIC_GEMINI_API_KEY` (Trợ lý AI hỗ trợ âm nhạc)
3. Khởi chạy Frontend:
   ```bash
   npm run dev
   ```
   *Frontend sẽ chạy tại: [http://localhost:3000](http://localhost:3000)*

---

## 📂 Cấu trúc thư mục chính

```text
FuchsiaBeats/
├── backend/          # REST API (Express, Node.js, MongoDB)
│   ├── bin/          # Điểm khởi chạy dự án (www)
│   ├── config/       # Cấu hình kết nối DB, Cloudflare R2, v.v.
│   ├── controllers/  # Xử lý logic các API endpoints
│   ├── models/       # Định nghĩa các Schema cơ sở dữ liệu
│   ├── routes/       # Định nghĩa định tuyến API
│   └── app.js        # File khởi tạo chính của Express
│
└── frontend/         # Giao diện người dùng (Next.js 15, React 19, Material-UI)
    ├── src/app/      # Cấu trúc App Router của Next.js
    ├── public/       # Thư mục chứa tài nguyên tĩnh
    └── utils/        # Các hàm tiện ích, cấu hình Axios
```
