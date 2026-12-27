export const NAV_ITEMS = [
  { href: "/dashboard", label: "Today" },
  { href: "/dashboard/charts", label: "Charts" },
  { href: "/dashboard/assistant", label: "Ask AI" },
  { href: "/dashboard/alerts", label: "Alerts" },
  { href: "/dashboard/settings", label: "Settings" },
] as const;

export const isActive = (pathname: string, href: string) =>
  href === "/dashboard" ? pathname === href : pathname.startsWith(href);
