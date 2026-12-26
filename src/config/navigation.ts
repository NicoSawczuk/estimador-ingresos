export type NavigationItem = {
  href: string;
  label: string;
};

// Add an item here only once its route exists.
export const navigationItems: NavigationItem[] = [
  { href: "/", label: "Tipos de ingreso" },
  { href: "/categories", label: "Categorías" },
];
