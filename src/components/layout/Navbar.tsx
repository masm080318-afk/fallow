"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChartSpline, Droplet, MessageSquare, Settings } from "lucide-react";
import { isActive, NAV_ITEMS } from "./navItems";

const ICONS = [Droplet, ChartSpline, MessageSquare, Bell, Settings];

/** Bottom tabs on phones. Wider screens use the links in the header. */
export default function Navbar() {
  const pathname = usePathname();
  return (
    <nav className="d-tabs" aria-label="Dashboard">
      {NAV_ITEMS.map(({ href, label }, i) => {
        const Icon = ICONS[i];
        const active = isActive(pathname, href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>
            <Icon size={22} strokeWidth={active ? 2.3 : 1.7} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
