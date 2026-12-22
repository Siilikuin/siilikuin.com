import { CONTACT_URL } from "../lib/site";

export interface NavItem {
  label: string;
  href: string;
  /** Contact stands out from the rest. */
  accent?: boolean;
}

export const navigation: NavItem[] = [
  { label: "Software", href: "/software" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: CONTACT_URL, accent: true },
];

export const navItemColor = (item: NavItem) =>
  item.accent
    ? "text-fg-seafoam hover:text-fg-violet"
    : "text-fg-gray hover:text-fg-seafoam";
