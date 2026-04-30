# 📝 Note Web - Ứng dụng Quản lý Ghi chú

## Thông tin sinh viên

| Thông tin | Chi tiết |
|-----------|----------|
| **Họ tên** | *(Điền tên của bạn)* |
| **MSSV** | *(Điền MSSV)* |
| **Lớp** | *(Điền lớp)* |
| **Môn học** | Lập trình Web |

---

## 📋 Mô tả dự án

**Note Web** là ứng dụng quản lý ghi chú trực tuyến được xây dựng theo mô hình **MVC** (Model - View - Controller).

### Công nghệ sử dụng

| Thành phần | Công nghệ |
|------------|-----------|
| Back-end | Node.js, Express.js |
| Front-end | EJS, Tailwind CSS v4, JavaScript |
| Cơ sở dữ liệu | MySQL 8.0 |
| Containerization | Docker, Docker Compose |
| Kiến trúc | MVC (Model-View-Controller) |

### Tính năng chính

- ✅ Đăng ký / Đăng nhập / Đăng xuất
- ✅ Kích hoạt tài khoản qua mã OTP (hiển thị trên màn hình)
- ✅ Quên mật khẩu / Đặt lại mật khẩu
- ✅ Tạo, sửa, xóa ghi chú
- ✅ Tự động lưu ghi chú (auto-save 1 giây)
- ✅ Ghim ghi chú lên đầu
- ✅ Đính kèm hình ảnh vào ghi chú
- ✅ Bảo mật ghi chú bằng mật khẩu riêng
- ✅ Quản lý nhãn (tạo, sửa, xóa nhãn)
- ✅ Gắn nhãn cho ghi chú & lọc theo nhãn
- ✅ Tìm kiếm ghi chú
- ✅ Chế độ xem lưới / danh sách
- ✅ Tùy chỉnh: Giao diện sáng/tối, cỡ chữ, màu ghi chú
- ✅ Quản lý hồ sơ cá nhân & đổi mật khẩu
- ✅ PWA (Progressive Web App)
- ✅ Giao diện responsive (hỗ trợ mobile)
- ✅ Ngôn ngữ tiếng Việt

---

## 🚀 Hướng dẫn cài đặt và chạy dự án

### Yêu cầu hệ thống

> **Chỉ cần cài Docker Desktop**, không cần cài Node.js hay MySQL.

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (bao gồm Docker Engine + Docker Compose)
  - Windows: Tải và cài từ link trên
  - Yêu cầu: Windows 10/11 64-bit, bật WSL 2

### Bước 1: Giải nén dự án

Giải nén file nộp bài vào một thư mục bất kỳ, ví dụ:

```
D:\FinalProject\
```

### Bước 2: Mở Docker Desktop

Đảm bảo **Docker Desktop đang chạy** (biểu tượng Docker ở thanh taskbar hiện màu xanh).

### Bước 3: Mở Terminal

Mở **Command Prompt** hoặc **PowerShell** và di chuyển đến thư mục dự án:

```bash
cd D:\FinalProject
```

### Bước 4: Chạy dự án

```bash
docker-compose up --build
```

> ⏳ **Lần chạy đầu tiên** sẽ mất khoảng **2-5 phút** để:
> 1. Tải Docker images (Node.js, MySQL)
> 2. Cài đặt dependencies
> 3. Build Tailwind CSS
> 4. Khởi tạo cơ sở dữ liệu

### Bước 5: Truy cập ứng dụng

Khi thấy dòng log sau trong terminal:

```
noteweb-app  | ✅ Database connected successfully
noteweb-app  | ✅ Database tables verified
noteweb-app  | 🚀 NoteKeep server running at http://localhost:3000
```

➡️ Mở trình duyệt và truy cập: **http://localhost:3000**

### Bước 6: Sử dụng ứng dụng

1. **Đăng ký tài khoản mới** tại trang đăng ký
2. **Kích hoạt tài khoản**: Sau khi đăng ký, hệ thống sẽ hiển thị mã kích hoạt trên màn hình (không gửi email thật). Nhấn vào link kích hoạt để hoàn tất.
3. **Đăng nhập** và bắt đầu sử dụng

---

## 🛑 Dừng dự án

Nhấn `Ctrl + C` trong terminal, sau đó chạy:

```bash
docker-compose down
```

### Chạy lại sau khi đã dừng

```bash
docker-compose up
```

> Không cần thêm `--build` vì đã build rồi. Dữ liệu vẫn được giữ nguyên.

### Xóa toàn bộ dữ liệu và bắt đầu lại từ đầu

```bash
docker-compose down -v
docker-compose up --build
```

---

## 📁 Cấu trúc dự án

