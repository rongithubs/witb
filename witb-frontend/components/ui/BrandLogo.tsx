import Image from "next/image";
import { getBrandLogoPath } from "@/lib/image-utils";

interface BrandLogoProps {
  brandName: string;
  className?: string;
  width?: number;
  height?: number;
  fallbackClassName?: string;
}

export function BrandLogo({ 
  brandName, 
  className = "", 
  width = 80, 
  height = 32,
  fallbackClassName = ""
}: BrandLogoProps) {
  const logoPath = getBrandLogoPath(brandName);
  
  if (!logoPath) {
    // Fallback to brand name text
    return (
      <span
        className={`truncate text-[0.65rem] font-semibold uppercase leading-none tracking-[0.06em] text-foreground ${fallbackClassName}`}
        title={brandName}
      >
        {brandName}
      </span>
    );
  }
  
  // Brand-specific styling for color inversion
  const getBrandSpecificClasses = (brand: string) => {
    const brandLower = brand.toLowerCase();
    if (brandLower === 'taylormade') {
      return 'brightness-0 dark:invert';
    }
    // Every logo is shown as one flat ink colour so the page stays calm
    return 'brightness-0 dark:invert';
  };
  
  return (
    <Image
      src={logoPath}
      alt={`${brandName} logo`}
      width={width}
      height={height}
      className={`object-contain ${getBrandSpecificClasses(brandName)} ${className}`}
      priority={false}
    />
  );
}