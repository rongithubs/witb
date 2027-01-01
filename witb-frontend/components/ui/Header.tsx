"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { LoginButton } from "@/components/auth/LoginButton";
import { MobileMenu } from "@/components/ui/MobileMenu";
import { AnimatedHamburger } from "@/components/ui/AnimatedHamburger";
import { accountsEnabled } from "@/lib/features";
import { useAuth } from "@/providers/auth-provider";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";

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
  const [isPhoneSearchOpen, setIsPhoneSearchOpen] = useState(false);
  const scrolledAway = useHideOnScroll();
  const hideOnPhone = scrolledAway && !isPhoneSearchOpen && !isMobileMenuOpen;
  const { user } = useAuth();
  const showAccounts = accountsEnabled();
  const pathname = usePathname();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    onSearch(e.target.value);
  };

  const clearSearch = () => {
    setQuery("");
    onSearch("");
  };

  const renderSearchField = (autoFocus = false) => (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="Player, brand or model"
        aria-label="Search players or equipment"
        autoFocus={autoFocus}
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

  const closePhoneSearch = () => {
    setIsPhoneSearchOpen(false);
    clearSearch();
  };

  return (
    <header
      data-hidden-on-phone={hideOnPhone || undefined}
      className={`sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-[2px] transition-transform duration-300 ease-out motion-reduce:transition-none md:translate-y-0 ${
        hideOnPhone ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex h-14 items-center justify-between gap-3 md:grid md:h-16 md:grid-cols-[1fr_auto_1fr] md:gap-6">
          <div className="flex min-w-0 items-baseline gap-3 md:gap-8">
            <Link href="/" className="flex items-baseline gap-2">
              <span
                className="font-display text-xl font-extrabold leading-none text-foreground max-[359px]:text-lg md:text-2xl"
                style={{ fontStretch: "125%" }}
              >
                WITB
              </span>
              <span className="hidden text-sm text-muted-foreground lg:inline">
                Tour bags, club by club
              </span>
            </Link>

            <nav className="flex items-baseline gap-2.5 md:gap-5">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`text-[13px] font-medium underline-offset-[6px] transition-colors max-[359px]:text-xs md:text-sm ${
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

          <div className="hidden w-72 md:block lg:w-80">{renderSearchField()}</div>

          <div className="hidden shrink-0 items-center gap-2 md:flex md:justify-self-end">
            {showAccounts && <LoginButton />}
            <ThemeToggle />
          </div>

          <div className="flex shrink-0 items-center gap-1 md:hidden">
            <button
              type="button"
              onClick={() => setIsPhoneSearchOpen(true)}
              aria-label="Open search"
              aria-expanded={isPhoneSearchOpen}
              className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Search className="h-4 w-4" />
            </button>
            <ThemeToggle />
            {showAccounts &&
              (user ? (
                <AnimatedHamburger
                  isOpen={isMobileMenuOpen}
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                />
              ) : (
                <LoginButton compact />
              ))}
          </div>

          {isPhoneSearchOpen && (
            <div className="absolute inset-0 flex items-center gap-2 bg-background md:hidden">
              {renderSearchField(true)}
              <button
                type="button"
                onClick={closePhoneSearch}
                className="shrink-0 px-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {showAccounts && (
          <MobileMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
          />
        )}
      </div>
    </header>
  );
}