```
FinalProject/
│
├── config/                  # Cấu hình database
│   └── database.js
│
├── controllers/             # Controllers (xử lý logic)
│   ├── authController.js    # Xác thực (đăng nhập, đăng ký, quên MK)
│   ├── noteController.js    # Quản lý ghi chú (CRUD, auto-save, ảnh, nhãn)
│   ├── labelController.js   # Quản lý nhãn
│   ├── profileController.js # Quản lý hồ sơ
│   └── preferenceController.js # Tùy chỉnh giao diện
│
├── middleware/              # Middleware
│   ├── auth.js              # Xác thực session & tải user
│   └── upload.js            # Upload file (Multer)
│
├── models/                  # Models (tương tác database)
│   ├── User.js              # Model người dùng
│   ├── Note.js              # Model ghi chú
│   └── Label.js             # Model nhãn
│
├── public/                  # Static files
│   ├── css/
│   │   ├── input.css        # Tailwind CSS v4 source
│   │   └── output.css       # CSS đã compile
│   ├── js/
│   │   ├── app.js           # Toast notification, Service Worker
│   │   ├── noteActions.js   # Ghim, xóa, tìm kiếm ghi chú
│   │   └── noteEditor.js    # Auto-save, upload ảnh, nhãn, mật khẩu
│   ├── uploads/             # Thư mục lưu ảnh upload
│   ├── sw.js                # Service Worker (PWA)
│   └── manifest.json        # Web App Manifest (PWA)
│
├── routes/                  # Routes
│   ├── authRoutes.js
│   ├── noteRoutes.js
│   ├── labelRoutes.js
│   ├── profileRoutes.js
│   └── preferenceRoutes.js
│
├── views/                   # Views (EJS templates)
│   ├── layouts/
│   │   └── main.ejs         # Layout chính (sidebar, navigation)
│   ├── auth/                # Trang đăng nhập, đăng ký, quên MK
│   ├── notes/               # Trang ghi chú, editor
│   ├── profile/             # Trang hồ sơ
│   └── preferences/         # Trang tùy chỉnh
│
├── database/
│   └── schema.sql           # Schema SQL (tham khảo)
│
├── server.js                # Entry point
├── package.json             # Dependencies
├── Dockerfile               # Docker image config
├── docker-compose.yml       # Docker Compose config
├── .dockerignore            # Files loại trừ khỏi Docker
└── README.md                # File này
```

---

## 🗄️ Cơ sở dữ liệu

Database tự động được tạo khi chạy Docker. Cấu trúc gồm 5 bảng:

| Bảng | Mô tả |
|------|-------|
| `users` | Thông tin người dùng, mật khẩu (bcrypt), preferences (JSON) |
| `notes` | Ghi chú: tiêu đề, nội dung, ghim, mật khẩu bảo vệ |
| `note_images` | Hình ảnh đính kèm trong ghi chú |
| `labels` | Nhãn do người dùng tạo |
| `note_labels` | Bảng liên kết nhiều-nhiều giữa notes và labels |

---

## 🐳 Luồng hoạt động Docker (Chi tiết)

### Tổng quan kiến trúc Docker

Khi chạy `docker-compose up --build`, Docker sẽ tạo ra **2 container** riêng biệt chạy trong cùng một **mạng ảo nội bộ** (Docker network):

```
┌─────────────────────────────────────────────────────────────────┐
│                    Docker Engine (máy host)                      │
│                                                                 │
│   ┌──────────────────────┐     ┌──────────────────────┐        │
│   │  noteweb-app         │     │  noteweb-db           │        │
│   │  (Node.js 20 Alpine) │     │  (MySQL 8.0)          │        │
│   │                      │     │                       │        │
│   │  - Express server    │────▶│  - Database: note_app │        │
│   │  - EJS templates     │ TCP │  - Port: 3306         │        │
│   │  - Static files      │3306 │  - User: root         │        │
│   │  - Port: 3000        │     │  - Pass: 123456       │        │
│   └──────────┬───────────┘     └───────────┬───────────┘        │
│              │                             │                    │
│         Port 3000                     Port 3307                 │
│              │                             │                    │
├──────────────┼─────────────────────────────┼────────────────────┤
│              ▼                             ▼                    │
│     http://localhost:3000        localhost:3307 (MySQL client)   │
│     (Trình duyệt)               (Tùy chọn, để debug)           │
└─────────────────────────────────────────────────────────────────┘
```

---

### Luồng 1: Build Docker Image (Dockerfile - Multi-stage Build)

Dockerfile sử dụng kỹ thuật **multi-stage build** gồm 2 giai đoạn để tối ưu kích thước image:

