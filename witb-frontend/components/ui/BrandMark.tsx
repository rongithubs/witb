import { BrandLogo } from "@/components/ui/BrandLogo";

/**
 * A brand logo in a fixed slot so rows of clubs line up.
 * Brands without a logo file fall back to a small wordmark.
 */
export function BrandMark({
  brand,
  align = "left",
}: {
  brand: string;
  align?: "left" | "right";
}) {
  return (
    <span
      className={`flex h-4 w-16 shrink-0 items-center overflow-hidden ${
        align === "right" ? "justify-end" : ""
      }`}
    >
      <BrandLogo
        brandName={brand}
        width={64}
        height={16}
        className={`h-4 w-auto max-w-16 opacity-90 ${
          align === "right" ? "object-right" : "object-left"
        }`}
      />
    </span>
  );
}
