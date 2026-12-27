import type { SalesOrderItem } from "@/features/sales-orders/types";
import { db, logMovement, money, notify } from "./db";

export type MockResult = { status: number; data: unknown; old?: unknown };
const ok = (data: unknown, status = 200): MockResult => ({ status, data });
const err = (status: number, error: string): MockResult => ({ status, data: { error } });
const DAY = 86_400_000;

function fmtVnd(n: number) {
  return new Intl.NumberFormat("vi-VN").format(n);
}

function adjustStock(productId: number, warehouseId: number, delta: number) {
  if (warehouseId === 1) {
    const p = db.products.find((x) => x.id === productId);
    if (p) p.stock_qty += delta;
    return;
  }
  const row = db.stockExtra.find((r) => r.warehouseId === warehouseId && r.productId === productId);
  if (row) row.quantity += delta;
  else db.stockExtra.push({ warehouseId, productId, quantity: delta });
}

function checkLowStock(productId: number) {
  const p = db.products.find((x) => x.id === productId);
  if (p && p.stock_qty <= p.min_stock_level) notify("low_stock", { name: p.name, qty: p.stock_qty });
}

const receivables = () =>
  db.invoices.map((inv) => ({
    id: inv.id,
    invoiceId: inv.id,
    customerId: inv.customer_id,
    customerName: db.customers.find((c) => c.id === inv.customer_id)?.name ?? `#${inv.customer_id}`,
    amount: inv.total_amount,
    paid: inv.paid_amount,
    dueDate: new Date(new Date(inv.created_at).getTime() + 30 * DAY).toISOString(),
    status: inv.status,
  }));

