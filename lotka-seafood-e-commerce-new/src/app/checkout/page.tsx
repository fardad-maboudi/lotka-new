import { CheckoutForm } from "@/components/checkout-form";
import { PageHero } from "@/components/ui";
import { getDemoUser } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "تسویه حساب" };

export default async function CheckoutPage() {
  const user = await getDemoUser();
  return (
    <main>
      <PageHero
        eyebrow="تسویه حساب"
        title="ثبت و پرداخت سفارش"
        description="آدرس، روش ارسال و پرداخت را انتخاب کنید. هزینه‌ی ارسال و تخفیف‌ها همین‌جا محاسبه می‌شود."
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "سبد خرید", href: "/cart" }, { label: "تسویه" }]}
      />
      <div className="container-lotka -mt-6 pb-24">
        <CheckoutForm
          walletBalance={user.walletBalance}
          defaults={{ recipientName: user.name, phone: user.phone, address: "تهران، ونک، خیابان ملاصدرا، کوچه ۴، پلاک ۱۲، واحد ۳", postalCode: "1968765432" }}
        />
      </div>
    </main>
  );
}
