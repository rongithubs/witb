import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:px-6 lg:px-8">
        <span>WITB · What&apos;s in the bag on tour</span>
        <Link href="/credits" className="underline underline-offset-2 hover:text-foreground">
          Photo credits
        </Link>
      </div>
    </footer>
  );
}
