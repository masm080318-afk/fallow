import Link from "next/link";
import Image from "next/image";

export default function PublicFooter() {
  return (
    <footer className="s-footer">
      <div className="s-wrap s-footer-row">
        <div>
          <Link href="/" className="s-brand">
            <Image src="/logo-icon.png" alt="" width={30} height={32} />
            Soilify Labs
          </Link>
          <p>
            Soil sensors for small farms, designed and built by hand in Folsom, California.
            Currently in pilots with growers around Sacramento.
          </p>
        </div>
        <nav aria-label="Product">
          <Link href="/#how">How it works</Link>
          <Link href="/#kit">Kit and pricing</Link>
          <Link href="/#questions">Questions</Link>
          <Link href="/contact">Reserve a kit</Link>
        </nav>
        <nav aria-label="Company">
          <Link href="/about">About</Link>
          <Link href="/founder">Founder</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/login">Sign in</Link>
        </nav>
        <p className="s-footer-legal">© 2026 Soilify Labs</p>
      </div>
    </footer>
  );
}
