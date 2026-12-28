import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PageHero } from "@/components/ui";
import { pexels } from "@/lib/shop";

export const metadata = { title: "سوالات متداول" };

const GROUPS = [
  {
    title: "سفارش و محصولات",
    items: [
      { q: "چگونه سفارش ثبت کنم؟", a: "محصول موردنظر را به سبد اضافه کنید، سپس وارد مرحله‌ی تسویه شوید. آدرس، روش ارسال و پرداخت را انتخاب کنید و سفارش را نهایی کنید." },
      { q: "تازگی محصولات چگونه تضمین می‌شود؟", a: "ماهی و گوشت هر روز صبح تأمین و در سردخانه‌ی کنترل‌شده با دمای ۰ تا ۴ درجه نگهداری می‌شود. هر بسته تاریخ بسته‌بندی و بارکد دارد." },
      { q: "آیا محصولات بدون افزودنی هستند؟", a: "بله. هیچ ماده‌ی نگهدارنده یا افزودنی شیمیایی در محصولات تازه استفاده نمی‌شود. محصولات دودی با روش سنتی تولید می‌شوند." },
    ],
  },
  {
    title: "توزین و وزن متغیر",
    items: [
      { q: "وزن نهایی بسته چگونه مشخص می‌شود؟", a: "کالاهای وزن متغیر پس از تمیزکاری و بسته‌بندی توزین می‌شوند. وزن واقعی روی برچسب و در صفحه‌ی سفارش شما ثبت می‌شود." },
      { q: "اگر وزن نهایی کمتر یا بیشتر باشد چه می‌شود؟", a: "مابه‌التفاوت قیمت بر اساس قیمت هر کیلو محاسبه می‌شود. اگر کمتر باشد مبلغ به کیف پول شما اضافه می‌شود؛ اگر بیشتر باشد از کیف پول کسر می‌شود." },
      { q: "چرا قیمت نهایی با قیمت اولیه فرق دارد؟", a: "قیمت اولیه بر اساس وزن نامی بسته است. قیمت نهایی بر اساس وزن واقعی توزین‌شده تعیین می‌شود تا فقط برای گوشت و ماهی واقعاً تحویلی پرداخت کنید." },
    ],
  },
  {
    title: "پرداخت و کیف پول",
    items: [
      { q: "چه روش‌های پرداختی دارید؟", a: "پرداخت آنلاین از طریق درگاه امن بانکی و پرداخت در محل (کارت‌خوان یا نقد) در شهرهای پوشش‌داده‌شده." },
      { q: "کیف پول لوتکا چیست؟", a: "کیف پول مبالغ بازگشتی، مابه‌التفاوت وزن و شارژهای هدیه را نگه می‌دارد. می‌توانید تا کل موجودی را در سفارش بعدی استفاده کنید." },
    ],
  },
  {
    title: "ارسال و تحویل",
    items: [
      { q: "هزینه‌ی ارسال چقدر است؟", a: "هزینه بر اساس استان و روش ارسال محاسبه می‌شود. تهران از ۱ میلیون تومان و البرز و قم از ۱٫۵ میلیون تومان ارسال رایگان دارند." },
      { q: "آیا به همه‌ی استان‌ها ارسال می‌کنید؟", a: "در حال حاضر به ۸ استان کشور ارسال داریم و به‌زودی پوشش را گسترش می‌دهیم. استان شما در فهرست نیست؟ با پشتیبانی تماس بگیرید." },
      { q: "اگر در زمان تحویل نبودم چه؟", a: "پیک تا دو بار تماس می‌گیرد. در صورت عدم حضور، سفارش به نقطه‌ی تحویل امن منتقل یا با هماهنگی روز دیگری ارسال می‌شود." },
    ],
  },
];

export default function FaqPage() {
  return (
    <main>
      <PageHero
        eyebrow="راهنما"
        title="سوالات متداول"
        description="پاسخ سوال‌های رایج درباره‌ی سفارش، توزین، پرداخت و ارسال را اینجا پیدا کنید."
        image={pexels(34530208, 1600, 800)}
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "سوالات متداول" }]}
      />
      <div className="container-lotka -mt-6 grid gap-8 pb-24 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="card sticky top-28 space-y-2 p-5 text-sm font-bold">
            {GROUPS.map((g) => (
              <a key={g.title} href={`#${encodeURIComponent(g.title)}`} className="block rounded-xl px-3 py-2 text-navy/70 transition hover:bg-turq-soft hover:text-ocean">
                {g.title}
              </a>
            ))}
            <Link href="/shipping-policy" className="mt-3 block rounded-xl bg-navy px-3 py-2.5 text-center text-white transition hover:bg-ocean">
              شرایط ارسال و توزین
            </Link>
          </nav>
        </aside>
        <div className="space-y-10 lg:col-span-9">
          {GROUPS.map((g) => (
            <section key={g.title} id={encodeURIComponent(g.title)} className="scroll-mt-32">
              <h2 className="mb-5 text-xl font-black">{g.title}</h2>
              <div className="space-y-3">
                {g.items.map((item) => (
                  <details key={item.q} className="card group p-5 open:shadow-soft">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                      {item.q}
                      <ChevronDown className="h-5 w-5 shrink-0 text-ocean transition duration-300 group-open:rotate-180" />
                    </summary>
                    <p className="mt-4 text-sm leading-8 text-navy/70">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
