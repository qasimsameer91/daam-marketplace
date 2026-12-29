import { CatalogImage } from "@/components/daam/catalog-image";
import { PartIcon } from "@/components/store/part-icon";
import type { BuildSlot } from "@/lib/store/pc-build";

/** Part photo when there is one, else the slot's icon on a white tile. */
export function PcBuildThumb({ slot, image }: { slot: BuildSlot; image: string | null }) {
  return (
    <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-white text-plum">
      {image ? (
        <CatalogImage
          src={image}
          alt=""
          fill
          loading="lazy"
          sizes="56px"
          className="object-contain p-1"
        />
      ) : (
        <PartIcon category={slot} className="size-6" />
      )}
    </span>
  );
}
