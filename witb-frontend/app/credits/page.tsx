"use client";

import Header from "@/components/ui/Header";
import { PhotoCreditsList } from "@/components/PhotoCreditsList";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useState } from "react";

export default function CreditsPage() {
  const [, setQuery] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <Header onSearch={setQuery} />

      <main className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="pb-6 pt-10">
          <SectionHeading as="h1" size="lg" title="Photo credits" />
          <p className="mt-3 max-w-prose text-muted-foreground">
            Player photos come from Wikimedia Commons under free licenses. Each
            is credited to its photographer below, with its license.
          </p>
        </div>

        <PhotoCreditsList />
      </main>
    </div>
  );
}