function summary() {
  const orders = db.orders.filter((o) => o.status !== "draft");
  const revenue = orders.reduce((s, o) => s + Number(o.total), 0);

  // 5 tháng gần nhất: dữ liệu lịch sử giả + tháng hiện tại tính từ đơn thật
  const now = new Date();
  const history = [31_200_000, 38_500_000, 35_900_000, 44_100_000, 41_700_000];
  const byMonth = history.map((rev, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, revenue: rev, orders: 30 + i * 3 };
  });
  const cur = orders.filter((o) => new Date(o.createdAt).getMonth() === now.getMonth());
  byMonth.push({
    month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
    revenue: cur.reduce((s, o) => s + Number(o.total), 0),
    orders: cur.length,
  });

  const prod = new Map<number, { productId: number; name: string; quantity: number; revenue: number }>();
  const cust = new Map<number, { customerId: number; name: string; orders: number; revenue: number }>();
  for (const o of orders) {
    const c = cust.get(o.customerId) ?? { customerId: o.customerId, name: db.customers.find((x) => x.id === o.customerId)?.name ?? `#${o.customerId}`, orders: 0, revenue: 0 };
    c.orders++;
    c.revenue += Number(o.total);
    cust.set(o.customerId, c);
    for (const it of o.items ?? []) {
      const p = prod.get(it.productId) ?? { productId: it.productId, name: db.products.find((x) => x.id === it.productId)?.name ?? `#${it.productId}`, quantity: 0, revenue: 0 };
      p.quantity += it.quantity;
      p.revenue += Number(it.subTotal);
      prod.set(it.productId, p);
    }
  }
  const expense = db.purchaseOrders.filter((p) => p.status === "received").reduce((s, p) => s + Number(p.total), 0);
  const recvRemaining = receivables().reduce((s, r) => s + Number(r.amount) - Number(r.paid), 0);
  const payRemaining = db.payables.reduce((s, r) => s + Number(r.amount) - Number(r.paid), 0);

  return {
    sales: {
      revenue,
      orderCount: orders.length,
      averageOrderValue: orders.length ? revenue / orders.length : 0,
      byMonth,
      topProducts: [...prod.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      topCustomers: [...cust.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    },
    inventory: {
      totalValue: db.products.reduce((s, p) => s + p.price * p.stock_qty, 0),
      totalUnits: db.products.reduce((s, p) => s + p.stock_qty, 0),
      lowStock: db.products
        .filter((p) => p.stock_qty <= p.min_stock_level)
        .map((p) => ({ productId: p.id, name: p.name, sku: p.sku, quantity: p.stock_qty, minStockLevel: p.min_stock_level })),
    },
    finance: { revenue, expense, profit: revenue - expense, receivable: recvRemaining, payable: payRemaining },
  };
}

type Built = { error: MockResult } | { error?: undefined; items: SalesOrderItem[]; total: number };

function buildItems(body: any, orderId: number): Built {
  const items: SalesOrderItem[] = [];
  let total = 0;
  for (const it of body.items ?? []) {
    const p = db.products.find((x) => x.id === it.productId);
    if (!p) return { error: err(404, "product not found") };
    const sub = p.price * it.quantity;
    total += sub;
    items.push({ id: db.seq.item++, salesOrderId: orderId, productId: p.id, quantity: it.quantity, unitPrice: money(p.price), subTotal: money(sub) });
  }
  return { items, total };
}

function route(method: string, path: string, body: any): MockResult {
  const m = (re: RegExp) => path.match(re);
  const now = new Date().toISOString();
  let r: RegExpMatchArray | null;

  if (method === "GET" && path === "/api/me") return ok(db.user);
  if (method === "GET" && path === "/api/roles") return ok(db.roles);
  if (method === "POST" && m(/^\/api\/users\/\d+\/roles$/)) return ok({ message: "role assigned" });
  if (method === "DELETE" && m(/^\/api\/users\/\d+\/roles\/.+$/)) return ok({ message: "role revoked" });

  // ----- products -----
  if (path === "/api/products") {
    if (method === "GET") return ok(db.products);
    if (method === "POST") {
      if (db.products.some((p) => p.sku === body.sku)) return err(409, "sku already exists");
      const p = { id: db.seq.product++, min_stock_level: 5, ...body };
      db.products.push(p);
      if (p.stock_qty > 0) logMovement(p.id, 1, "in", p.stock_qty, "Initial");
      return ok(p, 201);
    }
  }
  if (method === "POST" && path === "/api/products/import") {
    const items: any[] = Array.isArray(body) ? body : [];
    const errors: string[] = [];
    let success = 0;
    items.forEach((it, i) => {
      if (!it.name || !it.sku || db.products.some((p) => p.sku === it.sku)) return void errors.push(`row ${i + 1}: invalid or duplicate sku`);
      db.products.push({ id: db.seq.product++, min_stock_level: 5, ...it });
      success++;
    });
    const total = items.length;
    return ok({ total, success, failed: errors.length, errors }, success === 0 ? 400 : errors.length ? 207 : 200);
  }
  if ((r = m(/^\/api\/products\/(\d+)(\/sell|\/increase-stock)?$/))) {
    const p = db.products.find((x) => x.id === Number(r![1]));
    if (!p) return err(404, "product not found");
    if (method === "GET" && !r[2]) return ok(p);
    if (method === "POST" && r[2] === "/sell") {
      if (body.qty > p.stock_qty) return err(400, "insufficient stock");
      p.stock_qty -= body.qty;
      logMovement(p.id, 1, "out", -body.qty, "Sell");
      checkLowStock(p.id);
      return ok({ message: "sold" });
    }
    if (method === "POST" && r[2] === "/increase-stock") {
      p.stock_qty += body.qty;
      logMovement(p.id, 1, "in", body.qty, "Restock");
      return ok(p);
    }
  }

  // ----- customers -----
  if (path === "/api/customers") {
    if (method === "GET") return ok(db.customers);
    if (method === "POST") {
      const c = { id: db.seq.customer++, ...body };
      db.customers.push(c);
      return ok(c, 201);
    }
  }
  if ((r = m(/^\/api\/customers\/(\d+)$/))) {
    const c = db.customers.find((x) => x.id === Number(r![1]));
    if (!c) return err(404, "customer not found");
    if (method === "GET") return ok(c);
    if (method === "PUT") {
      const old = { ...c };
      return { ...ok(Object.assign(c, body)), old };
    }
  }

  // ----- sales orders -----
  if (path === "/api/salesorders") {
    if (method === "GET") return ok(db.orders);
    if (method === "POST") {
      if (!db.customers.some((c) => c.id === body.customerId)) return err(404, "customer not found");
      const id = db.seq.order++;
      let total = 0;
      const items = [];
      for (const it of body.items ?? []) {
        const p = db.products.find((x) => x.id === it.productId);
        if (!p) return err(404, "product not found");
        if (it.quantity > p.stock_qty) return err(400, `insufficient stock for ${p.name}`);
      }
      for (const it of body.items ?? []) {
        const p = db.products.find((x) => x.id === it.productId)!;
        p.stock_qty -= it.quantity;
        logMovement(p.id, 1, "out", -it.quantity, `SO#${id}`);
        checkLowStock(p.id);
        const sub = p.price * it.quantity;
        total += sub;
        items.push({ id: db.seq.item++, salesOrderId: id, productId: p.id, quantity: it.quantity, unitPrice: money(p.price), subTotal: money(sub) });
      }
      const o = { id, customerId: body.customerId, status: "pending", total: money(total), createdAt: now, updatedAt: now, items };
      db.orders.unshift(o);
      notify("order_created", { id, total: fmtVnd(total) });
      return ok(o, 201);
    }
  }
  // Đơn nháp: không giữ/trừ tồn kho cho tới khi xác nhận
  if (method === "POST" && path === "/api/salesorders/drafts") {
    if (!db.customers.some((c) => c.id === body.customerId)) return err(404, "customer not found");
    const id = db.seq.order++;
    const b = buildItems(body, id);
    if (b.error) return b.error;
    const o = { id, customerId: body.customerId, status: "draft", total: money(b.total), createdAt: now, updatedAt: now, items: b.items };
    db.orders.unshift(o);
    return ok(o, 201);
  }
  if ((r = m(/^\/api\/salesorders\/(\d+)(\/confirm)?$/))) {
    const o = db.orders.find((x) => x.id === Number(r![1]));
    if (!o) return err(404, "sales order not found");
    if (method === "GET" && !r[2]) return ok(o);
    if (method === "PUT" && !r[2]) {
      if (o.status !== "draft") return err(409, "only draft orders can be edited");
      if (!db.customers.some((c) => c.id === body.customerId)) return err(404, "customer not found");
      const b = buildItems(body, o.id);
      if (b.error) return b.error;
      const old = { customerId: o.customerId, total: o.total, items: o.items?.length ?? 0 };
      Object.assign(o, { customerId: body.customerId, items: b.items, total: money(b.total), updatedAt: now });
      return { ...ok(o), old };
    }
    if (method === "POST" && r[2]) {
      if (o.status !== "draft") return err(409, "order already confirmed");
      for (const it of o.items ?? []) {
        const p = db.products.find((x) => x.id === it.productId);
        if (!p) return err(404, "product not found");
        if (it.quantity > p.stock_qty) return err(400, `insufficient stock for ${p.name}`);
      }
      for (const it of o.items ?? []) {
        const p = db.products.find((x) => x.id === it.productId)!;
        p.stock_qty -= it.quantity;
        logMovement(p.id, 1, "out", -it.quantity, `SO#${o.id}`);
        checkLowStock(p.id);
      }
      o.status = "pending";
      o.updatedAt = now;
      notify("order_created", { id: o.id, total: fmtVnd(Number(o.total)) });
      return ok(o);
    }
  }

  // ----- invoices -----
  if (method === "POST" && path === "/api/invoices") {
    const o = db.orders.find((x) => x.id === body.sales_order_id);
    if (!o) return err(404, "sales order not found");
    if (db.invoices.some((i) => i.sales_order_id === o.id)) return err(409, "invoice already exists");
    const inv = { id: db.seq.invoice++, sales_order_id: o.id, customer_id: o.customerId, total_amount: o.total, paid_amount: "0.00", status: "unpaid", created_at: now, updated_at: now, payments: [] };
    db.invoices.push(inv);
    return ok(inv, 201);
  }
  if ((r = m(/^\/api\/invoices\/(\d+)(\/payments)?$/))) {
    const inv = db.invoices.find((x) => x.id === Number(r![1]));
    if (!inv) return err(404, "invoice not found");
    if (method === "GET" && !r[2]) return ok(inv);
    if (method === "POST" && r[2]) {
      const amount = Number(body.amount);
      const paid = Number(inv.paid_amount) + amount;
      if (!(amount > 0) || paid > Number(inv.total_amount)) return err(400, "payment exceeds total amount");
      const pay = { id: db.seq.payment++, invoice_id: inv.id, amount: money(amount), method: body.method, created_at: now };
      inv.payments!.push(pay);
      inv.paid_amount = money(paid);
      inv.status = paid >= Number(inv.total_amount) ? "paid" : "partial";
      if (inv.status === "paid") {
        const so = db.orders.find((x) => x.id === inv.sales_order_id);
        if (so) so.status = "completed";
      }
      notify("payment_received", { invoiceId: inv.id, amount: fmtVnd(amount) });
      return ok(pay, 201);
    }
  }

  // ----- suppliers -----
  if (path === "/api/suppliers") {
    if (method === "GET") return ok(db.suppliers);
    if (method === "POST") {
      const s = { id: db.seq.supplier++, ...body };
      db.suppliers.push(s);
      return ok(s, 201);
    }
  }

  // ----- purchase orders -----
  if (path === "/api/purchaseorders") {
    if (method === "GET") return ok(db.purchaseOrders);
    if (method === "POST") {
      if (!db.suppliers.some((s) => s.id === body.supplierId)) return err(404, "supplier not found");
      const id = db.seq.po++;
      const items = (body.items ?? []).map((it: any) => ({
        id: db.seq.poItem++, purchaseOrderId: id, productId: it.productId, quantity: it.quantity,
        unitCost: money(Number(it.unitCost)), subTotal: money(Number(it.unitCost) * it.quantity),
      }));
      const total = items.reduce((s: number, i: any) => s + Number(i.subTotal), 0);
      const po = { id, supplierId: body.supplierId, warehouseId: body.warehouseId, status: "draft", total: money(total), createdAt: now, receivedAt: null, items };
      db.purchaseOrders.unshift(po);
      return ok(po, 201);
    }
  }
  if ((r = m(/^\/api\/purchaseorders\/(\d+)(\/receive)?$/))) {
    const po = db.purchaseOrders.find((x) => x.id === Number(r![1]));
    if (!po) return err(404, "purchase order not found");
    if (method === "GET" && !r[2]) return ok(po);
    if (method === "POST" && r[2]) {
      if (po.status === "received") return err(409, "purchase order already received");
      for (const it of po.items) {
        adjustStock(it.productId, po.warehouseId, it.quantity);
        logMovement(it.productId, po.warehouseId, "in", it.quantity, `PO#${po.id}`);
      }
      po.status = "received";
      po.receivedAt = now;
      const sup = db.suppliers.find((s) => s.id === po.supplierId);
      db.payables.push({
        id: db.seq.payable++, purchaseOrderId: po.id, supplierId: po.supplierId, supplierName: sup?.name ?? `#${po.supplierId}`,
        amount: po.total, paid: "0.00", dueDate: new Date(Date.now() + 30 * DAY).toISOString(), status: "unpaid",
      });
      notify("goods_received", { id: po.id });
      return ok(po);
    }
  }

  // ----- inventory -----
  if (method === "GET" && path === "/api/warehouses") return ok(db.warehouses);
  if (method === "GET" && path === "/api/inventory/stock") {
    const wh = (id: number) => db.warehouses.find((w) => w.id === id)?.name ?? `#${id}`;
    const rows = [
      ...db.products.map((p) => ({ warehouseId: 1, productId: p.id, quantity: p.stock_qty })),
      ...db.stockExtra,
    ].map((s) => {
      const p = db.products.find((x) => x.id === s.productId)!;
      return { warehouseId: s.warehouseId, warehouseName: wh(s.warehouseId), productId: p.id, productName: p.name, sku: p.sku, quantity: s.quantity, minStockLevel: p.min_stock_level };
    });
    return ok(rows);
  }
  if (method === "GET" && path === "/api/inventory/movements") return ok(db.movements);

  // ----- debts / reports / organization / audit / notifications -----
  if (method === "GET" && path === "/api/debts/receivables") return ok(receivables());
  if (method === "GET" && path === "/api/debts/payables") return ok(db.payables);
  if (method === "GET" && path === "/api/reports/summary") return ok(summary());
  if (method === "GET" && path === "/api/branches") return ok(db.branches);
  if (method === "GET" && path === "/api/employees") return ok(db.employees);
  if (method === "GET" && path === "/api/audit-logs") return ok(db.auditLogs);
  if (method === "GET" && path === "/api/notifications") return ok(db.notifications);
  if (method === "POST" && path === "/api/notifications/read-all") {
    db.notifications.forEach((n) => (n.read = true));
    return ok({ message: "ok" });
  }
  if (method === "POST" && (r = m(/^\/api\/notifications\/(\d+)\/read$/))) {
    const n = db.notifications.find((x) => x.id === Number(r![1]));
    if (!n) return err(404, "notification not found");
    n.read = true;
    return ok(n);
  }

  return err(404, "not found");
}

/** Ghi audit log cho mọi thao tác ghi thành công (giống cách backend thật sẽ làm bằng middleware). */
function audit(method: string, path: string, body: unknown, res: MockResult) {
  const seg = path.replace(/^\/api\//, "").split("/");
  if (seg[0] === "notifications") return;
  const entity = (seg[0] === "users" ? "user" : seg[0]).replace(/s$/, "");
  const idFromPath = seg[1] && /^\d+$/.test(seg[1]) ? Number(seg[1]) : null;
  const idFromData = (res.data as { id?: number } | null)?.id ?? null;
  const sub = idFromPath !== null ? seg[2] : seg[1];
  const action = sub ?? (method === "POST" ? "create" : method === "PUT" ? "update" : method === "DELETE" ? "delete" : method.toLowerCase());
  db.auditLogs.unshift({
    id: db.seq.audit++,
    userId: db.user.id,
    userName: db.user.name,
    action,
    entity,
    entityId: idFromPath ?? idFromData,
    oldValue: res.old ?? null,
    newValue: body ?? null,
    ip: "127.0.0.1",
    requestId: `req_${Math.random().toString(16).slice(2, 10)}`,
    createdAt: new Date().toISOString(),
  });
}

export function mockRequest(method: string, path: string, body: unknown): { status: number; data: unknown } {
  const res = route(method, path, body);
  if (method !== "GET" && res.status < 400) audit(method, path, body, res);
  return { status: res.status, data: res.data };
}
