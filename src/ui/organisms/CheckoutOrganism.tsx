"use client";

import * as React from "react";
import Link from "next/link";

import { useCart } from "@/ui/hooks/useCart";
import { formatPrice } from "@/lib/formatPrice";

import { Button } from "../atoms/Button";
import { Price } from "../atoms/Price";

type ShippingForm = {
  firstName: string;
  lastName: string;
  email: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
};

const emptyForm: ShippingForm = {
  firstName: "",
  lastName: "",
  email: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  zip: "",
  country: "US"
};

function Field({
  label,
  id,
  error,
  children
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={id} className="text-micro uppercase tracking-widest text-slate">
        {label}
      </label>
      {children}
      {error && <p className="text-micro text-merlot">{error}</p>}
    </div>
  );
}

const inputClass =
  "h-10 w-full rounded-md border border-ash bg-bone px-3 text-ui outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian";

export function CheckoutOrganism() {
  const { cartQuery } = useCart();
  const [form, setForm] = React.useState<ShippingForm>(emptyForm);
  const [errors, setErrors] = React.useState<Partial<ShippingForm>>({});
  const [placed, setPlaced] = React.useState(false);

  function field(key: keyof ShippingForm) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((err) => ({ ...err, [key]: undefined }));
    };
  }

  function validate(): boolean {
    const next: Partial<ShippingForm> = {};
    if (!form.firstName.trim()) next.firstName = "Required";
    if (!form.lastName.trim()) next.lastName = "Required";
    if (!form.email.includes("@")) next.email = "Valid email required";
    if (!form.address1.trim()) next.address1 = "Required";
    if (!form.city.trim()) next.city = "Required";
    if (!form.state.trim()) next.state = "Required";
    if (!form.zip.trim()) next.zip = "Required";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) setPlaced(true);
  }

  if (placed) {
    return (
      <div className="rounded-lg border border-ash bg-warmWhite p-xl text-center">
        <p className="text-heading font-medium">Order placed!</p>
        <p className="mt-sm text-body text-slate">
          A confirmation will be sent to {form.email}.
        </p>
        <Link
          href="/products"
          className="mt-md inline-block text-ui underline hover:text-slate"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const cart = cartQuery.data;
  const hasItems = (cart?.items.length ?? 0) > 0;

  return (
    <div className="grid grid-cols-1 gap-xl lg:grid-cols-[1fr_380px]">
      {/* Shipping form */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-md">
        <h2 className="text-heading font-medium">Shipping</h2>

        <div className="grid grid-cols-2 gap-md">
          <Field label="First name" id="firstName" error={errors.firstName}>
            <input
              id="firstName"
              className={inputClass}
              value={form.firstName}
              onChange={field("firstName")}
              autoComplete="given-name"
            />
          </Field>
          <Field label="Last name" id="lastName" error={errors.lastName}>
            <input
              id="lastName"
              className={inputClass}
              value={form.lastName}
              onChange={field("lastName")}
              autoComplete="family-name"
            />
          </Field>
        </div>

        <Field label="Email" id="email" error={errors.email}>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={form.email}
            onChange={field("email")}
            autoComplete="email"
          />
        </Field>

        <Field label="Address" id="address1" error={errors.address1}>
          <input
            id="address1"
            className={inputClass}
            placeholder="Street address"
            value={form.address1}
            onChange={field("address1")}
            autoComplete="address-line1"
          />
        </Field>

        <Field label="Apt, suite, etc. (optional)" id="address2">
          <input
            id="address2"
            className={inputClass}
            value={form.address2}
            onChange={field("address2")}
            autoComplete="address-line2"
          />
        </Field>

        <div className="grid grid-cols-3 gap-md">
          <Field label="City" id="city" error={errors.city}>
            <input
              id="city"
              className={inputClass}
              value={form.city}
              onChange={field("city")}
              autoComplete="address-level2"
            />
          </Field>
          <Field label="State" id="state" error={errors.state}>
            <input
              id="state"
              className={inputClass}
              value={form.state}
              onChange={field("state")}
              autoComplete="address-level1"
            />
          </Field>
          <Field label="ZIP" id="zip" error={errors.zip}>
            <input
              id="zip"
              className={inputClass}
              value={form.zip}
              onChange={field("zip")}
              autoComplete="postal-code"
            />
          </Field>
        </div>

        <Field label="Country" id="country">
          <select
            id="country"
            className={inputClass}
            value={form.country}
            onChange={field("country")}
            autoComplete="country"
          >
            <option value="US">United States</option>
            <option value="CA">Canada</option>
            <option value="GB">United Kingdom</option>
            <option value="AU">Australia</option>
            <option value="FR">France</option>
            <option value="DE">Germany</option>
          </select>
        </Field>

        <Button type="submit" size="lg" disabled={!hasItems} className="mt-sm w-full">
          {!hasItems ? "Your bag is empty" : "Place Order"}
        </Button>
      </form>

      {/* Order summary */}
      <aside className="rounded-lg border border-ash bg-warmWhite p-lg">
        <h2 className="text-heading font-medium">Order Summary</h2>

        {cartQuery.isLoading && (
          <p className="mt-md text-ui text-slate">Loading…</p>
        )}

        {cart && (
          <>
            <ul className="mt-md divide-y divide-ash">
              {cart.items.length === 0 ? (
                <li className="py-sm text-ui text-slate">Your bag is empty.</li>
              ) : (
                cart.items.map((item) => (
                  <li key={item.id} className="flex justify-between py-sm text-ui">
                    <span>
                      {item.title}{" "}
                      <span className="text-slate">× {item.quantity}</span>
                    </span>
                    <Price money={item.lineTotal} />
                  </li>
                ))
              )}
            </ul>

            {cart.promotions.length > 0 && (
              <ul className="mt-sm space-y-xs">
                {cart.promotions.map((p) => (
                  <li key={p.code} className="flex justify-between text-ui text-sage">
                    <span>{p.code}</span>
                    <span>−{formatPrice(p.discountTotal)}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-md border-t border-ash pt-md space-y-xs">
              <div className="flex justify-between text-ui">
                <span className="text-slate">Subtotal</span>
                <Price money={cart.totals.subtotal} />
              </div>
              <div className="flex justify-between text-ui">
                <span className="text-slate">Shipping</span>
                <Price money={cart.totals.shipping} />
              </div>
              <div className="flex justify-between text-ui">
                <span className="text-slate">Tax</span>
                <Price money={cart.totals.tax} />
              </div>
              <div className="flex justify-between text-heading font-medium pt-xs border-t border-ash">
                <span>Total</span>
                <Price money={cart.totals.total} />
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
