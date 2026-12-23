"use client";

import Header from "@/components/ui/Header";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { UserProfile } from "@/components/auth/UserProfile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useState } from "react";

export default function ProfilePage() {
  const [, setQuery] = useState("");

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Header onSearch={setQuery} />

        <main className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="pb-8 pt-10">
            <SectionHeading as="h1" size="lg" title="Profile" />
            <p className="mt-3 max-w-prose text-muted-foreground">
              Your account and the players you follow.
            </p>
          </div>

          <ErrorBoundary>
            <UserProfile />
          </ErrorBoundary>
        </main>
      </div>
    </ErrorBoundary>
  );
}
