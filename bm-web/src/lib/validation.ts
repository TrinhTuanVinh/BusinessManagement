/** Hàm dịch dùng cho zod schema factory (next-intl `useTranslations("validation")`). */
export type TFn = (key: string, values?: Record<string, string | number>) => string;
