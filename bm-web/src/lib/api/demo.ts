/** Chế độ demo: nút "dữ liệu mẫu" ở trang đăng nhập, API được giả lập trong bộ nhớ. KHÔNG bật ở production. */
export const DEMO_ENABLED = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
export const DEMO_TOKEN = "demo-token";
export const isDemoToken = (t?: string) => DEMO_ENABLED && t === DEMO_TOKEN;
