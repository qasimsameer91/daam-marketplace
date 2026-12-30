// Studio photos for the Daam Store PC parts (Muse studio set, served from Cloudflare R2).
// Keyed by slug. Muse studio sets DAAM-PC-S01..S16, reviewed and uploaded Dec 30 2026 (315 parts).
//
// R2 key convention (bucket served by https://daam-photos.qzm-daam.workers.dev/<key>):
//   pc/<category>/<slug>/0N-<view>.png     e.g. pc/gpu/msi-geforce-rtx-3050-ventus-2x-e-6g-oc/01-hero.png
// <category> = part.category (gpu | cpu | ram | ssd | motherboard | psu | monitor), <slug> = part.slug,
// N = 1..9 in display order, <view> in kebab-case. `gallery` lists every photo in display order and
// starts with `hero`. Photos are representative catalog images of the model, not of a specific unit.
import type { SectionImageSet } from "@/lib/store/section-images";

export const DAAM_PC_IMAGES: Readonly<Record<string, SectionImageSet>> = {
  "adata-16gb-1-16-ddr4-3200mhz-premier-desktop-memory-stick": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-16gb-1-16-ddr4-3200mhz-premier-desktop-memory-stick/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-16gb-1-16-ddr4-3200mhz-premier-desktop-memory-stick/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-16gb-1-16-ddr4-3200mhz-premier-desktop-memory-stick/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-16gb-1-16-ddr4-3200mhz-premier-desktop-memory-stick/03-pedestal.png",
    ],
  },
  "adata-16gb-1x16gb-5600mhz-c46-ddr5-u-dimm-desktop-memory": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-16gb-1x16gb-5600mhz-c46-ddr5-u-dimm-desktop-memory/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-16gb-1x16gb-5600mhz-c46-ddr5-u-dimm-desktop-memory/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-16gb-1x16gb-5600mhz-c46-ddr5-u-dimm-desktop-memory/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-16gb-1x16gb-5600mhz-c46-ddr5-u-dimm-desktop-memory/03-pedestal.png",
    ],
  },
  "adata-8gb-ddr5-5600-u-dimm-memory-module-8gb-ddr5-5600mhz-ad5u56008g-s": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-8gb-ddr5-5600-u-dimm-memory-module-8gb-ddr5-5600mhz-ad5u56008g-s/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-8gb-ddr5-5600-u-dimm-memory-module-8gb-ddr5-5600mhz-ad5u56008g-s/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-8gb-ddr5-5600-u-dimm-memory-module-8gb-ddr5-5600mhz-ad5u56008g-s/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-8gb-ddr5-5600-u-dimm-memory-module-8gb-ddr5-5600mhz-ad5u56008g-s/03-pedestal.png",
    ],
  },
  "adata-legend-860-m-2-2280-pcie-gen-4-4-nvme-ssd-500gb-1tb-2tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/adata-legend-860-m-2-2280-pcie-gen-4-4-nvme-ssd-500gb-1tb-2tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/adata-legend-860-m-2-2280-pcie-gen-4-4-nvme-ssd-500gb-1tb-2tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/adata-legend-860-m-2-2280-pcie-gen-4-4-nvme-ssd-500gb-1tb-2tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/adata-legend-860-m-2-2280-pcie-gen-4-4-nvme-ssd-500gb-1tb-2tb/03-pedestal.png",
    ],
  },
  "adata-premier-ddr5-5600mhz-16gb-udimm-memory-ram-module-cl46-1-1v-ad5u560016g-s": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-premier-ddr5-5600mhz-16gb-udimm-memory-ram-module-cl46-1-1v-ad5u560016g-s/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-premier-ddr5-5600mhz-16gb-udimm-memory-ram-module-cl46-1-1v-ad5u560016g-s/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-premier-ddr5-5600mhz-16gb-udimm-memory-ram-module-cl46-1-1v-ad5u560016g-s/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/adata-premier-ddr5-5600mhz-16gb-udimm-memory-ram-module-cl46-1-1v-ad5u560016g-s/03-pedestal.png",
    ],
  },
  "adata-su650-1tb-2-5-sata-iii-3d-nand-internal-solid-state-drive-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/adata-su650-1tb-2-5-sata-iii-3d-nand-internal-solid-state-drive-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/adata-su650-1tb-2-5-sata-iii-3d-nand-internal-solid-state-drive-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/adata-su650-1tb-2-5-sata-iii-3d-nand-internal-solid-state-drive-ssd/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/adata-su650-1tb-2-5-sata-iii-3d-nand-internal-solid-state-drive-ssd/03-pedestal.png",
    ],
  },
  "amd-ryzen-5-7500f-am5-6c-12t-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7500f-am5-6c-12t-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7500f-am5-6c-12t-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7500f-am5-6c-12t-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7500f-am5-6c-12t-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-5-7600-gaming-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7600-gaming-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7600-gaming-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7600-gaming-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7600-gaming-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-5-7600x-4-7ghz-6-core-am5-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7600x-4-7ghz-6-core-am5-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7600x-4-7ghz-6-core-am5-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7600x-4-7ghz-6-core-am5-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-7600x-4-7ghz-6-core-am5-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-5-9600x-desktop-processor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-9600x-desktop-processor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-9600x-desktop-processor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-9600x-desktop-processor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-5-9600x-desktop-processor/03-pedestal.png",
    ],
  },
  "amd-ryzen-7-7700-gaming-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7700-gaming-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7700-gaming-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7700-gaming-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7700-gaming-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-7-7700x-4-5ghz-8-core-am5-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7700x-4-5ghz-8-core-am5-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7700x-4-5ghz-8-core-am5-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7700x-4-5ghz-8-core-am5-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7700x-4-5ghz-8-core-am5-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-7-7800x3d-8-cores-16-thread-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7800x3d-8-cores-16-thread-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7800x3d-8-cores-16-thread-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7800x3d-8-cores-16-thread-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-7800x3d-8-cores-16-thread-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-7-9700x-desktop-processor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-9700x-desktop-processor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-9700x-desktop-processor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-9700x-desktop-processor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-9700x-desktop-processor/03-pedestal.png",
    ],
  },
  "amd-ryzen-7-9800x3d-desktop-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-9800x3d-desktop-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-9800x3d-desktop-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-9800x3d-desktop-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-7-9800x3d-desktop-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-9-7900x-4-7ghz-12-core-am5-desktop-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-7900x-4-7ghz-12-core-am5-desktop-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-7900x-4-7ghz-12-core-am5-desktop-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-7900x-4-7ghz-12-core-am5-desktop-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-7900x-4-7ghz-12-core-am5-desktop-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-9-7950x-4-5ghz-16-core-am5-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-7950x-4-5ghz-16-core-am5-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-7950x-4-5ghz-16-core-am5-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-7950x-4-5ghz-16-core-am5-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-7950x-4-5ghz-16-core-am5-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-9-9900x-desktop-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x-desktop-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x-desktop-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x-desktop-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x-desktop-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-9-9900x-processor-desktop-boxed-processor-granite-ridge-am5-zen-5-12c": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x-processor-desktop-boxed-processor-granite-ridge-am5-zen-5-12c/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x-processor-desktop-boxed-processor-granite-ridge-am5-zen-5-12c/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x-processor-desktop-boxed-processor-granite-ridge-am5-zen-5-12c/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x-processor-desktop-boxed-processor-granite-ridge-am5-zen-5-12c/03-pedestal.png",
    ],
  },
  "amd-ryzen-9-9900x3d-desktop-processor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x3d-desktop-processor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x3d-desktop-processor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x3d-desktop-processor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9900x3d-desktop-processor/03-pedestal.png",
    ],
  },
  "amd-ryzen-9-9950x-desktop-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9950x-desktop-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9950x-desktop-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9950x-desktop-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9950x-desktop-processor-tray/03-pedestal.png",
    ],
  },
  "amd-ryzen-9-9950x3d-desktop-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9950x3d-desktop-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9950x3d-desktop-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9950x3d-desktop-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/amd-ryzen-9-9950x3d-desktop-processor-tray/03-pedestal.png",
    ],
  },
  "antec-neoeco-ne750g-750w-80-plus-gold-certified-fully-modular-power-supply": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/antec-neoeco-ne750g-750w-80-plus-gold-certified-fully-modular-power-supply/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/antec-neoeco-ne750g-750w-80-plus-gold-certified-fully-modular-power-supply/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/antec-neoeco-ne750g-750w-80-plus-gold-certified-fully-modular-power-supply/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/antec-neoeco-ne750g-750w-80-plus-gold-certified-fully-modular-power-supply/03-pedestal.png",
    ],
  },
  "antec-neoeco-ne850g-850w-white-80-plus-gold-certified-fully-modular-power-supply": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/antec-neoeco-ne850g-850w-white-80-plus-gold-certified-fully-modular-power-supply/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/antec-neoeco-ne850g-850w-white-80-plus-gold-certified-fully-modular-power-supply/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/antec-neoeco-ne850g-850w-white-80-plus-gold-certified-fully-modular-power-supply/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/antec-neoeco-ne850g-850w-white-80-plus-gold-certified-fully-modular-power-supply/03-pedestal.png",
    ],
  },
  "apacer-nox-ddr5-32gb-16gbx2-6000mt-s-cl38-48-48-96-udimm-desktop-memory-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-ddr5-32gb-16gbx2-6000mt-s-cl38-48-48-96-udimm-desktop-memory-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-ddr5-32gb-16gbx2-6000mt-s-cl38-48-48-96-udimm-desktop-memory-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-ddr5-32gb-16gbx2-6000mt-s-cl38-48-48-96-udimm-desktop-memory-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-ddr5-32gb-16gbx2-6000mt-s-cl38-48-48-96-udimm-desktop-memory-white/03-pedestal.png",
    ],
  },
  "apacer-nox-rgb-32gb-2x16gb-6000mhz-cl38-ddr5-ram-black-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-32gb-2x16gb-6000mhz-cl38-ddr5-ram-black-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-32gb-2x16gb-6000mhz-cl38-ddr5-ram-black-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-32gb-2x16gb-6000mhz-cl38-ddr5-ram-black-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-32gb-2x16gb-6000mhz-cl38-ddr5-ram-black-white/03-pedestal.png",
    ],
  },
  "apacer-nox-rgb-ddr5-gaming-memory-module-32gb-6400mt-s-silver-ah5u32g64c652nwaa-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-ddr5-gaming-memory-module-32gb-6400mt-s-silver-ah5u32g64c652nwaa-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-ddr5-gaming-memory-module-32gb-6400mt-s-silver-ah5u32g64c652nwaa-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-ddr5-gaming-memory-module-32gb-6400mt-s-silver-ah5u32g64c652nwaa-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-ddr5-gaming-memory-module-32gb-6400mt-s-silver-ah5u32g64c652nwaa-/03-pedestal.png",
    ],
  },
  "apacer-nox-rgb-ddr5-gaming-memory-module-32gbx1-ddr5-6400mt-s-cl36-48-48-104-int": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-ddr5-gaming-memory-module-32gbx1-ddr5-6400mt-s-cl36-48-48-104-int/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-ddr5-gaming-memory-module-32gbx1-ddr5-6400mt-s-cl36-48-48-104-int/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-ddr5-gaming-memory-module-32gbx1-ddr5-6400mt-s-cl36-48-48-104-int/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-nox-rgb-ddr5-gaming-memory-module-32gbx1-ddr5-6400mt-s-cl36-48-48-104-int/03-pedestal.png",
    ],
  },
  "apacer-panther-ddr5-rgb-32gb-2x16gb-ddr5-5600-desktop-memory-module-cl40-intel-x": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-panther-ddr5-rgb-32gb-2x16gb-ddr5-5600-desktop-memory-module-cl40-intel-x/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-panther-ddr5-rgb-32gb-2x16gb-ddr5-5600-desktop-memory-module-cl40-intel-x/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-panther-ddr5-rgb-32gb-2x16gb-ddr5-5600-desktop-memory-module-cl40-intel-x/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/apacer-panther-ddr5-rgb-32gb-2x16gb-ddr5-5600-desktop-memory-module-cl40-intel-x/03-pedestal.png",
    ],
  },
  "asrock-amd-radeon-rx-9060-xt-challenger-16gb-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asrock-amd-radeon-rx-9060-xt-challenger-16gb-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asrock-amd-radeon-rx-9060-xt-challenger-16gb-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asrock-amd-radeon-rx-9060-xt-challenger-16gb-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asrock-amd-radeon-rx-9060-xt-challenger-16gb-oc/03-pedestal.png",
    ],
  },
  "asus-b760m-ayw-wifi-m-atx-lga1700-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-b760m-ayw-wifi-m-atx-lga1700-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-b760m-ayw-wifi-m-atx-lga1700-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-b760m-ayw-wifi-m-atx-lga1700-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-b760m-ayw-wifi-m-atx-lga1700-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "asus-b850-max-gaming-wifi-w-amd-am5-atx-motherboard-ddr5-8000-mt-s-pcie-5-0-3x-m": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-b850-max-gaming-wifi-w-amd-am5-atx-motherboard-ddr5-8000-mt-s-pcie-5-0-3x-m/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-b850-max-gaming-wifi-w-amd-am5-atx-motherboard-ddr5-8000-mt-s-pcie-5-0-3x-m/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-b850-max-gaming-wifi-w-amd-am5-atx-motherboard-ddr5-8000-mt-s-pcie-5-0-3x-m/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-b850-max-gaming-wifi-w-amd-am5-atx-motherboard-ddr5-8000-mt-s-pcie-5-0-3x-m/03-pedestal.png",
    ],
  },
  "asus-dual-geforce-rtx-3050-6gb-oc-new-without-box": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-3050-6gb-oc-new-without-box/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-3050-6gb-oc-new-without-box/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-3050-6gb-oc-new-without-box/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-3050-6gb-oc-new-without-box/03-pedestal.png",
    ],
  },
  "asus-dual-geforce-rtx-5050": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5050/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5050/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5050/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5050/03-pedestal.png",
    ],
  },
  "asus-dual-geforce-rtx-5050-8gb-gddr6-oc-gaming": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5050-8gb-gddr6-oc-gaming/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5050-8gb-gddr6-oc-gaming/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5050-8gb-gddr6-oc-gaming/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5050-8gb-gddr6-oc-gaming/03-pedestal.png",
    ],
  },
  "asus-dual-geforce-rtx-5060-oc-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-oc-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-oc-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-oc-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-oc-edition/03-pedestal.png",
    ],
  },
  "asus-dual-geforce-rtx-5060-ti": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti/03-pedestal.png",
    ],
  },
  "asus-dual-geforce-rtx-5060-ti-16gb-gddr7-oc-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti-16gb-gddr7-oc-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti-16gb-gddr7-oc-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti-16gb-gddr7-oc-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti-16gb-gddr7-oc-edition/03-pedestal.png",
    ],
  },
  "asus-dual-geforce-rtx-5060-ti-8gb-gddr7-oc-gaming": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti-8gb-gddr7-oc-gaming/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti-8gb-gddr7-oc-gaming/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti-8gb-gddr7-oc-gaming/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5060-ti-8gb-gddr7-oc-gaming/03-pedestal.png",
    ],
  },
  "asus-dual-geforce-rtx-5070-12gb-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5070-12gb-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5070-12gb-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5070-12gb-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-geforce-rtx-5070-12gb-oc/03-pedestal.png",
    ],
  },
  "asus-dual-radeon-rx-9060-xt-16gb-gddr6-pcie-5-0-dual-axial-tech-fans": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-radeon-rx-9060-xt-16gb-gddr6-pcie-5-0-dual-axial-tech-fans/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-radeon-rx-9060-xt-16gb-gddr6-pcie-5-0-dual-axial-tech-fans/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-radeon-rx-9060-xt-16gb-gddr6-pcie-5-0-dual-axial-tech-fans/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-radeon-rx-9060-xt-16gb-gddr6-pcie-5-0-dual-axial-tech-fans/03-pedestal.png",
    ],
  },
  "asus-dual-radeon-rx-9060-xt-16gb-white-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-radeon-rx-9060-xt-16gb-white-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-radeon-rx-9060-xt-16gb-white-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-radeon-rx-9060-xt-16gb-white-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-dual-radeon-rx-9060-xt-16gb-white-edition/03-pedestal.png",
    ],
  },
  "asus-geforce-rtx-5060-ti-dual-white-oc-16gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-geforce-rtx-5060-ti-dual-white-oc-16gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-geforce-rtx-5060-ti-dual-white-oc-16gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-geforce-rtx-5060-ti-dual-white-oc-16gb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-geforce-rtx-5060-ti-dual-white-oc-16gb/03-pedestal.png",
    ],
  },
  "asus-prime-a620am-k-csm-m-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-a620am-k-csm-m-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-a620am-k-csm-m-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-a620am-k-csm-m-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-a620am-k-csm-m-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "asus-prime-b760m-k-ddr5-m-atx-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-b760m-k-ddr5-m-atx-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-b760m-k-ddr5-m-atx-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-b760m-k-ddr5-m-atx-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-b760m-k-ddr5-m-atx-motherboard/03-pedestal.png",
    ],
  },
  "asus-prime-b850-plus-wifi-csm-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-b850-plus-wifi-csm-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-b850-plus-wifi-csm-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-b850-plus-wifi-csm-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-b850-plus-wifi-csm-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "asus-prime-geforce-rtx-5060": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5060/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5060/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5060/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5060/03-pedestal.png",
    ],
  },
  "asus-prime-geforce-rtx-5060-ti-16gb-gddr7-oc-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5060-ti-16gb-gddr7-oc-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5060-ti-16gb-gddr7-oc-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5060-ti-16gb-gddr7-oc-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5060-ti-16gb-gddr7-oc-edition/03-pedestal.png",
    ],
  },
  "asus-prime-geforce-rtx-5070-12gb-gddr7-oc-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5070-12gb-gddr7-oc-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5070-12gb-gddr7-oc-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5070-12gb-gddr7-oc-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5070-12gb-gddr7-oc-edition/03-pedestal.png",
    ],
  },
  "asus-prime-geforce-rtx-5080-oc-edition-gaming": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5080-oc-edition-gaming/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5080-oc-edition-gaming/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5080-oc-edition-gaming/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-geforce-rtx-5080-oc-edition-gaming/03-pedestal.png",
    ],
  },
  "asus-prime-radeon-rx-9070-xt-oc-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-radeon-rx-9070-xt-oc-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-radeon-rx-9070-xt-oc-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-radeon-rx-9070-xt-oc-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-prime-radeon-rx-9070-xt-oc-edition/03-pedestal.png",
    ],
  },
  "asus-prime-x870-p-wifi-csm-atx-motherboard-socket-am5-amd-x870-chipset-ddr5-up-t": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-x870-p-wifi-csm-atx-motherboard-socket-am5-amd-x870-chipset-ddr5-up-t/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-x870-p-wifi-csm-atx-motherboard-socket-am5-amd-x870-chipset-ddr5-up-t/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-x870-p-wifi-csm-atx-motherboard-socket-am5-amd-x870-chipset-ddr5-up-t/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-x870-p-wifi-csm-atx-motherboard-socket-am5-amd-x870-chipset-ddr5-up-t/03-pedestal.png",
    ],
  },
  "asus-prime-z790-p-wifi-ddr5-csm": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-z790-p-wifi-ddr5-csm/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-z790-p-wifi-ddr5-csm/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-z790-p-wifi-ddr5-csm/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-prime-z790-p-wifi-ddr5-csm/03-pedestal.png",
    ],
  },
  "asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9/03-pedestal.png",
    ],
  },
  "asus-proart-display-6k-pa32qcv-professional-monitor-31-5-ips-6k-6016-x-3384-98-d": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-6k-pa32qcv-professional-monitor-31-5-ips-6k-6016-x-3384-98-d/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-6k-pa32qcv-professional-monitor-31-5-ips-6k-6016-x-3384-98-d/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-6k-pa32qcv-professional-monitor-31-5-ips-6k-6016-x-3384-98-d/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-6k-pa32qcv-professional-monitor-31-5-ips-6k-6016-x-3384-98-d/03-pedestal.png",
    ],
  },
  "asus-proart-display-oled-pa279cdv-professional-monitor-26-5-4k-uhd-120hz-qd-oled": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-oled-pa279cdv-professional-monitor-26-5-4k-uhd-120hz-qd-oled/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-oled-pa279cdv-professional-monitor-26-5-4k-uhd-120hz-qd-oled/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-oled-pa279cdv-professional-monitor-26-5-4k-uhd-120hz-qd-oled/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-oled-pa279cdv-professional-monitor-26-5-4k-uhd-120hz-qd-oled/03-pedestal.png",
    ],
  },
  "asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h/03-pedestal.png",
    ],
  },
  "asus-proart-display-pa27ucge-professional-monitor-27-inch-4k-ips-160hz-98-dci-p3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa27ucge-professional-monitor-27-inch-4k-ips-160hz-98-dci-p3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa27ucge-professional-monitor-27-inch-4k-ips-160hz-98-dci-p3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa27ucge-professional-monitor-27-inch-4k-ips-160hz-98-dci-p3/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa27ucge-professional-monitor-27-inch-4k-ips-160hz-98-dci-p3/03-pedestal.png",
    ],
  },
  "asus-proart-display-pa329crv-professional-monitor-32-ips-4k-uhd-vesa-displayhdr-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa329crv-professional-monitor-32-ips-4k-uhd-vesa-displayhdr-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa329crv-professional-monitor-32-ips-4k-uhd-vesa-displayhdr-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa329crv-professional-monitor-32-ips-4k-uhd-vesa-displayhdr-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa329crv-professional-monitor-32-ips-4k-uhd-vesa-displayhdr-/03-pedestal.png",
    ],
  },
  "asus-proart-display-pa329cv-professional-monitor-32-ips-4k-uhd-100-srgb-usb-c-hd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa329cv-professional-monitor-32-ips-4k-uhd-100-srgb-usb-c-hd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa329cv-professional-monitor-32-ips-4k-uhd-100-srgb-usb-c-hd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa329cv-professional-monitor-32-ips-4k-uhd-100-srgb-usb-c-hd/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa329cv-professional-monitor-32-ips-4k-uhd-100-srgb-usb-c-hd/03-pedestal.png",
    ],
  },
  "asus-proart-z890-creator-wifi-atx-lga1851-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-proart-z890-creator-wifi-atx-lga1851-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-proart-z890-creator-wifi-atx-lga1851-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-proart-z890-creator-wifi-atx-lga1851-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-proart-z890-creator-wifi-atx-lga1851-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "asus-rog-astral-geforce-rtx-5080-16gb-gddr7": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5080-16gb-gddr7/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5080-16gb-gddr7/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5080-16gb-gddr7/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5080-16gb-gddr7/03-pedestal.png",
    ],
  },
  "asus-rog-astral-geforce-rtx-5080-16gb-white-oc-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5080-16gb-white-oc-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5080-16gb-white-oc-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5080-16gb-white-oc-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5080-16gb-white-oc-edition/03-pedestal.png",
    ],
  },
  "asus-rog-astral-geforce-rtx-5090-32gb-white-oc-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5090-32gb-white-oc-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5090-32gb-white-oc-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5090-32gb-white-oc-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5090-32gb-white-oc-edition/03-pedestal.png",
    ],
  },
  "asus-rog-astral-geforce-rtx-5090-oc-edition-gaming": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5090-oc-edition-gaming/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5090-oc-edition-gaming/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5090-oc-edition-gaming/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-rog-astral-geforce-rtx-5090-oc-edition-gaming/03-pedestal.png",
    ],
  },
  "asus-rog-crosshair-x870e-dark-hero-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-rog-crosshair-x870e-dark-hero-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-rog-crosshair-x870e-dark-hero-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-rog-crosshair-x870e-dark-hero-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-rog-crosshair-x870e-dark-hero-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "asus-rog-strix-oled-xg27acdms-27-2k-2560-1440-qhd-280hz-0-03ms-qd-oled-gaming-mo": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27acdms-27-2k-2560-1440-qhd-280hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27acdms-27-2k-2560-1440-qhd-280hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27acdms-27-2k-2560-1440-qhd-280hz-0-03ms-qd-oled-gaming-mo/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27acdms-27-2k-2560-1440-qhd-280hz-0-03ms-qd-oled-gaming-mo/03-pedestal.png",
    ],
  },
  "asus-rog-strix-oled-xg27aqdmes-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-m": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdmes-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-m/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdmes-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-m/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdmes-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-m/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdmes-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-m/03-pedestal.png",
    ],
  },
  "asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt/03-pedestal.png",
    ],
  },
  "asus-rog-strix-oled-xg27aqdpg-27-2k-2560-1440-qhd-500hz-0-03ms-qd-oled-gaming-mo": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdpg-27-2k-2560-1440-qhd-500hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdpg-27-2k-2560-1440-qhd-500hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdpg-27-2k-2560-1440-qhd-500hz-0-03ms-qd-oled-gaming-mo/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdpg-27-2k-2560-1440-qhd-500hz-0-03ms-qd-oled-gaming-mo/03-pedestal.png",
    ],
  },
  "asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami/03-pedestal.png",
    ],
  },
  "asus-rog-strix-oled-xg27uqdms-27-4k-3840-2160-uhd-240hz-0-03ms-tandem-qd-oled-ga": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27uqdms-27-4k-3840-2160-uhd-240hz-0-03ms-tandem-qd-oled-ga/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27uqdms-27-4k-3840-2160-uhd-240hz-0-03ms-tandem-qd-oled-ga/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27uqdms-27-4k-3840-2160-uhd-240hz-0-03ms-tandem-qd-oled-ga/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27uqdms-27-4k-3840-2160-uhd-240hz-0-03ms-tandem-qd-oled-ga/03-pedestal.png",
    ],
  },
  "asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/03-pedestal.png",
    ],
  },
  "asus-rog-strix-x870-a-gaming-wifi-amd-am5-motherboard-wifi-7-usb-4-ddr5-ai-overc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-rog-strix-x870-a-gaming-wifi-amd-am5-motherboard-wifi-7-usb-4-ddr5-ai-overc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-rog-strix-x870-a-gaming-wifi-amd-am5-motherboard-wifi-7-usb-4-ddr5-ai-overc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-rog-strix-x870-a-gaming-wifi-amd-am5-motherboard-wifi-7-usb-4-ddr5-ai-overc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-rog-strix-x870-a-gaming-wifi-amd-am5-motherboard-wifi-7-usb-4-ddr5-ai-overc/03-pedestal.png",
    ],
  },
  "asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i/03-pedestal.png",
    ],
  },
  "asus-rog-strix-xg279cns-gaming-monitor-27-fast-ips-fhd-1920-1080-up-to-380-hz-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg279cns-gaming-monitor-27-fast-ips-fhd-1920-1080-up-to-380-hz-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg279cns-gaming-monitor-27-fast-ips-fhd-1920-1080-up-to-380-hz-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg279cns-gaming-monitor-27-fast-ips-fhd-1920-1080-up-to-380-hz-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg279cns-gaming-monitor-27-fast-ips-fhd-1920-1080-up-to-380-hz-oc/03-pedestal.png",
    ],
  },
  "asus-rog-strix-xg27ucg-gen2-xg27ucgr-27-dual-mode-4k-162hz-fhd-485hz-0-3ms-fast-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg27ucg-gen2-xg27ucgr-27-dual-mode-4k-162hz-fhd-485hz-0-3ms-fast-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg27ucg-gen2-xg27ucgr-27-dual-mode-4k-162hz-fhd-485hz-0-3ms-fast-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg27ucg-gen2-xg27ucgr-27-dual-mode-4k-162hz-fhd-485hz-0-3ms-fast-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg27ucg-gen2-xg27ucgr-27-dual-mode-4k-162hz-fhd-485hz-0-3ms-fast-/03-pedestal.png",
    ],
  },
  "asus-rog-strix-xg27ucs-gen2-xg27ucsr-27-dual-mode-4k-160hz-fhd-324hz-0-3ms-fast-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg27ucs-gen2-xg27ucsr-27-dual-mode-4k-160hz-fhd-324hz-0-3ms-fast-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg27ucs-gen2-xg27ucsr-27-dual-mode-4k-160hz-fhd-324hz-0-3ms-fast-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg27ucs-gen2-xg27ucsr-27-dual-mode-4k-160hz-fhd-324hz-0-3ms-fast-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg27ucs-gen2-xg27ucsr-27-dual-mode-4k-160hz-fhd-324hz-0-3ms-fast-/03-pedestal.png",
    ],
  },
  "asus-rog-strix-xg32ucds-gaming-monitor-31-5-inch-4k-uhd-qd-oled-165hz-0-03ms-gtg": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32ucds-gaming-monitor-31-5-inch-4k-uhd-qd-oled-165hz-0-03ms-gtg/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32ucds-gaming-monitor-31-5-inch-4k-uhd-qd-oled-165hz-0-03ms-gtg/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32ucds-gaming-monitor-31-5-inch-4k-uhd-qd-oled-165hz-0-03ms-gtg/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32ucds-gaming-monitor-31-5-inch-4k-uhd-qd-oled-165hz-0-03ms-gtg/03-pedestal.png",
    ],
  },
  "asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144/03-pedestal.png",
    ],
  },
  "asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor/03-pedestal.png",
    ],
  },
  "asus-rog-swift-oled-pg27aqwp-g-edition-20-27-dual-mode-2k-540hz-hd-720hz-0-02ms-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27aqwp-g-edition-20-27-dual-mode-2k-540hz-hd-720hz-0-02ms-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27aqwp-g-edition-20-27-dual-mode-2k-540hz-hd-720hz-0-02ms-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27aqwp-g-edition-20-27-dual-mode-2k-540hz-hd-720hz-0-02ms-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27aqwp-g-edition-20-27-dual-mode-2k-540hz-hd-720hz-0-02ms-/03-pedestal.png",
    ],
  },
  "asus-rog-swift-oled-pg27ucdm-27-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mon": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27ucdm-27-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mon/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27ucdm-27-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mon/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27ucdm-27-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mon/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27ucdm-27-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mon/03-pedestal.png",
    ],
  },
  "asus-rog-swift-oled-pg27ucwm-27-dual-mode-4k-240hz-fhd-480hz-0-03ms-tandem-rgb-w": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27ucwm-27-dual-mode-4k-240hz-fhd-480hz-0-03ms-tandem-rgb-w/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27ucwm-27-dual-mode-4k-240hz-fhd-480hz-0-03ms-tandem-rgb-w/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27ucwm-27-dual-mode-4k-240hz-fhd-480hz-0-03ms-tandem-rgb-w/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg27ucwm-27-dual-mode-4k-240hz-fhd-480hz-0-03ms-tandem-rgb-w/03-pedestal.png",
    ],
  },
  "asus-rog-swift-oled-pg32ucdmr-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg32ucdmr-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg32ucdmr-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg32ucdmr-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg32ucdmr-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/03-pedestal.png",
    ],
  },
  "asus-rog-swift-oled-pg32ucdp-32-dual-mode-4k-240hz-fhd-480hz-0-03ms-woled-gaming": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg32ucdp-32-dual-mode-4k-240hz-fhd-480hz-0-03ms-woled-gaming/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg32ucdp-32-dual-mode-4k-240hz-fhd-480hz-0-03ms-woled-gaming/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg32ucdp-32-dual-mode-4k-240hz-fhd-480hz-0-03ms-woled-gaming/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg32ucdp-32-dual-mode-4k-240hz-fhd-480hz-0-03ms-woled-gaming/03-pedestal.png",
    ],
  },
  "asus-rog-swift-oled-pg34wcdm-34-ultrawide-800r-curved-gaming-monitor-21-9-3440-x": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg34wcdm-34-ultrawide-800r-curved-gaming-monitor-21-9-3440-x/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg34wcdm-34-ultrawide-800r-curved-gaming-monitor-21-9-3440-x/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg34wcdm-34-ultrawide-800r-curved-gaming-monitor-21-9-3440-x/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg34wcdm-34-ultrawide-800r-curved-gaming-monitor-21-9-3440-x/03-pedestal.png",
    ],
  },
  "asus-rog-swift-oled-pg34wcdn-gaming-monitor-34-wqhd-tandem-rgb-qd-oled-1800r-360": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg34wcdn-gaming-monitor-34-wqhd-tandem-rgb-qd-oled-1800r-360/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg34wcdn-gaming-monitor-34-wqhd-tandem-rgb-qd-oled-1800r-360/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg34wcdn-gaming-monitor-34-wqhd-tandem-rgb-qd-oled-1800r-360/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg34wcdn-gaming-monitor-34-wqhd-tandem-rgb-qd-oled-1800r-360/03-pedestal.png",
    ],
  },
  "asus-rog-swift-oled-pg49wcd-49-1440p-5120-1440-dqhd-144hz-0-03ms-qd-oled-gaming-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg49wcd-49-1440p-5120-1440-dqhd-144hz-0-03ms-qd-oled-gaming-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg49wcd-49-1440p-5120-1440-dqhd-144hz-0-03ms-qd-oled-gaming-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg49wcd-49-1440p-5120-1440-dqhd-144hz-0-03ms-qd-oled-gaming-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-swift-oled-pg49wcd-49-1440p-5120-1440-dqhd-144hz-0-03ms-qd-oled-gaming-/03-pedestal.png",
    ],
  },
  "asus-tuf-gaming-b850-e-wifi-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-tuf-gaming-b850-e-wifi-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-tuf-gaming-b850-e-wifi-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-tuf-gaming-b850-e-wifi-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-tuf-gaming-b850-e-wifi-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "asus-tuf-gaming-geforce-rtx-5070-12gb-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-tuf-gaming-geforce-rtx-5070-12gb-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-tuf-gaming-geforce-rtx-5070-12gb-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-tuf-gaming-geforce-rtx-5070-12gb-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-tuf-gaming-geforce-rtx-5070-12gb-oc/03-pedestal.png",
    ],
  },
  "asus-tuf-gaming-geforce-rtx-5070-ti-16gb-gddr7-oc-gaming": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-tuf-gaming-geforce-rtx-5070-ti-16gb-gddr7-oc-gaming/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-tuf-gaming-geforce-rtx-5070-ti-16gb-gddr7-oc-gaming/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-tuf-gaming-geforce-rtx-5070-ti-16gb-gddr7-oc-gaming/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/asus-tuf-gaming-geforce-rtx-5070-ti-16gb-gddr7-oc-gaming/03-pedestal.png",
    ],
  },
  "asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin/03-pedestal.png",
    ],
  },
  "asus-tuf-gaming-x870e-plus-wifi7-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-tuf-gaming-x870e-plus-wifi7-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-tuf-gaming-x870e-plus-wifi7-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-tuf-gaming-x870e-plus-wifi7-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-tuf-gaming-x870e-plus-wifi7-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "asus-x870-max-gaming-wifi7-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-x870-max-gaming-wifi7-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-x870-max-gaming-wifi7-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-x870-max-gaming-wifi7-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-x870-max-gaming-wifi7-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "asus-x870-max-gaming-wifi7-w-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-x870-max-gaming-wifi7-w-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-x870-max-gaming-wifi7-w-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-x870-max-gaming-wifi7-w-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/asus-x870-max-gaming-wifi7-w-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "corsair-vengeance-lpx-ddr4-ram-32gb-2x16gb-up-to-3200mhz-cl16-20-20-38-1-35v-int": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/corsair-vengeance-lpx-ddr4-ram-32gb-2x16gb-up-to-3200mhz-cl16-20-20-38-1-35v-int/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/corsair-vengeance-lpx-ddr4-ram-32gb-2x16gb-up-to-3200mhz-cl16-20-20-38-1-35v-int/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/corsair-vengeance-lpx-ddr4-ram-32gb-2x16gb-up-to-3200mhz-cl16-20-20-38-1-35v-int/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/corsair-vengeance-lpx-ddr4-ram-32gb-2x16gb-up-to-3200mhz-cl16-20-20-38-1-35v-int/03-pedestal.png",
    ],
  },
  "crucial-p310-nvme-2280-m-2-pcie-gen-4-ssd-500gb-1tb-2tb-4tb-non-heatsink-heatsin": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/crucial-p310-nvme-2280-m-2-pcie-gen-4-ssd-500gb-1tb-2tb-4tb-non-heatsink-heatsin/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/crucial-p310-nvme-2280-m-2-pcie-gen-4-ssd-500gb-1tb-2tb-4tb-non-heatsink-heatsin/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/crucial-p310-nvme-2280-m-2-pcie-gen-4-ssd-500gb-1tb-2tb-4tb-non-heatsink-heatsin/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/crucial-p310-nvme-2280-m-2-pcie-gen-4-ssd-500gb-1tb-2tb-4tb-non-heatsink-heatsin/03-pedestal.png",
    ],
  },
  "crucial-pro-oc-32gb-2x16gb-6400mt-s-cl32-ddr5-desktop-memory-black-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-32gb-2x16gb-6400mt-s-cl32-ddr5-desktop-memory-black-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-32gb-2x16gb-6400mt-s-cl32-ddr5-desktop-memory-black-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-32gb-2x16gb-6400mt-s-cl32-ddr5-desktop-memory-black-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-32gb-2x16gb-6400mt-s-cl32-ddr5-desktop-memory-black-white/03-pedestal.png",
    ],
  },
  "crucial-pro-oc-32gb-2x16gb-6400mt-s-cl38-ddr5-desktop-memory-black-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-32gb-2x16gb-6400mt-s-cl38-ddr5-desktop-memory-black-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-32gb-2x16gb-6400mt-s-cl38-ddr5-desktop-memory-black-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-32gb-2x16gb-6400mt-s-cl38-ddr5-desktop-memory-black-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-32gb-2x16gb-6400mt-s-cl38-ddr5-desktop-memory-black-white/03-pedestal.png",
    ],
  },
  "crucial-pro-oc-64gb-2x32gb-6000mt-s-cl40-ddr5-desktop-memory-black-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-64gb-2x32gb-6000mt-s-cl40-ddr5-desktop-memory-black-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-64gb-2x32gb-6000mt-s-cl40-ddr5-desktop-memory-black-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-64gb-2x32gb-6000mt-s-cl40-ddr5-desktop-memory-black-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-64gb-2x32gb-6000mt-s-cl40-ddr5-desktop-memory-black-white/03-pedestal.png",
    ],
  },
  "crucial-pro-oc-64gb-2x32gb-6400mt-s-cl40-ddr5-desktop-memory-black-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-64gb-2x32gb-6400mt-s-cl40-ddr5-desktop-memory-black-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-64gb-2x32gb-6400mt-s-cl40-ddr5-desktop-memory-black-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-64gb-2x32gb-6400mt-s-cl40-ddr5-desktop-memory-black-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/crucial-pro-oc-64gb-2x32gb-6400mt-s-cl40-ddr5-desktop-memory-black-white/03-pedestal.png",
    ],
  },
  "deepcool-pm850d-80-gold-uk-power-supply": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/deepcool-pm850d-80-gold-uk-power-supply/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/deepcool-pm850d-80-gold-uk-power-supply/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/deepcool-pm850d-80-gold-uk-power-supply/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/deepcool-pm850d-80-gold-uk-power-supply/03-pedestal.png",
    ],
  },
  "dell-se2722h-27-1920-1080-fhd-75hz-va-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/dell-se2722h-27-1920-1080-fhd-75hz-va-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/dell-se2722h-27-1920-1080-fhd-75hz-va-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/dell-se2722h-27-1920-1080-fhd-75hz-va-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/dell-se2722h-27-1920-1080-fhd-75hz-va-monitor/03-pedestal.png",
    ],
  },
  "g-skill-trident-z5-rgb-32gb-2x16gb-6000mhz-cl36-ddr5-ram-black": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/g-skill-trident-z5-rgb-32gb-2x16gb-6000mhz-cl36-ddr5-ram-black/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/g-skill-trident-z5-rgb-32gb-2x16gb-6000mhz-cl36-ddr5-ram-black/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/g-skill-trident-z5-rgb-32gb-2x16gb-6000mhz-cl36-ddr5-ram-black/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/g-skill-trident-z5-rgb-32gb-2x16gb-6000mhz-cl36-ddr5-ram-black/03-pedestal.png",
    ],
  },
  "gigabyte-a620m-h-motherboard-socket-amd-am5-ddr5": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-a620m-h-motherboard-socket-amd-am5-ddr5/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-a620m-h-motherboard-socket-amd-am5-ddr5/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-a620m-h-motherboard-socket-amd-am5-ddr5/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-a620m-h-motherboard-socket-amd-am5-ddr5/03-pedestal.png",
    ],
  },
  "gigabyte-gaming-radeon-rx-9070-gre": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-gaming-radeon-rx-9070-gre/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-gaming-radeon-rx-9070-gre/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-gaming-radeon-rx-9070-gre/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-gaming-radeon-rx-9070-gre/03-pedestal.png",
    ],
  },
  "gigabyte-geforce-rtx-3050-windforce-oc-v2-6g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-3050-windforce-oc-v2-6g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-3050-windforce-oc-v2-6g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-3050-windforce-oc-v2-6g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-3050-windforce-oc-v2-6g/03-pedestal.png",
    ],
  },
  "gigabyte-geforce-rtx-5060-ti-eagle-ice-oc-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5060-ti-eagle-ice-oc-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5060-ti-eagle-ice-oc-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5060-ti-eagle-ice-oc-8gb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5060-ti-eagle-ice-oc-8gb/03-pedestal.png",
    ],
  },
  "gigabyte-geforce-rtx-5060-windforce-max-oc-v2-8g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5060-windforce-max-oc-v2-8g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5060-windforce-max-oc-v2-8g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5060-windforce-max-oc-v2-8g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5060-windforce-max-oc-v2-8g/03-pedestal.png",
    ],
  },
  "gigabyte-geforce-rtx-5070-windforce-oc-sff-12g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5070-windforce-oc-sff-12g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5070-windforce-oc-sff-12g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5070-windforce-oc-sff-12g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-geforce-rtx-5070-windforce-oc-sff-12g/03-pedestal.png",
    ],
  },
  "gigabyte-radeon-rx-9050-gaming-oc-8g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9050-gaming-oc-8g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9050-gaming-oc-8g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9050-gaming-oc-8g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9050-gaming-oc-8g/03-pedestal.png",
    ],
  },
  "gigabyte-radeon-rx-9060-xt-gaming-oc-8g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9060-xt-gaming-oc-8g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9060-xt-gaming-oc-8g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9060-xt-gaming-oc-8g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9060-xt-gaming-oc-8g/03-pedestal.png",
    ],
  },
  "gigabyte-radeon-rx-9060-xt-gaming-oc-ice-16g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9060-xt-gaming-oc-ice-16g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9060-xt-gaming-oc-ice-16g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9060-xt-gaming-oc-ice-16g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9060-xt-gaming-oc-ice-16g/03-pedestal.png",
    ],
  },
  "gigabyte-radeon-rx-9070-gaming-oc-16gb-gddr6-256bit": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-gaming-oc-16gb-gddr6-256bit/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-gaming-oc-16gb-gddr6-256bit/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-gaming-oc-16gb-gddr6-256bit/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-gaming-oc-16gb-gddr6-256bit/03-pedestal.png",
    ],
  },
  "gigabyte-radeon-rx-9070-gre-gaming-oc-12g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-gre-gaming-oc-12g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-gre-gaming-oc-12g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-gre-gaming-oc-12g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-gre-gaming-oc-12g/03-pedestal.png",
    ],
  },
  "gigabyte-radeon-rx-9070-xt-gaming-oc-16g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-xt-gaming-oc-16g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-xt-gaming-oc-16g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-xt-gaming-oc-16g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/gigabyte-radeon-rx-9070-xt-gaming-oc-16g/03-pedestal.png",
    ],
  },
  "gigabyte-x870-aorus-elite-x3d-ice-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870-aorus-elite-x3d-ice-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870-aorus-elite-x3d-ice-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870-aorus-elite-x3d-ice-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870-aorus-elite-x3d-ice-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "gigabyte-x870-aorus-infinity-e-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870-aorus-infinity-e-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870-aorus-infinity-e-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870-aorus-infinity-e-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870-aorus-infinity-e-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "gigabyte-x870e-aorus-elite-x3d-atx-motherboard-socket-am5-ddr5-pcie5-0-wifi7-5gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-aorus-elite-x3d-atx-motherboard-socket-am5-ddr5-pcie5-0-wifi7-5gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-aorus-elite-x3d-atx-motherboard-socket-am5-ddr5-pcie5-0-wifi7-5gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-aorus-elite-x3d-atx-motherboard-socket-am5-ddr5-pcie5-0-wifi7-5gb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-aorus-elite-x3d-atx-motherboard-socket-am5-ddr5-pcie5-0-wifi7-5gb/03-pedestal.png",
    ],
  },
  "gigabyte-x870e-aorus-pro-x3d-ice-motherboard-amd-socket-am5-ddr5-up-to-9000mt-s-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-aorus-pro-x3d-ice-motherboard-amd-socket-am5-ddr5-up-to-9000mt-s-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-aorus-pro-x3d-ice-motherboard-amd-socket-am5-ddr5-up-to-9000mt-s-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-aorus-pro-x3d-ice-motherboard-amd-socket-am5-ddr5-up-to-9000mt-s-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-aorus-pro-x3d-ice-motherboard-amd-socket-am5-ddr5-up-to-9000mt-s-/03-pedestal.png",
    ],
  },
  "gigabyte-x870e-eagle-x3d-wifi7-motherboard-amd-x870e-chipset-amd-socket-am5-atx-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-eagle-x3d-wifi7-motherboard-amd-x870e-chipset-amd-socket-am5-atx-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-eagle-x3d-wifi7-motherboard-amd-x870e-chipset-amd-socket-am5-atx-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-eagle-x3d-wifi7-motherboard-amd-x870e-chipset-amd-socket-am5-atx-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-x870e-eagle-x3d-wifi7-motherboard-amd-x870e-chipset-amd-socket-am5-atx-/03-pedestal.png",
    ],
  },
  "gigabyte-z790-eagle-ax-wifi-ddr5-atx-lga1700-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-z790-eagle-ax-wifi-ddr5-atx-lga1700-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-z790-eagle-ax-wifi-ddr5-atx-lga1700-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-z790-eagle-ax-wifi-ddr5-atx-lga1700-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-z790-eagle-ax-wifi-ddr5-atx-lga1700-gaming-motherboard/03-pedestal.png",
    ],
  },
  "gigabyte-z890-aorus-pro-ice-atx-lga1851-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-z890-aorus-pro-ice-atx-lga1851-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-z890-aorus-pro-ice-atx-lga1851-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-z890-aorus-pro-ice-atx-lga1851-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/gigabyte-z890-aorus-pro-ice-atx-lga1851-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "hiksemi-wave-128gb-ssd-sataiii-2-5-inch-460mb-s-to-510mb-s-read": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-128gb-ssd-sataiii-2-5-inch-460mb-s-to-510mb-s-read/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-128gb-ssd-sataiii-2-5-inch-460mb-s-to-510mb-s-read/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-128gb-ssd-sataiii-2-5-inch-460mb-s-to-510mb-s-read/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-128gb-ssd-sataiii-2-5-inch-460mb-s-to-510mb-s-read/03-pedestal.png",
    ],
  },
  "hiksemi-wave-p-ssd-256gb-m-2-pcie-3-0-nvme-up-to-2-280mb-s-read-3d-nand": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-p-ssd-256gb-m-2-pcie-3-0-nvme-up-to-2-280mb-s-read-3d-nand/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-p-ssd-256gb-m-2-pcie-3-0-nvme-up-to-2-280mb-s-read-3d-nand/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-p-ssd-256gb-m-2-pcie-3-0-nvme-up-to-2-280mb-s-read-3d-nand/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-p-ssd-256gb-m-2-pcie-3-0-nvme-up-to-2-280mb-s-read-3d-nand/03-pedestal.png",
    ],
  },
  "hiksemi-wave-s-ssd-512gb-sataiii-2-5-inch-460mb-s-to-510mb-s-read": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-s-ssd-512gb-sataiii-2-5-inch-460mb-s-to-510mb-s-read/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-s-ssd-512gb-sataiii-2-5-inch-460mb-s-to-510mb-s-read/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-s-ssd-512gb-sataiii-2-5-inch-460mb-s-to-510mb-s-read/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/hiksemi-wave-s-ssd-512gb-sataiii-2-5-inch-460mb-s-to-510mb-s-read/03-pedestal.png",
    ],
  },
  "intel-core-i5-12400-tray-processor-lga-1700-only-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-12400-tray-processor-lga-1700-only-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-12400-tray-processor-lga-1700-only-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-12400-tray-processor-lga-1700-only-chip/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-12400-tray-processor-lga-1700-only-chip/03-pedestal.png",
    ],
  },
  "intel-core-i5-12400f-tray-processor-lga-1700-only-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-12400f-tray-processor-lga-1700-only-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-12400f-tray-processor-lga-1700-only-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-12400f-tray-processor-lga-1700-only-chip/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-12400f-tray-processor-lga-1700-only-chip/03-pedestal.png",
    ],
  },
  "intel-core-i5-13400f-10-cores-desktop-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-13400f-10-cores-desktop-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-13400f-10-cores-desktop-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-13400f-10-cores-desktop-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-13400f-10-cores-desktop-processor-tray/03-pedestal.png",
    ],
  },
  "intel-core-i5-13600kf-14-core-tray-processor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-13600kf-14-core-tray-processor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-13600kf-14-core-tray-processor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-13600kf-14-core-tray-processor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-13600kf-14-core-tray-processor/03-pedestal.png",
    ],
  },
  "intel-core-i5-14400f-desktop-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14400f-desktop-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14400f-desktop-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14400f-desktop-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14400f-desktop-processor-tray/03-pedestal.png",
    ],
  },
  "intel-core-i5-14600k-14-cores-6-p-cores-8-e-cores-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14600k-14-cores-6-p-cores-8-e-cores-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14600k-14-cores-6-p-cores-8-e-cores-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14600k-14-cores-6-p-cores-8-e-cores-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14600k-14-cores-6-p-cores-8-e-cores-tray/03-pedestal.png",
    ],
  },
  "intel-core-i5-14600kf-tray-14-core-6-p-cores-8-e-cores": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14600kf-tray-14-core-6-p-cores-8-e-cores/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14600kf-tray-14-core-6-p-cores-8-e-cores/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14600kf-tray-14-core-6-p-cores-8-e-cores/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i5-14600kf-tray-14-core-6-p-cores-8-e-cores/03-pedestal.png",
    ],
  },
  "intel-core-i7-12700k-tray-25m-cache-up-to-5-00-ghz": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-12700k-tray-25m-cache-up-to-5-00-ghz/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-12700k-tray-25m-cache-up-to-5-00-ghz/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-12700k-tray-25m-cache-up-to-5-00-ghz/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-12700k-tray-25m-cache-up-to-5-00-ghz/03-pedestal.png",
    ],
  },
  "intel-core-i7-12700kf-desktop-processor-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-12700kf-desktop-processor-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-12700kf-desktop-processor-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-12700kf-desktop-processor-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-12700kf-desktop-processor-tray/03-pedestal.png",
    ],
  },
  "intel-core-i7-13700kf-tray-3-4ghz-16-core-processor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-13700kf-tray-3-4ghz-16-core-processor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-13700kf-tray-3-4ghz-16-core-processor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-13700kf-tray-3-4ghz-16-core-processor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-13700kf-tray-3-4ghz-16-core-processor/03-pedestal.png",
    ],
  },
  "intel-core-i7-14700k-20-cores-8-p-cores-12-e-cores-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-14700k-20-cores-8-p-cores-12-e-cores-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-14700k-20-cores-8-p-cores-12-e-cores-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-14700k-20-cores-8-p-cores-12-e-cores-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-14700k-20-cores-8-p-cores-12-e-cores-tray/03-pedestal.png",
    ],
  },
  "intel-core-i7-14700kf-20-cores-8-p-cores-12-e-cores-tray": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-14700kf-20-cores-8-p-cores-12-e-cores-tray/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-14700kf-20-cores-8-p-cores-12-e-cores-tray/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-14700kf-20-cores-8-p-cores-12-e-cores-tray/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i7-14700kf-20-cores-8-p-cores-12-e-cores-tray/03-pedestal.png",
    ],
  },
  "intel-core-i9-14900k-24-cores-8-p-cores-16-e-cores": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i9-14900k-24-cores-8-p-cores-16-e-cores/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i9-14900k-24-cores-8-p-cores-16-e-cores/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i9-14900k-24-cores-8-p-cores-16-e-cores/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-i9-14900k-24-cores-8-p-cores-16-e-cores/03-pedestal.png",
    ],
  },
  "intel-core-ultra-7-265k-desktop-processor-20-cores-30mb-cache-up-to-5-5ghz-socke": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-7-265k-desktop-processor-20-cores-30mb-cache-up-to-5-5ghz-socke/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-7-265k-desktop-processor-20-cores-30mb-cache-up-to-5-5ghz-socke/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-7-265k-desktop-processor-20-cores-30mb-cache-up-to-5-5ghz-socke/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-7-265k-desktop-processor-20-cores-30mb-cache-up-to-5-5ghz-socke/03-pedestal.png",
    ],
  },
  "intel-core-ultra-7-265kf-desktop-processor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-7-265kf-desktop-processor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-7-265kf-desktop-processor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-7-265kf-desktop-processor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-7-265kf-desktop-processor/03-pedestal.png",
    ],
  },
  "intel-core-ultra-9-285k-desktop-processor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-9-285k-desktop-processor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-9-285k-desktop-processor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-9-285k-desktop-processor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/cpu/intel-core-ultra-9-285k-desktop-processor/03-pedestal.png",
    ],
  },
  "kingston-fury-beast-16gb-ddr5-desktop-memory-5600mt-s-cl40-288-pin-dimm-intel-xm": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-desktop-memory-5600mt-s-cl40-288-pin-dimm-intel-xm/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-desktop-memory-5600mt-s-cl40-288-pin-dimm-intel-xm/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-desktop-memory-5600mt-s-cl40-288-pin-dimm-intel-xm/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-desktop-memory-5600mt-s-cl40-288-pin-dimm-intel-xm/03-pedestal.png",
    ],
  },
  "kingston-fury-beast-16gb-ddr5-desktop-memory-6000mt-s-cl30-amd-expo-intel-xmp-3-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-desktop-memory-6000mt-s-cl30-amd-expo-intel-xmp-3-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-desktop-memory-6000mt-s-cl30-amd-expo-intel-xmp-3-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-desktop-memory-6000mt-s-cl30-amd-expo-intel-xmp-3-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-desktop-memory-6000mt-s-cl30-amd-expo-intel-xmp-3-/03-pedestal.png",
    ],
  },
  "kingston-fury-beast-16gb-ddr5-ram-6000mt-s-cl36-amd-expo-v1-1-and-intel-xmp-3-0-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-ram-6000mt-s-cl36-amd-expo-v1-1-and-intel-xmp-3-0-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-ram-6000mt-s-cl36-amd-expo-v1-1-and-intel-xmp-3-0-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-ram-6000mt-s-cl36-amd-expo-v1-1-and-intel-xmp-3-0-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-16gb-ddr5-ram-6000mt-s-cl36-amd-expo-v1-1-and-intel-xmp-3-0-/03-pedestal.png",
    ],
  },
  "kingston-fury-beast-32gb-ddr5-desktop-memory-6000mhz-cl36-amd-expo-and-intel-xmp": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-32gb-ddr5-desktop-memory-6000mhz-cl36-amd-expo-and-intel-xmp/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-32gb-ddr5-desktop-memory-6000mhz-cl36-amd-expo-and-intel-xmp/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-32gb-ddr5-desktop-memory-6000mhz-cl36-amd-expo-and-intel-xmp/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-32gb-ddr5-desktop-memory-6000mhz-cl36-amd-expo-and-intel-xmp/03-pedestal.png",
    ],
  },
  "kingston-fury-beast-black-rgb-16gb-5600mt-s-ddr5-cl40-dimm-desktop-gaming-memory": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-black-rgb-16gb-5600mt-s-ddr5-cl40-dimm-desktop-gaming-memory/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-black-rgb-16gb-5600mt-s-ddr5-cl40-dimm-desktop-gaming-memory/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-black-rgb-16gb-5600mt-s-ddr5-cl40-dimm-desktop-gaming-memory/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-fury-beast-black-rgb-16gb-5600mt-s-ddr5-cl40-dimm-desktop-gaming-memory/03-pedestal.png",
    ],
  },
  "kingston-nv3-1tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-1000g-6000mb-s": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-1tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-1000g-6000mb-s/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-1tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-1000g-6000mb-s/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-1tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-1000g-6000mb-s/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-1tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-1000g-6000mb-s/03-pedestal.png",
    ],
  },
  "kingston-nv3-2tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-2000g-6000mb-s": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-2tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-2000g-6000mb-s/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-2tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-2000g-6000mb-s/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-2tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-2000g-6000mb-s/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-2tb-m-2-2280-pcie-4-0-nvme-ssd-snv3s-2000g-6000mb-s/03-pedestal.png",
    ],
  },
  "kingston-nv3-pcie-nvme-gen-4-ssd-500gb-1tb-2tb-4tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-pcie-nvme-gen-4-ssd-500gb-1tb-2tb-4tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-pcie-nvme-gen-4-ssd-500gb-1tb-2tb-4tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-pcie-nvme-gen-4-ssd-500gb-1tb-2tb-4tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/kingston-nv3-pcie-nvme-gen-4-ssd-500gb-1tb-2tb-4tb/03-pedestal.png",
    ],
  },
  "kingston-valueram-32gb-ddr5-5600mhz-sodimm-laptop-memory-module-kvr56s46bd8-32": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-valueram-32gb-ddr5-5600mhz-sodimm-laptop-memory-module-kvr56s46bd8-32/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-valueram-32gb-ddr5-5600mhz-sodimm-laptop-memory-module-kvr56s46bd8-32/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-valueram-32gb-ddr5-5600mhz-sodimm-laptop-memory-module-kvr56s46bd8-32/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-valueram-32gb-ddr5-5600mhz-sodimm-laptop-memory-module-kvr56s46bd8-32/03-pedestal.png",
    ],
  },
  "kingston-valueram-ddr5-sodimm-laptop-memory-8gb-5600mt-s-cl46-kvr56s46bs6-8": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-valueram-ddr5-sodimm-laptop-memory-8gb-5600mt-s-cl46-kvr56s46bs6-8/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-valueram-ddr5-sodimm-laptop-memory-8gb-5600mt-s-cl46-kvr56s46bs6-8/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-valueram-ddr5-sodimm-laptop-memory-8gb-5600mt-s-cl46-kvr56s46bs6-8/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/kingston-valueram-ddr5-sodimm-laptop-memory-8gb-5600mt-s-cl46-kvr56s46bs6-8/03-pedestal.png",
    ],
  },
  "lexar-16gb-1x16gb-3200mhz-ddr4-memory": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-1x16gb-3200mhz-ddr4-memory/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-1x16gb-3200mhz-ddr4-memory/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-1x16gb-3200mhz-ddr4-memory/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-1x16gb-3200mhz-ddr4-memory/03-pedestal.png",
    ],
  },
  "lexar-16gb-1x16gb-5600mt-s-ddr5-udimm-desktop-memory": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-1x16gb-5600mt-s-ddr5-udimm-desktop-memory/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-1x16gb-5600mt-s-ddr5-udimm-desktop-memory/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-1x16gb-5600mt-s-ddr5-udimm-desktop-memory/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-1x16gb-5600mt-s-ddr5-udimm-desktop-memory/03-pedestal.png",
    ],
  },
  "lexar-16gb-ddr4-3200-udimm-desktop-memory-1-2v": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-ddr4-3200-udimm-desktop-memory-1-2v/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-ddr4-3200-udimm-desktop-memory-1-2v/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-ddr4-3200-udimm-desktop-memory-1-2v/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-16gb-ddr4-3200-udimm-desktop-memory-1-2v/03-pedestal.png",
    ],
  },
  "lexar-1tb-nq780-ssd-pcie-gen4-nvme-m-2-2280-internal-solid-state-drive-up-to-600": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-1tb-nq780-ssd-pcie-gen4-nvme-m-2-2280-internal-solid-state-drive-up-to-600/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-1tb-nq780-ssd-pcie-gen4-nvme-m-2-2280-internal-solid-state-drive-up-to-600/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-1tb-nq780-ssd-pcie-gen4-nvme-m-2-2280-internal-solid-state-drive-up-to-600/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-1tb-nq780-ssd-pcie-gen4-nvme-m-2-2280-internal-solid-state-drive-up-to-600/03-pedestal.png",
    ],
  },
  "lexar-8gb-1x8-ddr4-3200mhz-desktop-memory-kit": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-8gb-1x8-ddr4-3200mhz-desktop-memory-kit/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-8gb-1x8-ddr4-3200mhz-desktop-memory-kit/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-8gb-1x8-ddr4-3200mhz-desktop-memory-kit/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-8gb-1x8-ddr4-3200mhz-desktop-memory-kit/03-pedestal.png",
    ],
  },
  "lexar-8gb-ddr4-3200-sodimm-laptop-memory-ld4as008g-b3200gsst": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-8gb-ddr4-3200-sodimm-laptop-memory-ld4as008g-b3200gsst/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-8gb-ddr4-3200-sodimm-laptop-memory-ld4as008g-b3200gsst/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-8gb-ddr4-3200-sodimm-laptop-memory-ld4as008g-b3200gsst/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-8gb-ddr4-3200-sodimm-laptop-memory-ld4as008g-b3200gsst/03-pedestal.png",
    ],
  },
  "lexar-ddr4-3200-32gb-sodimm-laptop-memory": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-32gb-sodimm-laptop-memory/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-32gb-sodimm-laptop-memory/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-32gb-sodimm-laptop-memory/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-32gb-sodimm-laptop-memory/03-pedestal.png",
    ],
  },
  "lexar-ddr4-3200-8gb-udimm-desktop-memory-8gb-ddr4-3200-ld4au008g-b3200gsst": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-8gb-udimm-desktop-memory-8gb-ddr4-3200-ld4au008g-b3200gsst/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-8gb-udimm-desktop-memory-8gb-ddr4-3200-ld4au008g-b3200gsst/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-8gb-udimm-desktop-memory-8gb-ddr4-3200-ld4au008g-b3200gsst/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-8gb-udimm-desktop-memory-8gb-ddr4-3200-ld4au008g-b3200gsst/03-pedestal.png",
    ],
  },
  "lexar-ddr4-3200-sodimm-laptop-memory-16gb-ld4as016g-b3200gsst": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-sodimm-laptop-memory-16gb-ld4as016g-b3200gsst/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-sodimm-laptop-memory-16gb-ld4as016g-b3200gsst/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-sodimm-laptop-memory-16gb-ld4as016g-b3200gsst/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-ddr4-3200-sodimm-laptop-memory-16gb-ld4as016g-b3200gsst/03-pedestal.png",
    ],
  },
  "lexar-nm620-256gb-m-2-2280-nvme-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm620-256gb-m-2-2280-nvme-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm620-256gb-m-2-2280-nvme-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm620-256gb-m-2-2280-nvme-ssd/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm620-256gb-m-2-2280-nvme-ssd/03-pedestal.png",
    ],
  },
  "lexar-nm990-1tb-m-2-2280-pcie-5-0-nvme-ssd-up-to-14-000mb-s-read": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm990-1tb-m-2-2280-pcie-5-0-nvme-ssd-up-to-14-000mb-s-read/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm990-1tb-m-2-2280-pcie-5-0-nvme-ssd-up-to-14-000mb-s-read/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm990-1tb-m-2-2280-pcie-5-0-nvme-ssd-up-to-14-000mb-s-read/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm990-1tb-m-2-2280-pcie-5-0-nvme-ssd-up-to-14-000mb-s-read/03-pedestal.png",
    ],
  },
  "lexar-nm990-2tb-m-2-2280-pcie-gen5x4-nvme-ssd-up-to-14-000mb-s-read": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm990-2tb-m-2-2280-pcie-gen5x4-nvme-ssd-up-to-14-000mb-s-read/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm990-2tb-m-2-2280-pcie-gen5x4-nvme-ssd-up-to-14-000mb-s-read/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm990-2tb-m-2-2280-pcie-gen5x4-nvme-ssd-up-to-14-000mb-s-read/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nm990-2tb-m-2-2280-pcie-gen5x4-nvme-ssd-up-to-14-000mb-s-read/03-pedestal.png",
    ],
  },
  "lexar-nq100-2-5-inch-sata-iii-ssd-512gb-up-to-550mb-s-read": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq100-2-5-inch-sata-iii-ssd-512gb-up-to-550mb-s-read/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq100-2-5-inch-sata-iii-ssd-512gb-up-to-550mb-s-read/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq100-2-5-inch-sata-iii-ssd-512gb-up-to-550mb-s-read/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq100-2-5-inch-sata-iii-ssd-512gb-up-to-550mb-s-read/03-pedestal.png",
    ],
  },
  "lexar-nq100-2-5-sata-ssd-256gb-512gb-1tb-2tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq100-2-5-sata-ssd-256gb-512gb-1tb-2tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq100-2-5-sata-ssd-256gb-512gb-1tb-2tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq100-2-5-sata-ssd-256gb-512gb-1tb-2tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq100-2-5-sata-ssd-256gb-512gb-1tb-2tb/03-pedestal.png",
    ],
  },
  "lexar-nq780-m-2-2280-pcie-gen-4-nvme-ssd-512gb-1tb-2tb-4tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq780-m-2-2280-pcie-gen-4-nvme-ssd-512gb-1tb-2tb-4tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq780-m-2-2280-pcie-gen-4-nvme-ssd-512gb-1tb-2tb-4tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq780-m-2-2280-pcie-gen-4-nvme-ssd-512gb-1tb-2tb-4tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq780-m-2-2280-pcie-gen-4-nvme-ssd-512gb-1tb-2tb-4tb/03-pedestal.png",
    ],
  },
  "lexar-nq790-2tb-ssd-m-2-2280-pcie-gen4x4-nvme-1-4-internal-ssd-up-to-7000mb-s-re": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq790-2tb-ssd-m-2-2280-pcie-gen4x4-nvme-1-4-internal-ssd-up-to-7000mb-s-re/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq790-2tb-ssd-m-2-2280-pcie-gen4x4-nvme-1-4-internal-ssd-up-to-7000mb-s-re/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq790-2tb-ssd-m-2-2280-pcie-gen4x4-nvme-1-4-internal-ssd-up-to-7000mb-s-re/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-nq790-2tb-ssd-m-2-2280-pcie-gen4x4-nvme-1-4-internal-ssd-up-to-7000mb-s-re/03-pedestal.png",
    ],
  },
  "lexar-ns100-2-5-sata-ssd-128gb-256gb-512gb-1tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-ns100-2-5-sata-ssd-128gb-256gb-512gb-1tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-ns100-2-5-sata-ssd-128gb-256gb-512gb-1tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-ns100-2-5-sata-ssd-128gb-256gb-512gb-1tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/lexar-ns100-2-5-sata-ssd-128gb-256gb-512gb-1tb/03-pedestal.png",
    ],
  },
  "lexar-sodimm-16gb-ddr5-ram-5600-mhz-laptop-ram-memory-ld5s16g56c46st-bgs": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-sodimm-16gb-ddr5-ram-5600-mhz-laptop-ram-memory-ld5s16g56c46st-bgs/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-sodimm-16gb-ddr5-ram-5600-mhz-laptop-ram-memory-ld5s16g56c46st-bgs/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-sodimm-16gb-ddr5-ram-5600-mhz-laptop-ram-memory-ld5s16g56c46st-bgs/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-sodimm-16gb-ddr5-ram-5600-mhz-laptop-ram-memory-ld5s16g56c46st-bgs/03-pedestal.png",
    ],
  },
  "lexar-sodimm-32gb-ddr5-ram-5600mhz-262-pin-laptop-memory-1-1v-cl46-45-45-90-ld5s": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-sodimm-32gb-ddr5-ram-5600mhz-262-pin-laptop-memory-1-1v-cl46-45-45-90-ld5s/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-sodimm-32gb-ddr5-ram-5600mhz-262-pin-laptop-memory-1-1v-cl46-45-45-90-ld5s/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-sodimm-32gb-ddr5-ram-5600mhz-262-pin-laptop-memory-1-1v-cl46-45-45-90-ld5s/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-sodimm-32gb-ddr5-ram-5600mhz-262-pin-laptop-memory-1-1v-cl46-45-45-90-ld5s/03-pedestal.png",
    ],
  },
  "lexar-thor-ddr5-32gb-kit-2x16gb-6000mhz-cl40-udimm-desktop-memory-intel-xmp-3-0-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-thor-ddr5-32gb-kit-2x16gb-6000mhz-cl40-udimm-desktop-memory-intel-xmp-3-0-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-thor-ddr5-32gb-kit-2x16gb-6000mhz-cl40-udimm-desktop-memory-intel-xmp-3-0-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-thor-ddr5-32gb-kit-2x16gb-6000mhz-cl40-udimm-desktop-memory-intel-xmp-3-0-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/lexar-thor-ddr5-32gb-kit-2x16gb-6000mhz-cl40-udimm-desktop-memory-intel-xmp-3-0-/03-pedestal.png",
    ],
  },
  "lian-li-edge-1000w-power-supply-fully-modular-atx3-1-pcie5-1-80-plus-gold-with-u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-1000w-power-supply-fully-modular-atx3-1-pcie5-1-80-plus-gold-with-u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-1000w-power-supply-fully-modular-atx3-1-pcie5-1-80-plus-gold-with-u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-1000w-power-supply-fully-modular-atx3-1-pcie5-1-80-plus-gold-with-u/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-1000w-power-supply-fully-modular-atx3-1-pcie5-1-80-plus-gold-with-u/03-pedestal.png",
    ],
  },
  "lian-li-edge-gold-850w-full-modular-power-supply-atx-3-1-pcie-5-1-12v-2x6-eg0850": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-850w-full-modular-power-supply-atx-3-1-pcie-5-1-12v-2x6-eg0850/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-850w-full-modular-power-supply-atx-3-1-pcie-5-1-12v-2x6-eg0850/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-850w-full-modular-power-supply-atx-3-1-pcie-5-1-12v-2x6-eg0850/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-850w-full-modular-power-supply-atx-3-1-pcie-5-1-12v-2x6-eg0850/03-pedestal.png",
    ],
  },
  "lian-li-edge-gold-v2-1000w-psu-80-plus-gold-efficiency-includes-edge-hub-v2-eg10": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-v2-1000w-psu-80-plus-gold-efficiency-includes-edge-hub-v2-eg10/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-v2-1000w-psu-80-plus-gold-efficiency-includes-edge-hub-v2-eg10/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-v2-1000w-psu-80-plus-gold-efficiency-includes-edge-hub-v2-eg10/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-v2-1000w-psu-80-plus-gold-efficiency-includes-edge-hub-v2-eg10/03-pedestal.png",
    ],
  },
  "lian-li-edge-gold-v2-850w-eg0850c-power-supply-80-plus-gold-fully-modular-atx-3-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-v2-850w-eg0850c-power-supply-80-plus-gold-fully-modular-atx-3-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-v2-850w-eg0850c-power-supply-80-plus-gold-fully-modular-atx-3-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-v2-850w-eg0850c-power-supply-80-plus-gold-fully-modular-atx-3-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-gold-v2-850w-eg0850c-power-supply-80-plus-gold-fully-modular-atx-3-/03-pedestal.png",
    ],
  },
  "lian-li-edge-platinum-v2-1000w-eg1000p-80-plus-platinum-certified-fully-modular-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1000w-eg1000p-80-plus-platinum-certified-fully-modular-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1000w-eg1000p-80-plus-platinum-certified-fully-modular-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1000w-eg1000p-80-plus-platinum-certified-fully-modular-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1000w-eg1000p-80-plus-platinum-certified-fully-modular-/03-pedestal.png",
    ],
  },
  "lian-li-edge-platinum-v2-1200w-eg1200p-80-plus-platinum-certified-fully-modular-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1200w-eg1200p-80-plus-platinum-certified-fully-modular-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1200w-eg1200p-80-plus-platinum-certified-fully-modular-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1200w-eg1200p-80-plus-platinum-certified-fully-modular-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1200w-eg1200p-80-plus-platinum-certified-fully-modular-/03-pedestal.png",
    ],
  },
  "lian-li-edge-platinum-v2-1350w-eg1350p-80-plus-platinum-certified-fully-modular-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1350w-eg1350p-80-plus-platinum-certified-fully-modular-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1350w-eg1350p-80-plus-platinum-certified-fully-modular-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1350w-eg1350p-80-plus-platinum-certified-fully-modular-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-edge-platinum-v2-1350w-eg1350p-80-plus-platinum-certified-fully-modular-/03-pedestal.png",
    ],
  },
  "lian-li-sx-platinum-1200w-power-supply-80-plus-platinum-atx-3-1-black-sx1200p": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-sx-platinum-1200w-power-supply-80-plus-platinum-atx-3-1-black-sx1200p/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-sx-platinum-1200w-power-supply-80-plus-platinum-atx-3-1-black-sx1200p/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-sx-platinum-1200w-power-supply-80-plus-platinum-atx-3-1-black-sx1200p/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-sx-platinum-1200w-power-supply-80-plus-platinum-atx-3-1-black-sx1200p/03-pedestal.png",
    ],
  },
  "lian-li-sx-series-modular-power-supply-1000w-80-plus-platinum-efficiency-atx-3-1": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-sx-series-modular-power-supply-1000w-80-plus-platinum-efficiency-atx-3-1/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-sx-series-modular-power-supply-1000w-80-plus-platinum-efficiency-atx-3-1/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-sx-series-modular-power-supply-1000w-80-plus-platinum-efficiency-atx-3-1/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/lian-li-sx-series-modular-power-supply-1000w-80-plus-platinum-efficiency-atx-3-1/03-pedestal.png",
    ],
  },
  "manli-nebula-rtx-5080": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/manli-nebula-rtx-5080/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/manli-nebula-rtx-5080/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/manli-nebula-rtx-5080/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/manli-nebula-rtx-5080/03-pedestal.png",
    ],
  },
  "msi-b650m-project-zero-gaming-motherboard-micro-atx-am5-ddr5-pcie-4-0-wi-fi-6e-b": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b650m-project-zero-gaming-motherboard-micro-atx-am5-ddr5-pcie-4-0-wi-fi-6e-b/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b650m-project-zero-gaming-motherboard-micro-atx-am5-ddr5-pcie-4-0-wi-fi-6e-b/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b650m-project-zero-gaming-motherboard-micro-atx-am5-ddr5-pcie-4-0-wi-fi-6e-b/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b650m-project-zero-gaming-motherboard-micro-atx-am5-ddr5-pcie-4-0-wi-fi-6e-b/03-pedestal.png",
    ],
  },
  "msi-b650m-project-zero-m-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b650m-project-zero-m-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b650m-project-zero-m-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b650m-project-zero-m-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b650m-project-zero-m-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-b760-gaming-plus-wifi-atx-lga1700-ddr4-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b760-gaming-plus-wifi-atx-lga1700-ddr4-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b760-gaming-plus-wifi-atx-lga1700-ddr4-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b760-gaming-plus-wifi-atx-lga1700-ddr4-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b760-gaming-plus-wifi-atx-lga1700-ddr4-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-b760m-bomber-wifi-ddr5-m-atx-lga-1700-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b760m-bomber-wifi-ddr5-m-atx-lga-1700-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b760m-bomber-wifi-ddr5-m-atx-lga-1700-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b760m-bomber-wifi-ddr5-m-atx-lga-1700-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b760m-bomber-wifi-ddr5-m-atx-lga-1700-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-b850-gaming-plus-wifi6e-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b850-gaming-plus-wifi6e-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b850-gaming-plus-wifi6e-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b850-gaming-plus-wifi6e-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b850-gaming-plus-wifi6e-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-b850m-gaming-plus-wifi6e-am5-m-atx-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b850m-gaming-plus-wifi6e-am5-m-atx-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b850m-gaming-plus-wifi6e-am5-m-atx-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b850m-gaming-plus-wifi6e-am5-m-atx-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-b850m-gaming-plus-wifi6e-am5-m-atx-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-gaming-rtx-5060-ti-8g-ventus-2x-oc-plus": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-gaming-rtx-5060-ti-8g-ventus-2x-oc-plus/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-gaming-rtx-5060-ti-8g-ventus-2x-oc-plus/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-gaming-rtx-5060-ti-8g-ventus-2x-oc-plus/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-gaming-rtx-5060-ti-8g-ventus-2x-oc-plus/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-3050-ventus-2x-e-6g-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-3050-ventus-2x-e-6g-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-3050-ventus-2x-e-6g-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-3050-ventus-2x-e-6g-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-3050-ventus-2x-e-6g-oc/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-3060-ventus-2x-12g-oc-12gb-gddr6-192-bit": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-3060-ventus-2x-12g-oc-12gb-gddr6-192-bit/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-3060-ventus-2x-12g-oc-12gb-gddr6-192-bit/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-3060-ventus-2x-12g-oc-12gb-gddr6-192-bit/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-3060-ventus-2x-12g-oc-12gb-gddr6-192-bit/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5050-8g-shadow-2x-oc-8gb-gddr6-pcie-5-0-dlss-4-dual-fan": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5050-8g-shadow-2x-oc-8gb-gddr6-pcie-5-0-dlss-4-dual-fan/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5050-8g-shadow-2x-oc-8gb-gddr6-pcie-5-0-dlss-4-dual-fan/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5050-8g-shadow-2x-oc-8gb-gddr6-pcie-5-0-dlss-4-dual-fan/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5050-8g-shadow-2x-oc-8gb-gddr6-pcie-5-0-dlss-4-dual-fan/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5050-ventus-2x-8g-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5050-ventus-2x-8g-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5050-ventus-2x-8g-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5050-ventus-2x-8g-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5050-ventus-2x-8g-oc/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5060-ti-shadow-2x-16g-oc-plus": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-shadow-2x-16g-oc-plus/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-shadow-2x-16g-oc-plus/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-shadow-2x-16g-oc-plus/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-shadow-2x-16g-oc-plus/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5060-ti-shadow-2x-8g-oc-plus": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-shadow-2x-8g-oc-plus/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-shadow-2x-8g-oc-plus/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-shadow-2x-8g-oc-plus/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-shadow-2x-8g-oc-plus/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5060-ti-ventus-2x-8g-oc-plus-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-ventus-2x-8g-oc-plus-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-ventus-2x-8g-oc-plus-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-ventus-2x-8g-oc-plus-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ti-ventus-2x-8g-oc-plus-white/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5060-ventus-2x-8g-oc-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ventus-2x-8g-oc-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ventus-2x-8g-oc-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ventus-2x-8g-oc-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5060-ventus-2x-8g-oc-white/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5070-ti-16g-shadow-3x-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5070-ti-16g-shadow-3x-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5070-ti-16g-shadow-3x-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5070-ti-16g-shadow-3x-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5070-ti-16g-shadow-3x-oc/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5070-ti-ventus-3x-oc-16gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5070-ti-ventus-3x-oc-16gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5070-ti-ventus-3x-oc-16gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5070-ti-ventus-3x-oc-16gb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5070-ti-ventus-3x-oc-16gb/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5080-shadow-3x-16g-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5080-shadow-3x-16g-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5080-shadow-3x-16g-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5080-shadow-3x-16g-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5080-shadow-3x-16g-oc/03-pedestal.png",
    ],
  },
  "msi-geforce-rtx-5090-32g-ventus-3x-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5090-32g-ventus-3x-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5090-32g-ventus-3x-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5090-32g-ventus-3x-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-geforce-rtx-5090-32g-ventus-3x-oc/03-pedestal.png",
    ],
  },
  "msi-mag-255f-x24-25-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-255f-x24-25-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-255f-x24-25-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-255f-x24-25-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-255f-x24-25-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/03-pedestal.png",
    ],
  },
  "msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/03-pedestal.png",
    ],
  },
  "msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito/03-pedestal.png",
    ],
  },
  "msi-mag-272up-qd-oled-x24-gaming-monitor-26-5-inch-uhd-qd-oled-4k-240hz-0-03ms-g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272up-qd-oled-x24-gaming-monitor-26-5-inch-uhd-qd-oled-4k-240hz-0-03ms-g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272up-qd-oled-x24-gaming-monitor-26-5-inch-uhd-qd-oled-4k-240hz-0-03ms-g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272up-qd-oled-x24-gaming-monitor-26-5-inch-uhd-qd-oled-4k-240hz-0-03ms-g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272up-qd-oled-x24-gaming-monitor-26-5-inch-uhd-qd-oled-4k-240hz-0-03ms-g/03-pedestal.png",
    ],
  },
  "msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor/03-pedestal.png",
    ],
  },
  "msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor/03-pedestal.png",
    ],
  },
  "msi-mag-275qf-e20-27-2560-1440-wqhd-200hz-0-5ms-rapid-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275qf-e20-27-2560-1440-wqhd-200hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275qf-e20-27-2560-1440-wqhd-200hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275qf-e20-27-2560-1440-wqhd-200hz-0-5ms-rapid-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275qf-e20-27-2560-1440-wqhd-200hz-0-5ms-rapid-ips-gaming-monitor/03-pedestal.png",
    ],
  },
  "msi-mag-321cqf-e18-32-2560-1440-wqhd-180hz-0-5ms-rapid-va-curved-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-321cqf-e18-32-2560-1440-wqhd-180hz-0-5ms-rapid-va-curved-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-321cqf-e18-32-2560-1440-wqhd-180hz-0-5ms-rapid-va-curved-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-321cqf-e18-32-2560-1440-wqhd-180hz-0-5ms-rapid-va-curved-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-321cqf-e18-32-2560-1440-wqhd-180hz-0-5ms-rapid-va-curved-gaming-monitor/03-pedestal.png",
    ],
  },
  "msi-mag-325qf-e18v-32-2k-2560-1440-wqhd-180hz-0-5ms-rapid-va-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-325qf-e18v-32-2k-2560-1440-wqhd-180hz-0-5ms-rapid-va-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-325qf-e18v-32-2k-2560-1440-wqhd-180hz-0-5ms-rapid-va-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-325qf-e18v-32-2k-2560-1440-wqhd-180hz-0-5ms-rapid-va-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-325qf-e18v-32-2k-2560-1440-wqhd-180hz-0-5ms-rapid-va-gaming-monitor/03-pedestal.png",
    ],
  },
  "msi-mag-342cqrf-e20-34-2k-3440-1440-uwqhd-200hz-0-5ms-rapid-va-curved-gaming-mon": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-342cqrf-e20-34-2k-3440-1440-uwqhd-200hz-0-5ms-rapid-va-curved-gaming-mon/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-342cqrf-e20-34-2k-3440-1440-uwqhd-200hz-0-5ms-rapid-va-curved-gaming-mon/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-342cqrf-e20-34-2k-3440-1440-uwqhd-200hz-0-5ms-rapid-va-curved-gaming-mon/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-342cqrf-e20-34-2k-3440-1440-uwqhd-200hz-0-5ms-rapid-va-curved-gaming-mon/03-pedestal.png",
    ],
  },
  "msi-mag-a1000gls-pcie5-fully-modular-compact-gaming-1000w-power-supply-80-plus-g": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a1000gls-pcie5-fully-modular-compact-gaming-1000w-power-supply-80-plus-g/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a1000gls-pcie5-fully-modular-compact-gaming-1000w-power-supply-80-plus-g/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a1000gls-pcie5-fully-modular-compact-gaming-1000w-power-supply-80-plus-g/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a1000gls-pcie5-fully-modular-compact-gaming-1000w-power-supply-80-plus-g/03-pedestal.png",
    ],
  },
  "msi-mag-a1250gl-pcie5-fully-modular-compact-gaming-power-supply-1250w-80-plus-go": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a1250gl-pcie5-fully-modular-compact-gaming-power-supply-1250w-80-plus-go/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a1250gl-pcie5-fully-modular-compact-gaming-power-supply-1250w-80-plus-go/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a1250gl-pcie5-fully-modular-compact-gaming-power-supply-1250w-80-plus-go/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a1250gl-pcie5-fully-modular-compact-gaming-power-supply-1250w-80-plus-go/03-pedestal.png",
    ],
  },
  "msi-mag-a850gl-pcie5-850w-atx-3-1-80-plus-gold-fully-modular-power-supply-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a850gl-pcie5-850w-atx-3-1-80-plus-gold-fully-modular-power-supply-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a850gl-pcie5-850w-atx-3-1-80-plus-gold-fully-modular-power-supply-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a850gl-pcie5-850w-atx-3-1-80-plus-gold-fully-modular-power-supply-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mag-a850gl-pcie5-850w-atx-3-1-80-plus-gold-fully-modular-power-supply-white/03-pedestal.png",
    ],
  },
  "msi-mag-x870e-gaming-plus-max-wifi-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-x870e-gaming-plus-max-wifi-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-x870e-gaming-plus-max-wifi-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-x870e-gaming-plus-max-wifi-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-x870e-gaming-plus-max-wifi-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-mag-x870e-tomahawk-wifi-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-x870e-tomahawk-wifi-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-x870e-tomahawk-wifi-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-x870e-tomahawk-wifi-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-x870e-tomahawk-wifi-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-mag-z790-tomahawk-wifi-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-z790-tomahawk-wifi-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-z790-tomahawk-wifi-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-z790-tomahawk-wifi-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-z790-tomahawk-wifi-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-mag-z890-tomahawk-wifi-ii-atx-motherboard-intel-z890-lga1851-ddr5-9200-mt-s-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-z890-tomahawk-wifi-ii-atx-motherboard-intel-z890-lga1851-ddr5-9200-mt-s-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-z890-tomahawk-wifi-ii-atx-motherboard-intel-z890-lga1851-ddr5-9200-mt-s-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-z890-tomahawk-wifi-ii-atx-motherboard-intel-z890-lga1851-ddr5-9200-mt-s-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mag-z890-tomahawk-wifi-ii-atx-motherboard-intel-z890-lga1851-ddr5-9200-mt-s-/03-pedestal.png",
    ],
  },
  "msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-/03-pedestal.png",
    ],
  },
  "msi-mpg-491cqpx-qd-oled-49-2k-5120-1440-dqhd-240hz-0-03ms-qd-oled-curved-gaming-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-491cqpx-qd-oled-49-2k-5120-1440-dqhd-240hz-0-03ms-qd-oled-curved-gaming-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-491cqpx-qd-oled-49-2k-5120-1440-dqhd-240hz-0-03ms-qd-oled-curved-gaming-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-491cqpx-qd-oled-49-2k-5120-1440-dqhd-240hz-0-03ms-qd-oled-curved-gaming-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-491cqpx-qd-oled-49-2k-5120-1440-dqhd-240hz-0-03ms-qd-oled-curved-gaming-/03-pedestal.png",
    ],
  },
  "msi-mpg-a850g-pcie5-850w-power-supply-full-modular-80-gold-active-pfc-japanese-1": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-a850g-pcie5-850w-power-supply-full-modular-80-gold-active-pfc-japanese-1/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-a850g-pcie5-850w-power-supply-full-modular-80-gold-active-pfc-japanese-1/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-a850g-pcie5-850w-power-supply-full-modular-80-gold-active-pfc-japanese-1/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-a850g-pcie5-850w-power-supply-full-modular-80-gold-active-pfc-japanese-1/03-pedestal.png",
    ],
  },
  "msi-mpg-a850gs-pcie5-power-supply-850w-80-plus-gold-full-modular-native-12v-2x6-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-a850gs-pcie5-power-supply-850w-80-plus-gold-full-modular-native-12v-2x6-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-a850gs-pcie5-power-supply-850w-80-plus-gold-full-modular-native-12v-2x6-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-a850gs-pcie5-power-supply-850w-80-plus-gold-full-modular-native-12v-2x6-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-a850gs-pcie5-power-supply-850w-80-plus-gold-full-modular-native-12v-2x6-/03-pedestal.png",
    ],
  },
  "msi-mpg-ai1600ts-pcie5-1600w-fully-modular-atx-power-supply-80-plus-titanium-atx": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-ai1600ts-pcie5-1600w-fully-modular-atx-power-supply-80-plus-titanium-atx/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-ai1600ts-pcie5-1600w-fully-modular-atx-power-supply-80-plus-titanium-atx/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-ai1600ts-pcie5-1600w-fully-modular-atx-power-supply-80-plus-titanium-atx/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/msi-mpg-ai1600ts-pcie5-1600w-fully-modular-atx-power-supply-80-plus-titanium-atx/03-pedestal.png",
    ],
  },
  "msi-mpg-x870e-carbon-wifi-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mpg-x870e-carbon-wifi-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mpg-x870e-carbon-wifi-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mpg-x870e-carbon-wifi-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mpg-x870e-carbon-wifi-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-mpg-x870e-edge-ti-wifi-motherboard-ddr5-8400-mt-s-pcie-5-0-usb4-5g-lan-wi-fi": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mpg-x870e-edge-ti-wifi-motherboard-ddr5-8400-mt-s-pcie-5-0-usb4-5g-lan-wi-fi/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mpg-x870e-edge-ti-wifi-motherboard-ddr5-8400-mt-s-pcie-5-0-usb4-5g-lan-wi-fi/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mpg-x870e-edge-ti-wifi-motherboard-ddr5-8400-mt-s-pcie-5-0-usb4-5g-lan-wi-fi/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-mpg-x870e-edge-ti-wifi-motherboard-ddr5-8400-mt-s-pcie-5-0-usb4-5g-lan-wi-fi/03-pedestal.png",
    ],
  },
  "msi-pro-a620am-b-evo-motherboard-socket-am5-amd-a620a-chipset-ddr5-6800-mt-s-oc-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-a620am-b-evo-motherboard-socket-am5-amd-a620a-chipset-ddr5-6800-mt-s-oc-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-a620am-b-evo-motherboard-socket-am5-amd-a620a-chipset-ddr5-6800-mt-s-oc-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-a620am-b-evo-motherboard-socket-am5-amd-a620a-chipset-ddr5-6800-mt-s-oc-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-a620am-b-evo-motherboard-socket-am5-amd-a620a-chipset-ddr5-6800-mt-s-oc-/03-pedestal.png",
    ],
  },
  "msi-pro-b650-s-wifi-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650-s-wifi-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650-s-wifi-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650-s-wifi-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650-s-wifi-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-pro-b650-s-wifi-proseries-motherboard-am5-atx-ddr5-7200-mhz-oc-pcie-4-0-m-2-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650-s-wifi-proseries-motherboard-am5-atx-ddr5-7200-mhz-oc-pcie-4-0-m-2-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650-s-wifi-proseries-motherboard-am5-atx-ddr5-7200-mhz-oc-pcie-4-0-m-2-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650-s-wifi-proseries-motherboard-am5-atx-ddr5-7200-mhz-oc-pcie-4-0-m-2-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650-s-wifi-proseries-motherboard-am5-atx-ddr5-7200-mhz-oc-pcie-4-0-m-2-/03-pedestal.png",
    ],
  },
  "msi-pro-b650m-b-ddr5-am5": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650m-b-ddr5-am5/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650m-b-ddr5-am5/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650m-b-ddr5-am5/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b650m-b-ddr5-am5/03-pedestal.png",
    ],
  },
  "msi-pro-b760m-e-ddr4-lga-1700-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b760m-e-ddr4-lga-1700-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b760m-e-ddr4-lga-1700-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b760m-e-ddr4-lga-1700-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b760m-e-ddr4-lga-1700-motherboard/03-pedestal.png",
    ],
  },
  "msi-pro-b760m-p-ddr5-lga-1700-matx-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b760m-p-ddr5-lga-1700-matx-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b760m-p-ddr5-lga-1700-matx-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b760m-p-ddr5-lga-1700-matx-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b760m-p-ddr5-lga-1700-matx-motherboard/03-pedestal.png",
    ],
  },
  "msi-pro-b850-s-wifi6e-atx-am5-ddr5-gaming-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b850-s-wifi6e-atx-am5-ddr5-gaming-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b850-s-wifi6e-atx-am5-ddr5-gaming-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b850-s-wifi6e-atx-am5-ddr5-gaming-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-b850-s-wifi6e-atx-am5-ddr5-gaming-motherboard/03-pedestal.png",
    ],
  },
  "msi-pro-h610m-e-ddr5-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-h610m-e-ddr5-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-h610m-e-ddr5-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-h610m-e-ddr5-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-h610m-e-ddr5-motherboard/03-pedestal.png",
    ],
  },
  "msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor/03-pedestal.png",
    ],
  },
  "msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor/03-pedestal.png",
    ],
  },
  "msi-pro-mp273u-27-4k-3840-2160-uhd-60hz-ips-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273u-27-4k-3840-2160-uhd-60hz-ips-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273u-27-4k-3840-2160-uhd-60hz-ips-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273u-27-4k-3840-2160-uhd-60hz-ips-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273u-27-4k-3840-2160-uhd-60hz-ips-monitor/03-pedestal.png",
    ],
  },
  "msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor/03-pedestal.png",
    ],
  },
  "msi-pro-x870e-s-evo-wifi-motherboard-am5-atx-ddr5-8200-mt-s-wi-fi-7-5g-lan-usb4-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-x870e-s-evo-wifi-motherboard-am5-atx-ddr5-8200-mt-s-wi-fi-7-5g-lan-usb4-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-x870e-s-evo-wifi-motherboard-am5-atx-ddr5-8200-mt-s-wi-fi-7-5g-lan-usb4-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-x870e-s-evo-wifi-motherboard-am5-atx-ddr5-8200-mt-s-wi-fi-7-5g-lan-usb4-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-x870e-s-evo-wifi-motherboard-am5-atx-ddr5-8200-mt-s-wi-fi-7-5g-lan-usb4-/03-pedestal.png",
    ],
  },
  "msi-pro-z790-p-wifi-atx-motherboard-intel-lga-1700-ddr5-wi-fi-6e": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-z790-p-wifi-atx-motherboard-intel-lga-1700-ddr5-wi-fi-6e/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-z790-p-wifi-atx-motherboard-intel-lga-1700-ddr5-wi-fi-6e/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-z790-p-wifi-atx-motherboard-intel-lga-1700-ddr5-wi-fi-6e/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-pro-z790-p-wifi-atx-motherboard-intel-lga-1700-ddr5-wi-fi-6e/03-pedestal.png",
    ],
  },
  "msi-ventus-geforce-rtx-3050-8gb-gddr6-pci-express-4-0": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-ventus-geforce-rtx-3050-8gb-gddr6-pci-express-4-0/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-ventus-geforce-rtx-3050-8gb-gddr6-pci-express-4-0/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-ventus-geforce-rtx-3050-8gb-gddr6-pci-express-4-0/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/msi-ventus-geforce-rtx-3050-8gb-gddr6-pci-express-4-0/03-pedestal.png",
    ],
  },
  "msi-x870e-gaming-plus-wifi-motherboard-amd-x870e-socket-am5": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-x870e-gaming-plus-wifi-motherboard-amd-x870e-socket-am5/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-x870e-gaming-plus-wifi-motherboard-amd-x870e-socket-am5/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-x870e-gaming-plus-wifi-motherboard-amd-x870e-socket-am5/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-x870e-gaming-plus-wifi-motherboard-amd-x870e-socket-am5/03-pedestal.png",
    ],
  },
  "msi-z790-gaming-plus-wifi-atx-intel-motherboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-z790-gaming-plus-wifi-atx-intel-motherboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-z790-gaming-plus-wifi-atx-intel-motherboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-z790-gaming-plus-wifi-atx-intel-motherboard/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/motherboard/msi-z790-gaming-plus-wifi-atx-intel-motherboard/03-pedestal.png",
    ],
  },
  "palit-geforce-rtx-5060-infinity-2-oc-8gb-gddr7-pcie-5-0-dlss-4-dual-fan": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/palit-geforce-rtx-5060-infinity-2-oc-8gb-gddr7-pcie-5-0-dlss-4-dual-fan/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/palit-geforce-rtx-5060-infinity-2-oc-8gb-gddr7-pcie-5-0-dlss-4-dual-fan/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/palit-geforce-rtx-5060-infinity-2-oc-8gb-gddr7-pcie-5-0-dlss-4-dual-fan/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/palit-geforce-rtx-5060-infinity-2-oc-8gb-gddr7-pcie-5-0-dlss-4-dual-fan/03-pedestal.png",
    ],
  },
  "patriot-viper-venom-rgb-32gb-2x16gb-6000mt-s-cl30-ddr5-ram": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/patriot-viper-venom-rgb-32gb-2x16gb-6000mt-s-cl30-ddr5-ram/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/patriot-viper-venom-rgb-32gb-2x16gb-6000mt-s-cl30-ddr5-ram/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/patriot-viper-venom-rgb-32gb-2x16gb-6000mt-s-cl30-ddr5-ram/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/patriot-viper-venom-rgb-32gb-2x16gb-6000mt-s-cl30-ddr5-ram/03-pedestal.png",
    ],
  },
  "pny-nvidia-geforce-rtx-5060-ti-epic-x-rgb-oc-triple-fan": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/pny-nvidia-geforce-rtx-5060-ti-epic-x-rgb-oc-triple-fan/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/pny-nvidia-geforce-rtx-5060-ti-epic-x-rgb-oc-triple-fan/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/pny-nvidia-geforce-rtx-5060-ti-epic-x-rgb-oc-triple-fan/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/pny-nvidia-geforce-rtx-5060-ti-epic-x-rgb-oc-triple-fan/03-pedestal.png",
    ],
  },
  "powercolor-hellhound-spectral-white-radeon-rx-9060-xt-16gb-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/powercolor-hellhound-spectral-white-radeon-rx-9060-xt-16gb-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/powercolor-hellhound-spectral-white-radeon-rx-9060-xt-16gb-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/powercolor-hellhound-spectral-white-radeon-rx-9060-xt-16gb-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/powercolor-hellhound-spectral-white-radeon-rx-9060-xt-16gb-oc/03-pedestal.png",
    ],
  },
  "powercolor-reaper-radeon-rx-9060-xt-16gb-16gb-gddr6-pcie-5-0-dual-fan": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/powercolor-reaper-radeon-rx-9060-xt-16gb-16gb-gddr6-pcie-5-0-dual-fan/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/powercolor-reaper-radeon-rx-9060-xt-16gb-16gb-gddr6-pcie-5-0-dual-fan/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/powercolor-reaper-radeon-rx-9060-xt-16gb-16gb-gddr6-pcie-5-0-dual-fan/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/powercolor-reaper-radeon-rx-9060-xt-16gb-16gb-gddr6-pcie-5-0-dual-fan/03-pedestal.png",
    ],
  },
  "samsung-9100-pro-2tb-ssd-nvme-m-2-mz-vap2t0b-speed-up-to-14-800-mb-s-pcie-5-0-x4": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-2tb-ssd-nvme-m-2-mz-vap2t0b-speed-up-to-14-800-mb-s-pcie-5-0-x4/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-2tb-ssd-nvme-m-2-mz-vap2t0b-speed-up-to-14-800-mb-s-pcie-5-0-x4/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-2tb-ssd-nvme-m-2-mz-vap2t0b-speed-up-to-14-800-mb-s-pcie-5-0-x4/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-2tb-ssd-nvme-m-2-mz-vap2t0b-speed-up-to-14-800-mb-s-pcie-5-0-x4/03-pedestal.png",
    ],
  },
  "samsung-9100-pro-mz-vap1t0b-1tb-ssd-nvme-m-2-pcie-5-0-x4-up-to-14800mb-s-read": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-mz-vap1t0b-1tb-ssd-nvme-m-2-pcie-5-0-x4-up-to-14800mb-s-read/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-mz-vap1t0b-1tb-ssd-nvme-m-2-pcie-5-0-x4-up-to-14800mb-s-read/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-mz-vap1t0b-1tb-ssd-nvme-m-2-pcie-5-0-x4-up-to-14800mb-s-read/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-mz-vap1t0b-1tb-ssd-nvme-m-2-pcie-5-0-x4-up-to-14800mb-s-read/03-pedestal.png",
    ],
  },
  "samsung-9100-pro-nvme-m-2-gen-5-ssd-1tb-2tb-4tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-nvme-m-2-gen-5-ssd-1tb-2tb-4tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-nvme-m-2-gen-5-ssd-1tb-2tb-4tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-nvme-m-2-gen-5-ssd-1tb-2tb-4tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-9100-pro-nvme-m-2-gen-5-ssd-1tb-2tb-4tb/03-pedestal.png",
    ],
  },
  "samsung-990-evo-internal-ssd-2tb-pcie-4-0-x4-nvme-2-0-m-2-2280-up-to-5-000mb-s-r": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-evo-internal-ssd-2tb-pcie-4-0-x4-nvme-2-0-m-2-2280-up-to-5-000mb-s-r/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-evo-internal-ssd-2tb-pcie-4-0-x4-nvme-2-0-m-2-2280-up-to-5-000mb-s-r/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-evo-internal-ssd-2tb-pcie-4-0-x4-nvme-2-0-m-2-2280-up-to-5-000mb-s-r/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-evo-internal-ssd-2tb-pcie-4-0-x4-nvme-2-0-m-2-2280-up-to-5-000mb-s-r/03-pedestal.png",
    ],
  },
  "samsung-990-evo-plus-nvme-m-2-gen-4-ssd-1tb-2tb-4tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-evo-plus-nvme-m-2-gen-4-ssd-1tb-2tb-4tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-evo-plus-nvme-m-2-gen-4-ssd-1tb-2tb-4tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-evo-plus-nvme-m-2-gen-4-ssd-1tb-2tb-4tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-evo-plus-nvme-m-2-gen-4-ssd-1tb-2tb-4tb/03-pedestal.png",
    ],
  },
  "samsung-990-pro-1tb-internal-ssd-pcie-gen4x4-nvme-2-0-m-2-2280-up-to-7450mb-s-mz": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-1tb-internal-ssd-pcie-gen4x4-nvme-2-0-m-2-2280-up-to-7450mb-s-mz/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-1tb-internal-ssd-pcie-gen4x4-nvme-2-0-m-2-2280-up-to-7450mb-s-mz/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-1tb-internal-ssd-pcie-gen4x4-nvme-2-0-m-2-2280-up-to-7450mb-s-mz/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-1tb-internal-ssd-pcie-gen4x4-nvme-2-0-m-2-2280-up-to-7450mb-s-mz/03-pedestal.png",
    ],
  },
  "samsung-990-pro-1tb-pcie-4-0-nvme-m-2-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-1tb-pcie-4-0-nvme-m-2-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-1tb-pcie-4-0-nvme-m-2-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-1tb-pcie-4-0-nvme-m-2-ssd/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-1tb-pcie-4-0-nvme-m-2-ssd/03-pedestal.png",
    ],
  },
  "samsung-990-pro-pcie-4-0-nvme-ssd-2tb-mz-v9p2t0-m-2-2280": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-pcie-4-0-nvme-ssd-2tb-mz-v9p2t0-m-2-2280/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-pcie-4-0-nvme-ssd-2tb-mz-v9p2t0-m-2-2280/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-pcie-4-0-nvme-ssd-2tb-mz-v9p2t0-m-2-2280/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/samsung-990-pro-pcie-4-0-nvme-ssd-2tb-mz-v9p2t0-m-2-2280/03-pedestal.png",
    ],
  },
  "samsung-odyssey-g4-27-1920-1080-fhd-240hz-1ms-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-odyssey-g4-27-1920-1080-fhd-240hz-1ms-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-odyssey-g4-27-1920-1080-fhd-240hz-1ms-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-odyssey-g4-27-1920-1080-fhd-240hz-1ms-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-odyssey-g4-27-1920-1080-fhd-240hz-1ms-ips-gaming-monitor/03-pedestal.png",
    ],
  },
  "samsung-odyssey-oled-g9-g93sd-49-5120-1440-dqhd-240hz-0-03ms-oled-curved-gaming-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-odyssey-oled-g9-g93sd-49-5120-1440-dqhd-240hz-0-03ms-oled-curved-gaming-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-odyssey-oled-g9-g93sd-49-5120-1440-dqhd-240hz-0-03ms-oled-curved-gaming-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-odyssey-oled-g9-g93sd-49-5120-1440-dqhd-240hz-0-03ms-oled-curved-gaming-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-odyssey-oled-g9-g93sd-49-5120-1440-dqhd-240hz-0-03ms-oled-curved-gaming-/03-pedestal.png",
    ],
  },
  "samsung-qm65c-65-uhd-4k-commercial-monitor-500-nits-4000-1-contrast-3x-hdmi-2-0-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-qm65c-65-uhd-4k-commercial-monitor-500-nits-4000-1-contrast-3x-hdmi-2-0-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-qm65c-65-uhd-4k-commercial-monitor-500-nits-4000-1-contrast-3x-hdmi-2-0-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-qm65c-65-uhd-4k-commercial-monitor-500-nits-4000-1-contrast-3x-hdmi-2-0-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/samsung-qm65c-65-uhd-4k-commercial-monitor-500-nits-4000-1-contrast-3x-hdmi-2-0-/03-pedestal.png",
    ],
  },
  "sapphire-pulse-amd-radeon-rx-6400": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pulse-amd-radeon-rx-6400/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pulse-amd-radeon-rx-6400/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pulse-amd-radeon-rx-6400/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pulse-amd-radeon-rx-6400/03-pedestal.png",
    ],
  },
  "sapphire-pulse-amd-radeon-rx-9060-xt-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pulse-amd-radeon-rx-9060-xt-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pulse-amd-radeon-rx-9060-xt-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pulse-amd-radeon-rx-9060-xt-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pulse-amd-radeon-rx-9060-xt-oc/03-pedestal.png",
    ],
  },
  "sapphire-pure-amd-radeon-rx-9070-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pure-amd-radeon-rx-9070-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pure-amd-radeon-rx-9070-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pure-amd-radeon-rx-9070-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pure-amd-radeon-rx-9070-oc/03-pedestal.png",
    ],
  },
  "sapphire-pure-radeon-rx-9060-xt-16gb-gaming-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pure-radeon-rx-9060-xt-16gb-gaming-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pure-radeon-rx-9060-xt-16gb-gaming-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pure-radeon-rx-9060-xt-16gb-gaming-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/sapphire-pure-radeon-rx-9060-xt-16gb-gaming-oc/03-pedestal.png",
    ],
  },
  "silverstone-da850r-gold-850w-80-plus-gold-power-supply": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-da850r-gold-850w-80-plus-gold-power-supply/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-da850r-gold-850w-80-plus-gold-power-supply/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-da850r-gold-850w-80-plus-gold-power-supply/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-da850r-gold-850w-80-plus-gold-power-supply/03-pedestal.png",
    ],
  },
  "silverstone-triton-750rx-750w-80-plus-gold-power-supply": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-750rx-750w-80-plus-gold-power-supply/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-750rx-750w-80-plus-gold-power-supply/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-750rx-750w-80-plus-gold-power-supply/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-750rx-750w-80-plus-gold-power-supply/03-pedestal.png",
    ],
  },
  "silverstone-triton-850rx-850w-80-plus-gold-power-supply": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-850rx-850w-80-plus-gold-power-supply/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-850rx-850w-80-plus-gold-power-supply/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-850rx-850w-80-plus-gold-power-supply/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-850rx-850w-80-plus-gold-power-supply/03-pedestal.png",
    ],
  },
  "silverstone-triton-850rz-850w-80-plus-gold-certified-fully-modular-atx-power-sup": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-850rz-850w-80-plus-gold-certified-fully-modular-atx-power-sup/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-850rz-850w-80-plus-gold-certified-fully-modular-atx-power-sup/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-850rz-850w-80-plus-gold-certified-fully-modular-atx-power-sup/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-triton-850rz-850w-80-plus-gold-certified-fully-modular-atx-power-sup/03-pedestal.png",
    ],
  },
  "silverstone-zues-1650r-1650w-80-plus-titanium-fully-modular-power-supply": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-zues-1650r-1650w-80-plus-titanium-fully-modular-power-supply/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-zues-1650r-1650w-80-plus-titanium-fully-modular-power-supply/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-zues-1650r-1650w-80-plus-titanium-fully-modular-power-supply/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/silverstone-zues-1650r-1650w-80-plus-titanium-fully-modular-power-supply/03-pedestal.png",
    ],
  },
  "super-flower-leadex-iii-gold-up-power-supply-850w-80-plus-gold-atx-3-1-fully-mod": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/super-flower-leadex-iii-gold-up-power-supply-850w-80-plus-gold-atx-3-1-fully-mod/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/super-flower-leadex-iii-gold-up-power-supply-850w-80-plus-gold-atx-3-1-fully-mod/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/super-flower-leadex-iii-gold-up-power-supply-850w-80-plus-gold-atx-3-1-fully-mod/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/super-flower-leadex-iii-gold-up-power-supply-850w-80-plus-gold-atx-3-1-fully-mod/03-pedestal.png",
    ],
  },
  "super-flower-leadex-vii-platinum-pro-1200w-power-supply-atx-3-1-pcie-5-1-ready-8": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/super-flower-leadex-vii-platinum-pro-1200w-power-supply-atx-3-1-pcie-5-1-ready-8/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/super-flower-leadex-vii-platinum-pro-1200w-power-supply-atx-3-1-pcie-5-1-ready-8/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/super-flower-leadex-vii-platinum-pro-1200w-power-supply-atx-3-1-pcie-5-1-ready-8/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/super-flower-leadex-vii-platinum-pro-1200w-power-supply-atx-3-1-pcie-5-1-ready-8/03-pedestal.png",
    ],
  },
  "teamgroup-nv5000-pcie-nvme-m-2-gen-4-ssd-500gb-1tb-2tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/teamgroup-nv5000-pcie-nvme-m-2-gen-4-ssd-500gb-1tb-2tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/teamgroup-nv5000-pcie-nvme-m-2-gen-4-ssd-500gb-1tb-2tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/teamgroup-nv5000-pcie-nvme-m-2-gen-4-ssd-500gb-1tb-2tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/teamgroup-nv5000-pcie-nvme-m-2-gen-4-ssd-500gb-1tb-2tb/03-pedestal.png",
    ],
  },
  "thermalright-ag-1000-1000w-80-plus-gold-fully-modular-power-supply-atx-3-1-and-p": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-ag-1000-1000w-80-plus-gold-fully-modular-power-supply-atx-3-1-and-p/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-ag-1000-1000w-80-plus-gold-fully-modular-power-supply-atx-3-1-and-p/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-ag-1000-1000w-80-plus-gold-fully-modular-power-supply-atx-3-1-and-p/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-ag-1000-1000w-80-plus-gold-fully-modular-power-supply-atx-3-1-and-p/03-pedestal.png",
    ],
  },
  "thermalright-at-1650-power-supply-1650w-80-plus-titanium-fully-modular-atx-3-1": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-at-1650-power-supply-1650w-80-plus-titanium-fully-modular-atx-3-1/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-at-1650-power-supply-1650w-80-plus-titanium-fully-modular-atx-3-1/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-at-1650-power-supply-1650w-80-plus-titanium-fully-modular-atx-3-1/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-at-1650-power-supply-1650w-80-plus-titanium-fully-modular-atx-3-1/03-pedestal.png",
    ],
  },
  "thermalright-ax-1000-1000w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-ax-1000-1000w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-ax-1000-1000w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-ax-1000-1000w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-ax-1000-1000w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1/03-pedestal.png",
    ],
  },
  "thermalright-kg-750-750w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1-c": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-kg-750-750w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1-c/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-kg-750-750w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1-c/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-kg-750-750w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1-c/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-kg-750-750w-80-plus-gold-fully-modular-power-supply-intel-atx-3-1-c/03-pedestal.png",
    ],
  },
  "thermalright-kg-850-power-supply-850w-80-plus-gold-fully-modular-intel-atx-3-1-c": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-kg-850-power-supply-850w-80-plus-gold-fully-modular-intel-atx-3-1-c/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-kg-850-power-supply-850w-80-plus-gold-fully-modular-intel-atx-3-1-c/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-kg-850-power-supply-850w-80-plus-gold-fully-modular-intel-atx-3-1-c/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-kg-850-power-supply-850w-80-plus-gold-fully-modular-intel-atx-3-1-c/03-pedestal.png",
    ],
  },
  "thermalright-sg-1000-1000w-80-plus-gold-fully-modular-power-supply-black-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sg-1000-1000w-80-plus-gold-fully-modular-power-supply-black-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sg-1000-1000w-80-plus-gold-fully-modular-power-supply-black-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sg-1000-1000w-80-plus-gold-fully-modular-power-supply-black-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sg-1000-1000w-80-plus-gold-fully-modular-power-supply-black-white/03-pedestal.png",
    ],
  },
  "thermalright-sg-850-850w-80-plus-gold-fully-modular-power-supply-black-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sg-850-850w-80-plus-gold-fully-modular-power-supply-black-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sg-850-850w-80-plus-gold-fully-modular-power-supply-black-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sg-850-850w-80-plus-gold-fully-modular-power-supply-black-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sg-850-850w-80-plus-gold-fully-modular-power-supply-black-white/03-pedestal.png",
    ],
  },
  "thermalright-sp-1000-1000w-fully-modular-power-supply-80-plus-platinum-intel-atx": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-1000-1000w-fully-modular-power-supply-80-plus-platinum-intel-atx/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-1000-1000w-fully-modular-power-supply-80-plus-platinum-intel-atx/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-1000-1000w-fully-modular-power-supply-80-plus-platinum-intel-atx/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-1000-1000w-fully-modular-power-supply-80-plus-platinum-intel-atx/03-pedestal.png",
    ],
  },
  "thermalright-sp-750-750w-80-plus-platinum-fully-modular-power-supply-intel-atx-3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-750-750w-80-plus-platinum-fully-modular-power-supply-intel-atx-3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-750-750w-80-plus-platinum-fully-modular-power-supply-intel-atx-3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-750-750w-80-plus-platinum-fully-modular-power-supply-intel-atx-3/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-750-750w-80-plus-platinum-fully-modular-power-supply-intel-atx-3/03-pedestal.png",
    ],
  },
  "thermalright-sp-850-850w-80-plus-platinum-fully-modular-power-supply-intel-atx-3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-850-850w-80-plus-platinum-fully-modular-power-supply-intel-atx-3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-850-850w-80-plus-platinum-fully-modular-power-supply-intel-atx-3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-850-850w-80-plus-platinum-fully-modular-power-supply-intel-atx-3/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-sp-850-850w-80-plus-platinum-fully-modular-power-supply-intel-atx-3/03-pedestal.png",
    ],
  },
  "thermalright-tp-1650-w-1650w-80-plus-platinum-fully-modular-power-supply-intel-a": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-tp-1650-w-1650w-80-plus-platinum-fully-modular-power-supply-intel-a/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-tp-1650-w-1650w-80-plus-platinum-fully-modular-power-supply-intel-a/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-tp-1650-w-1650w-80-plus-platinum-fully-modular-power-supply-intel-a/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/thermalright-tp-1650-w-1650w-80-plus-platinum-fully-modular-power-supply-intel-a/03-pedestal.png",
    ],
  },
  "transcend-jetram-16gb-16gbx1-5600mhz-cl46-ddr5": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/transcend-jetram-16gb-16gbx1-5600mhz-cl46-ddr5/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/transcend-jetram-16gb-16gbx1-5600mhz-cl46-ddr5/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/transcend-jetram-16gb-16gbx1-5600mhz-cl46-ddr5/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/transcend-jetram-16gb-16gbx1-5600mhz-cl46-ddr5/03-pedestal.png",
    ],
  },
  "transcend-jetram-16gb-1x16gb-6400mhz-cl52-cudimm-ddr5-ram": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/transcend-jetram-16gb-1x16gb-6400mhz-cl52-cudimm-ddr5-ram/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/transcend-jetram-16gb-1x16gb-6400mhz-cl52-cudimm-ddr5-ram/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/transcend-jetram-16gb-1x16gb-6400mhz-cl52-cudimm-ddr5-ram/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/transcend-jetram-16gb-1x16gb-6400mhz-cl52-cudimm-ddr5-ram/03-pedestal.png",
    ],
  },
  "wd-blue-sn5100-internal-solid-state-drive-500gb-nvme-m-2-2280-pcie-gen-4-0-read-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-internal-solid-state-drive-500gb-nvme-m-2-2280-pcie-gen-4-0-read-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-internal-solid-state-drive-500gb-nvme-m-2-2280-pcie-gen-4-0-read-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-internal-solid-state-drive-500gb-nvme-m-2-2280-pcie-gen-4-0-read-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-internal-solid-state-drive-500gb-nvme-m-2-2280-pcie-gen-4-0-read-/03-pedestal.png",
    ],
  },
  "wd-blue-sn5100-nvme-m-2-gen-4-ssd-500gb-1tb-2tb-4tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-m-2-gen-4-ssd-500gb-1tb-2tb-4tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-m-2-gen-4-ssd-500gb-1tb-2tb-4tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-m-2-gen-4-ssd-500gb-1tb-2tb-4tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-m-2-gen-4-ssd-500gb-1tb-2tb-4tb/03-pedestal.png",
    ],
  },
  "wd-blue-sn5100-nvme-ssd-1tb-pcie-gen-4-0-m-2-2280-read-up-to-7100mb-s": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-ssd-1tb-pcie-gen-4-0-m-2-2280-read-up-to-7100mb-s/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-ssd-1tb-pcie-gen-4-0-m-2-2280-read-up-to-7100mb-s/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-ssd-1tb-pcie-gen-4-0-m-2-2280-read-up-to-7100mb-s/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-ssd-1tb-pcie-gen-4-0-m-2-2280-read-up-to-7100mb-s/03-pedestal.png",
    ],
  },
  "wd-blue-sn5100-nvme-ssd-2tb-pcie-gen4-read-up-to-7100mb-s-m-2-2280": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-ssd-2tb-pcie-gen4-read-up-to-7100mb-s-m-2-2280/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-ssd-2tb-pcie-gen4-read-up-to-7100mb-s-m-2-2280/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-ssd-2tb-pcie-gen4-read-up-to-7100mb-s-m-2-2280/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-blue-sn5100-nvme-ssd-2tb-pcie-gen4-read-up-to-7100mb-s-m-2-2280/03-pedestal.png",
    ],
  },
  "wd-green-sn3000-500gb-nvme-ssd-m-2-2280-5000mb-s-pcie-gen4": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-green-sn3000-500gb-nvme-ssd-m-2-2280-5000mb-s-pcie-gen4/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-green-sn3000-500gb-nvme-ssd-m-2-2280-5000mb-s-pcie-gen4/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-green-sn3000-500gb-nvme-ssd-m-2-2280-5000mb-s-pcie-gen4/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-green-sn3000-500gb-nvme-ssd-m-2-2280-5000mb-s-pcie-gen4/03-pedestal.png",
    ],
  },
  "wd-green-sn3000-nvme-m-2-gen-4-ssd-500gb-1tb-2tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-green-sn3000-nvme-m-2-gen-4-ssd-500gb-1tb-2tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-green-sn3000-nvme-m-2-gen-4-ssd-500gb-1tb-2tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-green-sn3000-nvme-m-2-gen-4-ssd-500gb-1tb-2tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-green-sn3000-nvme-m-2-gen-4-ssd-500gb-1tb-2tb/03-pedestal.png",
    ],
  },
  "wd-sn8000s-nvme-m-2-gen-4-ssd-4tb-oem": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-sn8000s-nvme-m-2-gen-4-ssd-4tb-oem/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-sn8000s-nvme-m-2-gen-4-ssd-4tb-oem/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-sn8000s-nvme-m-2-gen-4-ssd-4tb-oem/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/wd-sn8000s-nvme-m-2-gen-4-ssd-4tb-oem/03-pedestal.png",
    ],
  },
  "western-digital-wd-blue-sn5000-nvme-internal-solid-state-drive-ssd-4tb-pcie-gen-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/western-digital-wd-blue-sn5000-nvme-internal-solid-state-drive-ssd-4tb-pcie-gen-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/western-digital-wd-blue-sn5000-nvme-internal-solid-state-drive-ssd-4tb-pcie-gen-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/western-digital-wd-blue-sn5000-nvme-internal-solid-state-drive-ssd-4tb-pcie-gen-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/western-digital-wd-blue-sn5000-nvme-internal-solid-state-drive-ssd-4tb-pcie-gen-/03-pedestal.png",
    ],
  },
  "xpg-core-reactor-ii-1000w-80-plus-gold-power-supply-atx-fully-modular": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-1000w-80-plus-gold-power-supply-atx-fully-modular/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-1000w-80-plus-gold-power-supply-atx-fully-modular/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-1000w-80-plus-gold-power-supply-atx-fully-modular/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-1000w-80-plus-gold-power-supply-atx-fully-modular/03-pedestal.png",
    ],
  },
  "xpg-core-reactor-ii-1000w-power-supply-unit-atx-3-1-80-plus-gold-cybenetics-plat": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-1000w-power-supply-unit-atx-3-1-80-plus-gold-cybenetics-plat/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-1000w-power-supply-unit-atx-3-1-80-plus-gold-cybenetics-plat/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-1000w-power-supply-unit-atx-3-1-80-plus-gold-cybenetics-plat/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-1000w-power-supply-unit-atx-3-1-80-plus-gold-cybenetics-plat/03-pedestal.png",
    ],
  },
  "xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular/03-pedestal.png",
    ],
  },
  "xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular-white": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular-white/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular-white/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular-white/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-core-reactor-ii-850w-80-plus-gold-power-supply-atx-3-1-fully-modular-white/03-pedestal.png",
    ],
  },
  "xpg-cybercore-1300w-80-platinum-fully-modular-power-supply": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-cybercore-1300w-80-platinum-fully-modular-power-supply/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-cybercore-1300w-80-platinum-fully-modular-power-supply/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-cybercore-1300w-80-platinum-fully-modular-power-supply/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/psu/xpg-cybercore-1300w-80-platinum-fully-modular-power-supply/03-pedestal.png",
    ],
  },
  "xpg-gammix-s70-blade-pcie-gen4x4-m-2-2280-ssd-512gb-1tb-2tb-4tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ssd/xpg-gammix-s70-blade-pcie-gen4x4-m-2-2280-ssd-512gb-1tb-2tb-4tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/xpg-gammix-s70-blade-pcie-gen4x4-m-2-2280-ssd-512gb-1tb-2tb-4tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/xpg-gammix-s70-blade-pcie-gen4x4-m-2-2280-ssd-512gb-1tb-2tb-4tb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ssd/xpg-gammix-s70-blade-pcie-gen4x4-m-2-2280-ssd-512gb-1tb-2tb-4tb/03-pedestal.png",
    ],
  },
  "xpg-lancer-blade-rgb-32gb-ddr5-6000mhz-cl36-2x16gb-desktop-memory": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/xpg-lancer-blade-rgb-32gb-ddr5-6000mhz-cl36-2x16gb-desktop-memory/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/xpg-lancer-blade-rgb-32gb-ddr5-6000mhz-cl36-2x16gb-desktop-memory/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/xpg-lancer-blade-rgb-32gb-ddr5-6000mhz-cl36-2x16gb-desktop-memory/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/xpg-lancer-blade-rgb-32gb-ddr5-6000mhz-cl36-2x16gb-desktop-memory/03-pedestal.png",
    ],
  },
  "xpg-lancer-blade-rgb-64gb-ddr5-6000mhz-cl30-2x32gb-desktop-memory-black": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/ram/xpg-lancer-blade-rgb-64gb-ddr5-6000mhz-cl30-2x32gb-desktop-memory-black/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/xpg-lancer-blade-rgb-64gb-ddr5-6000mhz-cl30-2x32gb-desktop-memory-black/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/xpg-lancer-blade-rgb-64gb-ddr5-6000mhz-cl30-2x32gb-desktop-memory-black/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/ram/xpg-lancer-blade-rgb-64gb-ddr5-6000mhz-cl30-2x32gb-desktop-memory-black/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5050-twin-edge-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5050-twin-edge-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5050-twin-edge-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5050-twin-edge-8gb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5050-twin-edge-8gb/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc-white-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc-white-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc-white-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc-white-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-16gb-twin-edge-oc-white-edition/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5060-ti-8gb-twin-edge": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-8gb-twin-edge/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-8gb-twin-edge/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-8gb-twin-edge/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-ti-8gb-twin-edge/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5060-twin-edge-oc-white-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-twin-edge-oc-white-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-twin-edge-oc-white-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-twin-edge-oc-white-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5060-twin-edge-oc-white-edition/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5070-amp-white-edition": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-amp-white-edition/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-amp-white-edition/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-amp-white-edition/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-amp-white-edition/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5070-solid-oc-12gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-solid-oc-12gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-solid-oc-12gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-solid-oc-12gb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-solid-oc-12gb/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5070-ti-solid-sff-oc-16gb-gddr7-256-bit-zt-b50710j3-10p": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-ti-solid-sff-oc-16gb-gddr7-256-bit-zt-b50710j3-10p/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-ti-solid-sff-oc-16gb-gddr7-256-bit-zt-b50710j3-10p/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-ti-solid-sff-oc-16gb-gddr7-256-bit-zt-b50710j3-10p/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-ti-solid-sff-oc-16gb-gddr7-256-bit-zt-b50710j3-10p/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5070-twin-edge-12gb-gddr7-zt-b50700e-10p": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-twin-edge-12gb-gddr7-zt-b50700e-10p/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-twin-edge-12gb-gddr7-zt-b50700e-10p/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-twin-edge-12gb-gddr7-zt-b50700e-10p/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-twin-edge-12gb-gddr7-zt-b50700e-10p/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5070-twin-edge-oc-12gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-twin-edge-oc-12gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-twin-edge-oc-12gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-twin-edge-oc-12gb/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5070-twin-edge-oc-12gb/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5080-amp-extreme-infinity-ultra-16gb-gddr7": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-amp-extreme-infinity-ultra-16gb-gddr7/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-amp-extreme-infinity-ultra-16gb-gddr7/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-amp-extreme-infinity-ultra-16gb-gddr7/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-amp-extreme-infinity-ultra-16gb-gddr7/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5080-solid-core-16gb-gddr7-zt-b50800d2-10p": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-core-16gb-gddr7-zt-b50800d2-10p/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-core-16gb-gddr7-zt-b50800d2-10p/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-core-16gb-gddr7-zt-b50800d2-10p/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-core-16gb-gddr7-zt-b50800d2-10p/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5080-solid-core-16gb-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-core-16gb-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-core-16gb-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-core-16gb-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-core-16gb-oc/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5080-solid-oc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-oc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-oc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-oc/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5080-solid-oc/03-pedestal.png",
    ],
  },
  "zotac-gaming-geforce-rtx-5090-amp-extreme-infinity": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5090-amp-extreme-infinity/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5090-amp-extreme-infinity/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5090-amp-extreme-infinity/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/gpu/zotac-gaming-geforce-rtx-5090-amp-extreme-infinity/03-pedestal.png",
    ],
  },
};
