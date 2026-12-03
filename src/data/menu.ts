/**
 * منوی کافه آندو — تنها فایلی که برای کم و زیاد کردن آیتم‌ها لازم است.
 *
 * برای اضافه کردن آیتم: یک شیء تازه به آرایهٔ items همان دسته اضافه کن.
 * برای حذف: همان خط را پاک کن. برای تغییر قیمت: عدد price را عوض کن (تومان).
 *
 * اگر آیتم `pour` داشته باشد، در صحنهٔ زندهٔ بالای صفحه با انیمیشن
 * دانه → آسیاب → عصاره → فنجان نشان داده می‌شود. آیتم‌های بدون pour
 * به شکل کارت عکس نمایش داده می‌شوند.
 */

export type PourSpec = {
  vessel: "demitasse" | "glass-mug" | "cup" | "tall-glass";
  layers: { type: "espresso" | "water" | "milk"; amount: number }[];
  crema?: boolean;
  foam?: number;
  art?: "heart" | "none";
  blend?: number;
};

export type MenuItem = {
  id: string;
  name: string;
  subtitle?: string;
  price: number;
  desc?: string;
  image?: string;
  badge?: string;
  pour?: PourSpec;
};

export type Category = {
  id: string;
  label: string;
  note: string;
  kind: "pour" | "cards";
  items: MenuItem[];
};

