import { type Category } from "@/data/menu";

/**
 * خواندن و ذخیرهٔ منو.
 *
 * اول سراغ API می‌رود (ذخیره‌سازی ابری؛ تغییرات برای همهٔ بازدیدکننده‌ها).
 * اگر روی سرور دیتابیس تنظیم نشده باشد، همان تغییرات در همین مرورگر
 * ذخیره می‌شود تا سایت همچنان قابل ویرایش باشد.
 */

const MENU_KEY = "ando:menu:v3";
const ADMIN_KEY = "ando:admin:v3";

export type SaveMode = "cloud" | "local";

type PostResult = { ok: boolean; status: number; error?: string };

async function postJson(path: string, payload: unknown): Promise<PostResult> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    return { ok: res.ok, status: res.status, error: data?.error };
  } catch {
    return { ok: false, status: 0 };
  }
}

/** خطاهایی که باید به کاربر نشان داده شوند (رمز/دادهٔ نامعتبر)؛ بقیه یعنی «سرور آماده نیست». */
const isRealError = (status: number) => status === 400 || status === 401 || status === 403 || status === 413;

async function sha256(text: string): Promise<string> {
  if (!globalThis.crypto?.subtle) return text;
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function readLocalMenu(): Category[] | null {
  try {
    const raw = localStorage.getItem(MENU_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { categories?: Category[] };
    return Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : null;
  } catch {
    return null;
  }
}

function writeLocalMenu(categories: Category[]) {
  try {
    localStorage.setItem(MENU_KEY, JSON.stringify({ categories }));
  } catch {
    /* حافظهٔ مرورگر پر است یا دسترسی ندارد */
  }
}

function clearLocalMenu() {
  try {
    localStorage.removeItem(MENU_KEY);
  } catch {
    /* بی‌اهمیت */
  }
}

/** منوی ذخیره‌شده (ابر یا همین مرورگر) یا null. */
export async function loadMenu(): Promise<Category[] | null> {
  try {
    const res = await fetch("/api/menu", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { menu?: { categories?: Category[] } | null };
      const saved = data?.menu?.categories;
      if (Array.isArray(saved) && saved.length) return saved;
    }
  } catch {
    /* بدون اینترنت یا بدون تابع سروری */
  }
  return readLocalMenu();
}

/** بررسی رمز در حالت بدون سرور؛ بار اول رمز ساخته می‌شود. */
async function localAuth(password: string) {
  const hash = await sha256(password);
  const known = localStorage.getItem(ADMIN_KEY);
  if (known && known !== hash) throw new Error("رمز اشتباه است.");
  try {
    localStorage.setItem(ADMIN_KEY, hash);
  } catch {
    /* بی‌اهمیت */
  }
}

export async function saveMenu(password: string, categories: Category[]): Promise<SaveMode> {
  const result = await postJson("/api/menu", { password, menu: { categories } });
  if (result.ok) {
    clearLocalMenu();
    return "cloud";
  }
  if (isRealError(result.status)) throw new Error(result.error || "ذخیره نشد.");

  await localAuth(password);
  writeLocalMenu(categories);
  return "local";
}

export async function resetMenu(password: string): Promise<SaveMode> {
  const result = await postJson("/api/menu/reset", { password });
  if (result.ok) {
    clearLocalMenu();
    return "cloud";
  }
  if (isRealError(result.status)) throw new Error(result.error || "بازگردانی نشد.");

  await localAuth(password);
  clearLocalMenu();
  return "local";
}
