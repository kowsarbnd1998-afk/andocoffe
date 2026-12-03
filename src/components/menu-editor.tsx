import { useState } from "react";
import { Image as ImageIcon, Lock, Plus, RotateCcw, Save, Trash2, X } from "lucide-react";
import type { Category } from "@/data/menu";
import { resetMenu, saveMenu } from "@/lib/menu-store";

const IMAGES = [
  "/img/cappuccino.jpg",
  "/img/pour.jpg",
  "/img/iced.jpg",
  "/img/affogato.jpg",
  "/img/icecream.jpg",
  "/img/cake.jpg",
  "/img/cookies.jpg",
  "/img/tea.jpg",
  "/img/beans.jpg",
];

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const field =
  "w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-[12.5px] text-[#fff3e6] outline-none transition-colors placeholder:text-white/25 focus:border-[#ff7a18]/60";

export function MenuEditor({
  categories,
  defaults,
  onClose,
  onSaved,
}: {
  categories: Category[];
  defaults: Category[];
  onClose: () => void;
  onSaved: (next: Category[]) => void;
}) {
  const [draft, setDraft] = useState<Category[]>(() => clone(categories));
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const updateItem = (ci: number, ii: number, patch: Partial<Category["items"][number]>) => {
    setDraft((d) => {
      const next = clone(d);
      next[ci].items[ii] = { ...next[ci].items[ii], ...patch };
      return next;
    });
  };

  const addItem = (ci: number) => {
    setDraft((d) => {
      const next = clone(d);
      const cat = next[ci];
      cat.items.push({
        id: `item-${Date.now()}-${cat.items.length}`,
        name: "آیتم تازه",
        subtitle: "",
        price: 0,
        desc: "",
        image: IMAGES[0],
        ...(cat.kind === "pour"
          ? { pour: { vessel: "demitasse" as const, layers: [{ type: "espresso" as const, amount: 0.72 }], crema: true } }
          : {}),
      });
      return next;
    });
  };

  const removeItem = (ci: number, ii: number) => {
    setDraft((d) => {
      const next = clone(d);
      next[ci].items.splice(ii, 1);
      return next;
    });
  };

  const addCategory = () => {
    setDraft((d) => [
      ...d,
      { id: `cat-${Date.now()}`, label: "دستهٔ تازه", note: "توضیح کوتاه", kind: "cards", items: [] },
    ]);
  };

  const removeCategory = (ci: number) => {
    setDraft((d) => d.filter((_, i) => i !== ci));
  };

  const LOCAL_NOTE =
    " ذخیره شد؛ چون دیتابیس سایت تنظیم نشده، این تغییرات فقط در همین مرورگر دیده می‌شود.";

  const save = async () => {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const mode = await saveMenu(password, draft);
      onSaved(draft);
      setMsg(
        mode === "cloud"
          ? "منو ذخیره شد و همین حالا برای همهٔ بازدیدکننده‌ها نمایش داده می‌شود."
          : `منو${LOCAL_NOTE}`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "ذخیره نشد.");
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      const mode = await resetMenu(password);
      setDraft(clone(defaults));
      onSaved(defaults);
      setMsg(mode === "cloud" ? "منوی پیش‌فرض بازگردانده شد." : `منوی پیش‌فرض${LOCAL_NOTE}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "بازگردانی نشد.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/80 p-3 py-8 backdrop-blur-sm sm:p-6">
      <div className="glass w-full max-w-3xl rounded-[28px] p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#fff3e6]">مدیریت منو</h2>
            <p className="mt-1 text-[11.5px] text-[#b1a094]">
              قیمت‌ها و آیتم‌ها را همین‌جا عوض کن؛ بعد «ذخیره روی سایت» را بزن.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/5 text-[#e6d5c5] hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {draft.map((cat, ci) => (
            <div key={cat.id} className="rounded-2xl border border-[#ff7a18]/20 bg-black/25 p-3 sm:p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <input
                  className={`${field} max-w-[180px] font-bold`}
                  value={cat.label}
                  onChange={(e) =>
                    setDraft((d) => {
                      const next = clone(d);
                      next[ci].label = e.target.value;
                      return next;
                    })
                  }
                  aria-label="نام دسته"
                />
                <span className="text-[10.5px] text-[#8b7a6c]">
                  {cat.kind === "pour" ? "صحنهٔ دم‌آوری" : "کارت عکس"} · {cat.items.length} آیتم
                </span>
                <div className="ms-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => addItem(ci)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#ff7a18]/40 px-2.5 py-1 text-[11px] text-[#ffb067] hover:bg-[#ff7a18]/12"
                  >
                    <Plus className="h-3 w-3" /> آیتم
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCategory(ci)}
                    className="grid h-7 w-7 place-items-center rounded-full border border-red-400/30 text-red-300 hover:bg-red-400/10"
                    aria-label="حذف دسته"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {cat.items.map((item, ii) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-white/8 bg-white/[0.02] p-2 sm:grid-cols-[1.4fr_0.8fr_1.2fr_auto]"
                  >
                    <input
                      className={field}
                      value={item.name}
                      aria-label="نام آیتم"
                      onChange={(e) => updateItem(ci, ii, { name: e.target.value })}
                    />
                    <div className="relative">
                      <input
                        className={`${field} pe-14`}
                        type="number"
                        min={0}
                        step={1000}
                        value={item.price}
                        aria-label="قیمت"
                        onChange={(e) => updateItem(ci, ii, { price: Number(e.target.value) || 0 })}
                      />
                      <span className="absolute end-2 top-1/2 -translate-y-1/2 text-[10px] text-[#8b7a6c]">
                        تومان
                      </span>
                    </div>
                    <select
                      className={field}
                      value={item.image ?? ""}
                      aria-label="عکس"
                      onChange={(e) => updateItem(ci, ii, { image: e.target.value || undefined })}
                    >
                      <option value="">بدون عکس</option>
                      {IMAGES.map((src) => (
                        <option key={src} value={src}>
                          {src.replace("/img/", "").replace(".jpg", "")}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeItem(ci, ii)}
                      className="grid h-9 w-9 place-items-center justify-self-end rounded-xl border border-red-400/30 text-red-300 hover:bg-red-400/10"
                      aria-label={`حذف ${item.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {cat.items.length === 0 && (
                  <p className="py-2 text-center text-[11.5px] text-[#8b7a6c]">این دسته خالی است.</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-[12px] text-[#e6d5c5] hover:bg-white/5"
          >
            <Plus className="h-3.5 w-3.5" /> دستهٔ تازه
          </button>
          <button
            type="button"
            onClick={() => setDraft(clone(defaults))}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-[12px] text-[#e6d5c5] hover:bg-white/5"
          >
            <RotateCcw className="h-3.5 w-3.5" /> برگرداندن به حالت اول (بدون ذخیره)
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-[#ff7a18]/25 bg-[#ff7a18]/6 p-3 sm:p-4">
          <label className="flex items-center gap-2 text-[11.5px] text-[#ffc38a]">
            <Lock className="h-3.5 w-3.5" />
            رمز مدیریت
          </label>
          <p className="mt-1 text-[10.5px] leading-relaxed text-[#b1a094]">
            بار اول یک رمز (حداقل ۴ کاراکتر) انتخاب کن؛ همین رمز برای ذخیره‌های بعدی لازم است. آن را
            جایی یادداشت کن.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              type="password"
              className={`${field} max-w-[220px]`}
              value={password}
              placeholder="رمز مدیریت"
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={save}
              disabled={busy || password.trim().length < 4}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-br from-[#ffb067] to-[#ff6a00] px-4 py-2.5 text-[12.5px] font-bold text-[#1a0d04] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" /> ذخیره روی سایت
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={busy || password.trim().length < 4}
              className="rounded-full border border-white/15 px-3 py-2.5 text-[12px] text-[#e6d5c5] hover:bg-white/5 disabled:opacity-40"
            >
              بازگردانی منوی پیش‌فرض
            </button>
          </div>
          {msg && <p className="mt-2 text-[11.5px] text-[#8fe0a8]">{msg}</p>}
          {error && <p className="mt-2 text-[11.5px] text-red-300">{error}</p>}
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-[10.5px] text-[#8b7a6c]">
          <ImageIcon className="h-3.5 w-3.5" />
          عکس آیتم‌ها از عکس‌های آمادهٔ کافه انتخاب می‌شود و قیمت‌ها به تومان است.
        </p>
      </div>
    </div>
  );
}
