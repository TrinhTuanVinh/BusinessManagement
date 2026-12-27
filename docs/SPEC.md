# SPEC: Business Management (API + Web)

Cập nhật: Ngày 26, giai đoạn 2C.

## 1. Kiến trúc
```
Trình duyệt ──cookie httpOnly──▶ web (Next.js 15, BFF) ──Bearer JWT──▶ api (.NET 10) ──▶ PostgreSQL
                                                                         └─ outbox ─▶ RabbitMQ ─▶ worker
```
- Trình duyệt không gọi thẳng API và JavaScript không đọc được token.
- Cổng local: web **3001** (3000 đã dành cho pl-web), api 8080.

## 2. Hợp đồng API đang dùng
- Lỗi: ProblemDetails `{ status, title, detail, traceId }`; lỗi validation có thêm `errors`.
- Phân trang: `{ items, page, pageSize, totalCount, totalPage }`.
- Id là GUID (chuỗi). Tiền là số JSON.

| Nhóm | Endpoint | Web |
|---|---|---|
| Auth | POST register `{email,password}` (10–128), POST login, GET me | khớp |
| Customers | GET, POST, PUT/{id}, POST {id}/activate và /deactivate | khớp |
| Products | GET, POST `{name,category,price,stock}`, PUT/{id} `{name,category,price}`, DELETE/{id} (Admin) | khớp |
| Orders | GET, GET/{id}, POST `{customerId,items,voucherCode?}`, POST {id}/cancel | khớp |
| Khác | GET reports/top-customers, POST pricing/quote | chưa dùng |

## 3. Giới hạn của web
- Ô chọn khách và sản phẩm chỉ lấy 100 bản ghi đầu; tìm trong POS chỉ lọc trên 100 sản phẩm đó.
- Bảng đơn hàng chỉ sắp xếp theo ngày tạo, chưa lọc theo trạng thái hay ngày.
- Tổng quan coi "sắp hết hàng" là tồn từ 5 trở xuống, tính trên 100 sản phẩm đầu.
- Menu không ẩn theo quyền: Staff bấm xoá sản phẩm sẽ nhận 403.
- Giới hạn đăng nhập theo IP: người dùng web chung IP của server Next.
- Hoá đơn, kho, mua hàng, công nợ, phân quyền, audit, thông báo, chi nhánh: đã gỡ khỏi web, thêm lại khi API có (GĐ 2D–2G).
- Chưa có manifest Kubernetes cho web.

## 4. Giai đoạn 2C
1. Refresh token xoay vòng.
2. Mã lỗi máy đọc được.
3. ETag / khoá đồng thời.
4. Client TypeScript sinh từ OpenAPI (thay kiểu viết tay).
5. CORS: **hoãn**, vì web đi qua BFF. Chỉ cần khi có client gọi thẳng API.

### 4.1 Refresh token (hợp đồng dự kiến)
- `POST /api/auth/login` trả thêm `refreshToken`, `refreshTokenExpiresAtUtc`.
- `POST /api/auth/refresh` `{refreshToken}`: trả cặp token mới; không hợp lệ thì 401.
- `POST /api/auth/logout` `{refreshToken}`: thu hồi, trả 204.
- Token nằm trong body giữa API và BFF; BFF lưu vào cookie httpOnly `bm_refresh`.
- Quy tắc lưu trữ, xoay vòng và đồng thời: ghi bổ sung sau bài 1.