export const CATEGORIES: Category[] = [
  {
    id: "espresso",
    label: "اسپرسو",
    note: "تک و دوبل، تازه آسیاب‌شده",
    kind: "pour",
    items: [
      {
        id: "espresso-single",
        name: "اسپرسو تک",
        subtitle: "۳۰ میلی‌لیتر · یک شات",
        price: 55000,
        desc: "یک شات کوتاه با کرمای طلایی و پایان شیرین",
        pour: { vessel: "demitasse", layers: [{ type: "espresso", amount: 0.72 }], crema: true },
      },
      {
        id: "espresso-double",
        name: "اسپرسو دوبل",
        subtitle: "۶۰ میلی‌لیتر · دو شات",
        price: 75000,
        desc: "دو شات پرپیکر، غلیظ‌تر و با بدنهٔ بلندتر",
        pour: { vessel: "demitasse", layers: [{ type: "espresso", amount: 0.92 }], crema: true },
      },
      {
        id: "ristretto",
        name: "ریسترتو",
        subtitle: "۲۰ میلی‌لیتر · شیرین‌تر",
        price: 60000,
        desc: "عصارهٔ کوتاه‌تر؛ شیرین‌تر و کم‌تلخ‌تر از اسپرسو",
        pour: { vessel: "demitasse", layers: [{ type: "espresso", amount: 0.5 }], crema: true },
      },
    ],
  },
  {
    id: "hot",
    label: "نوشیدنی گرم",
    note: "با شیر تازه و بخار آرام",
    kind: "pour",
    items: [
      {
        id: "americano",
        name: "آمریکانو",
        subtitle: "۲۴۰ میلی‌لیتر · ملایم",
        price: 70000,
        desc: "اسپرسو روی آب گرم",
        pour: {
          vessel: "glass-mug",
          layers: [
            { type: "water", amount: 0.54 },
            { type: "espresso", amount: 0.24 },
          ],
          crema: true,
          blend: 0.9,
        },
      },
      {
        id: "cappuccino",
        name: "کاپوچینو",
        subtitle: "۱۸۰ میلی‌لیتر · مخملی",
        price: 85000,
        desc: "اسپرسو با شیر بخارپز و فوم",
        image: "/img/cappuccino.jpg",
        pour: {
          vessel: "cup",
          layers: [
            { type: "espresso", amount: 0.3 },
            { type: "milk", amount: 0.44 },
          ],
          foam: 0.14,
          art: "heart",
        },
      },
      {
        id: "latte",
        name: "لاته",
        subtitle: "۳۰۰ میلی‌لیتر · نرم",
        price: 90000,
        desc: "اسپرسو با شیر فراوان و میکروفوم",
        image: "/img/cappuccino.jpg",
        pour: {
          vessel: "tall-glass",
          layers: [
            { type: "espresso", amount: 0.25 },
            { type: "milk", amount: 0.51 },
          ],
          foam: 0.11,
          blend: 0.15,
        },
      },
      {
        id: "mocha",
        name: "موکا",
        subtitle: "۲۸۰ میلی‌لیتر · شکلاتی",
        price: 105000,
        desc: "اسپرسو، شیر و شکلات تلخ",
        image: "/img/cake.jpg",
        pour: {
          vessel: "cup",
          layers: [
            { type: "espresso", amount: 0.26 },
            { type: "milk", amount: 0.5 },
          ],
          foam: 0.12,
          blend: 0.4,
        },
      },
    ],
  },
  {
    id: "cold",
    label: "نوشیدنی سرد",
    note: "روی یخ، با عصارهٔ تازه",
    kind: "cards",
    items: [
      {
        id: "iced-latte",
        name: "آیس لاته",
        subtitle: "۳۰۰ میلی‌لیتر",
        price: 95000,
        desc: "لایه‌های اسپرسو و شیر سرد روی یخ",
        image: "/img/iced.jpg",
        badge: "پرفروش",
      },
      {
        id: "iced-americano",
        name: "آیس آمریکانو",
        subtitle: "۳۲۰ میلی‌لیتر",
        price: 75000,
        desc: "اسپرسو دوبل، آب سرد و یخ فراوان",
        image: "/img/iced.jpg",
      },
      {
        id: "cold-brew",
        name: "کلد برو",
        subtitle: "۳۵۰ میلی‌لیتر",
        price: 90000,
        desc: "دم سرد ۱۸ ساعته؛ نرم و بدون تلخی",
        image: "/img/iced.jpg",
      },
      {
        id: "affogato",
        name: "آفوگاتو",
        subtitle: "بستنی + اسپرسو",
        price: 110000,
        desc: "یک اسکوپ بستنی وانیلی که اسپرسو رویش می‌ریزد",
        image: "/img/affogato.jpg",
        badge: "ویژه",
      },
      {
        id: "iced-mocha",
        name: "شیک موکا",
        subtitle: "۴۰۰ میلی‌لیتر",
        price: 125000,
        desc: "قهوه، شکلات و شیر با بستنی",
        image: "/img/icecream.jpg",
      },
    ],
  },
  {
    id: "icecream",
    label: "بستنی",
    note: "دستی، با مواد طبیعی",
    kind: "cards",
    items: [
      {
        id: "scoop-single",
        name: "بستنی تک‌اسکوپ",
        subtitle: "وانیل، شکلات یا پسته",
        price: 60000,
        desc: "یک اسکوپ با تاپینگ دلخواه",
        image: "/img/icecream.jpg",
      },
      {
        id: "scoop-double",
        name: "بستنی دوبل",
        subtitle: "دو طعم",
        price: 95000,
        desc: "دو اسکوپ دلخواه در کاسهٔ سرامیکی",
        image: "/img/icecream.jpg",
      },
      {
        id: "scoop-triple",
        name: "بستنی سه‌اسکوپ",
        subtitle: "برای دو نفر",
        price: 135000,
        desc: "سه اسکوپ با خامه و سس شکلات",
        image: "/img/icecream.jpg",
        badge: "محبوب",
      },
      {
        id: "saffron-icecream",
        name: "بستنی زعفرانی",
        subtitle: "سنتی، با خلال پسته",
        price: 85000,
        desc: "زعفران قائنات و شیر تازه",
        image: "/img/icecream.jpg",
      },
      {
        id: "affogato-bowl",
        name: "آفوگاتو آندو",
        subtitle: "بستنی + اسپرسو دوبل",
        price: 115000,
        desc: "بستنی وانیلی زیر شات دوبل اسپرسو",
        image: "/img/affogato.jpg",
      },
    ],
  },
  {
    id: "bakery",
    label: "کیک و کوکی",
    note: "پخت روزانه، محدود",
    kind: "cards",
    items: [
      {
        id: "cheesecake",
        name: "چیزکیک نیویورکی",
        subtitle: "با سس تمشک",
        price: 95000,
        desc: "بافت غلیظ و خامهٔ پنیر تازه",
        image: "/img/cake.jpg",
      },
      {
        id: "chocolate-cake",
        name: "کیک شکلاتی",
        subtitle: "سه لایه",
        price: 90000,
        desc: "شکلات تلخ ۷۰٪ با گاناش",
        image: "/img/cake.jpg",
        badge: "پیشنهاد سرآشپز",
      },
      {
        id: "brownie",
        name: "براونی",
        subtitle: "با گردو",
        price: 75000,
        desc: "وسط نرم، روی ترک‌خورده",
        image: "/img/cake.jpg",
      },
      {
        id: "cookie-classic",
        name: "کوکی شکلات‌چیپ",
        subtitle: "تازه از تنور",
        price: 45000,
        desc: "کرهٔ حیوانی و تکه‌های شکلات",
        image: "/img/cookies.jpg",
      },
      {
        id: "cookie-double",
        name: "کوکی دوبل چاکلت",
        subtitle: "با مغز شکلات",
        price: 55000,
        desc: "شکلات ذوب‌شده در مرکز",
        image: "/img/cookies.jpg",
      },
    ],
  },
  {
    id: "tea",
    label: "چای و دمنوش",
    note: "دم‌کرده در قوری شیشه‌ای",
    kind: "cards",
    items: [
      {
        id: "black-tea",
        name: "چای سیاه",
        subtitle: "با نبات",
        price: 35000,
        desc: "چای سیلان دم‌کرده، همراه نبات زعفرانی",
        image: "/img/tea.jpg",
      },
      {
        id: "green-tea",
        name: "چای سبز",
        subtitle: "با لیمو",
        price: 40000,
        desc: "برگ چای سبز ژاپنی با عطر لیمو",
        image: "/img/tea.jpg",
      },
      {
        id: "herbal-orange",
        name: "دمنوش بهارنارنج",
        subtitle: "آرام‌بخش",
        price: 45000,
        desc: "شکوفهٔ نارنج خشک‌شده در آب ۸۰ درجه",
        image: "/img/tea.jpg",
      },
      {
        id: "herbal-saffron",
        name: "دمنوش زعفران و هل",
        subtitle: "گرم و معطر",
        price: 50000,
        desc: "زعفران، هل سبز و کمی عسل",
        image: "/img/tea.jpg",
      },
      {
        id: "masala-chai",
        name: "چای ماسالا",
        subtitle: "با شیر",
        price: 70000,
        desc: "ادویهٔ هندی، شیر بخارپز و چای سیاه",
        image: "/img/tea.jpg",
      },
    ],
  },
];

export const ALL_ITEMS = CATEGORIES.flatMap((c) => c.items);

/** منوی پیش‌فرض؛ دکمهٔ «بازگردانی» در ویرایشگر همین را برمی‌گرداند. */
export const DEFAULT_CATEGORIES = CATEGORIES;

export const findItem = (categories: Category[], id: string) =>
  categories.flatMap((c) => c.items).find((i) => i.id === id);

/** ۵۵۰۰۰ → «۵۵٬۰۰۰» */
export const formatPrice = (n: number) => n.toLocaleString("fa-IR");
