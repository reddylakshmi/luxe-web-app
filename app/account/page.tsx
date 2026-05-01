import { AccountOrganism } from "@/ui/organisms/AccountOrganism";

export const metadata = {
  title: "My Account — Luxe",
};

export default function AccountPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="mb-10 text-center font-display text-display font-light tracking-tight">
        My Account
      </h1>
      <AccountOrganism />
    </main>
  );
}
