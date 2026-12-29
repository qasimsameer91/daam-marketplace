// Studio photos for the Daam Store laptops (Muse studio set, served from Cloudflare R2).
// Keyed by StoreLaptop.slug. DAAM-LAPTOPS-1 (15 Acer laptops) reviewed and uploaded Dec 29 2026.
//
// R2 key convention (bucket served by https://daam-photos.qzm-daam.workers.dev/<key>):
//   laptops/<brand>/<slug>/0N-<view>.png     e.g. laptops/acer/acer-aspire-lite-15-al15-54p-56lu/01-hero.png
// <brand> = brandKey(laptop.brand), <slug> = laptop.slug, N = 1..9 in display order, <view> in kebab-case.
// `gallery` lists every photo in display order and starts with `hero`.
// Photos are representative catalog images of the model, not photos of a specific unit.
import type { SectionImageSet } from "@/lib/store/section-images";

export const DAAM_LAPTOP_IMAGES: Readonly<Record<string, SectionImageSet>> = {
  "acer-aspire-go-15-ag15-72p-531e-intel-core-5-120u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-531e-intel-core-5-120u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-531e-intel-core-5-120u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-531e-intel-core-5-120u/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-531e-intel-core-5-120u/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-531e-intel-core-5-120u/04-pedestal.png",
    ],
  },
  "acer-aspire-go-15-ag15-72p-71ma-intel-core-7-150u-1-year-warranty": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-71ma-intel-core-7-150u-1-year-warranty/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-71ma-intel-core-7-150u-1-year-warranty/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-71ma-intel-core-7-150u-1-year-warranty/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-71ma-intel-core-7-150u-1-year-warranty/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-go-15-ag15-72p-71ma-intel-core-7-150u-1-year-warranty/04-pedestal.png",
    ],
  },
  "acer-aspire-lite-15-al15-54p-56lu": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-lite-15-al15-54p-56lu/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-lite-15-al15-54p-56lu/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-lite-15-al15-54p-56lu/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-lite-15-al15-54p-56lu/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-lite-15-al15-54p-56lu/04-pedestal.png",
    ],
  },
  "acer-aspire-spin-14-asp-14-52mtn-52y0-ultra-5-1-year-warranty": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-spin-14-asp-14-52mtn-52y0-ultra-5-1-year-warranty/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-spin-14-asp-14-52mtn-52y0-ultra-5-1-year-warranty/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-spin-14-asp-14-52mtn-52y0-ultra-5-1-year-warranty/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-spin-14-asp-14-52mtn-52y0-ultra-5-1-year-warranty/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-aspire-spin-14-asp-14-52mtn-52y0-ultra-5-1-year-warranty/04-pedestal.png",
    ],
  },
  "acer-gadget-mt-book-e10-core-i3-13th-gen-14-inches-8gb-ram-256gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i3-13th-gen-14-inches-8gb-ram-256gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i3-13th-gen-14-inches-8gb-ram-256gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i3-13th-gen-14-inches-8gb-ram-256gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i3-13th-gen-14-inches-8gb-ram-256gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i3-13th-gen-14-inches-8gb-ram-256gb-ssd/04-pedestal.png",
    ],
  },
  "acer-gadget-mt-book-e10-core-i5-12th-gen-15-6-inches-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-12th-gen-15-6-inches-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-12th-gen-15-6-inches-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-12th-gen-15-6-inches-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-12th-gen-15-6-inches-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-12th-gen-15-6-inches-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "acer-gadget-mt-book-e10-core-i5-13th-gen-15-6-inches-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-13th-gen-15-6-inches-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-13th-gen-15-6-inches-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-13th-gen-15-6-inches-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-13th-gen-15-6-inches-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i5-13th-gen-15-6-inches-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "acer-gadget-mt-book-e10-core-i7-13th-gen-15-6-inches-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i7-13th-gen-15-6-inches-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i7-13th-gen-15-6-inches-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i7-13th-gen-15-6-inches-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i7-13th-gen-15-6-inches-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-gadget-mt-book-e10-core-i7-13th-gen-15-6-inches-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "acer-predator-helios-18-ai-ph18-73-96y0-1tb-32gb-ram": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-ph18-73-96y0-1tb-32gb-ram/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-ph18-73-96y0-1tb-32gb-ram/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-ph18-73-96y0-1tb-32gb-ram/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-ph18-73-96y0-1tb-32gb-ram/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-ph18-73-96y0-1tb-32gb-ram/04-pedestal.png",
    ],
  },
  "acer-predator-helios-neo-16-ultra-9-275hx-16gb-1tb-ssd-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ultra-9-275hx-16gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ultra-9-275hx-16gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ultra-9-275hx-16gb-1tb-ssd-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ultra-9-275hx-16gb-1tb-ssd-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ultra-9-275hx-16gb-1tb-ssd-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "acer-predator-helios-neo-16s-ai-phn16s-71-79xd-2-year-warranty": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-79xd-2-year-warranty/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-79xd-2-year-warranty/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-79xd-2-year-warranty/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-79xd-2-year-warranty/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-79xd-2-year-warranty/04-pedestal.png",
    ],
  },
  "acer-predator-helios-neo-16s-ai-phn16s-71-956n-1tb-2-years-warranty": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-956n-1tb-2-years-warranty/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-956n-1tb-2-years-warranty/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-956n-1tb-2-years-warranty/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-956n-1tb-2-years-warranty/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16s-ai-phn16s-71-956n-1tb-2-years-warranty/04-pedestal.png",
    ],
  },
  "acer-swift-go-14-ai-sfg14-75-514u-copilot-pc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-514u-copilot-pc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-514u-copilot-pc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-514u-copilot-pc/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-514u-copilot-pc/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-514u-copilot-pc/04-pedestal.png",
    ],
  },
  "acer-swift-go-14-ai-sfg14-75-70xb-copilot-pc": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-70xb-copilot-pc/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-70xb-copilot-pc/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-70xb-copilot-pc/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-70xb-copilot-pc/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-swift-go-14-ai-sfg14-75-70xb-copilot-pc/04-pedestal.png",
    ],
  },
  "acer-travel-mate-p2-15-tmp215-55-g2-73ah-ultra-7-1-year-warranty": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-73ah-ultra-7-1-year-warranty/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-73ah-ultra-7-1-year-warranty/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-73ah-ultra-7-1-year-warranty/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-73ah-ultra-7-1-year-warranty/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-73ah-ultra-7-1-year-warranty/04-pedestal.png",
    ],
  },
};
