import type { ImageProps } from "next/image";
import { CatalogImage } from "@/components/daam/catalog-image";
import { isCutout } from "@/lib/store/cutout";
import { cn } from "@/lib/utils";

/**
 * A grid card photo. `src` is what `cardImage()` gave on the server. A background-free cut-out
 * sits whole (object-contain, padded) on a white surface that covers the slot's grey; any other
 * photo is drawn exactly as before with the caller's `className`.
 * Must sit inside a positioned box (it uses `fill`).
 */
export function CardPhoto({
  src,
  className,
  ...props
}: Omit<ImageProps, "src" | "fill"> & { src: string }) {
  if (!isCutout(src)) {
    return <CatalogImage {...props} src={src} fill className={className} />;
  }
  return (
    <>
      <span aria-hidden data-cutout-surface className="absolute inset-0 bg-white" />
      <CatalogImage
        {...props}
        src={src}
        fill
        data-cutout
        className={cn(className, "object-contain p-[8%]")}
      />
    </>
  );
}
