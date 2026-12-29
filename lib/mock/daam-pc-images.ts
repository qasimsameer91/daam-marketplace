// Studio photos for the Daam Store PC parts (Muse studio set, served from Cloudflare R2).
// Keyed by StorePart.slug. DAAM-PC-8 (35 monitors) uploaded Dec 29 2026; DAAM-PC-1..7 (280 items) to follow.
//
// R2 key convention (bucket served by https://daam-photos.qzm-daam.workers.dev/<key>):
//   pc/<category>/<slug>/0N-<view>.png     e.g. pc/gpu/msi-geforce-rtx-3050-ventus-2x-e-6g-oc/01-hero.png
// <category> = part.category (gpu | cpu | ram | ssd | motherboard | psu | monitor), <slug> = part.slug,
// N = 1..9 in display order, <view> in kebab-case. `gallery` lists every photo in display order and
// starts with `hero`. Photos are representative catalog images of the model, not of a specific unit.
import type { SectionImageSet } from "@/lib/store/section-images";

export const DAAM_PC_IMAGES: Readonly<Record<string, SectionImageSet>> = {
  "asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg32uqdms-32-4k-3840-2160-uhd-240hz-0-03ms-qd-oled-gaming-mo/03-pedestal.png",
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
  "asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-5k-pa27jcv-professional-monitor-27-inch-5k-5120-x-2880-ips-9/03-pedestal.png",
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
  "asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqdng-gaming-monitor-27-inch-qhd-qd-oled-360hz-0-03ms-gt/03-pedestal.png",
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
  "msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mpg-242r-x60n-gaming-monitor-24-1-1920x1080-fhd-600hz-0-1ms-rapid-tn-type-c-/03-pedestal.png",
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
  "asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-oled-xg27aqwmg-27-2k-2560-1440-qhd-280hz-0-03ms-tandem-woled-gami/03-pedestal.png",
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
  "asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-proart-display-pa279crv-professional-monitor-27-4k-uhd-3840x2160-ips-60hz-h/03-pedestal.png",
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
  "msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272qp-qd-oled-x24-27-2k-2560-1440-qhd-240hz-0-03ms-qd-oled-gaming-monito/03-pedestal.png",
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
  "asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcms-32-1440p-usb-c-curved-hdr400-gaming-monitor-qhd-2560x144/03-pedestal.png",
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
  "asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-tuf-gaming-vg34wqml5a-34-2k-3440-1440-wqhd-250hz-0-5ms-fast-va-curved-gamin/03-pedestal.png",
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
  "asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg259qns-esports-gaming-monitor-25-24-5-viewable-fhd-380hz-fast-i/03-pedestal.png",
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
  "asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/asus-rog-strix-xg32wcs-32-2k-2560x1440-wqhd-180hz-1ms-va-curved-gaming-monitor/03-pedestal.png",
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
  "msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-274qf-x24-27-2k-2560-1440-wqhd-240hz-0-5ms-rapid-ips-gaming-monitor/03-pedestal.png",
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
  "msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-272f-x24-27-1920-1080-fhd-240hz-0-5ms-rapid-ips-gaming-monitor/03-pedestal.png",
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
  "msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-mag-275f-e20-27-1920-1080-fhd-200hz-0-5ms-rapid-ips-gaming-monitor/03-pedestal.png",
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
  "msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp275-e2-27-1920-1080-fhd-120hz-1ms-ips-business-monitor/03-pedestal.png",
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
  "msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp273-e14a-27-1920-1080-fhd-144hz-1ms-ips-business-monitor/03-pedestal.png",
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
  "msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor": {
    hero: "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/pc/monitor/msi-pro-mp251-e14a-25-1920-1080-fhd-144hz-1ms-ips-business-monitor/03-pedestal.png",
    ],
  },
};
