"use client";

import Header from "@/components/ui/Header";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { BagChangeFeed } from "@/components/witb/BagChangeFeed";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useState } from "react";

export default function ChangesPage() {
  const [, setQuery] = useState("");

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Header onSearch={setQuery} />

        <main className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="pb-8 pt-10">
            <SectionHeading as="h1" size="lg" title="What changed" />
            <p className="mt-3 max-w-prose text-muted-foreground">
              Clubs going into and out of tour bags, newest first.
            </p>
          </div>

          <ErrorBoundary>
            <BagChangeFeed limit={50} bare />
          </ErrorBoundary>
        </main>
      </div>
    </ErrorBoundary>
  );
}
