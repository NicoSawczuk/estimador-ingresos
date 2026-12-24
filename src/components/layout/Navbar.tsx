"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/Button";
import { navigationItems } from "@/config/navigation";
import { ThemeButton } from "./ThemeButton";

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

const linkBaseClass =
  "rounded-full px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";

const linkInactiveClass =
  "text-muted-foreground hover:bg-surface-muted hover:text-foreground";

const linkActiveClass = "bg-primary-soft text-primary";

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileNavigationId = "mobile-navigation";

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-border-strong bg-surface/90 shadow-sm backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-6 sm:px-8">
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-2.5 rounded-xl focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:outline-none"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M4 16l5-5 4 4 7-7" />
              <path d="M15 8h5v5" />
            </svg>
          </span>
          <span className="text-base font-semibold tracking-tight">
            Ingresos
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 md:flex"
          >
            {navigationItems.map((item) => {
              const isActive = isActivePath(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`${linkBaseClass} ${
                    isActive ? linkActiveClass : linkInactiveClass
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <ThemeButton />

          <IconButton
            aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isOpen}
            aria-controls={mobileNavigationId}
            onClick={() => setIsOpen((open) => !open)}
            className="md:hidden"
          >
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
              {isOpen ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </IconButton>
        </div>
      </div>

      {isOpen && (
        <nav
          id={mobileNavigationId}
          aria-label="Navegación principal"
          className="border-t border-border-strong md:hidden"
        >
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-6 py-3 sm:px-8">
            {navigationItems.map((item) => {
              const isActive = isActivePath(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-xl px-3.5 py-3 text-sm font-medium transition-colors focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:outline-none ${
                    isActive ? linkActiveClass : linkInactiveClass
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
