import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="grid size-20 place-items-center rounded-3xl bg-seafoam-50 text-4xl">🐟</span>
      <h1 className="mt-6 text-2xl font-black text-navy-900">این صفحه در دریا گم شده است!</h1>
      <p className="mt-3 text-[13px] leading-7 text-navy-800/60">
        صفحه‌ای که به دنبال آن بودید پیدا نشد. می‌توانید از فروشگاه لوتکا ادامه دهید.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-2xl bg-navy-800 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-ocean-600"
        >
          بازگشت به خانه
        </Link>
        <Link
          href="/products"
          className="rounded-2xl border border-navy-800/12 bg-white px-6 py-3.5 text-sm font-bold text-navy-800 transition hover:border-aqua-400"
        >
          مشاهده محصولات
        </Link>
      </div>
    </div>
  );
}
