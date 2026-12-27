"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const links = [
  { href: "/#how", label: "How it works" },
  { href: "/#kit", label: "Kit and pricing" },
  { href: "/about", label: "About" },
  { href: "/founder", label: "Founder" },
  { href: "/login", label: "Sign in" },
];

/** `overlay` floats the bar over the opening scene until the scene has scrolled past. */
export default function PublicNav({ overlay = false }: { overlay?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState(overlay);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => {
      const scene = document.querySelector("[data-scene]");
      // The next section curves up over the scene by 7vw, so switch when that reaches the bar.
      setOver(!!scene && scene.getBoundingClientRect().bottom - window.innerWidth * 0.07 > 76);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  return (
    <header
      className={`s-nav${overlay ? " s-nav-overlay" : ""}${over && !open ? " is-over" : ""}`}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <div className="s-wrap s-nav-row">
        <Link href="/" className="s-brand" onClick={close}>
          <Image src="/logo-icon.png" alt="" width={30} height={32} />
          Soilify Labs
        </Link>

        <nav className={`s-nav-links${open ? " is-open" : ""}`} id="site-menu" aria-label="Main">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>

        <Link href="/contact" className="s-btn s-btn-small" onClick={close}>Reserve a kit</Link>

        <button
          type="button"
          className="s-menu"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
