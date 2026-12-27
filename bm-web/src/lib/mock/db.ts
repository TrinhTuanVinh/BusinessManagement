import type { Product } from "@/features/products/types";
import type { Customer } from "@/features/customers/types";
import type { SalesOrder } from "@/features/sales-orders/types";
import type { Invoice } from "@/features/invoices/types";
import type { Supplier } from "@/features/suppliers/types";
import type { PurchaseOrder } from "@/features/purchase-orders/types";
import type { StockMovement, Warehouse } from "@/features/inventory/types";
import type { Payable } from "@/features/debts/types";
import type { Branch, Employee } from "@/features/organization/types";
import type { AuditLog } from "@/features/audit-logs/types";
import type { AppNotification } from "@/features/notifications/types";

export const money = (n: number) => n.toFixed(2);
const iso = (daysAgo = 0, hoursAgo = 0) => new Date(Date.now() - daysAgo * 86_400_000 - hoursAgo * 3_600_000).toISOString();

function seed() {
  const products: Product[] = [
    { id: 1, name: "Áo thun cotton", sku: "AT-001", price: 150000, stock_qty: 40, min_stock_level: 10 },
    { id: 2, name: "Quần jeans", sku: "QJ-002", price: 420000, stock_qty: 4, min_stock_level: 8 },
    { id: 3, name: "Giày sneaker", sku: "GS-003", price: 890000, stock_qty: 15, min_stock_level: 5 },
    { id: 4, name: "Nón lưỡi trai", sku: "NL-004", price: 90000, stock_qty: 0, min_stock_level: 5 },
  ];
  const customers: Customer[] = [
    { id: "1", fullName: "Nguyễn Văn An", phone: "0901234567", email: "an@example.com", customerGroup: 1, address: "Quận 1, TP.HCM" },
    { id: "2", fullName: "Trần Thị Bình", phone: "0912345678", email: "binh@example.com", customerGroup: 2, address: "Quận 3, TP.HCM" },
    { id: "3", fullName: "Cửa hàng Minh Phát", phone: "0987654321", email: "minhphat@example.com", customerGroup: 3, address: "TP. Thủ Đức" },
  ];
  let itemSeq = 1;
  const mkOrder = (id: number, customerId: string, lines: [number, number][], daysAgo: number, status: string): SalesOrder => {
    const items = lines.map(([pid, qty]) => {
      const p = products.find((x) => x.id === pid)!;
      return { id: itemSeq++, salesOrderId: id, productId: pid, quantity: qty, unitPrice: money(p.price), subTotal: money(p.price * qty) };
    });
    const total = items.reduce((s, i) => s + Number(i.subTotal), 0);
    return { id, customerId, status, total: money(total), createdAt: iso(daysAgo), updatedAt: iso(daysAgo), items };
  };
  const orders = [
    mkOrder(4, "2", [[1, 2], [3, 1]], 0, "draft"),
    mkOrder(1, "1", [[1, 3]], 0, "pending"),
    mkOrder(2, "2", [[3, 1], [1, 2]], 20, "completed"),
    mkOrder(3, "3", [[2, 5]], 40, "completed"),
  ];
  const invoices: Invoice[] = [
    { id: 1, sales_order_id: 2, customer_id: 2, total_amount: orders[1].total, paid_amount: "500000.00", status: "partial", created_at: iso(20), updated_at: iso(18),
      payments: [{ id: 1, invoice_id: 1, amount: "500000.00", method: "bank_transfer", created_at: iso(18) }] },
    { id: 2, sales_order_id: 3, customer_id: 3, total_amount: orders[2].total, paid_amount: "0.00", status: "unpaid", created_at: iso(40), updated_at: iso(40), payments: [] },
  ];
  const suppliers: Supplier[] = [
    { id: 1, name: "Công ty Dệt May Việt", phone: "02812345678", email: "sales@detmayviet.vn", address: "KCN Tân Bình, TP.HCM", taxCode: "0301234567" },
    { id: 2, name: "Giày Da Sài Gòn", phone: "02887654321", email: "b2b@giaydasg.vn", address: "Quận 12, TP.HCM", taxCode: "0307654321" },
    { id: 3, name: "Phụ kiện Ánh Dương", phone: "0909888777", email: "info@anhduong.vn", address: "Bình Dương", taxCode: "3700123456" },
  ];
  const purchaseOrders: PurchaseOrder[] = [
    { id: 1, supplierId: 1, warehouseId: 1, status: "received", total: money(6_000_000), createdAt: iso(30), receivedAt: iso(28),
      items: [{ id: 1, purchaseOrderId: 1, productId: 1, quantity: 50, unitCost: money(80000), subTotal: money(4_000_000) }, { id: 2, purchaseOrderId: 1, productId: 2, quantity: 10, unitCost: money(200000), subTotal: money(2_000_000) }] },
    { id: 2, supplierId: 2, warehouseId: 2, status: "draft", total: money(5_000_000), createdAt: iso(1), receivedAt: null,
      items: [{ id: 3, purchaseOrderId: 2, productId: 3, quantity: 10, unitCost: money(500000), subTotal: money(5_000_000) }] },
  ];
  const payables: Payable[] = [
    { id: 1, purchaseOrderId: 1, supplierId: 1, supplierName: "Công ty Dệt May Việt", amount: money(6_000_000), paid: money(2_000_000), dueDate: iso(-2), status: "partial" },
  ];
  const warehouses: Warehouse[] = [
    { id: 1, name: "Kho chính", branchId: 1 },
    { id: 2, name: "Kho chi nhánh Quận 7", branchId: 2 },
  ];
  const stockExtra = [{ warehouseId: 2, productId: 1, quantity: 12 }, { warehouseId: 2, productId: 3, quantity: 6 }];
  const movements: StockMovement[] = [
    { id: 4, productId: 3, warehouseId: 1, type: "out", quantity: -1, reference: "SO#2", createdAt: iso(20) },
    { id: 3, productId: 1, warehouseId: 1, type: "out", quantity: -2, reference: "SO#2", createdAt: iso(20) },
    { id: 2, productId: 2, warehouseId: 1, type: "in", quantity: 10, reference: "PO#1", createdAt: iso(28) },
    { id: 1, productId: 1, warehouseId: 1, type: "in", quantity: 50, reference: "PO#1", createdAt: iso(28) },
  ];
  const branches: Branch[] = [
    { id: 1, name: "Trụ sở chính", address: "12 Nguyễn Huệ, Quận 1, TP.HCM", phone: "02838123456" },
    { id: 2, name: "Chi nhánh Quận 7", address: "88 Nguyễn Thị Thập, Quận 7, TP.HCM", phone: "02838654321" },
  ];
  const employees: Employee[] = [
    { id: 1, name: "Demo User", email: "demo@example.com", role: "admin", branchId: 1, status: "active" },
    { id: 2, name: "Lê Minh Quân", email: "quan@example.com", role: "manager", branchId: 1, status: "active" },
    { id: 3, name: "Phạm Thu Hà", email: "ha@example.com", role: "sales", branchId: 2, status: "active" },
    { id: 4, name: "Vũ Hoàng Nam", email: "nam@example.com", role: "warehouse", branchId: 1, status: "active" },
    { id: 5, name: "Đỗ Ngọc Anh", email: "anh@example.com", role: "accountant", branchId: 1, status: "inactive" },
  ];
  const auditLogs: AuditLog[] = [
    { id: 2, userId: 2, userName: "Lê Minh Quân", action: "update", entity: "customer", entityId: 3, oldValue: { phone: "0987000000" }, newValue: { phone: "0987654321" }, ip: "113.161.20.5", requestId: "req_a91f03c2", createdAt: iso(3) },
    { id: 1, userId: 1, userName: "Demo User", action: "create", entity: "product", entityId: 4, oldValue: null, newValue: { name: "Nón lưỡi trai", sku: "NL-004" }, ip: "127.0.0.1", requestId: "req_77be10d4", createdAt: iso(10) },
  ];
  const notifications: AppNotification[] = [
    { id: 2, type: "low_stock", params: { name: "Quần jeans", qty: 4 }, read: false, createdAt: iso(0, 2) },
    { id: 1, type: "payment_received", params: { invoiceId: 1, amount: "500.000" }, read: true, createdAt: iso(18) },
  ];

  return {
    user: { id: 1, name: "Demo User", email: "demo@example.com", is_active: true },
    roles: [
      { id: 1, name: "admin" }, { id: 2, name: "manager" }, { id: 3, name: "sales" },
      { id: 4, name: "warehouse" }, { id: 5, name: "accountant" },
    ],
    products, customers, orders, invoices, suppliers, purchaseOrders, payables, warehouses, stockExtra,
    movements, branches, employees, auditLogs, notifications,
    seq: { product: 5, customer: 4, order: 5, item: itemSeq, invoice: 3, payment: 2, supplier: 4, po: 3, poItem: 4, movement: 5, audit: 3, notification: 3, payable: 2 },
  };
}

// Lưu trên globalThis để không mất dữ liệu khi hot-reload
const g = globalThis as unknown as { __mockDb?: ReturnType<typeof seed> };
export const db = (g.__mockDb ??= seed());

export function logMovement(productId: number, warehouseId: number, type: string, quantity: number, reference: string) {
  db.movements.unshift({ id: db.seq.movement++, productId, warehouseId, type, quantity, reference, createdAt: new Date().toISOString() });
}

export function notify(type: string, params: Record<string, string | number>) {
  db.notifications.unshift({ id: db.seq.notification++, type, params, read: false, createdAt: new Date().toISOString() });
}
