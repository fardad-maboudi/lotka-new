import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-lotka grid min-h-[70vh] place-items-center py-24 text-center">
      <div className="animate-fade-up">
        <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full bg-turq-soft text-5xl animate-float-slow">🐠</div>
        <h1 className="text-4xl font-black">صفحه پیدا نشد</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-8 text-navy/65">
          این صفحه به دریا رفته یا آدرس آن اشتباه است. از فروشگاه ادامه دهید.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn-primary">بازگشت به خانه</Link>
          <Link href="/products" className="btn-ghost">مشاهده‌ی محصولات</Link>
        </div>
      </div>
    </main>
  );
}
