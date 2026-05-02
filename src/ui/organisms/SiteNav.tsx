"use client";

import * as React from "react";
import Link from "next/link";
import { useCart } from "@/ui/hooks/useCart";
import { useUiStore } from "@/ui/hooks/useUiStore";
import { useAuth, useAuthHydrated } from "@/ui/hooks/useAuth";
import { NavSearch } from "@/ui/molecules/NavSearch";

// ── Nav structure ─────────────────────────────────────────────────────────────

type NavLink = { label: string; href: string };
type NavSection = { title?: string; links: NavLink[] };
type NavItem = { label: string; href: string; sections: NavSection[] };

const NAV: NavItem[] = [
  {
    label: "Women",
    href: "/products?category=women",
    sections: [
      { links: [{ label: "New Arrivals", href: "/products?category=new-arrivals" }] },
      {
        title: "Clothing",
        links: [
          { label: "Tops", href: "/products?category=women-tops" },
          { label: "Bottoms", href: "/products?category=women-bottoms" },
          { label: "Dresses", href: "/products?category=women-dresses" },
          { label: "Outerwear", href: "/products?category=women-outerwear" },
        ],
      },
      {
        title: "Shop",
        links: [
          { label: "Sale", href: "/products?category=sale" },
          { label: "All Women's", href: "/products?category=women" },
        ],
      },
    ],
  },
  {
    label: "Men",
    href: "/products?category=men",
    sections: [
      { links: [{ label: "New Arrivals", href: "/products?category=new-arrivals" }] },
      {
        title: "Clothing",
        links: [
          { label: "Tops", href: "/products?category=men-tops" },
          { label: "Bottoms", href: "/products?category=men-bottoms" },
          { label: "Outerwear", href: "/products?category=men-outerwear" },
        ],
      },
      {
        title: "Shop",
        links: [
          { label: "Sale", href: "/products?category=sale" },
          { label: "All Men's", href: "/products?category=men" },
        ],
      },
    ],
  },
  {
    label: "Kids",
    href: "/products?category=kids",
    sections: [
      { links: [{ label: "New Arrivals", href: "/products?category=new-arrivals" }] },
      {
        title: "Shop By",
        links: [
          { label: "Boys", href: "/products?category=kids-boys" },
          { label: "Girls", href: "/products?category=kids-girls" },
          { label: "Baby", href: "/products?category=kids-baby" },
        ],
      },
      {
        title: "Shop",
        links: [
          { label: "Sale", href: "/products?category=sale" },
          { label: "All Kids", href: "/products?category=kids" },
        ],
      },
    ],
  },
  { label: "Sale", href: "/products?category=sale", sections: [] },
];

// ── Cart badge ────────────────────────────────────────────────────────────────

function CartBadge() {
  const { cartQuery } = useCart();
  const count = cartQuery.data?.items.reduce((s, i) => s + i.quantity, 0) ?? 0;
  if (count === 0) return null;
  return (
    <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-obsidian text-micro text-bone">
      {count > 9 ? "9+" : count}
    </span>
  );
}

// ── Account icon / user avatar ────────────────────────────────────────────────

function AccountButton() {
  const { user } = useAuth();
  const hydrated = useAuthHydrated();

  if (hydrated && user) {
    const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
    return (
      <Link
        href={"/account" as any}
        aria-label="My account"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-obsidian text-micro font-semibold text-bone transition-opacity hover:opacity-80"
        title={`${user.firstName} ${user.lastName}`}
      >
        {initials}
      </Link>
    );
  }

  return (
    <Link href={"/account" as any} aria-label="Account" className="transition-colors hover:text-slate">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    </Link>
  );
}

function BagIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

// ── SiteNav ───────────────────────────────────────────────────────────────────

export function SiteNav() {
  const [open, setOpen] = React.useState<string | null>(null);
  const leaveTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const { toggleCartDrawer } = useUiStore();

  function enter(label: string) {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setOpen(label);
  }

  function leave() {
    leaveTimer.current = setTimeout(() => setOpen(null), 120);
  }

  function closeMenu() {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setOpen(null);
  }

  const activeItem = NAV.find((n) => n.label === open && n.sections.length > 0) ?? null;

  return (
    <header className="sticky top-0 z-50 border-b border-ash bg-bone/95 backdrop-blur-sm">
      {/* ── Top bar ── */}
      <nav
        aria-label="Site navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4"
        onMouseLeave={leave}
      >
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="min-w-[72px] font-display text-xl font-light tracking-[0.12em] transition-colors hover:text-slate"
        >
          LUXE
        </Link>

        {/* Centre nav links */}
        <div className="flex items-center gap-8">
          {NAV.map((item) => (
            <div
              key={item.label}
              onMouseEnter={() => (item.sections.length ? enter(item.label) : setOpen(null))}
            >
              <Link
                href={item.href as any}
                onClick={closeMenu}
                className={`pb-0.5 text-ui font-medium tracking-wide transition-colors hover:text-slate ${
                  open === item.label
                    ? "border-b-2 border-obsidian text-obsidian"
                    : "text-obsidian"
                }`}
              >
                {item.label}
              </Link>
            </div>
          ))}
        </div>

        {/* Right: inline search + account + bag */}
        <div className="flex items-center gap-4">
          <NavSearch />
          <AccountButton />
          <button
            aria-label="Bag"
            onClick={toggleCartDrawer}
            className="relative transition-colors hover:text-slate"
          >
            <BagIcon />
            <CartBadge />
          </button>
        </div>
      </nav>

      {/* ── Mega-menu dropdown ── */}
      {activeItem && (
        <div
          className="absolute left-0 right-0 z-50 border-b border-ash bg-bone shadow-md"
          onMouseEnter={() => enter(activeItem.label)}
          onMouseLeave={leave}
        >
          <div className="mx-auto flex max-w-7xl gap-16 px-6 py-8">
            {activeItem.sections.map((section, i) => (
              <div key={i} className="flex flex-col gap-2.5">
                {section.title && (
                  <span className="mb-1 text-micro font-semibold uppercase tracking-widest text-slate">
                    {section.title}
                  </span>
                )}
                {section.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href as any}
                    onClick={closeMenu}
                    className={`text-ui transition-colors hover:text-slate ${
                      !section.title ? "text-base font-semibold" : ""
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
