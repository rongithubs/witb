"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { LoginButton } from "@/components/auth/LoginButton";
import { MobileMenu } from "@/components/ui/MobileMenu";
import { AnimatedHamburger } from "@/components/ui/AnimatedHamburger";
import { useAuth } from "@/providers/auth-provider";

type HeaderProps = {
  onSearch: (query: string) => void;
};

const NAV_LINKS = [
  { href: "/", label: "Rankings" },
  { href: "/changes", label: "Changes" },
];

export default function Header({ onSearch }: HeaderProps) {
  const [query, setQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const pathname = usePathname();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    onSearch(e.target.value);
  };

  const clearSearch = () => {
    setQuery("");
    onSearch("");
  };

  const searchField = (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="Player, brand or model"
        aria-label="Search players or equipment"
        className="block w-full rounded-md border-0 bg-muted py-2 pl-8 pr-7 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus-visible:outline-none"
      />
      {query && (
        <button
          onClick={clearSearch}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-[2px]">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-6">
          <div className="flex items-baseline gap-8">
            <Link href="/" className="flex items-baseline gap-2">
              <span
                className="font-display text-2xl font-extrabold leading-none text-foreground"
                style={{ fontStretch: "125%" }}
              >
                WITB
              </span>
              <span className="hidden text-sm text-muted-foreground lg:inline">
                Tour bags, club by club
              </span>
            </Link>

            <nav className="hidden items-baseline gap-5 md:flex">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`text-sm font-medium underline-offset-[6px] transition-colors ${
                      isActive
                        ? "text-foreground underline decoration-flag decoration-[1.5px]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden max-w-xs flex-1 md:block">{searchField}</div>

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <LoginButton />
            <ThemeToggle />
          </div>

          <div className="flex shrink-0 items-center gap-1 md:hidden">
            {user ? (
              <>
                <ThemeToggle />
                <AnimatedHamburger
                  isOpen={isMobileMenuOpen}
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                />
              </>
            ) : (
              <>
                <LoginButton />
                <ThemeToggle />
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-5 pb-3 md:hidden">
          <nav className="flex shrink-0 items-baseline gap-4">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`text-sm font-medium underline-offset-[5px] ${
                    isActive
                      ? "text-foreground underline decoration-flag decoration-[1.5px]"
                      : "text-muted-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          {searchField}
        </div>

        <MobileMenu
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
      </div>
    </header>
  );
}
