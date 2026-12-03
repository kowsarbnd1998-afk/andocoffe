import { useEffect, useState } from "react";
import { motion } from "motion/react";
import * as QRCode from "qrcode";
import { ArrowLeft, AtSign, Clock, Leaf, Lock, MapPin, QrCode, Sparkles } from "lucide-react";
import { CoffeePourMenu, type CoffeeItem } from "@/components/ui/coffee-pour-menu";
import { BeanStage } from "@/components/bean-stage";
import { MenuEditor } from "@/components/menu-editor";
import { CATEGORIES, DEFAULT_CATEGORIES, findItem, formatPrice, type Category, type MenuItem } from "@/data/menu";
import { loadMenu } from "@/lib/menu-store";

const INSTAGRAM = "ando_caffe_bnd";
const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM}`;
const PAGE_URL = `${window.location.origin}${window.location.pathname}`;
const SITE_URL = window.location.origin;
const SITE_HOST = window.location.host;
const ADDRESS = "بندرعباس، شهرک پیامبر اعظم، پشت درمانگاه ایساتیس";

/** آیتم‌های دارای دستور دم‌آوری را به فرمت صحنهٔ ریختن تبدیل می‌کند. */
function toPourItems(items: MenuItem[]): CoffeeItem[] {
  return items
    .filter((i) => i.pour)
    .map((i) => ({
      id: i.id,
      name: i.name,
      subtitle: i.subtitle,
      description: i.desc,
      ...i.pour!,
    }));
}

/** صحنهٔ زندهٔ بالای صفحه: نوشیدنی‌ها انیمیشن دم‌آوری، بقیه کارت انتخاب. */
function StagePanel({ item }: { item: MenuItem }) {
  if (item.pour) {
    return (
      <div className="space-y-3">
        <BeanStage drink={{ id: item.id, name: item.name }} />
        <div className="glass-soft flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <span className="text-[12px] text-[#b1a094]">
            قیمت {item.name} <span className="text-[#8b7a6c]">· {item.subtitle}</span>
          </span>
          <Price value={item.price} />
        </div>
      </div>
    );
  }

  return (
    <div className="glass relative overflow-hidden rounded-[32px]">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        {item.image && (
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070708] via-[#070708]/25 to-transparent" />
        <span className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-full border border-[#ff7a18]/40 bg-black/55 px-3 py-1 text-[11px] text-[#ffc38a] backdrop-blur">
          <span className="neon-dot" />
          انتخاب شما
        </span>
      </div>

      <div className="relative flex items-end justify-between gap-4 p-5 sm:p-6">
        <div>
          <p className="text-[11px] text-[#a08d7d]">{item.subtitle}</p>
          <h3 className="mt-1 text-xl font-bold text-[#fff3e6]">{item.name}</h3>
          <p className="mt-1 max-w-xs text-[12.5px] leading-relaxed text-[#c9b6a6]">{item.desc}</p>
        </div>
        <div className="shrink-0 text-left">
          <p className="text-lg font-bold neon-text">{formatPrice(item.price)}</p>
          <p className="text-[10.5px] text-[#a08d7d]">تومان</p>
        </div>
      </div>
    </div>
  );
}

function Price({ value }: { value: number }) {
  return (
    <span className="inline-flex items-baseline gap-1 whitespace-nowrap">
      <span className="text-[15px] font-bold text-[#ffb067]">{formatPrice(value)}</span>
      <span className="text-[10px] text-[#9c8878]">تومان</span>
    </span>
  );
}

export default function App() {
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [itemId, setItemId] = useState(CATEGORIES[0].items[0].id);
  const [catId, setCatId] = useState(CATEGORIES[0].id);
  const [editing, setEditing] = useState(false);
  const [qr, setQr] = useState("");

  useEffect(() => {
    let alive = true;
    loadMenu()
      .then((saved) => {
        if (alive && saved && saved.length) setCategories(saved as Category[]);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // کد QR همیشه به همین آدرس باز می‌شود؛ هر دامنه‌ای که سایت رویش باشد
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(PAGE_URL, {
      margin: 1,
      width: 512,
      color: { dark: "#ff7a18ff", light: "#0a0a0bff" },
    })
      .then((dataUrl) => {
        if (alive) setQr(dataUrl);
      })
      .catch(() => {
        /* اگر ساخت کد ممکن نشد، همان کد QR آمادهٔ /img/qr.svg نمایش داده می‌شود */
      });
    return () => {
      alive = false;
    };
  }, []);

  const item = findItem(categories, itemId);
  const category = categories.find((c) => c.id === catId) ?? categories[0];
  const pourItems = category ? toPourItems(category.items) : [];

  const select = (next: string) => setItemId(next);

  if (!item || !category) {
    return (
      <div className="grid min-h-screen place-items-center p-8 text-center text-[#b1a094]">
        <div>
          <p className="text-lg font-bold text-[#fff3e6]">منو در حال آماده‌سازی است…</p>
          <p className="mt-2 text-[12.5px]">اگر این پیام ماند، از منوی مدیریت منو را بازگردانی کن.</p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="mt-4 rounded-full border border-[#ff7a18]/40 px-4 py-2 text-[12.5px] text-[#ffb067]"
          >
            مدیریت منو
          </button>
          {editing && (
            <MenuEditor
              categories={categories.length ? categories : DEFAULT_CATEGORIES}
              defaults={DEFAULT_CATEGORIES}
              onClose={() => setEditing(false)}
              onSaved={(next) => setCategories(next.length ? next : DEFAULT_CATEGORIES)}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-screen">
      {/* هاله‌های نئونی */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-32 top-[-12%] h-[38rem] w-[38rem] rounded-full bg-[#ff7a18]/8 blur-[130px]" />
        <div className="absolute left-[-12%] top-[34%] h-[26rem] w-[26rem] rounded-full bg-[#ff7a18]/5 blur-[120px]" />
        <div className="absolute bottom-[-12%] left-1/3 h-[24rem] w-[24rem] rounded-full bg-[#ff6a00]/6 blur-[130px]" />
      </div>

      {/* هدر */}
      <header className="sticky top-0 z-50 px-4 pt-4">
        <div className="glass mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full px-3 py-2.5 sm:px-5">
          <a href="#top" className="flex items-center gap-2.5">
            <img
              src="/img/logo.jpg"
              alt="لوگوی کافه آندو"
              className="h-10 w-10 rounded-full border border-[#ff7a18]/50 object-cover shadow-[0_0_18px_-4px_rgba(255,122,24,0.7)]"
            />
            <span className="leading-none">
              <span className="block text-[15px] font-extrabold tracking-tight text-[#fff3e6]">
                کافه آندو
              </span>
              <span className="mt-0.5 block font-display text-[10px] tracking-[0.3em] text-[#ff9a4d]">
                ANDO COFFEE
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-1 text-[13px] text-[#d9c8ba] md:flex">
            {[
              ["منو", "#menu"],
              ["دسته‌بندی‌ها", "#categories"],
              ["اسکن QR", "#qr"],
              ["آدرس", "#visit"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-1.5 transition-colors hover:bg-[#ff7a18]/12 hover:text-white"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              dir="ltr"
              className="hidden items-center gap-1.5 rounded-full border border-[#ff7a18]/35 px-3.5 py-2 text-[11.5px] text-[#ffc38a] transition-colors hover:bg-[#ff7a18]/12 sm:inline-flex"
            >
              <AtSign className="h-3.5 w-3.5" />
              {INSTAGRAM}
            </a>
            <a
              href="#menu"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-br from-[#ffb067] to-[#ff6a00] px-4 py-2 text-[12.5px] font-bold text-[#1a0d04] shadow-[0_0_24px_-6px_rgba(255,122,24,0.8)] transition-transform hover:-translate-y-0.5"
            >
              دیدن منو
              <ArrowLeft className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* هیرو */}
        <section className="mx-auto max-w-6xl px-5 pb-14 pt-12 sm:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="glass-soft inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11.5px] text-[#ffc38a]">
                <span className="neon-dot" />
                بندرعباس · برشته‌کاری تازه هر هفته
              </span>

              <h1 className="mt-6 text-[clamp(2.2rem,5.8vw,4rem)] font-extrabold leading-[1.18] tracking-[-0.02em] text-[#fff6ec]">
                قهوه را نبین،
                <br />
                <span className="text-gradient">دم شدنش را ببین.</span>
              </h1>

              <p className="mt-5 max-w-lg text-[15px] leading-[1.95] text-[#c9b6a6] sm:text-base">
                در منوی زندهٔ کافه آندو، آیتم‌های منو را انتخاب کنید و آماده‌سازی‌شان را ببینید: سنگ‌آسیاب
                می‌چرخد، عصاره می‌نشیند و فنجان در همین صفحه پر می‌شود.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#menu"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-[#ffb067] to-[#ff6a00] px-6 py-3 text-sm font-bold text-[#1a0d04] shadow-[0_18px_45px_-18px_rgba(255,122,24,0.9)] transition-transform hover:-translate-y-0.5"
                >
                  دیدن منوی کامل
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </a>
                <a
                  href="#qr"
                  className="glass-soft inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[#f0dcc5] transition-colors hover:bg-[#ff7a18]/12"
                >
                  <QrCode className="h-4 w-4 text-[#ff9a4d]" />
                  اسکن QR کافه
                </a>
              </div>

              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-[#ff7a18]/20 pt-6">
                {[
                  ["۳۹ ثانیه", "زمان عصاره‌گیری"],
                  ["۹۱", "امتیاز کاپینگ"],
                  ["۶", "دستهٔ منو"],
                ].map(([v, k]) => (
                  <div key={k}>
                    <dt className="text-[10.5px] tracking-wide text-[#a08d7d]">{k}</dt>
                    <dd className="mt-1 text-xl font-bold text-[#fff3e6]">{v}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>

            <motion.div
              id="live"
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="relative scroll-mt-28"
            >
              <div className="pointer-events-none absolute -inset-3 rounded-[40px] bg-[#ff7a18]/10 blur-2xl" />
              <StagePanel item={item} />
            </motion.div>
          </div>
        </section>

        {/* منو */}
        <motion.section
          id="menu"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-20"
        >
          <div className="glass rounded-[40px] p-4 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4 px-2 pt-2">
              <div>
                <span className="inline-flex items-center gap-2 text-[11.5px] font-medium tracking-wide text-[#ff9a4d]">
                  <Sparkles className="h-3.5 w-3.5" />
                  منوی زنده · هر انتخاب یک اجرا
                </span>
                <h2 className="mt-2 text-[clamp(1.6rem,3.4vw,2.4rem)] font-extrabold tracking-tight text-[#fff3e6]">
                  انتخاب شما، دستور این فنجان را می‌نویسد.
                </h2>
              </div>
              <p className="max-w-sm text-[12.5px] leading-relaxed text-[#b1a094]">
                روی هر آیتم بزنید تا صحنهٔ بالای صفحه همان لحظه عوض شود؛ آماده‌سازی را مرحله‌به‌مرحله
                می‌بینید.
              </p>
            </div>

            {/* دسته‌بندی‌ها */}
            <div
              id="categories"
              className="mt-6 flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {categories.map((c) => {
                const active = c.id === category.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCatId(c.id)}
                    aria-pressed={active}
                    className={`snap-start whitespace-nowrap rounded-full border px-4 py-2 text-[12.5px] transition-all ${
                      active
                        ? "border-[#ff7a18]/70 bg-[#ff7a18]/15 text-[#ffd0a1] shadow-[0_0_22px_-8px_rgba(255,122,24,0.9)]"
                        : "border-white/10 bg-white/[0.03] text-[#b1a094] hover:border-[#ff7a18]/35 hover:text-[#e6d5c5]"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              {category.kind === "pour" && pourItems.length === 0 ? (
                <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-8 text-center text-[12.5px] text-[#8b7a6c]">
                  هنوز نوشیدنی‌ای در این دسته نیست. از «ویرایش منو» یک آیتم اضافه کن.
                </p>
              ) : category.kind === "pour" ? (
                <div className="overflow-hidden rounded-[32px]">
                  <CoffeePourMenu items={pourItems} value={itemId} onValueChange={select} />
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {category.items.map((it) => {
                    const active = it.id === itemId;
                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => select(it.id)}
                        aria-pressed={active}
                        className={`group relative overflow-hidden rounded-[26px] border text-right transition-all ${
                          active
                            ? "border-[#ff7a18]/70 shadow-[0_0_34px_-12px_rgba(255,122,24,0.8)]"
                            : "border-white/10 hover:border-[#ff7a18]/45"
                        }`}
                      >
                        <div className="relative aspect-[4/3] overflow-hidden">
                          {it.image && (
                            <img
                              src={it.image}
                              alt={it.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/35 to-transparent" />
                          {it.badge && (
                            <span className="absolute right-3 top-3 rounded-full border border-[#ff7a18]/45 bg-black/60 px-2.5 py-1 text-[10.5px] text-[#ffc38a] backdrop-blur">
                              {it.badge}
                            </span>
                          )}
                          {active && (
                            <span className="absolute left-3 top-3 rounded-full bg-[#ff7a18] px-2.5 py-1 text-[10.5px] font-bold text-[#170a03]">
                              انتخاب شد
                            </span>
                          )}
                        </div>

                        <div className="relative -mt-10 px-4 pb-4">
                          <p className="text-[11px] text-[#a08d7d]">{it.subtitle}</p>
                          <h3 className="mt-0.5 text-[15.5px] font-bold text-[#fff3e6]">{it.name}</h3>
                          <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[#b1a094]">
                            {it.desc}
                          </p>
                          <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-3">
                            <Price value={it.price} />
                            <span
                              className={`text-[11px] ${active ? "text-[#ffb067]" : "text-[#8b7a6c] group-hover:text-[#ffb067]"}`}
                            >
                              {active ? "در صحنهٔ زنده" : "انتخاب کن"}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <p className="mt-4 px-2 text-[11.5px] leading-relaxed text-[#8b7a6c]">
              {category.note} · قیمت‌ها به تومان است؛ از «ویرایش منو» پایین صفحه هر وقت خواستی عوضشان کن.
            </p>
          </div>
        </motion.section>

        {/* QR */}
        <motion.section
          id="qr"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-20"
        >
          <div className="grid gap-4 md:grid-cols-[0.85fr_1.15fr]">
            <div className="glass relative overflow-hidden rounded-[32px] p-6 text-center sm:p-8">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[#ff7a18]/12 blur-2xl sweep" />
              <p className="relative text-[11px] tracking-[0.25em] text-[#ff9a4d]">SCAN · اسکن کن</p>
              <div className="relative mx-auto mt-5 w-full max-w-[240px] rounded-2xl border border-[#ff7a18]/40 bg-[#0a0a0b] p-3 shadow-[0_0_40px_-12px_rgba(255,122,24,0.9)]">
                <img src={qr || "/img/qr.svg"} alt="کد QR منوی کافه آندو" className="h-auto w-full" />
              </div>
              <p className="relative mt-5 text-[13px] text-[#e6d5c5]">
                دوربین گوشی را روی کد بگیر تا منوی زنده باز شود.
              </p>
              <a
                href={SITE_URL}
                dir="ltr"
                className="relative mt-2 inline-block font-display text-[11.5px] tracking-wide text-[#ffb067] hover:underline"
              >
                {SITE_HOST}
              </a>
            </div>

            <div className="glass flex flex-col justify-between rounded-[32px] p-6 sm:p-8">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#ff7a18]/30 bg-[#ff7a18]/8 px-3 py-1 text-[11px] text-[#ffc38a]">
                  <QrCode className="h-3.5 w-3.5" />
                  برای روی میز و ویترین
                </span>
                <h2 className="mt-4 text-[clamp(1.4rem,3vw,2rem)] font-extrabold tracking-tight text-[#fff3e6]">
                  منو را با خودت ببر.
                </h2>
                <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-[#b1a094]">
                  این کد همین سایت را باز می‌کند؛ می‌توانی چاپش کنی و روی میزها بگذاری. کافی است لینک سایت
                  عوض شود و کد دوباره ساخته شود.
                </p>
              </div>

              <div className="mt-6 grid gap-3 text-[13px] text-[#e6d2bc] sm:grid-cols-2">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-colors hover:border-[#ff7a18]/40"
                >
                  <AtSign className="h-4 w-4 shrink-0 text-[#ff9a4d]" />
                  <span dir="ltr" className="font-display tracking-wide">
                    @{INSTAGRAM}
                  </span>
                </a>
                <a
                  href="#visit"
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition-colors hover:border-[#ff7a18]/40"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-[#ff9a4d]" />
                  آدرس کافه
                </a>
              </div>
            </div>
          </div>
        </motion.section>

        {/* کافه */}
        <motion.section
          id="visit"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-16"
        >
          <div className="grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
            <div className="glass relative min-h-[300px] overflow-hidden rounded-[32px]">
              <img
                src="/img/pour.jpg"
                alt="ریختن اسپرسو از پرتافیلتر در فنجان"
                className="absolute inset-0 h-full w-full object-cover opacity-90"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070708] via-[#070708]/35 to-transparent" />
              <p className="absolute bottom-6 right-6 max-w-sm text-[13.5px] leading-relaxed text-[#f4e3d0]">
                «هر فنجان، یک اجرای کوتاه است؛ نه یک محصول آماده.»
                <span className="mt-2 block text-[11px] text-[#ffb067]">— تیم آندو</span>
              </p>
            </div>

            <div className="glass flex flex-col justify-between rounded-[32px] p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-3">
                  <img
                    src="/img/logo.jpg"
                    alt="لوگوی کافه آندو"
                    className="h-12 w-12 rounded-full border border-[#ff7a18]/45 object-cover"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-[#fff3e6]">کافه آندو</h3>
                    <p className="font-display text-[11px] tracking-[0.28em] text-[#ff9a4d]">
                      ANDO CAFFE
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-[12.5px] leading-relaxed text-[#b1a094]">
                  کافه‌ای کوچک با قهوهٔ تخصصی، بستنی دستی و کیک‌های تازه؛ دانه‌ها هر هفته برشته می‌شوند.
                </p>
              </div>

              <ul className="mt-6 space-y-4 text-[13px] text-[#e6d2bc]">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ff9a4d]" />
                  {ADDRESS}
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#ff9a4d]" />
                  هر روز ۹ صبح تا ۱۲ شب
                </li>
                <li className="flex items-start gap-3">
                  <AtSign className="mt-0.5 h-4 w-4 shrink-0 text-[#ff9a4d]" />
                  <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" dir="ltr" className="hover:underline">
                    @{INSTAGRAM}
                  </a>
                </li>
              </ul>

              <a
                href="#menu"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border border-[#ff7a18]/45 bg-[#ff7a18]/12 px-5 py-3 text-[13px] font-semibold text-[#ffd0a1] transition-colors hover:bg-[#ff7a18]/20"
              >
                منو را ببین
                <ArrowLeft className="h-4 w-4" />
              </a>
            </div>
          </div>
        </motion.section>
      </main>

      <footer className="border-t border-[#ff7a18]/18 px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-[11.5px] text-[#8b7a6c]">
          <div className="flex items-center gap-2">
            <img src="/img/logo.jpg" alt="" className="h-6 w-6 rounded-full object-cover" />
            <span>کافه آندو · قهوهٔ تخصصی بندرعباس</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2">
              <Leaf className="h-3.5 w-3.5 text-[#ff9a4d]" />
              ساخته‌شده با شیشه، نئون و کمی وسواس.
            </span>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#ff7a18]/35 px-3 py-1.5 text-[11px] text-[#ffb067] transition-colors hover:bg-[#ff7a18]/12"
            >
              <Lock className="h-3 w-3" />
              ویرایش منو و قیمت‌ها
            </button>
          </div>
        </div>
      </footer>

      {editing && (
        <MenuEditor
          categories={categories}
          defaults={DEFAULT_CATEGORIES}
          onClose={() => setEditing(false)}
          onSaved={(next) => setCategories(next.length ? next : DEFAULT_CATEGORIES)}
        />
      )}
    </div>
  );
}
