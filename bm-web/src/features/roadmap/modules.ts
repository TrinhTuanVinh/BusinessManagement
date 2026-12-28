// Tính năng chờ API. Làm xong module nào thì bỏ khỏi đây và thêm trang thật.
export const ROADMAP = {
  invoices: { phase: "2F", features: { vi: ["Lập hoá đơn từ đơn hàng", "Xem chi tiết hoá đơn", "Thu tiền một phần hoặc toàn bộ (tiền mặt, chuyển khoản)", "Thanh toán ngay tại POS, tính tiền thối"], en: ["Create an invoice from an order", "Invoice details", "Partial or full payment (cash, bank transfer)", "Pay at the POS with change"] } },
  suppliers: { phase: "2E", features: { vi: ["Danh sách nhà cung cấp", "Thêm nhà cung cấp"], en: ["Supplier list", "Add a supplier"] } },
  purchaseOrders: { phase: "2E", features: { vi: ["Danh sách đơn mua", "Tạo đơn mua", "Nhận hàng vào kho"], en: ["Purchase order list", "Create a purchase order", "Receive goods into stock"] } },
  inventory: { phase: "2E", features: { vi: ["Danh sách kho", "Tồn theo từng kho", "Lịch sử nhập xuất", "Nhập thêm, xuất bán và import sản phẩm"], en: ["Warehouses", "Stock per warehouse", "Stock movements", "Restock, sell and import products"] } },
  debts: { phase: "2F", features: { vi: ["Công nợ phải thu", "Công nợ phải trả", "Tuổi nợ"], en: ["Receivables", "Payables", "Aging"] } },
  reports: { phase: "2G", features: { vi: ["Doanh thu và số đơn", "Khách mua nhiều nhất (API đã có)", "Sản phẩm bán chạy", "Giá trị tồn kho, hàng sắp hết", "Xuất CSV"], en: ["Revenue and order count", "Top customers (API ready)", "Best-selling products", "Stock value and low stock", "CSV export"] } },
  organization: { phase: "2D", features: { vi: ["Chi nhánh", "Nhân viên"], en: ["Branches", "Employees"] } },
  roles: { phase: "2D", features: { vi: ["Danh sách vai trò và quyền", "Gán và thu hồi vai trò của người dùng"], en: ["Roles and permissions", "Assign and revoke user roles"] } },
  auditLogs: { phase: "2D", features: { vi: ["Xem ai đã thay đổi gì, khi nào"], en: ["See who changed what and when"] } },
  notifications: { phase: "2G", features: { vi: ["Danh sách thông báo", "Đánh dấu đã đọc, đọc tất cả", "Cập nhật tức thời (SignalR)"], en: ["Notification list", "Mark one or all as read", "Live updates (SignalR)"] } },
} as const;

export type RoadmapKey = keyof typeof ROADMAP;
