# Business Management Web

Giao diện Next.js cho Go API `business-management` (Gin + JWT + RBAC).

## Chạy dự án

```bash
npm install
cp .env.example .env.local     # API_BASE_URL=http://localhost:8080
npm run dev                    # http://localhost:3000  (mặc định tiếng Việt, /en cho tiếng Anh)
```

Cần chạy Go API trước (`go run ./cmd/api-gin`, cổng 8080).

## Chế độ demo (nút "Vào bằng dữ liệu mẫu")

Đặt `NEXT_PUBLIC_DEMO_MODE=true` trong `.env.local` (restart/build lại) → trang đăng nhập có thêm nút demo.
Bấm nút: `/api/auth/demo` đặt cookie `bm_token=demo-token`; từ đó `/api/*` và `serverFetch` rẽ nhánh sang
`lib/mock/handler.ts` thay vì gọi Go API. Dữ liệu nằm trong bộ nhớ server (`lib/mock/db.ts`), mất khi restart.
Mock có liên kết nghiệp vụ: nhập kho → tăng tồn + sinh công nợ phải trả; bán hàng → trừ kho, thông báo, hóa đơn → công nợ phải thu;
mọi thao tác ghi đều vào Audit log. **Không bật cờ này ở production** (tắt cờ thì route demo trả 404 và nút không render).

## Kiến trúc

Trình duyệt **không gọi thẳng** Go API (API không bật CORS, và token không nên nằm trong JS):

```
Browser ──fetch──▶ Next /api/*  ──Bearer token (cookie httpOnly)──▶ Go API /api/*
Browser ──fetch──▶ Next /api/auth/*   ──▶ Go API /auth/*  (set/xoá cookie)
Server Components ──serverFetch──▶ Go API   (layout lấy /api/me)
```

- Cookie `bm_token` sống 15 phút (khớp thời hạn JWT). Hết hạn → 401 → về trang đăng nhập.
- `middleware.ts`: ghép next-intl + chặn trang khi chưa đăng nhập.

## Cấu trúc (feature-based)

```
src/
  app/[locale]/(auth)|(dashboard)/...   # chỉ là route mỏng, render component của feature
  app/api/{auth}/                 # BFF route handlers
  features/<feature>/
    api/ hooks/ schemas/ types/ components/
    (auth, products, customers, sales-orders, invoices, roles, dashboard)
  components/{ui,layout,data-table}/    # shadcn-style UI, shell, DataTable (TanStack Table)
  lib/api/{client,server,config,errors}.ts
  i18n/  messages/{vi,en}.json  providers/
```

## Module theo prompt lộ trình

| Trang | Backend Go hiện tại | Ghi chú |
|---|---|---|
| Sản phẩm, Khách hàng, Đơn bán, Hóa đơn, Phân quyền | Có | dùng API thật |
| Nhà cung cấp, Đơn mua hàng, Kho hàng, Công nợ, Báo cáo, Chi nhánh & nhân viên, Audit log, Thông báo | **Chưa** | giao diện + hợp đồng endpoint dự kiến (comment trong `features/*/api`), chạy được ở chế độ demo; chế độ thật sẽ báo "API chưa hỗ trợ" khi gặp 404 |

Chưa làm: chuyển kho, kiểm kê, báo giá, export Excel, đa công ty (cần endpoint backend tương ứng).

## POS bán hàng (`/pos`, `/pos/[id]`)

Chọn sản phẩm (tìm theo tên/SKU, quét mã + Enter) → giỏ hàng → **Lưu nháp** hoặc **Thanh toán**.
Bấm vào một đơn ở danh sách đơn (hoặc ở Tổng quan) sẽ mở lại POS: đơn nháp sửa được, đơn đã xác nhận chỉ xem.

| Hành động | Chuỗi API | Backend Go hiện tại |
|---|---|---|
| Thanh toán đơn mới | `POST /orders` → `POST /invoices` → `POST /invoices/:id/payments` | **Có** (dùng API thật) |
| Lưu nháp mới | `POST /orders/drafts` (không trừ kho) | Chưa, chạy ở chế độ demo |
| Cập nhật nháp | `PUT /orders/:id` (chỉ đơn nháp) | Chưa |
| Thanh toán đơn nháp | `PUT` → `POST /orders/:id/confirm` (trừ kho) → invoice → payment | Chưa |

Nếu đơn đã tạo nhưng bước hóa đơn/thanh toán lỗi, POS đưa người dùng tới hóa đơn (hoặc chi tiết đơn) để thu nốt.
Backend nên đổi trạng thái đơn thành `completed` khi hóa đơn được thanh toán đủ (mock đã làm vậy).

## Package đã dùng

| Nhu cầu | Nơi dùng |
|---|---|
| shadcn/ui + Radix, tailwindcss v4, lucide-react | `components/ui`, toàn bộ giao diện |
| react-hook-form + zod + @hookform/resolvers | mọi form trong `features/*/components`, schema ở `features/*/schemas` |
| fetch | server: `lib/api/server.ts`; client: `lib/api/client.ts` |
| @tanstack/react-query | `features/*/hooks` (cache, mutation, invalidate) |
| @tanstack/react-table | `components/data-table/data-table.tsx` (sort, tìm kiếm, phân trang) |
| date-fns | `lib/format.ts` |
| @dnd-kit | kéo thả sắp xếp dòng hàng trong form tạo đơn (`order-form-dialog.tsx`) |
| next-intl | `i18n/`, `messages/`, route `/vi` `/en` |

## Ghi chú về API (cần biết)

1. **Bug trong `rbac-main.go`**: `parsePathUserID` dùng `c.Param("ID")` trong khi route là `:id`, và
   `strconv.ParseInt(s, 64, 10)` bị đảo tham số → gán/thu hồi vai trò luôn trả 400. Sửa:
   `strconv.ParseInt(c.Param("id"), 10, 64)`. Trang **Phân quyền** sẽ chạy đúng sau khi sửa.
2. `/api/me` không trả quyền của user nên menu hiển thị đầy đủ; thiếu quyền thì trang báo 403 thân thiện.
   Nếu thêm `GET /api/me/permissions`, có thể ẩn menu theo quyền.
3. Chưa có endpoint: danh sách hóa đơn, cập nhật trạng thái đơn, sửa sản phẩm, refresh token.
   Vì vậy Hóa đơn là "mở theo mã / tạo từ đơn" và chưa có Kanban theo trạng thái đơn
   (dnd-kit đã cài sẵn, thêm được ngay khi API có `PATCH /orders/:id/status`).
4. `/products/import` hiện không có middleware phân quyền.
5. Các trường `decimal` (total, unitPrice, amount…) API trả về dạng chuỗi; `lib/format.ts` xử lý.
