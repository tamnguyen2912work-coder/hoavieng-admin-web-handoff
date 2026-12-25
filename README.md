# Hoa Viếng Blackstones — Admin-Web (CMS) UI Handoff

Repository riêng chứa **duy nhất phân hệ giao diện Quản trị Website (`Admin-Web` CMS & `UX Builder`)** được tách độc lập từ dự án **Hoa Viếng Blackstones** để người nhận có thể xem, đánh giá, chỉnh sửa giao diện và đối chiếu API mà **không ảnh hưởng đến website gốc hay cơ sở dữ liệu thật**.

> **Lưu ý bảo mật:** Repository này **không chứa** cơ sở dữ liệu (`flower_shop.db`), thông tin đăng nhập thật, token hay file `.env`.

---

## 1. Cấu trúc thư mục

```text
hoavieng-admin-web-handoff/
├── index.html                        # Trang mở nhanh vào Admin-Web (Preview Mode)
├── README.md                         # Tài liệu handoff
├── public/
│   ├── web-admin.html                # Giao diện chính Admin-Web CMS (sidebar đầy đủ)
│   ├── ux-builder.html               # Giao diện UX Builder kéo-thả
│   └── js/
│       ├── demo-mock-api.js          # Mock API tự động cho chế độ xem thử không cần backend
│       ├── web-admin.js              # Core navigation, dashboard, bài viết, trang, sản phẩm
│       ├── web-admin-pro.js          # Module nâng cao (Flatsome Options, Menu Builder, Backup...)
│       ├── web-admin-v3.js           # SEO, Redirections 301, Sitemap, WPCode Snippets
│       ├── web-admin-v4.js           # Fluent Forms, Banner, Ảnh thật, SEO Audit
│       ├── web-admin-suite.js        # Chatbot AI 2 Cấp, Kết nối & Webhook (GG/Zalo)
│       ├── web-admin-rbac-playbook.js# Phân quyền dạng tick chọn (Hiển thị / Sửa) & Playbook 4 trang Admin
│       └── ux-builder.js             # Logic kéo-thả khối giao diện trong UX Builder
└── backend-reference/                # Mã nguồn API backend tham khảo (chỉ đọc)
    ├── cms-api.js
    └── cms-suite-api.js
```

---

## 2. Danh sách các module trên Sidebar `Admin-Web`

1. **Trang quản trị (Dashboard)** — Thống kê KPI, biểu đồ truy cập 7 ngày, Core Web Vitals.
2. **UX Builder** — Mở trình kéo-thả bố cục trang chủ (`ux-builder.html`).
3. **Flatsome Options** — Tùy biến giao diện, logo, màu sắc, header/footer.
4. **Bài viết** — Quản lý bài viết blog/SEO.
5. **Thư viện** — Thư viện hình ảnh Media.
6. **Trang** — Quản lý các trang tĩnh.
7. **UX Blocks** — Quản lý các khối nội dung dùng lại nhiều nơi.
8. **Bình luận** — Duyệt, phản hồi và quản lý bình luận.
9. **Fluent Forms (Leads)** — Danh sách yêu cầu tư vấn từ form website.
10. **Sản phẩm & Danh mục** — Quản lý SKU, giá, danh mục.
11. **Tiếp thị & Mã ưu đãi** — Quản lý voucher/mã giảm giá.
12. **Rank Math SEO** — Cấu hình Meta Title/Description, module SEO.
13. **Chuyển hướng & Sitemap** — Redirect 301 và XML Sitemap.
14. **Thiết lập Menu** — Kéo-thả menu đa cấp (Header/Mobile/Footer/Topbar).
15. **Code Snippets (WPCode)** — Chèn mã GA4, Pixel, script tùy chỉnh.
16. **Chatbot AI (2 Cấp)** — Kịch bản cấp 1 & tri thức AI cấp 2.
17. **Dải Băng, Banner & Ảnh Thật** — Quản lý banner, mẫu băng rôn và ảnh nghiệm thu thực tế.
18. **SEO Audit, CSV & Phiên bản** — Quét lỗi SEO, import/export và lịch sử phiên bản.
19. **Kết nối & Webhook (GG/Zalo)** — GA4, Search Console, Ads, PayOS, Zalo OA, Google Sheets.
20. **Công cụ & Sao lưu** — Xuất file sao lưu JSON & tình trạng website.
21. **Cài đặt tổng quan** — Thông tin chung website.
22. **Tài khoản & Quyền (Dynamic RBAC & Playbook)** — Thêm người dùng, tạo phân quyền mới, tick chọn `Hiển thị` / `Quyền sửa` cho từng module, và soạn **Hướng dẫn & Playbook** riêng cho 4 trang Admin (`Tổng / Sale / Kế toán / Shop Hoa`).

---

## 3. Cách xem giao diện trực tiếp (Không cần Backend / Không cần cài DB)

### Cách 1: Chạy nhanh bằng HTTP server (khuyên dùng)
```bash
# Node.js
npx serve .

# Hoặc Python
python -m http.server 8080
```
Sau đó mở trình duyệt vào:
- **Admin-Web CMS:** `http://localhost:8080/public/web-admin.html`
- **UX Builder:** `http://localhost:8080/public/ux-builder.html`

> Nhờ file `public/js/demo-mock-api.js`, khi mở không có backend thật, hệ thống tự trả về **dữ liệu mẫu an toàn** (session `Preview Admin`, RBAC roles, Playbooks, bài viết, sản phẩm, voucher, menu, analytics...) để bạn click trải nghiệm toàn bộ giao diện và tính năng mà không bị chuyển hướng về `/login.html`.

### Cách 2: Đấu nối với Backend thật
Xóa dòng `<script src="/js/demo-mock-api.js"></script>` trong `public/web-admin.html` (và sửa đường dẫn JS tương đối `./js/` thành `/js/` nếu cần), sau đó trỏ các endpoint `/api/auth/*`, `/api/cms/*`, `/api/crm/rbac-roles`, `/api/crm/playbooks` sang server thật (tham khảo trong thư mục `backend-reference/`).
