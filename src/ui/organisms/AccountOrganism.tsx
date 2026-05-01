"use client";

import * as React from "react";
import { Button } from "@/ui/atoms/Button";

const inputCls =
  "h-10 w-full rounded-md border border-ash bg-bone px-3 text-ui outline-none transition-colors focus-visible:border-obsidian focus-visible:outline-none";

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-micro font-medium uppercase tracking-widest text-slate">{label}</label>
      {children}
      {error && <p className="text-micro text-red-600">{error}</p>}
    </div>
  );
}

export function AccountOrganism() {
  const [tab, setTab] = React.useState<"signin" | "create">("signin");
  const [done, setDone] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const [signIn, setSignIn] = React.useState({ email: "", password: "" });
  const [create, setCreate] = React.useState({
    firstName: "", lastName: "", email: "", password: "", confirm: "",
  });

  function switchTab(t: "signin" | "create") {
    setTab(t);
    setErrors({});
  }

  function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!signIn.email) errs.email = "Email is required";
    if (!signIn.password) errs.password = "Password is required";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setDone(true);
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!create.firstName) errs.firstName = "Required";
    if (!create.lastName) errs.lastName = "Required";
    if (!create.email) errs.email = "Email is required";
    if (!create.password) errs.password = "Password is required";
    if (create.password && create.password !== create.confirm) errs.confirm = "Passwords do not match";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setDone(true);
  }

  if (done) {
    return (
      <div className="py-16 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-obsidian text-2xl text-bone">
          ✓
        </div>
        <h2 className="font-display text-title font-light">Welcome to Luxe</h2>
        <p className="mt-2 text-ui text-slate">You&apos;re signed in. Enjoy shopping.</p>
        <div className="mt-8 flex justify-center gap-4">
          <Button onClick={() => { setDone(false); setSignIn({ email: "", password: "" }); }}>
            Sign out
          </Button>
          <Button variant="secondary" onClick={() => window.history.back()}>
            Continue shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      {/* Tabs */}
      <div className="mb-8 flex border-b border-ash">
        {(["signin", "create"] as const).map((t) => (
          <button
            key={t}
            onClick={() => switchTab(t)}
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

      {tab === "signin" ? (
        <form onSubmit={handleSignIn} className="space-y-5">
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={signIn.email}
              onChange={(e) => setSignIn((s) => ({ ...s, email: e.target.value }))}
              placeholder="you@example.com"
              className={inputCls}
            />
          </Field>
          <Field label="Password" error={errors.password}>
            <input
              type="password"
              value={signIn.password}
              onChange={(e) => setSignIn((s) => ({ ...s, password: e.target.value }))}
              className={inputCls}
            />
          </Field>
          <div className="flex items-center justify-between">
            <a href="#" className="text-ui text-slate underline hover:text-obsidian">
              Forgot password?
            </a>
          </div>
          <Button type="submit" size="lg" className="w-full">
            Sign In
          </Button>
          <p className="text-center text-ui text-slate">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => switchTab("create")}
              className="underline hover:text-obsidian"
            >
              Create one
            </button>
          </p>
        </form>
      ) : (
        <form onSubmit={handleCreate} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Field label="First Name" error={errors.firstName}>
              <input
                value={create.firstName}
                onChange={(e) => setCreate((s) => ({ ...s, firstName: e.target.value }))}
                className={inputCls}
              />
            </Field>
            <Field label="Last Name" error={errors.lastName}>
              <input
                value={create.lastName}
                onChange={(e) => setCreate((s) => ({ ...s, lastName: e.target.value }))}
                className={inputCls}
              />
            </Field>
          </div>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={create.email}
              onChange={(e) => setCreate((s) => ({ ...s, email: e.target.value }))}
              placeholder="you@example.com"
              className={inputCls}
            />
          </Field>
          <Field label="Password" error={errors.password}>
            <input
              type="password"
              value={create.password}
              onChange={(e) => setCreate((s) => ({ ...s, password: e.target.value }))}
              className={inputCls}
            />
          </Field>
          <Field label="Confirm Password" error={errors.confirm}>
            <input
              type="password"
              value={create.confirm}
              onChange={(e) => setCreate((s) => ({ ...s, confirm: e.target.value }))}
              className={inputCls}
            />
          </Field>
          <Button type="submit" size="lg" className="w-full">
            Create Account
          </Button>
          <p className="text-center text-ui text-slate">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => switchTab("signin")}
              className="underline hover:text-obsidian"
            >
              Sign in
            </button>
          </p>
        </form>
      )}
    </div>
  );
}
