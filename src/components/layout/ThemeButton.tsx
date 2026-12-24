"use client";

import { IconButton } from "@/components/ui/Button";
import { toggleTheme, useTheme } from "@/lib/theme";

export function ThemeButton() {
  const isDark = useTheme() === "dark";
  const label = isDark
    ? "Cambiar a tema claro"
    : "Cambiar a tema oscuro";

  return (
    <IconButton onClick={toggleTheme} aria-label={label} title={label}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        {isDark ? (
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="M4.93 4.93l1.41 1.41" />
            <path d="M17.66 17.66l1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="M6.34 17.66l-1.41 1.41" />
            <path d="M19.07 4.93l-1.41 1.41" />
          </>
        )}
      </svg>
    </IconButton>
  );
}
