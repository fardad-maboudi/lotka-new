import { CartView } from "@/components/cart-view";
import { PageHero } from "@/components/ui";

export const metadata = { title: "سبد خرید" };

export default function CartPage() {
  return (
    <main>
      <PageHero
        eyebrow="سبد خرید"
        title="سبد خرید شما"
        description="تعداد هر کالا را تغییر دهید یا حذف کنید. مبلغ نهایی پس از توزین بسته‌ها تعیین می‌شود."
        breadcrumbs={[{ label: "خانه", href: "/" }, { label: "سبد خرید" }]}
      />
      <div className="container-lotka -mt-6 pb-24">
        <CartView />
      </div>
    </main>
  );
}
