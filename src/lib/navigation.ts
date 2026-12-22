export interface NavItem {
  label: string;
  href: string;
  /** Contact stands out from the rest. */
  accent?: boolean;
  /** Set when the label is not in English. */
  lang?: string;
}

export const navigation: NavItem[] = [
  { label: "Software", href: "/software" },
  { label: "About", href: "/about" },
  { label: "Suomeksi", href: "/suomeksi", lang: "fi" },
  { label: "Contact", href: "/contact", accent: true },
];

export const navItemColor = (item: NavItem) =>
  item.accent
    ? "text-fg-seafoam hover:text-fg-violet"
    : "text-fg-gray hover:text-fg-seafoam";
