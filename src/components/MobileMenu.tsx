"use client";

import Link from "next/link";
import { useRef } from "react";
import { navigation, navItemColor } from "./navigation";

const MENU_ID = "mobile-menu";

/**
 * The browser's own popover does the work: opening, closing with the button, a
 * tap outside or Esc, and telling screen readers which state it is in.
 */
export default function MobileMenu() {
  const menuRef = useRef<HTMLElement | null>(null);

  return (
    <div className="md:hidden ml-auto">
      <button
        type="button"
        popoverTarget={MENU_ID}
        className="p-2 text-fg-gray hover:text-fg-violet hover:bg-bg-violet rounded-lg transition-colors flex items-center gap-2"
      >
        <span className="text-sm font-medium">Menu</span>
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <nav
        id={MENU_ID}
        ref={menuRef}
        popover="auto"
        aria-label="Main"
        className="mobile-menu bg-bg-white p-6 shadow-2xl"
      >
        {navigation.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`block px-4 py-3 font-medium ${navItemColor(item)} hover:bg-bg-violet rounded-lg transition-colors`}
            onClick={() => menuRef.current?.hidePopover()}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
