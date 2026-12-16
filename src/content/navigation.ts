export type NavItem = { label: string; href: string };

export const mainNav: NavItem[] = [
  { label: "Overview", href: "/" },
  { label: "System", href: "/system" },
  { label: "Prototype", href: "/prototype" },
  { label: "Team", href: "/team" },
];

export const signalLabLink: NavItem = {
  label: "Signal Lab",
  href: "/system#signal-lab",
};

export const menuCopy = {
  open: "Menu",
  close: "Close",
  navLabel: "Main",
  skipLink: "Skip to content",
};
