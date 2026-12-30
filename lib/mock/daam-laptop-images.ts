// Studio photos for the Daam Store laptops (Muse studio set, served from Cloudflare R2).
// Keyed by slug. Muse studio sets DAAM-LAPTOPS-1..16, reviewed and uploaded Dec 30 2026 (234 laptops).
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
  "acer-extensa-15-ex215-57-57kq-i5-13420h-13th-generation-1-year-warranty": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-57kq-i5-13420h-13th-generation-1-year-warranty/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-57kq-i5-13420h-13th-generation-1-year-warranty/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-57kq-i5-13420h-13th-generation-1-year-warranty/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-57kq-i5-13420h-13th-generation-1-year-warranty/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-57kq-i5-13420h-13th-generation-1-year-warranty/04-pedestal.png",
    ],
  },
  "acer-extensa-15-ex215-57-720y-i7-13620h-13th-generation-1-year-warranty": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-720y-i7-13620h-13th-generation-1-year-warranty/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-720y-i7-13620h-13th-generation-1-year-warranty/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-720y-i7-13620h-13th-generation-1-year-warranty/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-720y-i7-13620h-13th-generation-1-year-warranty/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-extensa-15-ex215-57-720y-i7-13620h-13th-generation-1-year-warranty/04-pedestal.png",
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
  "acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd-rtx-4060-8gb-graphics": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd-rtx-4060-8gb-graphics/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd-rtx-4060-8gb-graphics/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd-rtx-4060-8gb-graphics/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd-rtx-4060-8gb-graphics/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i7-13620h-16gb-512gb-ssd-rtx-4060-8gb-graphics/04-pedestal.png",
    ],
  },
  "acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-4060-8gb-graphics": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-4060-8gb-graphics/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-4060-8gb-graphics/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-4060-8gb-graphics/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-4060-8gb-graphics/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-4060-8gb-graphics/04-pedestal.png",
    ],
  },
  "acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-5060-8gb-graphics": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-5060-8gb-graphics/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-5060-8gb-graphics/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-5060-8gb-graphics/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-5060-8gb-graphics/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-13th-gen-core-i9-13900h-16gb-512gb-ssd-rtx-5060-8gb-graphics/04-pedestal.png",
    ],
  },
  "acer-nitro-v15-ci5-13420h-16gb-512gb-rtx-4050-6gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-rtx-4050-6gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-rtx-4050-6gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-rtx-4050-6gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-rtx-4050-6gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-rtx-4050-6gb/04-pedestal.png",
    ],
  },
  "acer-nitro-v15-ci5-13420h-16gb-512gb-ssd-rtx-5050-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-ssd-rtx-5050-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-ssd-rtx-5050-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-ssd-rtx-5050-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-ssd-rtx-5050-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci5-13420h-16gb-512gb-ssd-rtx-5050-8gb/04-pedestal.png",
    ],
  },
  "acer-nitro-v15-ci7-13620h-16gb-512gb-ssd-rtx-5050-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci7-13620h-16gb-512gb-ssd-rtx-5050-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci7-13620h-16gb-512gb-ssd-rtx-5050-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci7-13620h-16gb-512gb-ssd-rtx-5050-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci7-13620h-16gb-512gb-ssd-rtx-5050-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v15-ci7-13620h-16gb-512gb-ssd-rtx-5050-8gb/04-pedestal.png",
    ],
  },
  "acer-nitro-v16-14th-gen-core-i7-14650hx-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-14th-gen-core-i7-14650hx-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-14th-gen-core-i7-14650hx-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-14th-gen-core-i7-14650hx-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-14th-gen-core-i7-14650hx-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-14th-gen-core-i7-14650hx-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "acer-nitro-v16-amd-ryzen-7-8845hs-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-amd-ryzen-7-8845hs-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-amd-ryzen-7-8845hs-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-amd-ryzen-7-8845hs-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-amd-ryzen-7-8845hs-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-nitro-v16-amd-ryzen-7-8845hs-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "acer-predator-helios-16-ai-core-ultra-9-275hx-32gb-1tb-ssd-rtx-5070ti-12gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-16-ai-core-ultra-9-275hx-32gb-1tb-ssd-rtx-5070ti-12gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-16-ai-core-ultra-9-275hx-32gb-1tb-ssd-rtx-5070ti-12gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-16-ai-core-ultra-9-275hx-32gb-1tb-ssd-rtx-5070ti-12gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-16-ai-core-ultra-9-275hx-32gb-1tb-ssd-rtx-5070ti-12gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-16-ai-core-ultra-9-275hx-32gb-1tb-ssd-rtx-5070ti-12gb/04-pedestal.png",
    ],
  },
  "acer-predator-helios-18-ai-core-ultra-9-275hx-64gb-1tb-ssd-rtx-5080-16gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-core-ultra-9-275hx-64gb-1tb-ssd-rtx-5080-16gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-core-ultra-9-275hx-64gb-1tb-ssd-rtx-5080-16gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-core-ultra-9-275hx-64gb-1tb-ssd-rtx-5080-16gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-core-ultra-9-275hx-64gb-1tb-ssd-rtx-5080-16gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-18-ai-core-ultra-9-275hx-64gb-1tb-ssd-rtx-5080-16gb/04-pedestal.png",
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
  "acer-predator-helios-neo-16-ai-phn16-73-97sp-gaming-notebook-16gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ai-phn16-73-97sp-gaming-notebook-16gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ai-phn16-73-97sp-gaming-notebook-16gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ai-phn16-73-97sp-gaming-notebook-16gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ai-phn16-73-97sp-gaming-notebook-16gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-16-ai-phn16-73-97sp-gaming-notebook-16gb-1tb-ssd/04-pedestal.png",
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
  "acer-predator-helios-neo-ph16-72-903u-intel-core-i9-14900hx-32gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-903u-intel-core-i9-14900hx-32gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-903u-intel-core-i9-14900hx-32gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-903u-intel-core-i9-14900hx-32gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-903u-intel-core-i9-14900hx-32gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-903u-intel-core-i9-14900hx-32gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "acer-predator-helios-neo-ph16-72-97t1-intel-core-i9-14900hx-32gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-97t1-intel-core-i9-14900hx-32gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-97t1-intel-core-i9-14900hx-32gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-97t1-intel-core-i9-14900hx-32gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-97t1-intel-core-i9-14900hx-32gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-97t1-intel-core-i9-14900hx-32gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "acer-predator-helios-neo-ph16-72-99pa-intel-core-i9-14900hx-32gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-99pa-intel-core-i9-14900hx-32gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-99pa-intel-core-i9-14900hx-32gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-99pa-intel-core-i9-14900hx-32gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-99pa-intel-core-i9-14900hx-32gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-ph16-72-99pa-intel-core-i9-14900hx-32gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "acer-predator-helios-neo-phn14-51-97x1-intel-core-ultra-9-185h-32gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-phn14-51-97x1-intel-core-ultra-9-185h-32gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-phn14-51-97x1-intel-core-ultra-9-185h-32gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-phn14-51-97x1-intel-core-ultra-9-185h-32gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-phn14-51-97x1-intel-core-ultra-9-185h-32gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-predator-helios-neo-phn14-51-97x1-intel-core-ultra-9-185h-32gb-1tb-ssd/04-pedestal.png",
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
  "acer-travel-mate-p2-15-tmp215-55-g2-540j-ultra-5-1-year-warranty": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-540j-ultra-5-1-year-warranty/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-540j-ultra-5-1-year-warranty/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-540j-ultra-5-1-year-warranty/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-540j-ultra-5-1-year-warranty/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/acer-travel-mate-p2-15-tmp215-55-g2-540j-ultra-5-1-year-warranty/04-pedestal.png",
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
  "apple-macbook-air-13-3-inches-core-i3-8gb-ram-256gb-ssd-mwtk2": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-core-i3-8gb-ram-256gb-ssd-mwtk2/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-core-i3-8gb-ram-256gb-ssd-mwtk2/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-core-i3-8gb-ram-256gb-ssd-mwtk2/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-core-i3-8gb-ram-256gb-ssd-mwtk2/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-core-i3-8gb-ram-256gb-ssd-mwtk2/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-3-inches-m1-chip-8gb-ram-256gb-ssd-mgnd3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-m1-chip-8gb-ram-256gb-ssd-mgnd3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-m1-chip-8gb-ram-256gb-ssd-mgnd3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-m1-chip-8gb-ram-256gb-ssd-mgnd3/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-m1-chip-8gb-ram-256gb-ssd-mgnd3/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-3-inches-m1-chip-8gb-ram-256gb-ssd-mgnd3/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-6-inches-m2-chip-mlxy3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m2-chip-mlxy3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m2-chip-mlxy3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m2-chip-mlxy3/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m2-chip-mlxy3/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m2-chip-mlxy3/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-6-inches-m5-chip-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m5-chip-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m5-chip-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m5-chip-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m5-chip-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-inches-m5-chip-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-6-m2-chip-mly43-8-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-m2-chip-mly43-8-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-m2-chip-mly43-8-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-m2-chip-mly43-8-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-m2-chip-mly43-8-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-6-m2-chip-mly43-8-512gb/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-inch-m5-chip-mdhg4-24gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-inch-m5-chip-mdhg4-24gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-inch-m5-chip-mdhg4-24gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-inch-m5-chip-mdhg4-24gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-inch-m5-chip-mdhg4-24gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-inch-m5-chip-mdhg4-24gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-m1-mgn63-8gb-256gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m1-mgn63-8gb-256gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m1-mgn63-8gb-256gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m1-mgn63-8gb-256gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m1-mgn63-8gb-256gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m1-mgn63-8gb-256gb/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-m3-chip-mrxv3-8-256": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m3-chip-mrxv3-8-256/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m3-chip-mrxv3-8-256/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m3-chip-mrxv3-8-256/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m3-chip-mrxv3-8-256/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-m3-chip-mrxv3-8-256/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-mw0w3-m4": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0w3-m4/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0w3-m4/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0w3-m4/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0w3-m4/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0w3-m4/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-mw0y3-m4": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0y3-m4/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0y3-m4/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0y3-m4/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0y3-m4/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw0y3-m4/04-pedestal.png",
    ],
  },
  "apple-macbook-air-13-mw123-m4-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw123-m4-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw123-m4-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw123-m4-chip/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw123-m4-chip/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-13-mw123-m4-chip/04-pedestal.png",
    ],
  },
  "apple-macbook-air-15-3-m2-mqkx3-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-3-m2-mqkx3-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-3-m2-mqkx3-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-3-m2-mqkx3-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-3-m2-mqkx3-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-3-m2-mqkx3-8gb-512gb/04-pedestal.png",
    ],
  },
  "apple-macbook-air-15-inches-with-m3-chip-mryv3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mryv3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mryv3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mryv3/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mryv3/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mryv3/04-pedestal.png",
    ],
  },
  "apple-macbook-air-15-inches-with-m3-chip-mxd43": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mxd43/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mxd43/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mxd43/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mxd43/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-inches-with-m3-chip-mxd43/04-pedestal.png",
    ],
  },
  "apple-macbook-air-15-mc7c4-m4-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mc7c4-m4-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mc7c4-m4-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mc7c4-m4-chip/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mc7c4-m4-chip/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mc7c4-m4-chip/04-pedestal.png",
    ],
  },
  "apple-macbook-air-15-mw1k3-m4-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mw1k3-m4-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mw1k3-m4-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mw1k3-m4-chip/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mw1k3-m4-chip/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-15-mw1k3-m4-chip/04-pedestal.png",
    ],
  },
  "apple-macbook-air-mc6t4-m4-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mc6t4-m4-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mc6t4-m4-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mc6t4-m4-chip/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mc6t4-m4-chip/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mc6t4-m4-chip/04-pedestal.png",
    ],
  },
  "apple-macbook-air-mrxn3-m3-8-core-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxn3-m3-8-core-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxn3-m3-8-core-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxn3-m3-8-core-chip/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxn3-m3-8-core-chip/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxn3-m3-8-core-chip/04-pedestal.png",
    ],
  },
  "apple-macbook-air-mrxw3-m3-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxw3-m3-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxw3-m3-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxw3-m3-chip/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxw3-m3-chip/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mrxw3-m3-chip/04-pedestal.png",
    ],
  },
  "apple-macbook-air-mxcv3-m3-8-core-chip": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mxcv3-m3-8-core-chip/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mxcv3-m3-8-core-chip/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mxcv3-m3-8-core-chip/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mxcv3-m3-8-core-chip/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-air-mxcv3-m3-8-core-chip/04-pedestal.png",
    ],
  },
  "apple-macbook-neo-13-inch": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-neo-13-inch/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-neo-13-inch/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-neo-13-inch/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-neo-13-inch/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-neo-13-inch/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-13-3-inches-m1-chip-8gb-ram-256gb-ssd-myd82": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-3-inches-m1-chip-8gb-ram-256gb-ssd-myd82/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-3-inches-m1-chip-8gb-ram-256gb-ssd-myd82/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-3-inches-m1-chip-8gb-ram-256gb-ssd-myd82/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-3-inches-m1-chip-8gb-ram-256gb-ssd-myd82/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-3-inches-m1-chip-8gb-ram-256gb-ssd-myd82/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-13-inches-m2-chip-mnej3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-inches-m2-chip-mnej3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-inches-m2-chip-mnej3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-inches-m2-chip-mnej3/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-inches-m2-chip-mnej3/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-13-inches-m2-chip-mnej3/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-14-2-mtl83-8gb-1tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-2-mtl83-8gb-1tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-2-mtl83-8gb-1tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-2-mtl83-8gb-1tb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-2-mtl83-8gb-1tb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-2-mtl83-8gb-1tb/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-14-inches-m1-chip-mkgp3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-inches-m1-chip-mkgp3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-inches-m1-chip-mkgp3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-inches-m1-chip-mkgp3/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-inches-m1-chip-mkgp3/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-inches-m1-chip-mkgp3/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-14-mtl73-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-mtl73-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-mtl73-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-mtl73-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-mtl73-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-14-mtl73-8gb-512gb/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-16-0-inches-m1-chip-mk183-japanese-version-eng-keyboard": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-0-inches-m1-chip-mk183-japanese-version-eng-keyboard/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-0-inches-m1-chip-mk183-japanese-version-eng-keyboard/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-0-inches-m1-chip-mk183-japanese-version-eng-keyboard/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-0-inches-m1-chip-mk183-japanese-version-eng-keyboard/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-0-inches-m1-chip-mk183-japanese-version-eng-keyboard/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-16-inches-m1-chip-mk193": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-inches-m1-chip-mk193/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-inches-m1-chip-mk193/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-inches-m1-chip-mk193/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-inches-m1-chip-mk193/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-16-inches-m1-chip-mk193/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-a2289-13-inches-core-i5-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-a2289-13-inches-core-i5-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-a2289-13-inches-core-i5-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-a2289-13-inches-core-i5-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-a2289-13-inches-core-i5-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-a2289-13-inches-core-i5-8gb-512gb/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-m3-a2918-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-m3-a2918-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-m3-a2918-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-m3-a2918-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-m3-a2918-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-m3-a2918-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-mrx33-m3-pro-14-18gb-512gb-black": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-18gb-512gb-black/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-18gb-512gb-black/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-18gb-512gb-black/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-18gb-512gb-black/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-18gb-512gb-black/04-pedestal.png",
    ],
  },
  "apple-macbook-pro-mrx33-m3-pro-14-2-18gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-2-18gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-2-18gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-2-18gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-2-18gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/apple/apple-macbook-pro-mrx33-m3-pro-14-2-18gb-512gb/04-pedestal.png",
    ],
  },
  "asus-e410m-14-inches-celeron-n4020-4gb-ram-256gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-e410m-14-inches-celeron-n4020-4gb-ram-256gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-e410m-14-inches-celeron-n4020-4gb-ram-256gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-e410m-14-inches-celeron-n4020-4gb-ram-256gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-e410m-14-inches-celeron-n4020-4gb-ram-256gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-e410m-14-inches-celeron-n4020-4gb-ram-256gb-ssd/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1-502cb-12th-ci5-235u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1-502cb-12th-ci5-235u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1-502cb-12th-ci5-235u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1-502cb-12th-ci5-235u/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1-502cb-12th-ci5-235u/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1-502cb-12th-ci5-235u/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1402cba-12th-gen-core-i5-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cba-12th-gen-core-i5-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cba-12th-gen-core-i5-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cba-12th-gen-core-i5-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cba-12th-gen-core-i5-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cba-12th-gen-core-i5-8gb-512gb/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1402cva-13th-gen-core-i7-16gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cva-13th-gen-core-i7-16gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cva-13th-gen-core-i7-16gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cva-13th-gen-core-i7-16gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cva-13th-gen-core-i7-16gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1402cva-13th-gen-core-i7-16gb-512gb/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1403cva-ci5-1334u-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci5-1334u-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci5-1334u-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci5-1334u-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci5-1334u-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci5-1334u-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1403cva-ci7-1355u-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-1355u-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-1355u-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-1355u-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-1355u-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-1355u-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1403cva-ci7-13620h-16gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-13620h-16gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-13620h-16gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-13620h-16gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-13620h-16gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1403cva-ci7-13620h-16gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1500cba-12th-gen-core-i7-16gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1500cba-12th-gen-core-i7-16gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1500cba-12th-gen-core-i7-16gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1500cba-12th-gen-core-i7-16gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1500cba-12th-gen-core-i7-16gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1500cba-12th-gen-core-i7-16gb-512gb/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1502cv-13th-gen-core-i5-1355u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1502cv-13th-gen-core-i5-1355u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1502cv-13th-gen-core-i5-1355u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1502cv-13th-gen-core-i5-1355u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1502cv-13th-gen-core-i5-1355u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1502cv-13th-gen-core-i5-1355u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1503cva-ci5-1334u-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci5-1334u-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci5-1334u-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci5-1334u-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci5-1334u-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci5-1334u-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-expertbook-b1503cva-ci7-1355u-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci7-1355u-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci7-1355u-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci7-1355u-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci7-1355u-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b1503cva-ci7-1355u-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-expertbook-b3402fb-12th-gen-core-i7-16gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fb-12th-gen-core-i7-16gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fb-12th-gen-core-i7-16gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fb-12th-gen-core-i7-16gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fb-12th-gen-core-i7-16gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fb-12th-gen-core-i7-16gb-512gb/04-pedestal.png",
    ],
  },
  "asus-expertbook-b3402fba-ci5-1235u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fba-ci5-1235u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fba-ci5-1235u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fba-ci5-1235u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fba-ci5-1235u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fba-ci5-1235u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-expertbook-b3402fva-ci7-1355u-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fva-ci7-1355u-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fva-ci7-1355u-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fva-ci7-1355u-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fva-ci7-1355u-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-expertbook-b3402fva-ci7-1355u-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-rog-strix-g16-g615jmr-ci7-14650hx-16gb-1tb-ssd-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g16-g615jmr-ci7-14650hx-16gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g16-g615jmr-ci7-14650hx-16gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g16-g615jmr-ci7-14650hx-16gb-1tb-ssd-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g16-g615jmr-ci7-14650hx-16gb-1tb-ssd-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g16-g615jmr-ci7-14650hx-16gb-1tb-ssd-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "asus-rog-strix-g614j-13th-ci7-13650hx-32gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g614j-13th-ci7-13650hx-32gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g614j-13th-ci7-13650hx-32gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g614j-13th-ci7-13650hx-32gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g614j-13th-ci7-13650hx-32gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-strix-g614j-13th-ci7-13650hx-32gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "asus-rog-zephyrus-g14-ga403um-ryzen-9-270-16gb-1tb-ssd-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g14-ga403um-ryzen-9-270-16gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g14-ga403um-ryzen-9-270-16gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g14-ga403um-ryzen-9-270-16gb-1tb-ssd-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g14-ga403um-ryzen-9-270-16gb-1tb-ssd-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g14-ga403um-ryzen-9-270-16gb-1tb-ssd-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "asus-rog-zephyrus-g15-ga503qr-15-6-inches-ryzen-9-5900hs-octa-core-16gb-ram-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g15-ga503qr-15-6-inches-ryzen-9-5900hs-octa-core-16gb-ram-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g15-ga503qr-15-6-inches-ryzen-9-5900hs-octa-core-16gb-ram-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g15-ga503qr-15-6-inches-ryzen-9-5900hs-octa-core-16gb-ram-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g15-ga503qr-15-6-inches-ryzen-9-5900hs-octa-core-16gb-ram-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-rog-zephyrus-g15-ga503qr-15-6-inches-ryzen-9-5900hs-octa-core-16gb-ram-1tb-ssd/04-pedestal.png",
    ],
  },
  "asus-tuf-f16-fx608jmr-ci7-14650hx-32gb-1tb-ssd-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608jmr-ci7-14650hx-32gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608jmr-ci7-14650hx-32gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608jmr-ci7-14650hx-32gb-1tb-ssd-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608jmr-ci7-14650hx-32gb-1tb-ssd-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608jmr-ci7-14650hx-32gb-1tb-ssd-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "asus-tuf-f16-fx608lm-ultra-9-275hx-32gb-1tb-ssd-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608lm-ultra-9-275hx-32gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608lm-ultra-9-275hx-32gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608lm-ultra-9-275hx-32gb-1tb-ssd-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608lm-ultra-9-275hx-32gb-1tb-ssd-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-f16-fx608lm-ultra-9-275hx-32gb-1tb-ssd-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "asus-tuf-fx507vv-ci7-13620h-16gb-512gb-rtx-4060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507vv-ci7-13620h-16gb-512gb-rtx-4060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507vv-ci7-13620h-16gb-512gb-rtx-4060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507vv-ci7-13620h-16gb-512gb-rtx-4060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507vv-ci7-13620h-16gb-512gb-rtx-4060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507vv-ci7-13620h-16gb-512gb-rtx-4060-8gb/04-pedestal.png",
    ],
  },
  "asus-tuf-fx507zc4-hn096-12th-gen-core-i5-16gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn096-12th-gen-core-i5-16gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn096-12th-gen-core-i5-16gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn096-12th-gen-core-i5-16gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn096-12th-gen-core-i5-16gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn096-12th-gen-core-i5-16gb-512gb/04-pedestal.png",
    ],
  },
  "asus-tuf-fx507zc4-hn129-12th-gen-core-i5-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn129-12th-gen-core-i5-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn129-12th-gen-core-i5-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn129-12th-gen-core-i5-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn129-12th-gen-core-i5-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn129-12th-gen-core-i5-8gb-512gb/04-pedestal.png",
    ],
  },
  "asus-tuf-fx507zc4-hn153-12th-gen-core-i7-16gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn153-12th-gen-core-i7-16gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn153-12th-gen-core-i7-16gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn153-12th-gen-core-i7-16gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn153-12th-gen-core-i7-16gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zc4-hn153-12th-gen-core-i7-16gb-512gb/04-pedestal.png",
    ],
  },
  "asus-tuf-fx507zv4-lp349-12th-gen-core-i7-16gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zv4-lp349-12th-gen-core-i7-16gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zv4-lp349-12th-gen-core-i7-16gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zv4-lp349-12th-gen-core-i7-16gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zv4-lp349-12th-gen-core-i7-16gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-fx507zv4-lp349-12th-gen-core-i7-16gb-512gb/04-pedestal.png",
    ],
  },
  "asus-tuf-gaming-a14-fa-401wu-ryzen-ai-9-hx370-32gb-1tb-ssd-rtx-4050-6gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-a14-fa-401wu-ryzen-ai-9-hx370-32gb-1tb-ssd-rtx-4050-6gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-a14-fa-401wu-ryzen-ai-9-hx370-32gb-1tb-ssd-rtx-4050-6gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-a14-fa-401wu-ryzen-ai-9-hx370-32gb-1tb-ssd-rtx-4050-6gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-a14-fa-401wu-ryzen-ai-9-hx370-32gb-1tb-ssd-rtx-4050-6gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-a14-fa-401wu-ryzen-ai-9-hx370-32gb-1tb-ssd-rtx-4050-6gb/04-pedestal.png",
    ],
  },
  "asus-tuf-gaming-f15-fx507vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/04-pedestal.png",
    ],
  },
  "asus-tuf-gaming-f15-fx507vv-ci7-13620h-16gb-512gb-ssd-rtx-4060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vv-ci7-13620h-16gb-512gb-ssd-rtx-4060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vv-ci7-13620h-16gb-512gb-ssd-rtx-4060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vv-ci7-13620h-16gb-512gb-ssd-rtx-4060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vv-ci7-13620h-16gb-512gb-ssd-rtx-4060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f15-fx507vv-ci7-13620h-16gb-512gb-ssd-rtx-4060-8gb/04-pedestal.png",
    ],
  },
  "asus-tuf-gaming-f17-fx707vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f17-fx707vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f17-fx707vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f17-fx707vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f17-fx707vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-tuf-gaming-f17-fx707vu-ci7-13620h-16gb-512gb-ssd-rtx-4050-6gb/04-pedestal.png",
    ],
  },
  "asus-vivobook-15-x1504va-ci5-1335u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-15-x1504va-ci5-1335u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-15-x1504va-ci5-1335u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-15-x1504va-ci5-1335u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-15-x1504va-ci5-1335u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-15-x1504va-ci5-1335u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-vivobook-k513eq-15-6-inches-11th-gen-core-i5-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-k513eq-15-6-inches-11th-gen-core-i5-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-k513eq-15-6-inches-11th-gen-core-i5-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-k513eq-15-6-inches-11th-gen-core-i5-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-k513eq-15-6-inches-11th-gen-core-i5-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-vivobook-k513eq-15-6-inches-11th-gen-core-i5-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "asus-x415-14-inches-11th-gen-core-i3-4gb-ram-128gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-x415-14-inches-11th-gen-core-i3-4gb-ram-128gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-x415-14-inches-11th-gen-core-i3-4gb-ram-128gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-x415-14-inches-11th-gen-core-i3-4gb-ram-128gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-x415-14-inches-11th-gen-core-i3-4gb-ram-128gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-x415-14-inches-11th-gen-core-i3-4gb-ram-128gb-ssd/04-pedestal.png",
    ],
  },
  "asus-zenbook-14-q415ma-core-ultra-5-125h": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q415ma-core-ultra-5-125h/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q415ma-core-ultra-5-125h/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q415ma-core-ultra-5-125h/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q415ma-core-ultra-5-125h/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q415ma-core-ultra-5-125h/04-pedestal.png",
    ],
  },
  "asus-zenbook-14-q425ma-core-ultra-7-155h": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q425ma-core-ultra-7-155h/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q425ma-core-ultra-7-155h/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q425ma-core-ultra-7-155h/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q425ma-core-ultra-7-155h/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-q425ma-core-ultra-7-155h/04-pedestal.png",
    ],
  },
  "asus-zenbook-14-ux3405c-intel-core-ultra-9-285h-32gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405c-intel-core-ultra-9-285h-32gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405c-intel-core-ultra-9-285h-32gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405c-intel-core-ultra-9-285h-32gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405c-intel-core-ultra-9-285h-32gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405c-intel-core-ultra-9-285h-32gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "asus-zenbook-14-ux3405ca-intel-core-ultra-7-255h-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405ca-intel-core-ultra-7-255h-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405ca-intel-core-ultra-7-255h-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405ca-intel-core-ultra-7-255h-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405ca-intel-core-ultra-7-255h-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/asus/asus-zenbook-14-ux3405ca-intel-core-ultra-7-255h-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-15-dc15250-ci5-1334u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-ci5-1334u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-ci5-1334u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-ci5-1334u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-ci5-1334u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-ci5-1334u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-15-dc15250-core-3-100u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-core-3-100u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-core-3-100u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-core-3-100u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-core-3-100u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-15-dc15250-core-3-100u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-alienware-16x-aurora-ac16251-ultra-9-275hx-16gb-1tb-ssd-rtx-5070-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-16x-aurora-ac16251-ultra-9-275hx-16gb-1tb-ssd-rtx-5070-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-16x-aurora-ac16251-ultra-9-275hx-16gb-1tb-ssd-rtx-5070-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-16x-aurora-ac16251-ultra-9-275hx-16gb-1tb-ssd-rtx-5070-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-16x-aurora-ac16251-ultra-9-275hx-16gb-1tb-ssd-rtx-5070-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-16x-aurora-ac16251-ultra-9-275hx-16gb-1tb-ssd-rtx-5070-8gb/04-pedestal.png",
    ],
  },
  "dell-alienware-aurora-16-core-7-240h-16gb-512gb-ssd-rtx-5050-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-aurora-16-core-7-240h-16gb-512gb-ssd-rtx-5050-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-aurora-16-core-7-240h-16gb-512gb-ssd-rtx-5050-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-aurora-16-core-7-240h-16gb-512gb-ssd-rtx-5050-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-aurora-16-core-7-240h-16gb-512gb-ssd-rtx-5050-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-alienware-aurora-16-core-7-240h-16gb-512gb-ssd-rtx-5050-8gb/04-pedestal.png",
    ],
  },
  "dell-inspiron-16-5640-intel-core-7-150u-16gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-16-5640-intel-core-7-150u-16gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-16-5640-intel-core-7-150u-16gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-16-5640-intel-core-7-150u-16gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-16-5640-intel-core-7-150u-16gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-16-5640-intel-core-7-150u-16gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "dell-inspiron-3501-15-6-inches-11th-gen-core-i5-dos-8gb-1tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3501-15-6-inches-11th-gen-core-i5-dos-8gb-1tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3501-15-6-inches-11th-gen-core-i5-dos-8gb-1tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3501-15-6-inches-11th-gen-core-i5-dos-8gb-1tb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3501-15-6-inches-11th-gen-core-i5-dos-8gb-1tb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3501-15-6-inches-11th-gen-core-i5-dos-8gb-1tb/04-pedestal.png",
    ],
  },
  "dell-inspiron-3515-15-6-inches-amd-ryzen-5-3450u-8gb-256gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3515-15-6-inches-amd-ryzen-5-3450u-8gb-256gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3515-15-6-inches-amd-ryzen-5-3450u-8gb-256gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3515-15-6-inches-amd-ryzen-5-3450u-8gb-256gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3515-15-6-inches-amd-ryzen-5-3450u-8gb-256gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-3515-15-6-inches-amd-ryzen-5-3450u-8gb-256gb/04-pedestal.png",
    ],
  },
  "dell-inspiron-5510-15-6-inches-11th-gen-core-i5-11300h-8gb-256gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-5510-15-6-inches-11th-gen-core-i5-11300h-8gb-256gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-5510-15-6-inches-11th-gen-core-i5-11300h-8gb-256gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-5510-15-6-inches-11th-gen-core-i5-11300h-8gb-256gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-5510-15-6-inches-11th-gen-core-i5-11300h-8gb-256gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-inspiron-5510-15-6-inches-11th-gen-core-i5-11300h-8gb-256gb/04-pedestal.png",
    ],
  },
  "dell-laptop-inspiron-5515-15-6-inches-amd-ryzen-7-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-laptop-inspiron-5515-15-6-inches-amd-ryzen-7-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-laptop-inspiron-5515-15-6-inches-amd-ryzen-7-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-laptop-inspiron-5515-15-6-inches-amd-ryzen-7-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-laptop-inspiron-5515-15-6-inches-amd-ryzen-7-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-laptop-inspiron-5515-15-6-inches-amd-ryzen-7-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-latitude-15-3540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-3540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-3540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-3540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-3540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-3540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/04-pedestal.png",
    ],
  },
  "dell-latitude-15-5540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-5540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-5540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-5540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-5540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-15-5540-15-6-inches-13th-gen-core-i7-dos-8gb-512gb/04-pedestal.png",
    ],
  },
  "dell-latitude-3540-ci5-1335u-8gb-256gb-ssd-15-6-fhd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3540-ci5-1335u-8gb-256gb-ssd-15-6-fhd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3540-ci5-1335u-8gb-256gb-ssd-15-6-fhd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3540-ci5-1335u-8gb-256gb-ssd-15-6-fhd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3540-ci5-1335u-8gb-256gb-ssd-15-6-fhd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3540-ci5-1335u-8gb-256gb-ssd-15-6-fhd/04-pedestal.png",
    ],
  },
  "dell-latitude-3550-core-ultra-5-125u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-core-ultra-5-125u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-core-ultra-5-125u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-core-ultra-5-125u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-core-ultra-5-125u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-core-ultra-5-125u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-latitude-3550-raptor-lake-13th-gen-core-i7-1355u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-raptor-lake-13th-gen-core-i7-1355u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-raptor-lake-13th-gen-core-i7-1355u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-raptor-lake-13th-gen-core-i7-1355u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-raptor-lake-13th-gen-core-i7-1355u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-3550-raptor-lake-13th-gen-core-i7-1355u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-latitude-5440-13th-gen-core-i7-1355u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5440-13th-gen-core-i7-1355u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5440-13th-gen-core-i7-1355u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5440-13th-gen-core-i7-1355u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5440-13th-gen-core-i7-1355u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5440-13th-gen-core-i7-1355u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-latitude-5450-14th-gen-core-ultra-7-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5450-14th-gen-core-ultra-7-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5450-14th-gen-core-ultra-7-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5450-14th-gen-core-ultra-7-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5450-14th-gen-core-ultra-7-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-latitude-5450-14th-gen-core-ultra-7-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-lattitude-5550-14th-gen-core-ultra-5-125u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-5-125u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-5-125u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-5-125u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-5-125u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-5-125u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-lattitude-5550-14th-gen-core-ultra-7-155u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-7-155u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-7-155u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-7-155u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-7-155u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-lattitude-5550-14th-gen-core-ultra-7-155u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-pro-14-pc14250-core-ultra-7-255u-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-core-ultra-7-255u-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-core-ultra-7-255u-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-core-ultra-7-255u-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-core-ultra-7-255u-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-core-ultra-7-255u-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-pro-14-pc14250-intel-core-ultra-5-235v-14-inches-16gb-ram-512-gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-5-235v-14-inches-16gb-ram-512-gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-5-235v-14-inches-16gb-ram-512-gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-5-235v-14-inches-16gb-ram-512-gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-5-235v-14-inches-16gb-ram-512-gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-5-235v-14-inches-16gb-ram-512-gb-ssd/04-pedestal.png",
    ],
  },
  "dell-pro-14-pc14250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-14-pc14250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/04-pedestal.png",
    ],
  },
  "dell-pro-15-essential-pv15250-core-i5-13th-gen-1334u-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i5-13th-gen-1334u-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i5-13th-gen-1334u-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i5-13th-gen-1334u-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i5-13th-gen-1334u-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i5-13th-gen-1334u-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-pro-15-essential-pv15250-core-i7-1355u-16gb-512gb-m-2-pcie-nvme-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i7-1355u-16gb-512gb-m-2-pcie-nvme-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i7-1355u-16gb-512gb-m-2-pcie-nvme-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i7-1355u-16gb-512gb-m-2-pcie-nvme-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i7-1355u-16gb-512gb-m-2-pcie-nvme-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-15-essential-pv15250-core-i7-1355u-16gb-512gb-m-2-pcie-nvme-ssd/04-pedestal.png",
    ],
  },
  "dell-pro-16-pc16250-core-ultra-5-225u-8gb-512-gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-5-225u-8gb-512-gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-5-225u-8gb-512-gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-5-225u-8gb-512-gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-5-225u-8gb-512-gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-5-225u-8gb-512-gb-ssd/04-pedestal.png",
    ],
  },
  "dell-pro-16-pc16250-core-ultra-7-255u-16-gb-512-gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-7-255u-16-gb-512-gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-7-255u-16-gb-512-gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-7-255u-16-gb-512-gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-7-255u-16-gb-512-gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-core-ultra-7-255u-16-gb-512-gb-ssd/04-pedestal.png",
    ],
  },
  "dell-pro-16-pc16250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-pro-16-pc16250-intel-core-ultra-7-265u-32gb-ram-1tb-ssd/04-pedestal.png",
    ],
  },
  "dell-vostro-15-3520-laptop-12th-gen-core-i3": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i3/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i3/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i3/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i3/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i3/04-pedestal.png",
    ],
  },
  "dell-vostro-15-3520-laptop-12th-gen-core-i5": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i5/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i5/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i5/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i5/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3520-laptop-12th-gen-core-i5/04-pedestal.png",
    ],
  },
  "dell-vostro-15-3530-laptop-core-i7-1355u-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3530-laptop-core-i7-1355u-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3530-laptop-core-i7-1355u-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3530-laptop-core-i7-1355u-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3530-laptop-core-i7-1355u-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-15-3530-laptop-core-i7-1355u-8gb-512gb/04-pedestal.png",
    ],
  },
  "dell-vostro-3510-11th-gen-15-6-inches-core-i3-dos-4gb-256gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i3-dos-4gb-256gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i3-dos-4gb-256gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i3-dos-4gb-256gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i3-dos-4gb-256gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i3-dos-4gb-256gb/04-pedestal.png",
    ],
  },
  "dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-4gb-256gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-4gb-256gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-4gb-256gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-4gb-256gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-4gb-256gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-4gb-256gb/04-pedestal.png",
    ],
  },
  "dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3510-11th-gen-15-6-inches-core-i5-dos-8gb-512gb/04-pedestal.png",
    ],
  },
  "dell-vostro-3520-15-6-12th-gen-core-i7-dos-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3520-15-6-12th-gen-core-i7-dos-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3520-15-6-12th-gen-core-i7-dos-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3520-15-6-12th-gen-core-i7-dos-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3520-15-6-12th-gen-core-i7-dos-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3520-15-6-12th-gen-core-i7-dos-8gb-512gb/04-pedestal.png",
    ],
  },
  "dell-vostro-3530-ci3-1305u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3530-ci3-1305u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3530-ci3-1305u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3530-ci3-1305u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3530-ci3-1305u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-vostro-3530-ci3-1305u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "dell-xps-13-9345-snapdragon-x-elite-x1e-80-100-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-xps-13-9345-snapdragon-x-elite-x1e-80-100-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-xps-13-9345-snapdragon-x-elite-x1e-80-100-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-xps-13-9345-snapdragon-x-elite-x1e-80-100-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-xps-13-9345-snapdragon-x-elite-x1e-80-100-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/dell/dell-xps-13-9345-snapdragon-x-elite-x1e-80-100-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-15-fd1377tu-ultra-7-155h-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd1377tu-ultra-7-155h-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd1377tu-ultra-7-155h-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd1377tu-ultra-7-155h-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd1377tu-ultra-7-155h-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd1377tu-ultra-7-155h-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-15-fd2100tu-ai-laptop-intel-core-ultra-5-225u-processor-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd2100tu-ai-laptop-intel-core-ultra-5-225u-processor-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd2100tu-ai-laptop-intel-core-ultra-5-225u-processor-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd2100tu-ai-laptop-intel-core-ultra-5-225u-processor-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd2100tu-ai-laptop-intel-core-ultra-5-225u-processor-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-15-fd2100tu-ai-laptop-intel-core-ultra-5-225u-processor-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-elitebook-640-g11-14-ultra-7-155u-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-14-ultra-7-155u-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-14-ultra-7-155u-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-14-ultra-7-155u-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-14-ultra-7-155u-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-14-ultra-7-155u-8gb-512gb/04-pedestal.png",
    ],
  },
  "hp-elitebook-640-g11-intel-core-ultra-5-125h-14-inches-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-intel-core-ultra-5-125h-14-inches-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-intel-core-ultra-5-125h-14-inches-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-intel-core-ultra-5-125h-14-inches-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-intel-core-ultra-5-125h-14-inches-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-intel-core-ultra-5-125h-14-inches-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-elitebook-640-g11-ultra-5-125u-8gb-ram-512-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-ultra-5-125u-8gb-ram-512-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-ultra-5-125u-8gb-ram-512-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-ultra-5-125u-8gb-ram-512-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-ultra-5-125u-8gb-ram-512-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-640-g11-ultra-5-125u-8gb-ram-512-ssd/04-pedestal.png",
    ],
  },
  "hp-elitebook-650-g10-13th-gen-core-i5-1335u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-650-g10-13th-gen-core-i5-1335u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-650-g10-13th-gen-core-i5-1335u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-650-g10-13th-gen-core-i5-1335u/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-650-g10-13th-gen-core-i5-1335u/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-650-g10-13th-gen-core-i5-1335u/04-pedestal.png",
    ],
  },
  "hp-elitebook-660-g11-ultra-5-125u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-660-g11-ultra-5-125u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-660-g11-ultra-5-125u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-660-g11-ultra-5-125u/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-660-g11-ultra-5-125u/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-elitebook-660-g11-ultra-5-125u/04-pedestal.png",
    ],
  },
  "hp-envy-16-h1010tx-gen-13th-core-i7": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-envy-16-h1010tx-gen-13th-core-i7/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-envy-16-h1010tx-gen-13th-core-i7/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-envy-16-h1010tx-gen-13th-core-i7/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-envy-16-h1010tx-gen-13th-core-i7/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-envy-16-h1010tx-gen-13th-core-i7/04-pedestal.png",
    ],
  },
  "hp-laptop-ai-15-fd2098tu-intel-core-ultra-7-255u-16gb-ddr5-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-laptop-ai-15-fd2098tu-intel-core-ultra-7-255u-16gb-ddr5-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-laptop-ai-15-fd2098tu-intel-core-ultra-7-255u-16gb-ddr5-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-laptop-ai-15-fd2098tu-intel-core-ultra-7-255u-16gb-ddr5-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-laptop-ai-15-fd2098tu-intel-core-ultra-7-255u-16gb-ddr5-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-laptop-ai-15-fd2098tu-intel-core-ultra-7-255u-16gb-ddr5-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-notebook-15-fc0843au-15-6-inches-amd-ryzen-5-7530u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-notebook-15-fc0843au-15-6-inches-amd-ryzen-5-7530u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-notebook-15-fc0843au-15-6-inches-amd-ryzen-5-7530u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-notebook-15-fc0843au-15-6-inches-amd-ryzen-5-7530u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-notebook-15-fc0843au-15-6-inches-amd-ryzen-5-7530u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-notebook-15-fc0843au-15-6-inches-amd-ryzen-5-7530u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-omen-16-ae0073cl-ci7-14650hx-32gb-1tb-rtx-4060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ae0073cl-ci7-14650hx-32gb-1tb-rtx-4060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ae0073cl-ci7-14650hx-32gb-1tb-rtx-4060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ae0073cl-ci7-14650hx-32gb-1tb-rtx-4060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ae0073cl-ci7-14650hx-32gb-1tb-rtx-4060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ae0073cl-ci7-14650hx-32gb-1tb-rtx-4060-8gb/04-pedestal.png",
    ],
  },
  "hp-omen-16-am0073dx-core-ultra-7-255h-rtx-5060-8-gb-16gb-1tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am0073dx-core-ultra-7-255h-rtx-5060-8-gb-16gb-1tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am0073dx-core-ultra-7-255h-rtx-5060-8-gb-16gb-1tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am0073dx-core-ultra-7-255h-rtx-5060-8-gb-16gb-1tb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am0073dx-core-ultra-7-255h-rtx-5060-8-gb-16gb-1tb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am0073dx-core-ultra-7-255h-rtx-5060-8-gb-16gb-1tb/04-pedestal.png",
    ],
  },
  "hp-omen-16-am2013dx-core-ultra-7-356h-16gb-1tb-ssd-rtx-5060-8gb-gaming-laptop": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am2013dx-core-ultra-7-356h-16gb-1tb-ssd-rtx-5060-8gb-gaming-laptop/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am2013dx-core-ultra-7-356h-16gb-1tb-ssd-rtx-5060-8gb-gaming-laptop/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am2013dx-core-ultra-7-356h-16gb-1tb-ssd-rtx-5060-8gb-gaming-laptop/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am2013dx-core-ultra-7-356h-16gb-1tb-ssd-rtx-5060-8gb-gaming-laptop/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-am2013dx-core-ultra-7-356h-16gb-1tb-ssd-rtx-5060-8gb-gaming-laptop/04-pedestal.png",
    ],
  },
  "hp-omen-16-ap0167ax-r9-8940hx-16gb-512gb-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ap0167ax-r9-8940hx-16gb-512gb-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ap0167ax-r9-8940hx-16gb-512gb-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ap0167ax-r9-8940hx-16gb-512gb-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ap0167ax-r9-8940hx-16gb-512gb-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-16-ap0167ax-r9-8940hx-16gb-512gb-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "hp-omen-slim-16-an0008tx-ultra-9-285h-16gb-ram-1tb-ssd-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-slim-16-an0008tx-ultra-9-285h-16gb-ram-1tb-ssd-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-slim-16-an0008tx-ultra-9-285h-16gb-ram-1tb-ssd-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-slim-16-an0008tx-ultra-9-285h-16gb-ram-1tb-ssd-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-slim-16-an0008tx-ultra-9-285h-16gb-ram-1tb-ssd-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omen-slim-16-an0008tx-ultra-9-285h-16gb-ram-1tb-ssd-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "hp-omnibook-14-fm0013dx-core-ultra-5-226v-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-14-fm0013dx-core-ultra-5-226v-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-14-fm0013dx-core-ultra-5-226v-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-14-fm0013dx-core-ultra-5-226v-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-14-fm0013dx-core-ultra-5-226v-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-14-fm0013dx-core-ultra-5-226v-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-omnibook-5-16-af1072tu-intel-core-ultra-7-255u-processor-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1072tu-intel-core-ultra-7-255u-processor-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1072tu-intel-core-ultra-7-255u-processor-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1072tu-intel-core-ultra-7-255u-processor-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1072tu-intel-core-ultra-7-255u-processor-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1072tu-intel-core-ultra-7-255u-processor-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-omnibook-5-16-af1073tu-arrow-lake-core-ultra-5-225u-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1073tu-arrow-lake-core-ultra-5-225u-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1073tu-arrow-lake-core-ultra-5-225u-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1073tu-arrow-lake-core-ultra-5-225u-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1073tu-arrow-lake-core-ultra-5-225u-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-5-16-af1073tu-arrow-lake-core-ultra-5-225u-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-omnibook-ultra-flip-14-fh0030ca-core-ultra-7-256v-16gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0030ca-core-ultra-7-256v-16gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0030ca-core-ultra-7-256v-16gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0030ca-core-ultra-7-256v-16gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0030ca-core-ultra-7-256v-16gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0030ca-core-ultra-7-256v-16gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "hp-omnibook-ultra-flip-14-fh0033dx-ultra-9-288v-32gb-2tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0033dx-ultra-9-288v-32gb-2tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0033dx-ultra-9-288v-32gb-2tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0033dx-ultra-9-288v-32gb-2tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0033dx-ultra-9-288v-32gb-2tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-ultra-flip-14-fh0033dx-ultra-9-288v-32gb-2tb-ssd/04-pedestal.png",
    ],
  },
  "hp-omnibook-x-flip-14-fm0097tu-intel-core-ultra-5-226v-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-14-fm0097tu-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-14-fm0097tu-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-14-fm0097tu-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-14-fm0097tu-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-14-fm0097tu-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-omnibook-x-flip-16-as0023dx-core-ultra-7-256v-16gb-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-16-as0023dx-core-ultra-7-256v-16gb-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-16-as0023dx-core-ultra-7-256v-16gb-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-16-as0023dx-core-ultra-7-256v-16gb-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-16-as0023dx-core-ultra-7-256v-16gb-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-omnibook-x-flip-16-as0023dx-core-ultra-7-256v-16gb-1tb-ssd/04-pedestal.png",
    ],
  },
  "hp-probook-4-g1ir-14-c69d9at-core-7-150u-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-14-c69d9at-core-7-150u-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-14-c69d9at-core-7-150u-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-14-c69d9at-core-7-150u-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-14-c69d9at-core-7-150u-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-14-c69d9at-core-7-150u-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-probook-4-g1ir-16-c69dbat-core-7-150u-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-c69dbat-core-7-150u-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-c69dbat-core-7-150u-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-c69dbat-core-7-150u-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-c69dbat-core-7-150u-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-c69dbat-core-7-150u-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-probook-4-g1ir-16-core-5-120u-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-core-5-120u-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-core-5-120u-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-core-5-120u-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-core-5-120u-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-core-5-120u-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-probook-4-g1ir-16-ultra-5-225h-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-ultra-5-225h-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-ultra-5-225h-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-ultra-5-225h-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-ultra-5-225h-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-4-g1ir-16-ultra-5-225h-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "hp-probook-440-g10-13th-gen-core-i5-1335u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i5-1335u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i5-1335u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i5-1335u/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i5-1335u/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i5-1335u/04-pedestal.png",
    ],
  },
  "hp-probook-440-g10-13th-gen-core-i7-16-gb-ram-512-gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i7-16-gb-ram-512-gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i7-16-gb-ram-512-gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i7-16-gb-ram-512-gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i7-16-gb-ram-512-gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g10-13th-gen-core-i7-16-gb-ram-512-gb-ssd/04-pedestal.png",
    ],
  },
  "hp-probook-440-g11-ultra-5-125u-14-inches-8gb-ram-512-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-5-125u-14-inches-8gb-ram-512-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-5-125u-14-inches-8gb-ram-512-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-5-125u-14-inches-8gb-ram-512-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-5-125u-14-inches-8gb-ram-512-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-5-125u-14-inches-8gb-ram-512-ssd/04-pedestal.png",
    ],
  },
  "hp-probook-440-g11-ultra-7-155u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-7-155u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-7-155u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-7-155u/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-7-155u/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-440-g11-ultra-7-155u/04-pedestal.png",
    ],
  },
  "hp-probook-460-g11-intel-core-ultra-5-125u-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-intel-core-ultra-5-125u-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-intel-core-ultra-5-125u-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-intel-core-ultra-5-125u-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-intel-core-ultra-5-125u-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-intel-core-ultra-5-125u-8gb-512gb/04-pedestal.png",
    ],
  },
  "hp-probook-460-g11-notebook-pc-intel-core-ultra-7-processor-155u-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-notebook-pc-intel-core-ultra-7-processor-155u-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-notebook-pc-intel-core-ultra-7-processor-155u-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-notebook-pc-intel-core-ultra-7-processor-155u-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-notebook-pc-intel-core-ultra-7-processor-155u-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-notebook-pc-intel-core-ultra-7-processor-155u-8gb-512gb/04-pedestal.png",
    ],
  },
  "hp-probook-460-g11-ultra-7-155u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-ultra-7-155u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-ultra-7-155u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-ultra-7-155u/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-ultra-7-155u/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-probook-460-g11-ultra-7-155u/04-pedestal.png",
    ],
  },
  "hp-spectre-14-eu0000-ultra-7-32gb-2tb-ssd-oled-plus-hp-pen": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-spectre-14-eu0000-ultra-7-32gb-2tb-ssd-oled-plus-hp-pen/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-spectre-14-eu0000-ultra-7-32gb-2tb-ssd-oled-plus-hp-pen/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-spectre-14-eu0000-ultra-7-32gb-2tb-ssd-oled-plus-hp-pen/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-spectre-14-eu0000-ultra-7-32gb-2tb-ssd-oled-plus-hp-pen/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-spectre-14-eu0000-ultra-7-32gb-2tb-ssd-oled-plus-hp-pen/04-pedestal.png",
    ],
  },
  "hp-victus-15-fa2013dx-ci5-13420h-8gb-512gb-ssd-rtx-3050-6gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2013dx-ci5-13420h-8gb-512gb-ssd-rtx-3050-6gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2013dx-ci5-13420h-8gb-512gb-ssd-rtx-3050-6gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2013dx-ci5-13420h-8gb-512gb-ssd-rtx-3050-6gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2013dx-ci5-13420h-8gb-512gb-ssd-rtx-3050-6gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2013dx-ci5-13420h-8gb-512gb-ssd-rtx-3050-6gb/04-pedestal.png",
    ],
  },
  "hp-victus-15-fa2104tx-ci7-13th-gen-13620h-16gb-512gb-ssd-rtx-4050-6gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2104tx-ci7-13th-gen-13620h-16gb-512gb-ssd-rtx-4050-6gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2104tx-ci7-13th-gen-13620h-16gb-512gb-ssd-rtx-4050-6gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2104tx-ci7-13th-gen-13620h-16gb-512gb-ssd-rtx-4050-6gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2104tx-ci7-13th-gen-13620h-16gb-512gb-ssd-rtx-4050-6gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2104tx-ci7-13th-gen-13620h-16gb-512gb-ssd-rtx-4050-6gb/04-pedestal.png",
    ],
  },
  "hp-victus-15-fa2391tx-core-i7-13620h-16gb-ram-512-gb-ssd-rtx-5050-8-gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2391tx-core-i7-13620h-16gb-ram-512-gb-ssd-rtx-5050-8-gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2391tx-core-i7-13620h-16gb-ram-512-gb-ssd-rtx-5050-8-gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2391tx-core-i7-13620h-16gb-ram-512-gb-ssd-rtx-5050-8-gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2391tx-core-i7-13620h-16gb-ram-512-gb-ssd-rtx-5050-8-gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2391tx-core-i7-13620h-16gb-ram-512-gb-ssd-rtx-5050-8-gb/04-pedestal.png",
    ],
  },
  "hp-victus-15-fa2392tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-4050-6-gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2392tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-4050-6-gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2392tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-4050-6-gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2392tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-4050-6-gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2392tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-4050-6-gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2392tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-4050-6-gb/04-pedestal.png",
    ],
  },
  "hp-victus-15-fa2394tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-3050-6gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2394tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-3050-6gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2394tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-3050-6gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2394tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-3050-6gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2394tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-3050-6gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2394tx-ci7-13th-gen-13620h-16gb-ram-512gb-ssd-rtx-3050-6gb/04-pedestal.png",
    ],
  },
  "hp-victus-15-fa2787nr-core-i7-13620h-gaming-laptop-16gb-512gb-ssd-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2787nr-core-i7-13620h-gaming-laptop-16gb-512gb-ssd-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2787nr-core-i7-13620h-gaming-laptop-16gb-512gb-ssd-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2787nr-core-i7-13620h-gaming-laptop-16gb-512gb-ssd-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2787nr-core-i7-13620h-gaming-laptop-16gb-512gb-ssd-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fa2787nr-core-i7-13620h-gaming-laptop-16gb-512gb-ssd-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "hp-victus-15-fb3093dx-r7-7445hs-16gb-512gb-rtx-4050-6gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fb3093dx-r7-7445hs-16gb-512gb-rtx-4050-6gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fb3093dx-r7-7445hs-16gb-512gb-rtx-4050-6gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fb3093dx-r7-7445hs-16gb-512gb-rtx-4050-6gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fb3093dx-r7-7445hs-16gb-512gb-rtx-4050-6gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/hp-victus-15-fb3093dx-r7-7445hs-16gb-512gb-rtx-4050-6gb/04-pedestal.png",
    ],
  },
  "infinix-gt-book-core-i9-13900h-32gb-1tb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gt-book-core-i9-13900h-32gb-1tb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gt-book-core-i9-13900h-32gb-1tb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gt-book-core-i9-13900h-32gb-1tb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gt-book-core-i9-13900h-32gb-1tb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gt-book-core-i9-13900h-32gb-1tb/04-pedestal.png",
    ],
  },
  "infinix-gtbook-13th-generation-core-i9-13900h-1tb-32gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gtbook-13th-generation-core-i9-13900h-1tb-32gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gtbook-13th-generation-core-i9-13900h-1tb-32gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gtbook-13th-generation-core-i9-13900h-1tb-32gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gtbook-13th-generation-core-i9-13900h-1tb-32gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-gtbook-13th-generation-core-i9-13900h-1tb-32gb/04-pedestal.png",
    ],
  },
  "infinix-inbook-air-xl442-core-i3-1215u-8gb-256gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-air-xl442-core-i3-1215u-8gb-256gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-air-xl442-core-i3-1215u-8gb-256gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-air-xl442-core-i3-1215u-8gb-256gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-air-xl442-core-i3-1215u-8gb-256gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-air-xl442-core-i3-1215u-8gb-256gb/04-pedestal.png",
    ],
  },
  "infinix-inbook-x1-14-inches-core-i3-8gb-ram-256gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i3-8gb-ram-256gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i3-8gb-ram-256gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i3-8gb-ram-256gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i3-8gb-ram-256gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i3-8gb-ram-256gb-ssd/04-pedestal.png",
    ],
  },
  "infinix-inbook-x1-14-inches-core-i5-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i5-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i5-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i5-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i5-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-14-inches-core-i5-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "infinix-inbook-x1-pro-14-inches-core-i7-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-pro-14-inches-core-i7-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-pro-14-inches-core-i7-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-pro-14-inches-core-i7-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-pro-14-inches-core-i7-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x1-pro-14-inches-core-i7-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "infinix-inbook-x2-1035g1-14-inches-core-i5-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1035g1-14-inches-core-i5-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1035g1-14-inches-core-i5-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1035g1-14-inches-core-i5-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1035g1-14-inches-core-i5-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1035g1-14-inches-core-i5-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "infinix-inbook-x2-1065g7-14-inches-core-i7-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1065g7-14-inches-core-i7-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1065g7-14-inches-core-i7-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1065g7-14-inches-core-i7-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1065g7-14-inches-core-i7-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-x2-1065g7-14-inches-core-i7-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "infinix-inbook-y1-plus-laptop-core-i3-8gb-256gb-ssd-international": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y1-plus-laptop-core-i3-8gb-256gb-ssd-international/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y1-plus-laptop-core-i3-8gb-256gb-ssd-international/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y1-plus-laptop-core-i3-8gb-256gb-ssd-international/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y1-plus-laptop-core-i3-8gb-256gb-ssd-international/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y1-plus-laptop-core-i3-8gb-256gb-ssd-international/04-pedestal.png",
    ],
  },
  "infinix-inbook-y3h-plus-yl513h-core-i5-12450h-16gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y3h-plus-yl513h-core-i5-12450h-16gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y3h-plus-yl513h-core-i5-12450h-16gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y3h-plus-yl513h-core-i5-12450h-16gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y3h-plus-yl513h-core-i5-12450h-16gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-inbook-y3h-plus-yl513h-core-i5-12450h-16gb-512gb/04-pedestal.png",
    ],
  },
  "infinix-xbook-14-neo-intel-core-3-304-8gb-ram-256gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/acer/infinix-xbook-14-neo-intel-core-3-304-8gb-ram-256gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/infinix-xbook-14-neo-intel-core-3-304-8gb-ram-256gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/infinix-xbook-14-neo-intel-core-3-304-8gb-ram-256gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/infinix-xbook-14-neo-intel-core-3-304-8gb-ram-256gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/acer/infinix-xbook-14-neo-intel-core-3-304-8gb-ram-256gb-ssd/04-pedestal.png",
    ],
  },
  "infinix-zerobook-zl-12-core-i7-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-zerobook-zl-12-core-i7-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-zerobook-zl-12-core-i7-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-zerobook-zl-12-core-i7-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-zerobook-zl-12-core-i7-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/infinix/infinix-zerobook-zl-12-core-i7-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-legion-pro-5-ci7-14650hx-16gb-1tb-rtx-4060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci7-14650hx-16gb-1tb-rtx-4060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci7-14650hx-16gb-1tb-rtx-4060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci7-14650hx-16gb-1tb-rtx-4060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci7-14650hx-16gb-1tb-rtx-4060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci7-14650hx-16gb-1tb-rtx-4060-8gb/04-pedestal.png",
    ],
  },
  "lenovo-legion-pro-5-ci9-14900hx-32gb-1tb-ssd-rtx-4070-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci9-14900hx-32gb-1tb-ssd-rtx-4070-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci9-14900hx-32gb-1tb-ssd-rtx-4070-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci9-14900hx-32gb-1tb-ssd-rtx-4070-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci9-14900hx-32gb-1tb-ssd-rtx-4070-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ci9-14900hx-32gb-1tb-ssd-rtx-4070-8gb/04-pedestal.png",
    ],
  },
  "lenovo-legion-pro-5-ultra-7-255hx-32gb-1tb-ssd-rtx-5060-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-7-255hx-32gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-7-255hx-32gb-1tb-ssd-rtx-5060-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-7-255hx-32gb-1tb-ssd-rtx-5060-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-7-255hx-32gb-1tb-ssd-rtx-5060-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-7-255hx-32gb-1tb-ssd-rtx-5060-8gb/04-pedestal.png",
    ],
  },
  "lenovo-legion-pro-5-ultra-9-275hx-32gb-1tb-ssd-rtx-5070-8gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-9-275hx-32gb-1tb-ssd-rtx-5070-8gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-9-275hx-32gb-1tb-ssd-rtx-5070-8gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-9-275hx-32gb-1tb-ssd-rtx-5070-8gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-9-275hx-32gb-1tb-ssd-rtx-5070-8gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-5-ultra-9-275hx-32gb-1tb-ssd-rtx-5070-8gb/04-pedestal.png",
    ],
  },
  "lenovo-legion-pro-7-ultra-9-275hx-32gb-2tb-ssd-rtx-5070ti-12gb-240hz": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-32gb-2tb-ssd-rtx-5070ti-12gb-240hz/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-32gb-2tb-ssd-rtx-5070ti-12gb-240hz/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-32gb-2tb-ssd-rtx-5070ti-12gb-240hz/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-32gb-2tb-ssd-rtx-5070ti-12gb-240hz/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-32gb-2tb-ssd-rtx-5070ti-12gb-240hz/04-pedestal.png",
    ],
  },
  "lenovo-legion-pro-7-ultra-9-275hx-64gb-2tb-ssd-rtx-5080-16gb-240hz": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-64gb-2tb-ssd-rtx-5080-16gb-240hz/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-64gb-2tb-ssd-rtx-5080-16gb-240hz/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-64gb-2tb-ssd-rtx-5080-16gb-240hz/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-64gb-2tb-ssd-rtx-5080-16gb-240hz/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-legion-pro-7-ultra-9-275hx-64gb-2tb-ssd-rtx-5080-16gb-240hz/04-pedestal.png",
    ],
  },
  "lenovo-loq-15-13th-core-i7-13650hx-24gb-512gb-dos": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-13th-core-i7-13650hx-24gb-512gb-dos/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-13th-core-i7-13650hx-24gb-512gb-dos/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-13th-core-i7-13650hx-24gb-512gb-dos/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-13th-core-i7-13650hx-24gb-512gb-dos/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-13th-core-i7-13650hx-24gb-512gb-dos/04-pedestal.png",
    ],
  },
  "lenovo-loq-15-ci7-14650hx": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-ci7-14650hx/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-ci7-14650hx/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-ci7-14650hx/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-ci7-14650hx/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-loq-15-ci7-14650hx/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-14-g7-14th-gen-core-ultra-5-125u-8gb-ddr5-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g7-14th-gen-core-ultra-5-125u-8gb-ddr5-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g7-14th-gen-core-ultra-5-125u-8gb-ddr5-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g7-14th-gen-core-ultra-5-125u-8gb-ddr5-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g7-14th-gen-core-ultra-5-125u-8gb-ddr5-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g7-14th-gen-core-ultra-5-125u-8gb-ddr5-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-14-g8-core-ultra-7-225u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-core-ultra-7-225u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-core-ultra-7-225u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-core-ultra-7-225u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-core-ultra-7-225u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-core-ultra-7-225u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-14-g8-ial-core-ultra-5-225u-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-5-225u-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-5-225u-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-5-225u-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-5-225u-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-5-225u-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-14-g8-ial-core-ultra-7-255h-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-7-255h-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-7-255h-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-7-255h-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-7-255h-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-14-g8-ial-core-ultra-7-255h-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-15g2-11th-gen-core-i7-d0s": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-15g2-11th-gen-core-i7-d0s/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-15g2-11th-gen-core-i7-d0s/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-15g2-11th-gen-core-i7-d0s/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-15g2-11th-gen-core-i7-d0s/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-15g2-11th-gen-core-i7-d0s/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-16-g7-ryzen-5-7533hs-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g7-ryzen-5-7533hs-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g7-ryzen-5-7533hs-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g7-ryzen-5-7533hs-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g7-ryzen-5-7533hs-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g7-ryzen-5-7533hs-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-16-g8-intel-core-7-240h": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-7-240h/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-7-240h/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-7-240h/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-7-240h/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-7-240h/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-16-g8-intel-core-ultra-5-225u": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-ultra-5-225u/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-ultra-5-225u/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-ultra-5-225u/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-ultra-5-225u/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-intel-core-ultra-5-225u/04-pedestal.png",
    ],
  },
  "lenovo-thinkbook-16-g8-ultra-7-255h": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-ultra-7-255h/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-ultra-7-255h/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-ultra-7-255h/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-ultra-7-255h/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkbook-16-g8-ultra-7-255h/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-g4-13th-gen-intel-core-i7-1355u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g4-13th-gen-intel-core-i7-1355u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g4-13th-gen-intel-core-i7-1355u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g4-13th-gen-intel-core-i7-1355u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g4-13th-gen-intel-core-i7-1355u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g4-13th-gen-intel-core-i7-1355u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-g5-13th-gen-core-i5-1335u-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i5-1335u-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i5-1335u-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i5-1335u-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i5-1335u-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i5-1335u-8gb-512gb/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-g5-13th-gen-core-i7-1355u-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i7-1355u-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i7-1355u-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i7-1355u-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i7-1355u-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g5-13th-gen-core-i7-1355u-8gb-512gb/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-g6-14th-intel-core-ultra-7-155h-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g6-14th-intel-core-ultra-7-155h-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g6-14th-intel-core-ultra-7-155h-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g6-14th-intel-core-ultra-7-155h-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g6-14th-intel-core-ultra-7-155h-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g6-14th-intel-core-ultra-7-155h-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-g7-u7-255h-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g7-u7-255h-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g7-u7-255h-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g7-u7-255h-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g7-u7-255h-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g7-u7-255h-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-g8-u5-225h-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g8-u5-225h-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g8-u5-225h-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g8-u5-225h-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g8-u5-225h-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-g8-u5-225h-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-gen-7-core-ultra-5-225u-8gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-core-ultra-5-225u-8gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-core-ultra-5-225u-8gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-core-ultra-5-225u-8gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-core-ultra-5-225u-8gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-core-ultra-5-225u-8gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-gen-7-intel-core-ultra-7-256v-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-gen-7-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e14-intel-core-ultra-5-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-intel-core-ultra-5-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-intel-core-ultra-5-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-intel-core-ultra-5-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-intel-core-ultra-5-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e14-intel-core-ultra-5-8gb-512gb/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e16-g3-ultra-5-225u-8gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-5-225u-8gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-5-225u-8gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-5-225u-8gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-5-225u-8gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-5-225u-8gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e16-g3-ultra-7-255h-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-7-255h-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-7-255h-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-7-255h-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-7-255h-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-g3-ultra-7-255h-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e16-gen-2-intel-core-ultra-5-8gb-512gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-2-intel-core-ultra-5-8gb-512gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-2-intel-core-ultra-5-8gb-512gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-2-intel-core-ultra-5-8gb-512gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-2-intel-core-ultra-5-8gb-512gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-2-intel-core-ultra-5-8gb-512gb/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-226v-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-226v-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-228v-32gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-228v-32gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-228v-32gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-228v-32gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-228v-32gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-5-228v-32gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-256v-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-256v-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-258v-32gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-258v-32gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-258v-32gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-258v-32gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-258v-32gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-e16-gen-3-intel-core-ultra-7-258v-32gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-t14-13th-gen-core-i7-dos": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-13th-gen-core-i7-dos/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-13th-gen-core-i7-dos/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-13th-gen-core-i7-dos/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-13th-gen-core-i7-dos/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-13th-gen-core-i7-dos/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-t14-g6-ultra-7-225u-16gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-g6-ultra-7-225u-16gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-g6-ultra-7-225u-16gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-g6-ultra-7-225u-16gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-g6-ultra-7-225u-16gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-t14-g6-ultra-7-225u-16gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-x1-carbon-g13-ultra-7-256v-32gb-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x1-carbon-g13-ultra-7-256v-32gb-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x1-carbon-g13-ultra-7-256v-32gb-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x1-carbon-g13-ultra-7-256v-32gb-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x1-carbon-g13-ultra-7-256v-32gb-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x1-carbon-g13-ultra-7-256v-32gb-512gb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-thinkpad-x9-14-gen-ultra-7-258v-32gb-ram-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x9-14-gen-ultra-7-258v-32gb-ram-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x9-14-gen-ultra-7-258v-32gb-ram-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x9-14-gen-ultra-7-258v-32gb-ram-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x9-14-gen-ultra-7-258v-32gb-ram-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-thinkpad-x9-14-gen-ultra-7-258v-32gb-ram-1tb-ssd/04-pedestal.png",
    ],
  },
  "lenovo-v15-g5-15-6-inches-13th-gen-core-i5-8gb-512-gb": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-v15-g5-15-6-inches-13th-gen-core-i5-8gb-512-gb/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-v15-g5-15-6-inches-13th-gen-core-i5-8gb-512-gb/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-v15-g5-15-6-inches-13th-gen-core-i5-8gb-512-gb/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-v15-g5-15-6-inches-13th-gen-core-i5-8gb-512-gb/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-v15-g5-15-6-inches-13th-gen-core-i5-8gb-512-gb/04-pedestal.png",
    ],
  },
  "lenovo-yoga-7-2-in-1-intel-core-ultra-7-256v-16gb-ram-1tb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-yoga-7-2-in-1-intel-core-ultra-7-256v-16gb-ram-1tb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-yoga-7-2-in-1-intel-core-ultra-7-256v-16gb-ram-1tb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-yoga-7-2-in-1-intel-core-ultra-7-256v-16gb-ram-1tb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-yoga-7-2-in-1-intel-core-ultra-7-256v-16gb-ram-1tb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/lenovo/lenovo-yoga-7-2-in-1-intel-core-ultra-7-256v-16gb-ram-1tb-ssd/04-pedestal.png",
    ],
  },
  "msi-gf63-thin-15-6-inches-core-i5-08gb-ram-256gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf63-thin-15-6-inches-core-i5-08gb-ram-256gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf63-thin-15-6-inches-core-i5-08gb-ram-256gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf63-thin-15-6-inches-core-i5-08gb-ram-256gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf63-thin-15-6-inches-core-i5-08gb-ram-256gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf63-thin-15-6-inches-core-i5-08gb-ram-256gb-ssd/04-pedestal.png",
    ],
  },
  "msi-gf65-15-6-inches-core-i7-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf65-15-6-inches-core-i7-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf65-15-6-inches-core-i7-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf65-15-6-inches-core-i7-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf65-15-6-inches-core-i7-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-gf65-15-6-inches-core-i7-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "msi-stealth-15-6-inches-core-i7-16gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-stealth-15-6-inches-core-i7-16gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-stealth-15-6-inches-core-i7-16gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-stealth-15-6-inches-core-i7-16gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-stealth-15-6-inches-core-i7-16gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-stealth-15-6-inches-core-i7-16gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
  "msi-sword-15-6-inches-core-i7-08gb-ram-512gb-ssd": {
    hero: "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-sword-15-6-inches-core-i7-08gb-ram-512gb-ssd/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-sword-15-6-inches-core-i7-08gb-ram-512gb-ssd/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-sword-15-6-inches-core-i7-08gb-ram-512gb-ssd/02-keyboard.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-sword-15-6-inches-core-i7-08gb-ram-512gb-ssd/03-profile.png",
      "https://daam-photos.qzm-daam.workers.dev/laptops/msi/msi-sword-15-6-inches-core-i7-08gb-ram-512gb-ssd/04-pedestal.png",
    ],
  },
};
