import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/providers/theme-provider";
import { AuthProvider } from "@/providers/auth-provider";
import { FavoritesProvider } from "@/providers/favorites-provider";
import { SiteFooter } from "@/components/SiteFooter";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "WITB · What's in the bag on tour",
  description:
    "The clubs, shafts and balls in the bags of the world's top-ranked golfers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${archivo.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider defaultTheme="dark" storageKey="witb-ui-theme">
          <AuthProvider>
            <FavoritesProvider>
              {children}
              <SiteFooter />
            </FavoritesProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
