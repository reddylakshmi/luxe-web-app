"use client";

import * as React from "react";
import { Button } from "@/ui/atoms/Button";
import { useAuth, useAuthHydrated, type AuthUser } from "@/ui/hooks/useAuth";
import { formatPrice } from "@/lib/formatPrice";

// ── Types ─────────────────────────────────────────────────────────────────────

type SavedAddress = {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isDefault: boolean;
};

type CardBrand = "Visa" | "Mastercard" | "Amex" | "Discover" | "Card";

type SavedPayment = {
  id: string;
  brand: CardBrand;
  last4: string;
  expMonth: number;
  expYear: number;
  cardholderName: string;
  isDefault: boolean;
};

type DashboardTab = "overview" | "addresses" | "payments";

// ── UI constants ──────────────────────────────────────────────────────────────

const TIER_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Bronze:   { bg: "bg-amber-100",  text: "text-amber-800",  border: "border-amber-300"  },
  Silver:   { bg: "bg-slate-100",  text: "text-slate-700",  border: "border-slate-300"  },
  Gold:     { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-400" },
  Platinum: { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-300" },
};

const TIER_THRESHOLDS: Record<string, { min: number; nextAt: number | null; next: string | null }> = {
  Bronze:   { min: 0,    nextAt: 500,  next: "Silver"   },
  Silver:   { min: 500,  nextAt: 2000, next: "Gold"     },
  Gold:     { min: 2000, nextAt: 5000, next: "Platinum" },
  Platinum: { min: 5000, nextAt: null, next: null       },
};

const CARD_BRAND_STYLES: Record<CardBrand, string> = {
  Visa:       "bg-blue-50 text-blue-700 border-blue-200",
  Mastercard: "bg-orange-50 text-orange-700 border-orange-200",
  Amex:       "bg-emerald-50 text-emerald-700 border-emerald-200",
  Discover:   "bg-amber-50 text-amber-700 border-amber-200",
  Card:       "bg-ash text-slate border-ash",
};

const STATUS_STYLES: Record<string, string> = {
  Processing: "bg-blue-50 text-blue-700 border-blue-200",
  Shipped:    "bg-amber-50 text-amber-700 border-amber-200",
  Delivered:  "bg-green-50 text-green-700 border-green-200",
  Cancelled:  "bg-red-50 text-red-700 border-red-200",
};

// ── Shared styles ─────────────────────────────────────────────────────────────

const inputCls =
  "h-10 w-full rounded-md border border-ash bg-bone px-3 text-ui outline-none transition-colors focus-visible:border-obsidian";

const selectCls =
  "h-10 w-full rounded-md border border-ash bg-bone px-3 text-ui outline-none transition-colors focus-visible:border-obsidian cursor-pointer";

// ── Utilities ─────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function detectBrand(number: string): CardBrand {
  const n = number.replace(/\s/g, "");
  if (/^4/.test(n))                            return "Visa";
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n))                        return "Amex";
  if (/^6(?:011|5)/.test(n))                   return "Discover";
  return "Card";
}

function formatCardInput(value: string, brand: CardBrand): string {
  const digits = value.replace(/\D/g, "");
  if (brand === "Amex") {
    const d = digits.slice(0, 15);
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10)].filter(Boolean).join(" ");
  }
  const d = digits.slice(0, 16);
  return d.replace(/(.{4})/g, "$1 ").trim();
}

function maskCardNumber(last4: string, brand: CardBrand): string {
  return brand === "Amex"
    ? `•••• •••••• •${last4}`
    : `•••• •••• •••• ${last4}`;
}

// ── Field wrapper ─────────────────────────────────────────────────────────────

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-micro font-medium uppercase tracking-widest text-slate">{label}</span>
      {children}
      {error && <p className="text-micro text-red-600">{error}</p>}
    </div>
  );
}

// ── Sign-in form ──────────────────────────────────────────────────────────────