```
╔══════════════════════════════════════════════════════════════════╗
║  STAGE 1: Builder (tạm thời, bị xóa sau khi build xong)        ║
║                                                                  ║
║  Base image: node:20-alpine                                      ║
║                                                                  ║
║  1. COPY package*.json ./                                        ║
║     → Copy file khai báo dependencies                            ║
║                                                                  ║
║  2. RUN npm ci                                                   ║
║     → Cài TẤT CẢ dependencies (gồm devDependencies              ║
║       như @tailwindcss/cli cần để build CSS)                     ║
║                                                                  ║
║  3. COPY . .                                                     ║
║     → Copy toàn bộ source code vào container                    ║
║                                                                  ║
║  4. RUN npx @tailwindcss/cli -i input.css -o output.css          ║
║     → Biên dịch Tailwind CSS thành file CSS thuần                ║
║     → Tạo ra file: /app/public/css/output.css                   ║
║                                                                  ║
╠══════════════════════════════════════════════════════════════════╣
║  STAGE 2: Production (image cuối cùng để chạy)                  ║
║                                                                  ║
║  Base image: node:20-alpine                                      ║
║                                                                  ║
║  1. COPY package*.json ./                                        ║
║                                                                  ║
║  2. RUN npm ci --omit=dev                                        ║
║     → Chỉ cài dependencies PRODUCTION                            ║
║     → KHÔNG cài tailwindcss, nodemon (tiết kiệm ~100MB)         ║
║                                                                  ║
║  3. COPY . .                                                     ║
║     → Copy source code                                           ║
║                                                                  ║
║  4. COPY --from=builder /app/public/css/output.css               ║
║     → Lấy file CSS đã build từ Stage 1                           ║
║                                                                  ║
║  5. CMD ["node", "server.js"]                                    ║
║     → Khởi chạy ứng dụng                                        ║
╚══════════════════════════════════════════════════════════════════╝

Kết quả: Image production nhỏ gọn, chỉ chứa code + dependencies cần thiết.
```

**Tại sao dùng multi-stage build?**
- Stage 1 cần `@tailwindcss/cli` (~80MB) để build CSS, nhưng khi chạy app thì không cần nữa
- Stage 2 chỉ lấy file `output.css` đã build, bỏ đi toàn bộ devDependencies
- Giảm kích thước image từ ~400MB xuống còn ~200MB

---

### Luồng 2: Khởi động hệ thống (docker-compose up)

```
Bước 1: Docker Compose đọc file docker-compose.yml
         │
         ▼
Bước 2: Tạo Docker Network (mạng ảo nội bộ)
         │  → Cho phép 2 container giao tiếp với nhau
         │  → App kết nối MySQL qua hostname "db" (không dùng localhost)
         │
         ▼
Bước 3: Khởi động container "db" (MySQL)
         │  → Pull image mysql:8.0 (lần đầu)
         │  → Tạo database "note_app" tự động
         │  → Set charset utf8mb4 cho hỗ trợ tiếng Việt
         │  → Mount volume "mysql_data" để lưu dữ liệu
         │
         ▼
Bước 4: Health Check (kiểm tra MySQL đã sẵn sàng)
         │  → Mỗi 10 giây, Docker chạy lệnh: mysqladmin ping
         │  → Nếu MySQL trả lời → healthy ✅
         │  → Nếu không → chờ và thử lại (tối đa 5 lần)
         │  → Timeout mỗi lần: 5 giây
         │
         ▼
Bước 5: Khi MySQL healthy → Khởi động container "app" (Node.js)
         │  → Build image từ Dockerfile (multi-stage build)
         │  → Inject biến môi trường (DB_HOST=db, DB_PORT=3306, ...)
         │  → Mount volume "uploads_data" cho thư mục uploads
         │  → Chạy lệnh: node server.js
         │
         ▼
Bước 6: Express server khởi động
         │  → Kết nối MySQL qua hostname "db:3306"
         │  → Tự động tạo các bảng (users, notes, labels, ...)
         │  → Log: "✅ Database connected successfully"
         │  → Log: "🚀 NoteKeep server running at http://localhost:3000"
         │
         ▼
Bước 7: Sẵn sàng phục vụ
         → Mở http://localhost:3000 trên trình duyệt
```

---

### Luồng 3: Xử lý Request từ trình duyệt

