/**
 * Vercel Function برای منوی کافه آندو
 *
 *   GET  /api/menu        → { menu, hasAdmin }
 *   POST /api/menu        → { password, menu }   (بار اول رمز ساخته می‌شود)
 *   POST /api/menu/reset  → { password }
 *
 * ذخیره‌سازی: یک دیتابیس Redis رایگان از Vercel Marketplace (Upstash) که
 * خودِ ورکل متغیرهای KV_REST_API_URL / KV_REST_API_TOKEN را تزریق می‌کند.
 * اگر این متغیرها تنظیم نشده باشند، API با کد 503 پاسخ می‌دهد و سایت
 * به‌طور خودکار تغییرات را در همان مرورگر (localStorage) نگه می‌دارد.
 */

import { createHash } from "node:crypto";

const MENU_KEY = "ando:menu:v3";
const ADMIN_KEY = "ando:admin:v3";
const MAX_BYTES = 200_000;

function store() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

async function redisGet(cfg, key) {
  const res = await fetch(`${cfg.url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${cfg.token}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`redis get ${res.status}`);
  const data = await res.json();
  const value = data?.result;
  return typeof value === "string" && value.length ? value : null;
}

async function redisSet(cfg, key, value) {
  const res = await fetch(`${cfg.url}/set/${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "content-type": "text/plain" },
    body: value,
  });
  if (!res.ok) throw new Error(`redis set ${res.status}`);
}

async function redisDel(cfg, key) {
  const res = await fetch(`${cfg.url}/del/${encodeURIComponent(key)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${cfg.token}` },
  });
  if (!res.ok) throw new Error(`redis del ${res.status}`);
}

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function readBody(req) {
  const body = req.body;
  if (!body) return null;
  if (typeof body === "object") return body;
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");

  const url = new URL(req.url, `https://${req.headers.host || "localhost"}`);
  const cfg = store();

  if (!cfg) {
    return res.status(503).json({
      error:
        "این نسخه روی Vercel بدون دیتابیس اجرا می‌شود؛ تغییرات فقط در همین مرورگر ذخیره می‌شود.",
      storage: "none",
    });
  }

  try {
    if (url.pathname === "/api/menu" && req.method === "GET") {
      const stored = await redisGet(cfg, MENU_KEY);
      let menu = null;
      if (stored) {
        try {
          menu = JSON.parse(stored);
        } catch {
          menu = null;
        }
      }
      return res.status(200).json({ menu, hasAdmin: !!(await redisGet(cfg, ADMIN_KEY)) });
    }

    if (url.pathname === "/api/menu" && req.method === "POST") {
      if (!sameOrigin(req)) return res.status(403).json({ error: "درخواست نامعتبر." });
      const body = readBody(req);
      const password = typeof body?.password === "string" ? body.password.trim() : "";
      const menu = body?.menu;
      if (password.length < 4) return res.status(400).json({ error: "رمز باید حداقل ۴ کاراکتر باشد." });
      if (!menu || !Array.isArray(menu.categories)) return res.status(400).json({ error: "منو نامعتبر است." });

      const saved = JSON.stringify(menu);
      if (saved.length > MAX_BYTES) return res.status(413).json({ error: "منو بیش از حد بزرگ است." });

      const admin = await redisGet(cfg, ADMIN_KEY);
      if (admin) {
        if (sha256(password) !== admin) return res.status(401).json({ error: "رمز اشتباه است." });
      } else {
        await redisSet(cfg, ADMIN_KEY, sha256(password));
      }

      await redisSet(cfg, MENU_KEY, saved);
      return res.status(200).json({ ok: true, mode: "cloud" });
    }

    if (url.pathname === "/api/menu/reset" && req.method === "POST") {
      if (!sameOrigin(req)) return res.status(403).json({ error: "درخواست نامعتبر." });
      const body = readBody(req);
      const password = typeof body?.password === "string" ? body.password.trim() : "";
      const admin = await redisGet(cfg, ADMIN_KEY);
      if (admin && sha256(password) !== admin) return res.status(401).json({ error: "رمز اشتباه است." });
      await redisDel(cfg, MENU_KEY);
      return res.status(200).json({ ok: true, mode: "cloud" });
    }

    return res.status(404).json({ error: "مسیر پیدا نشد." });
  } catch {
    return res.status(500).json({ error: "خطای سرور. کمی بعد دوباره تلاش کن." });
  }
}