function SignInForm({ onSwitch }: { onSwitch: () => void }) {
  const { signIn, isLoading, error } = useAuth();
  const [email, setEmail]       = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email.trim()) errs.email    = "Email is required";
    if (!password)     errs.password = "Password is required";
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setFieldErrors({});
    await signIn(email, password);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-ui text-red-700">
          {error}
        </div>
      )}
      <Field label="Email" error={fieldErrors.email}>
        <input
          type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com" className={inputCls} autoComplete="email"
        />
      </Field>
      <Field label="Password" error={fieldErrors.password}>
        <input
          type="password" value={password} onChange={e => setPassword(e.target.value)}
          className={inputCls} autoComplete="current-password"
        />
      </Field>
      <div className="flex items-center justify-between">
        <a href="#" className="text-ui text-slate underline hover:text-obsidian">Forgot password?</a>
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        {isLoading ? "Signing in…" : "Sign In"}
      </Button>
      <p className="text-center text-ui text-slate">
        Don&apos;t have an account?{" "}
        <button type="button" onClick={onSwitch} className="underline hover:text-obsidian">
          Create one
        </button>
      </p>
    </form>
  );
}

// ── Create account form ───────────────────────────────────────────────────────

function CreateAccountForm({ onSwitch }: { onSwitch: () => void }) {
  const { register, isLoading, error } = useAuth();
  const [form, setForm] = React.useState({
    firstName: "", lastName: "", email: "", password: "", confirm: "",
  });
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  function patch(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(s => ({ ...s, [key]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.firstName.trim()) errs.firstName = "Required";
    if (!form.lastName.trim())  errs.lastName  = "Required";
    if (!form.email.trim())     errs.email     = "Email is required";
    if (!form.password)         errs.password  = "Password is required";
    else if (form.password.length < 8) errs.password = "At least 8 characters";
    if (form.password && form.password !== form.confirm)
      errs.confirm = "Passwords do not match";
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setFieldErrors({});
    await register(form.firstName, form.lastName, form.email, form.password);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-ui text-red-700">
          {error}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <Field label="First Name" error={fieldErrors.firstName}>
          <input value={form.firstName} onChange={patch("firstName")} className={inputCls} autoComplete="given-name" />
        </Field>
        <Field label="Last Name" error={fieldErrors.lastName}>
          <input value={form.lastName} onChange={patch("lastName")} className={inputCls} autoComplete="family-name" />
        </Field>
      </div>
      <Field label="Email" error={fieldErrors.email}>
        <input
          type="email" value={form.email} onChange={patch("email")}
          placeholder="you@example.com" className={inputCls} autoComplete="email"
        />
      </Field>
      <Field label="Password" error={fieldErrors.password}>
        <input
          type="password" value={form.password} onChange={patch("password")}
          className={inputCls} autoComplete="new-password"
        />
      </Field>
      <Field label="Confirm Password" error={fieldErrors.confirm}>
        <input
          type="password" value={form.confirm} onChange={patch("confirm")}
          className={inputCls} autoComplete="new-password"
        />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        {isLoading ? "Creating account…" : "Create Account"}
      </Button>
      <p className="text-center text-ui text-slate">
        Already have an account?{" "}
        <button type="button" onClick={onSwitch} className="underline hover:text-obsidian">
          Sign in
        </button>
      </p>
    </form>
  );
}

// ── Order card ────────────────────────────────────────────────────────────────

type Order = NonNullable<AuthUser["orders"]>[number];

function OrderCard({ order }: { order: Order }) {
  return (
    <div className="rounded-xl border border-ash bg-bone p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-obsidian">{order.id}</p>
          <p className="mt-0.5 text-micro text-slate">
            {new Date(order.date).toLocaleDateString("en-US", {
              month: "long", day: "numeric", year: "numeric",
            })}
          </p>
          <p className="mt-2 text-micro text-slate">{order.items.join(", ")}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-micro font-medium ${STATUS_STYLES[order.status] ?? "bg-ash text-slate border-ash"}`}>
            {order.status}
          </span>
          <p className="text-ui font-medium">
            {formatPrice({ currency: "USD", amount: order.totalCents })}
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Tier progress ─────────────────────────────────────────────────────────────

function TierProgress({ points, tier }: { points: number; tier: string }) {
  const t = TIER_THRESHOLDS[tier];
  if (!t?.nextAt) {
    return <p className="mt-1 text-micro text-slate">Maximum tier — enjoy your Platinum benefits.</p>;
  }
  const range    = t.nextAt - t.min;
  const progress = Math.min(100, Math.round(((points - t.min) / range) * 100));
  return (
    <div className="mt-2">
      <div className="mb-1 flex justify-between text-micro text-slate">
        <span>{points.toLocaleString()} pts</span>
        <span>{t.nextAt.toLocaleString()} pts to {t.next}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-ash">
        <div
          className="h-full rounded-full bg-obsidian transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-1 text-micro text-slate">
        {(t.nextAt - points).toLocaleString()} points until {t.next}
      </p>
    </div>
  );
}

// ── Overview tab ──────────────────────────────────────────────────────────────

function OverviewTab({ user }: { user: AuthUser }) {
  const orders = user.orders ?? [];
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-ash p-6">
        <h3 className="mb-1 font-display text-heading font-medium">Loyalty Points</h3>
        <p className="text-display font-light text-obsidian">
          {user.points.toLocaleString()}{" "}
          <span className="text-heading text-slate">pts</span>
        </p>
        <TierProgress points={user.points} tier={user.tier} />
      </section>

      <section>
        <h3 className="mb-4 font-display text-heading font-medium">Recent Orders</h3>
        {orders.length === 0 ? (
          <p className="text-ui text-slate">No orders yet. Start shopping!</p>
        ) : (
          <div className="flex flex-col gap-3">
            {orders.map(o => <OrderCard key={o.id} order={o} />)}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-ash p-6">
        <h3 className="mb-4 font-display text-heading font-medium">Account Settings</h3>
        <div className="flex flex-col gap-1">
          {["Change Email", "Change Password", "Notification Preferences", "Privacy & Data"].map(item => (
            <button
              key={item}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-ui transition-colors hover:bg-ash"
            >
              <span>{item}</span>
              <svg className="h-4 w-4 text-slate" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

// ── Address form ──────────────────────────────────────────────────────────────

const ADDRESS_LABELS = ["Home", "Work", "Other"];
const COUNTRIES = [
  "United States", "Canada", "United Kingdom", "Australia",
  "France", "Germany", "Japan", "Singapore",
];

const EMPTY_ADDRESS_FORM: Omit<SavedAddress, "id"> = {
  label: "Home", firstName: "", lastName: "",
  line1: "", line2: "", city: "", state: "", zip: "",
  country: "United States", isDefault: false,
};

function AddressForm({
  initial,
  onSave,
  onCancel,
  isOnly,
}: {
  initial: Omit<SavedAddress, "id"> | null;
  onSave: (data: Omit<SavedAddress, "id">) => void;
  onCancel: () => void;
  isOnly: boolean;
}) {
  const [form, setForm] = React.useState<Omit<SavedAddress, "id">>(
    initial ?? { ...EMPTY_ADDRESS_FORM, isDefault: isOnly }
  );
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  function patch<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm(s => ({ ...s, [key]: value }));
    setErrors(s => { const c = { ...s }; delete c[key as string]; return c; });
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.firstName.trim()) errs.firstName = "Required";
    if (!form.lastName.trim())  errs.lastName  = "Required";
    if (!form.line1.trim())     errs.line1     = "Required";
    if (!form.city.trim())      errs.city      = "Required";
    if (!form.state.trim())     errs.state     = "Required";
    if (!form.zip.trim())       errs.zip       = "Required";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave(form);
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-xl border border-obsidian/20 bg-bone p-5 shadow-sm space-y-4"
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Label">
          <select
            value={form.label}
            onChange={e => patch("label", e.target.value)}
            className={selectCls}
          >
            {ADDRESS_LABELS.map(l => <option key={l}>{l}</option>)}
          </select>
        </Field>
        <Field label="&nbsp;">
          <label className="flex h-10 cursor-pointer items-center gap-2 text-ui">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={e => patch("isDefault", e.target.checked)}
              disabled={isOnly}
              className="h-4 w-4 rounded border-ash accent-obsidian"
            />
            Set as default
          </label>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="First Name" error={errors.firstName}>
          <input
            value={form.firstName}
            onChange={e => patch("firstName", e.target.value)}
            className={inputCls}
            autoComplete="given-name"
          />
        </Field>
        <Field label="Last Name" error={errors.lastName}>
          <input
            value={form.lastName}
            onChange={e => patch("lastName", e.target.value)}
            className={inputCls}
            autoComplete="family-name"
          />
        </Field>
      </div>

      <Field label="Address Line 1" error={errors.line1}>
        <input
          value={form.line1}
          onChange={e => patch("line1", e.target.value)}
          placeholder="Street address"
          className={inputCls}
          autoComplete="address-line1"
        />
      </Field>

      <Field label="Address Line 2 (optional)">
        <input
          value={form.line2}
          onChange={e => patch("line2", e.target.value)}
          placeholder="Apt, suite, unit, etc."
          className={inputCls}
          autoComplete="address-line2"
        />
      </Field>

      <Field label="City" error={errors.city}>
        <input
          value={form.city}
          onChange={e => patch("city", e.target.value)}
          className={inputCls}
          autoComplete="address-level2"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="State / Province" error={errors.state}>
          <input
            value={form.state}
            onChange={e => patch("state", e.target.value)}
            className={inputCls}
            autoComplete="address-level1"
          />
        </Field>
        <Field label="ZIP / Postal Code" error={errors.zip}>
          <input
            value={form.zip}
            onChange={e => patch("zip", e.target.value)}
            className={inputCls}
            autoComplete="postal-code"
          />
        </Field>
      </div>

      <Field label="Country">
        <select
          value={form.country}
          onChange={e => patch("country", e.target.value)}
          className={selectCls}
          autoComplete="country-name"
        >
          {COUNTRIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </Field>

      <div className="flex justify-end gap-3 pt-1">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">Save Address</Button>
      </div>
    </form>
  );
}

// ── Addresses tab ─────────────────────────────────────────────────────────────

function AddressesTab({ user }: { user: AuthUser }) {
  const [addresses, setAddresses] = React.useState<SavedAddress[]>(() => {
    if (!user.address) return [];
    return [{
      id: uid(),
      label: "Home",
      firstName: user.firstName,
      lastName: user.lastName,
      line1: user.address.line1,
      line2: "",
      city: user.address.city,
      state: user.address.state,
      zip: user.address.zip,
      country: user.address.country,
      isDefault: true,
    }];
  });

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  function saveAddress(data: Omit<SavedAddress, "id">, id?: string) {
    setAddresses(prev => {
      const clearDefault = (list: SavedAddress[]) =>
        data.isDefault ? list.map(a => ({ ...a, isDefault: false })) : list;
      if (id) {
        return clearDefault(prev).map(a => a.id === id ? { ...data, id } : a);
      }
      return [...clearDefault(prev), { ...data, id: uid() }];
    });
    setEditingId(null);
  }

  function removeAddress(id: string) {
    setAddresses(prev => {
      const filtered = prev.filter(a => a.id !== id);
      if (filtered.length > 0 && !filtered.some(a => a.isDefault)) {
        filtered[0]!.isDefault = true;
      }
      return filtered;
    });
    setDeletingId(null);
  }

  function openEdit(id: string) {
    setEditingId(id);
    setDeletingId(null);
  }

  function openDelete(id: string) {
    setDeletingId(id);
    setEditingId(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-ui text-slate">
          {addresses.length} saved address{addresses.length !== 1 ? "es" : ""}
        </p>
        {editingId !== "new" && (
          <Button size="sm" onClick={() => { setEditingId("new"); setDeletingId(null); }}>
            + Add Address
          </Button>
        )}
      </div>

      {editingId === "new" && (
        <AddressForm
          initial={null}
          onSave={data => saveAddress(data)}
          onCancel={() => setEditingId(null)}
          isOnly={addresses.length === 0}
        />
      )}

      {addresses.length === 0 && editingId !== "new" && (
        <div className="rounded-xl border border-dashed border-ash py-14 text-center">
          <p className="text-ui text-slate">No saved addresses yet.</p>
          <p className="mt-1 text-micro text-slate">Add an address to speed up checkout.</p>
        </div>
      )}

      {addresses.map(addr => (
        <React.Fragment key={addr.id}>
          <div className="rounded-xl border border-ash bg-bone p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="text-micro font-semibold uppercase tracking-widest text-slate">
                    {addr.label}
                  </span>
                  {addr.isDefault && (
                    <span className="rounded-full bg-obsidian px-2 py-0.5 text-micro font-medium text-bone">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-ui font-medium text-obsidian">
                  {addr.firstName} {addr.lastName}
                </p>
                <p className="text-ui text-slate">
                  {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}
                </p>
                <p className="text-ui text-slate">
                  {addr.city}, {addr.state} {addr.zip}
                </p>
                <p className="text-ui text-slate">{addr.country}</p>
              </div>

              {deletingId === addr.id ? (
                <div className="flex shrink-0 flex-col items-end gap-2 text-right">
                  <p className="text-micro text-slate">Remove this address?</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setDeletingId(null)}
                      className="text-micro text-slate underline hover:text-obsidian"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => removeAddress(addr.id)}
                      className="text-micro font-medium text-red-600 underline hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex shrink-0 items-center gap-4">
                  <button
                    onClick={() => openEdit(addr.id)}
                    className="text-micro text-slate underline hover:text-obsidian"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => openDelete(addr.id)}
                    className="text-micro text-slate underline hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          {editingId === addr.id && (
            <AddressForm
              initial={addr}
              onSave={data => saveAddress(data, addr.id)}
              onCancel={() => setEditingId(null)}
              isOnly={addresses.length === 1}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// ── Payment form ──────────────────────────────────────────────────────────────

const MONTHS = ["01","02","03","04","05","06","07","08","09","10","11","12"];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 15 }, (_, i) => CURRENT_YEAR + i);

type PaymentFormData = {
  cardholderName: string;
  cardNumber: string;
  expMonth: string;
  expYear: string;
  cvv: string;
  isDefault: boolean;
};

function AddPaymentForm({
  onSave,
  onCancel,
  isOnly,
}: {
  onSave: (payment: Omit<SavedPayment, "id">) => void;
  onCancel: () => void;
  isOnly: boolean;
}) {
  const [form, setForm] = React.useState<PaymentFormData>({
    cardholderName: "", cardNumber: "", expMonth: "01",
    expYear: String(CURRENT_YEAR), cvv: "", isDefault: isOnly,
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const brand = detectBrand(form.cardNumber);

  function patch<K extends keyof PaymentFormData>(key: K, value: PaymentFormData[K]) {
    setForm(s => ({ ...s, [key]: value }));
    setErrors(s => { const c = { ...s }; delete c[key as string]; return c; });
  }

  function handleCardChange(raw: string) {
    const b = detectBrand(raw);
    patch("cardNumber", formatCardInput(raw, b));
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const digits = form.cardNumber.replace(/\s/g, "");
    const errs: Record<string, string> = {};
    if (!form.cardholderName.trim()) errs.cardholderName = "Required";
    if (digits.length < 13)          errs.cardNumber     = "Enter a valid card number";
    if (!form.cvv)                   errs.cvv            = "Required";
    else if (!/^\d{3,4}$/.test(form.cvv)) errs.cvv     = "3 or 4 digits";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave({
      brand,
      last4: digits.slice(-4),
      expMonth: parseInt(form.expMonth, 10),
      expYear: parseInt(form.expYear, 10),
      cardholderName: form.cardholderName.trim(),
      isDefault: form.isDefault,
    });
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-xl border border-obsidian/20 bg-bone p-5 shadow-sm space-y-4"
    >
      <Field label="Cardholder Name" error={errors.cardholderName}>
        <input
          value={form.cardholderName}
          onChange={e => patch("cardholderName", e.target.value)}
          placeholder="Name as it appears on card"
          className={inputCls}
          autoComplete="cc-name"
        />
      </Field>

      <Field label="Card Number" error={errors.cardNumber}>
        <div className="relative">
          <input
            value={form.cardNumber}
            onChange={e => handleCardChange(e.target.value)}
            placeholder="0000 0000 0000 0000"
            inputMode="numeric"
            className={`${inputCls} pr-24`}
            autoComplete="cc-number"
          />
          {brand !== "Card" && (
            <span className={`absolute right-3 top-1/2 -translate-y-1/2 rounded border px-2 py-0.5 text-micro font-semibold ${CARD_BRAND_STYLES[brand]}`}>
              {brand}
            </span>
          )}
        </div>
      </Field>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Month">
          <select
            value={form.expMonth}
            onChange={e => patch("expMonth", e.target.value)}
            className={selectCls}
            autoComplete="cc-exp-month"
          >
            {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Year">
          <select
            value={form.expYear}
            onChange={e => patch("expYear", e.target.value)}
            className={selectCls}
            autoComplete="cc-exp-year"
          >
            {YEARS.map(y => <option key={y} value={String(y)}>{y}</option>)}
          </select>
        </Field>
        <Field label="CVV" error={errors.cvv}>
          <input
            value={form.cvv}
            onChange={e => patch("cvv", e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="•••"
            inputMode="numeric"
            className={inputCls}
            autoComplete="cc-csc"
          />
        </Field>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-ui">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={e => patch("isDefault", e.target.checked)}
          disabled={isOnly}
          className="h-4 w-4 rounded border-ash accent-obsidian"
        />
        Set as default payment method
      </label>

      <div className="flex justify-end gap-3 pt-1">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">Save Payment Method</Button>
      </div>
    </form>
  );
}

// ── Edit payment form (name + expiry only — card number never re-entered) ─────

function EditPaymentForm({
  payment,
  onSave,
  onCancel,
}: {
  payment: SavedPayment;
  onSave: (data: Pick<SavedPayment, "cardholderName" | "expMonth" | "expYear" | "isDefault">) => void;
  onCancel: () => void;
}) {
  const [name, setName]         = React.useState(payment.cardholderName);
  const [expMonth, setExpMonth] = React.useState(String(payment.expMonth).padStart(2, "0"));
  const [expYear, setExpYear]   = React.useState(String(payment.expYear));
  const [isDefault, setDefault] = React.useState(payment.isDefault);
  const [nameError, setNameError] = React.useState("");

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setNameError("Required"); return; }
    onSave({
      cardholderName: name.trim(),
      expMonth: parseInt(expMonth, 10),
      expYear: parseInt(expYear, 10),
      isDefault,
    });
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-xl border border-obsidian/20 bg-bone p-5 shadow-sm space-y-4"
    >
      <p className="text-micro font-medium uppercase tracking-widest text-slate">
        Editing {maskCardNumber(payment.last4, payment.brand)}
      </p>

      <Field label="Cardholder Name" error={nameError}>
        <input
          value={name}
          onChange={e => { setName(e.target.value); setNameError(""); }}
          className={inputCls}
          autoComplete="cc-name"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Expiry Month">
          <select value={expMonth} onChange={e => setExpMonth(e.target.value)} className={selectCls}>
            {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Expiry Year">
          <select value={expYear} onChange={e => setExpYear(e.target.value)} className={selectCls}>
            {YEARS.map(y => <option key={y} value={String(y)}>{y}</option>)}
          </select>
        </Field>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-ui">
        <input
          type="checkbox"
          checked={isDefault}
          onChange={e => setDefault(e.target.checked)}
          disabled={payment.isDefault}
          className="h-4 w-4 rounded border-ash accent-obsidian"
        />
        Set as default payment method
      </label>

      <div className="flex justify-end gap-3 pt-1">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">Save Changes</Button>
      </div>
    </form>
  );
}

// ── Payments tab ──────────────────────────────────────────────────────────────

function PaymentsTab() {
  const [payments, setPayments] = React.useState<SavedPayment[]>([]);
  const [showAdd, setShowAdd]   = React.useState(false);
  const [editingId, setEditingId]   = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  function addPayment(data: Omit<SavedPayment, "id">) {
    setPayments(prev => {
      const base = data.isDefault ? prev.map(p => ({ ...p, isDefault: false })) : prev;
      return [...base, { ...data, id: uid() }];
    });
    setShowAdd(false);
  }

  function editPayment(
    id: string,
    data: Pick<SavedPayment, "cardholderName" | "expMonth" | "expYear" | "isDefault">
  ) {
    setPayments(prev => {
      const clearDefault = (list: SavedPayment[]) =>
        data.isDefault ? list.map(p => ({ ...p, isDefault: false })) : list;
      return clearDefault(prev).map(p => p.id === id ? { ...p, ...data } : p);
    });
    setEditingId(null);
  }

  function removePayment(id: string) {
    setPayments(prev => {
      const filtered = prev.filter(p => p.id !== id);
      if (filtered.length > 0 && !filtered.some(p => p.isDefault)) {
        filtered[0]!.isDefault = true;
      }
      return filtered;
    });
    setDeletingId(null);
  }

  function setDefault(id: string) {
    setPayments(prev => prev.map(p => ({ ...p, isDefault: p.id === id })));
  }

  function openEdit(id: string) {
    setEditingId(id);
    setDeletingId(null);
    setShowAdd(false);
  }

  function openDelete(id: string) {
    setDeletingId(id);
    setEditingId(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-ui text-slate">
          {payments.length} saved payment method{payments.length !== 1 ? "s" : ""}
        </p>
        {!showAdd && (
          <Button size="sm" onClick={() => { setShowAdd(true); setEditingId(null); setDeletingId(null); }}>
            + Add Payment Method
          </Button>
        )}
      </div>

      {showAdd && (
        <AddPaymentForm
          onSave={addPayment}
          onCancel={() => setShowAdd(false)}
          isOnly={payments.length === 0}
        />
      )}

      {payments.length === 0 && !showAdd && (
        <div className="rounded-xl border border-dashed border-ash py-14 text-center">
          <p className="text-ui text-slate">No saved payment methods yet.</p>
          <p className="mt-1 text-micro text-slate">Add a card to speed up checkout.</p>
        </div>
      )}

      {payments.map(p => (
        <React.Fragment key={p.id}>
          <div className="rounded-xl border border-ash bg-bone p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className={`shrink-0 rounded border px-2.5 py-1 text-micro font-semibold ${CARD_BRAND_STYLES[p.brand]}`}>
                  {p.brand}
                </span>
                <div>
                  <p className="font-medium tracking-widest text-obsidian">
                    {maskCardNumber(p.last4, p.brand)}
                  </p>
                  <p className="mt-0.5 text-micro text-slate">
                    {p.cardholderName} · Expires{" "}
                    {String(p.expMonth).padStart(2, "0")}/{p.expYear}
                  </p>
                </div>
                {p.isDefault && (
                  <span className="rounded-full bg-obsidian px-2 py-0.5 text-micro font-medium text-bone">
                    Default
                  </span>
                )}
              </div>

              {deletingId === p.id ? (
                <div className="flex shrink-0 flex-col items-end gap-2 text-right">
                  <p className="text-micro text-slate">Remove this card?</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setDeletingId(null)}
                      className="text-micro text-slate underline hover:text-obsidian"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => removePayment(p.id)}
                      className="text-micro font-medium text-red-600 underline hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex shrink-0 items-center gap-4">
                  {!p.isDefault && (
                    <button
                      onClick={() => setDefault(p.id)}
                      className="text-micro text-slate underline hover:text-obsidian"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    onClick={() => openEdit(p.id)}
                    className="text-micro text-slate underline hover:text-obsidian"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => openDelete(p.id)}
                    className="text-micro text-slate underline hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          {editingId === p.id && (
            <EditPaymentForm
              payment={p}
              onSave={data => editPayment(p.id, data)}
              onCancel={() => setEditingId(null)}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// ── Account dashboard ─────────────────────────────────────────────────────────

const DASHBOARD_TABS: { id: DashboardTab; label: string }[] = [
  { id: "overview",  label: "Overview"  },
  { id: "addresses", label: "Addresses" },
  { id: "payments",  label: "Payments"  },
];

function AccountDashboard() {
  const { user, signOut } = useAuth();
  const [tab, setTab] = React.useState<DashboardTab>("overview");
  if (!user) return null;

  const initials   = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
  const tierColors = TIER_COLORS[user.tier] ?? TIER_COLORS["Bronze"]!;

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="flex items-center gap-5 rounded-2xl border border-ash bg-warmWhite p-6">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-obsidian text-lg font-semibold text-bone">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-title font-light">
            {user.firstName} {user.lastName}
          </h2>
          <p className="mt-0.5 text-ui text-slate">{user.email}</p>
          {user.phone && <p className="text-micro text-slate">{user.phone}</p>}
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className={`rounded-full border px-3 py-1 text-micro font-semibold ${tierColors.bg} ${tierColors.text} ${tierColors.border}`}>
            {user.tier} Member
          </span>
          <Button variant="secondary" size="sm" onClick={signOut}>Sign Out</Button>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-ash">
        {DASHBOARD_TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-5 py-3 text-ui font-medium transition-colors ${
              tab === t.id
                ? "border-b-2 border-obsidian text-obsidian"
                : "text-slate hover:text-obsidian"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "overview"  && <OverviewTab  user={user} />}
      {tab === "addresses" && <AddressesTab user={user} />}
      {tab === "payments"  && <PaymentsTab />}
    </div>
  );
}

// ── AccountOrganism ───────────────────────────────────────────────────────────

function AccountSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-28 rounded-2xl bg-ash" />
      <div className="flex gap-1 border-b border-ash pb-px">
        {[80, 80, 72].map((w, i) => (
          <div key={i} className="h-9 rounded-t bg-ash" style={{ width: w }} />
        ))}
      </div>
      <div className="h-36 rounded-xl bg-ash" />
      <div className="h-24 rounded-xl bg-ash" />
    </div>
  );
}

export function AccountOrganism() {
  const { user }  = useAuth();
  const hydrated  = useAuthHydrated();
  const [tab, setTab] = React.useState<"signin" | "create">("signin");

  if (!hydrated) return <AccountSkeleton />;
  if (user) return <AccountDashboard />;

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-6 flex items-center justify-center gap-2 rounded-xl border border-ash bg-ash/30 py-3 text-micro text-slate">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12V11c0 4.52-3.05 8.74-7 9.93-3.95-1.19-7-5.41-7-9.93V6.3l7-3.12z" />
        </svg>
        Secured by Okta Identity Platform
      </div>

      <div className="mb-8 flex border-b border-ash">
        {(["signin", "create"] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-ui font-medium transition-colors ${
              tab === t
                ? "border-b-2 border-obsidian text-obsidian"
                : "text-slate hover:text-obsidian"
            }`}
          >
            {t === "signin" ? "Sign In" : "Create Account"}
          </button>
        ))}
      </div>

      {tab === "signin"
        ? <SignInForm  onSwitch={() => setTab("create")} />
        : <CreateAccountForm onSwitch={() => setTab("signin")} />}
    </div>
  );
}
