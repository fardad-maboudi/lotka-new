import { getDemoUser } from "@/lib/data";
import { AddressSettingsForm } from "@/components/account-settings";

export const dynamic = "force-dynamic";

export const metadata = { title: "آدرس تحویل" };

export default async function AccountAddressPage() {
  const user = await getDemoUser();

  return (
    <div className="space-y-6">
      <AddressSettingsForm
        user={{
          province: user.province,
          city: user.city,
          address: user.address,
          postalCode: user.postalCode,
        }}
      />
    </div>
  );
}