```
Trình duyệt                 Docker                          Bên trong Container
─────────────────────────────────────────────────────────────────────────────────

GET http://localhost:3000
        │
        │  Port mapping 3000:3000
        ▼
   ┌─────────────┐
   │ noteweb-app │
   │  (Express)  │
   │             │──── Kiểm tra session (middleware/auth.js)
   │             │──── Tải thông tin user từ DB
   │             │          │
   │             │          ▼
   │             │     ┌──────────┐
   │             │     │noteweb-db│  ← Kết nối qua Docker network
   │             │     │ (MySQL)  │     hostname: "db", port: 3306
   │             │     └──────────┘
   │             │          │
   │             │          ▼
   │             │──── Render EJS template
   │             │──── Trả về HTML + CSS + JS
   └─────────────┘
        │
        ▼
   Trình duyệt hiển thị trang web
```

---

### Luồng 4: Lưu trữ dữ liệu (Docker Volumes)

Docker Volumes đảm bảo dữ liệu **không bị mất** khi container bị xóa hoặc rebuild:

```
┌──────────────────────────────────────────────────────────┐
│                    Docker Volumes                         │
│                                                          │
│  ┌────────────────────┐    ┌────────────────────┐       │
│  │   mysql_data        │    │   uploads_data      │       │
│  │                     │    │                     │       │
│  │ Lưu trữ:           │    │ Lưu trữ:            │       │
│  │ - Bảng users        │    │ - Ảnh đính kèm      │       │
│  │ - Bảng notes        │    │   trong ghi chú     │       │
│  │ - Bảng labels       │    │ - Avatar người dùng │       │
│  │ - Bảng note_images  │    │                     │       │
│  │ - Bảng note_labels  │    │                     │       │
│  │                     │    │                     │       │
│  │ Mount vào:          │    │ Mount vào:           │       │
│  │ /var/lib/mysql      │    │ /app/public/uploads  │       │
│  │ (trong container db)│    │ (trong container app)│       │
│  └────────────────────┘    └────────────────────┘       │
│                                                          │
│  → docker-compose down    : Giữ nguyên dữ liệu          │
│  → docker-compose down -v : XÓA toàn bộ dữ liệu        │
└──────────────────────────────────────────────────────────┘
```

---

### Luồng 5: Mạng nội bộ Docker (Container Networking)

```
┌─────────────────────────────────────────────────┐
│          Docker Network (bridge)                │
│          finalproject_default                    │
│                                                 │
│    ┌───────────────┐     ┌───────────────┐     │
│    │  noteweb-app  │     │  noteweb-db   │     │
│    │               │     │               │     │
│    │  hostname:     │     │  hostname:    │     │
│    │  "app"        │     │  "db"         │     │
│    │               │     │               │     │
│    │  Kết nối DB:  │────▶│  Lắng nghe:   │     │
│    │  db:3306      │     │  0.0.0.0:3306 │     │
│    └───────────────┘     └───────────────┘     │
│                                                 │
│  Lưu ý:                                        │
│  - Container gọi nhau qua TÊN SERVICE          │
│    (app gọi MySQL bằng "db", không phải         │
│     "localhost" hay IP)                          │
│  - Mạng này cô lập, bên ngoài không thể        │
│    truy cập trực tiếp trừ khi có port mapping   │
└─────────────────────────────────────────────────┘
```

---

### Tóm tắt: Khi chạy `docker-compose up --build` xảy ra gì?

| Thứ tự | Hành động | Thời gian | Mô tả |
|--------|-----------|-----------|-------|
| 1 | Pull images | ~1-2 phút (lần đầu) | Tải node:20-alpine và mysql:8.0 từ Docker Hub |
| 2 | Build Stage 1 | ~30 giây | Cài dependencies + build Tailwind CSS |
| 3 | Build Stage 2 | ~20 giây | Cài production deps + copy CSS từ Stage 1 |
| 4 | Start MySQL | ~10-20 giây | Khởi tạo database, chờ healthcheck |
| 5 | Start App | ~3 giây | Kết nối DB, tạo bảng, lắng nghe port 3000 |
| 6 | **Sẵn sàng** | **Tổng: ~2-3 phút** | **Mở http://localhost:3000** |

> Từ lần thứ 2 trở đi (không cần `--build`), chỉ mất **~20-30 giây** vì đã có sẵn images.

---

## ❓ Xử lý sự cố

### 1. Lỗi "port 3000 already in use"
Đã có ứng dụng khác chạy ở port 3000. Tắt ứng dụng đó hoặc đổi port trong `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Đổi thành port 3001
```

### 2. Lỗi "port 3307 already in use"
Đổi port database trong `docker-compose.yml`:
```yaml
ports:
  - "3308:3306"  # Đổi thành port 3308
```

### 3. Docker Desktop chưa chạy
Đảm bảo Docker Desktop đã mở và đang chạy (icon xanh ở taskbar).

### 4. Lỗi kết nối database
Chờ thêm 10-20 giây để MySQL khởi tạo xong, rồi thử lại:
```bash
docker-compose down
docker-compose up
```

