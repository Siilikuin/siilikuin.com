import Link from "next/link";
import Mascot from "./Mascot";
import MobileMenu from "./MobileMenu";
import { navigation, navItemColor } from "./navigation";

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 bg-bg-base z-40">
      <div className="flex items-center max-w-7xl mx-auto px-6 py-4">
        <Link href="/" className="flex items-center gap-3 flex-shrink-0">
          <Mascot size={40} className="rounded-lg" eager />
          <div>
            <p className="text-xl md:text-2xl font-bold text-fg-violet">Siilikuin</p>
            <p className="text-xs md:text-sm text-fg-seafoam">Cloud, compassion, code</p>
          </div>
        </Link>

        <MobileMenu />

        <nav className="hidden md:flex flex-1 justify-end" aria-label="Main">
          <ul className="flex items-center gap-1">
            {navigation.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={`px-4 py-2 text-sm font-medium ${navItemColor(item)} hover:bg-bg-violet rounded-lg transition-colors`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
