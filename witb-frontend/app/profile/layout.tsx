import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { accountsEnabled } from "@/lib/features";

export default function AccountsOnlyLayout({ children }: { children: ReactNode }) {
  if (!accountsEnabled()) notFound();
  return children;
}
