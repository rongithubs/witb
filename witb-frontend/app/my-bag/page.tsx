"use client";

import Header from "@/components/ui/Header";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { UserBag } from "@/components/user-bag/UserBag";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useState } from "react";

export default function MyBagPage() {
  const [, setQuery] = useState("");

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Header onSearch={setQuery} />

        <main className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="pb-8 pt-10">
            <SectionHeading as="h1" size="lg" title="My bag" />
            <p className="mt-3 max-w-prose text-muted-foreground">
              The clubs you play, set out the same way as the pros&apos;.
            </p>
          </div>

          <ErrorBoundary>
            <UserBag />
          </ErrorBoundary>
        </main>
      </div>
    </ErrorBoundary>
  );
}
