"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isActive, NAV_ITEMS } from "./navItems";

export default function Header({ farmName }: { farmName?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  const signOut = async () => {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="d-top">
      <div className="d-wrap d-top-row">
        <Link href="/dashboard" className="d-brand">
          <Image src="/logo-icon.png" alt="Soilify Labs" width={28} height={30} />
          <span>{farmName || "Soilify Labs"}</span>
        </Link>
        <nav className="d-top-links" aria-label="Dashboard">
          {NAV_ITEMS.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isActive(pathname, href) ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="d-top-end">
          <Link href="/dashboard/help">Help</Link>
          <button onClick={signOut}>Sign out</button>
        </div>
      </div>
    </header>
  );
}
