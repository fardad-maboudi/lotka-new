"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, MapPin, Save, UserRound } from "lucide-react";
import { PROVINCES } from "@/lib/shop";

type ProfileUser = {
  name: string;
  phone: string;
  email: string;
  nationalCode: string;
};

type AddressUser = {
  province: string;
  city: string;
  address: string;
  postalCode: string;
};

type SaveState = {
  status: "idle" | "loading" | "saved" | "error";
  message: string;
};

const IDLE_STATE: SaveState = { status: "idle", message: "" };

export function ProfileSettingsForm({ user }: { user: ProfileUser }) {
  const router = useRouter();
  const [profile, setProfile] = useState({
    name: user.name,
    phone: user.phone,
    email: user.email,
    nationalCode: user.nationalCode,
  });
  const [profileState, setProfileState] = useState<SaveState>(IDLE_STATE);

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileState({ status: "loading", message: "" });
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "profile", ...profile }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "ذخیره‌ی اطلاعات با خطا مواجه شد.");
      }
      setProfileState({ status: "saved", message: "اطلاعات عمومی ذخیره شد." });
      router.refresh();
    } catch (err) {
      setProfileState({
        status: "error",
        message: err instanceof Error ? err.message : "خطا در ذخیره‌ی اطلاعات.",
      });
    }
  }

  return (
    <form onSubmit={saveProfile} className="card p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-turq-soft text-ocean">
          <UserRound className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-black">اطلاعات عمومی</h2>
          <p className="text-xs text-navy/55">نام، شماره تماس و اطلاعات شناسایی حساب خود را ویرایش کنید.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-bold text-navy/70 sm:col-span-2">
          نام و نام خانوادگی
          <input
            name="name"
            required
            value={profile.name}
            onChange={(e) => {
              setProfile((prev) => ({ ...prev, name: e.target.value }));
              setProfileState(IDLE_STATE);
            }}
            placeholder="مثال: علی محمدی"
            className="input"
          />
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          شماره موبایل
          <input
            name="phone"
            required
            dir="ltr"
            value={profile.phone}
            onChange={(e) => {
              setProfile((prev) => ({ ...prev, phone: e.target.value }));
              setProfileState(IDLE_STATE);
            }}
            placeholder="09121234567"
            className="input"
          />
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          کد ملی (اختیاری)
          <input
            name="nationalCode"
            dir="ltr"
            inputMode="numeric"
            maxLength={10}
            value={profile.nationalCode}
            onChange={(e) => {
              setProfile((prev) => ({ ...prev, nationalCode: e.target.value }));
              setProfileState(IDLE_STATE);
            }}
            placeholder="0012345678"
            className="input"
          />
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70 sm:col-span-2">
          ایمیل (اختیاری)
          <input
            name="email"
            type="email"
            dir="ltr"
            value={profile.email}
            onChange={(e) => {
              setProfile((prev) => ({ ...prev, email: e.target.value }));
              setProfileState(IDLE_STATE);
            }}
            placeholder="name@example.com"
            className="input"
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button type="submit" disabled={profileState.status === "loading"} className="btn-primary">
          <Save className="h-4 w-4" />
          {profileState.status === "loading" ? "در حال ذخیره..." : "ذخیره اطلاعات"}
        </button>
        {profileState.status === "saved" && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ocean">
            <CheckCircle2 className="h-4 w-4" /> {profileState.message}
          </span>
        )}
        {profileState.status === "error" && (
          <span className="text-xs font-bold text-coral">{profileState.message}</span>
        )}
      </div>
    </form>
  );
}

export function AddressSettingsForm({ user }: { user: AddressUser }) {
  const router = useRouter();
  const [addr, setAddr] = useState({
    province: user.province || "تهران",
    city: user.city,
    address: user.address,
    postalCode: user.postalCode,
  });
  const [addressState, setAddressState] = useState<SaveState>(IDLE_STATE);

  async function saveAddress(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAddressState({ status: "loading", message: "" });
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "address", ...addr }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "ذخیره‌ی آدرس با خطا مواجه شد.");
      }
      setAddressState({ status: "saved", message: "آدرس تحویل ذخیره شد." });
      router.refresh();
    } catch (err) {
      setAddressState({
        status: "error",
        message: err instanceof Error ? err.message : "خطا در ذخیره‌ی آدرس.",
      });
    }
  }

  return (
    <form onSubmit={saveAddress} className="card p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-turq-soft text-ocean">
          <MapPin className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-black">آدرس تحویل</h2>
          <p className="text-xs text-navy/55">نشانی پیش‌فرض برای ارسال سفارش‌های تازه و بسته‌بندی یخ‌دار.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          استان
          <select
            name="province"
            value={addr.province}
            onChange={(e) => {
              setAddr((prev) => ({ ...prev, province: e.target.value }));
              setAddressState(IDLE_STATE);
            }}
            className="input"
          >
            {PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70">
          شهر
          <input
            name="city"
            required
            value={addr.city}
            onChange={(e) => {
              setAddr((prev) => ({ ...prev, city: e.target.value }));
              setAddressState(IDLE_STATE);
            }}
            placeholder="تهران"
            className="input"
          />
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70 sm:col-span-2">
          آدرس کامل
          <textarea
            name="address"
            required
            rows={4}
            value={addr.address}
            onChange={(e) => {
              setAddr((prev) => ({ ...prev, address: e.target.value }));
              setAddressState(IDLE_STATE);
            }}
            placeholder="خیابان، کوچه، پلاک، واحد..."
            className="input"
          />
        </label>
        <label className="grid gap-2 text-xs font-bold text-navy/70 sm:col-span-2">
          کد پستی (۱۰ رقمی)
          <input
            name="postalCode"
            required
            dir="ltr"
            inputMode="numeric"
            maxLength={10}
            value={addr.postalCode}
            onChange={(e) => {
              setAddr((prev) => ({ ...prev, postalCode: e.target.value }));
              setAddressState(IDLE_STATE);
            }}
            placeholder="1968765432"
            className="input"
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button type="submit" disabled={addressState.status === "loading"} className="btn-primary">
          <Save className="h-4 w-4" />
          {addressState.status === "loading" ? "در حال ذخیره..." : "ذخیره آدرس"}
        </button>
        {addressState.status === "saved" && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ocean">
            <CheckCircle2 className="h-4 w-4" /> {addressState.message}
          </span>
        )}
        {addressState.status === "error" && (
          <span className="text-xs font-bold text-coral">{addressState.message}</span>
        )}
      </div>
    </form>
  );
}
