/**
 * Realistic blank case pictures for the custom case studio, one per phone model.
 *
 * Each entry is a transparent PNG of the empty case seen from the back, straight on: the case
 * itself opaque (any light colour; its shading is multiplied over the customer's design) and
 * everything outside the case, plus the camera cut-out, fully transparent. The studio clips the
 * customer's design to the template's opaque area, then lays the template on top with
 * "multiply" so edges, shadows and the camera ring stay visible.
 *
 * A model with no template uses the drawn case (size from its specs, camera drawn roughly).
 * Muse's blank white cases (1600×1600, case-back view), uploaded to R2 under cases/<slug>/. The
 * worker sends `Access-Control-Allow-Origin: *`, so the canvas stays downloadable.
 */
export const CASE_TEMPLATES: Readonly<Record<string, string>> = {
  "apple-iphone-15-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-15-box/01-case-back.png",
  "apple-iphone-16-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-16-box/01-case-back.png",
  "apple-iphone-17-air-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17-air-box/01-case-back.png",
  "apple-iphone-17-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17-box/01-case-back.png",
  "apple-iphone-17-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17-pro-box/01-case-back.png",
  "apple-iphone-17-pro-max-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17-pro-max-box/01-case-back.png",
  "apple-iphone-17e-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17e-box/01-case-back.png",
  "apple-iphone-18-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-18-pro-box/01-case-back.png",
  "apple-iphone-18-pro-max-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-18-pro-max-box/01-case-back.png",
  "dcode-cygnal-2-lite-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/dcode-cygnal-2-lite-box/01-case-back.png",
  "dcode-cygnal-evo-2-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/dcode-cygnal-evo-2-box/01-case-back.png",
  "dcode-cygnal-evo-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/dcode-cygnal-evo-box/01-case-back.png",
  "dcode-cygnal-prime-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/dcode-cygnal-prime-box/01-case-back.png",
  "dcode-cygnal-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/dcode-cygnal-ultra-box/01-case-back.png",
  "dcode-cygnal-x-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/dcode-cygnal-x-box/01-case-back.png",
  "hmd-arc-2-box": "https://daam-photos.qzm-daam.workers.dev/cases/hmd-arc-2-box/01-case-back.png",
  "hmd-aura-2-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/hmd-aura-2-box/01-case-back.png",
  "honor-play-10-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/honor-play-10-box/01-case-back.png",
  "honor-play-20c-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/honor-play-20c-box/01-case-back.png",
  "honor-t10-box": "https://daam-photos.qzm-daam.workers.dev/cases/honor-t10-box/01-case-back.png",
  "honor-x5c-box": "https://daam-photos.qzm-daam.workers.dev/cases/honor-x5c-box/01-case-back.png",
  "honor-x5c-plus-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/honor-x5c-plus-box/01-case-back.png",
  "honor-x6c-box": "https://daam-photos.qzm-daam.workers.dev/cases/honor-x6c-box/01-case-back.png",
  "honor-x8d-box": "https://daam-photos.qzm-daam.workers.dev/cases/honor-x8d-box/01-case-back.png",
  "honor-x9d-box": "https://daam-photos.qzm-daam.workers.dev/cases/honor-x9d-box/01-case-back.png",
  "honor-x9e-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/honor-x9e-pro-box/01-case-back.png",
  "honor-x9e-s-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/honor-x9e-s-box/01-case-back.png",
  "infinix-gt-50-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-gt-50-pro-box/01-case-back.png",
  "infinix-hot-60-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-hot-60-pro-box/01-case-back.png",
  "infinix-hot-60-pro-plus-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-hot-60-pro-plus-box/01-case-back.png",
  "infinix-hot-60i-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-hot-60i-box/01-case-back.png",
  "infinix-hot-70-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-hot-70-box/01-case-back.png",
  "infinix-hot-70-pro-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-hot-70-pro-5g-box/01-case-back.png",
  "infinix-note-60-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-note-60-box/01-case-back.png",
  "infinix-note-60-edge-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-note-60-edge-5g-box/01-case-back.png",
  "infinix-note-60-pro-8gb-256gb-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-note-60-pro-8gb-256gb-box/01-case-back.png",
  "infinix-smart-20-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-smart-20-box/01-case-back.png",
  "itel-a100-box": "https://daam-photos.qzm-daam.workers.dev/cases/itel-a100-box/01-case-back.png",
  "itel-a200-box": "https://daam-photos.qzm-daam.workers.dev/cases/itel-a200-box/01-case-back.png",
  "itel-a200-plus-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/itel-a200-plus-box/01-case-back.png",
  "itel-city-200-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/itel-city-200-box/01-case-back.png",
  "itel-city-200s-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/itel-city-200s-box/01-case-back.png",
  "itel-neo-r60-4g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/itel-neo-r60-4g-box/01-case-back.png",
  "itel-neo-x30-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/itel-neo-x30-box/01-case-back.png",
  "itel-super-s26-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/itel-super-s26-ultra-box/01-case-back.png",
  "motorola-edge-50-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/motorola-edge-50-ultra-box/01-case-back.png",
  "motorola-edge-70-fusion-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/motorola-edge-70-fusion-box/01-case-back.png",
  "motorola-moto-g37-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/motorola-moto-g37-5g-box/01-case-back.png",
  "motorola-moto-g47-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/motorola-moto-g47-5g-box/01-case-back.png",
  "motorola-moto-g77-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/motorola-moto-g77-5g-box/01-case-back.png",
  "motorola-razr-50-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/motorola-razr-50-box/01-case-back.png",
  "motorola-razr-60-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/motorola-razr-60-ultra-box/01-case-back.png",
  "nothing-cmf-phone-1-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/nothing-cmf-phone-1-5g-box/01-case-back.png",
  "nothing-cmf-phone-2-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/nothing-cmf-phone-2-pro-box/01-case-back.png",
  "nothing-phone-3a-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/nothing-phone-3a-box/01-case-back.png",
  "nothing-phone-3a-lite-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/nothing-phone-3a-lite-5g-box/01-case-back.png",
  "nothing-phone-3a-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/nothing-phone-3a-pro-box/01-case-back.png",
  "nothing-phone-4a-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/nothing-phone-4a-box/01-case-back.png",
  "nothing-phone-4a-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/nothing-phone-4a-pro-box/01-case-back.png",
  "nothing-phone-4b-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/nothing-phone-4b-box/01-case-back.png",
  "oppo-a6-box": "https://daam-photos.qzm-daam.workers.dev/cases/oppo-a6-box/01-case-back.png",
  "oppo-a6c-box": "https://daam-photos.qzm-daam.workers.dev/cases/oppo-a6c-box/01-case-back.png",
  "oppo-a6k-box": "https://daam-photos.qzm-daam.workers.dev/cases/oppo-a6k-box/01-case-back.png",
  "oppo-a6s-box": "https://daam-photos.qzm-daam.workers.dev/cases/oppo-a6s-box/01-case-back.png",
  "oppo-a6s-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/oppo-a6s-pro-box/01-case-back.png",
  "oppo-reno-13-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/oppo-reno-13-box/01-case-back.png",
  "oppo-reno-13-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/oppo-reno-13-pro-box/01-case-back.png",
  "oppo-reno-15-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/oppo-reno-15-box/01-case-back.png",
  "oppo-reno-15-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/oppo-reno-15-pro-box/01-case-back.png",
  "oppo-reno-15f-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/oppo-reno-15f-box/01-case-back.png",
  "oppo-reno-16-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/oppo-reno-16-5g-box/01-case-back.png",
  "oppo-reno-16f-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/oppo-reno-16f-5g-box/01-case-back.png",
  "realme-16-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-16-5g-box/01-case-back.png",
  "realme-c100-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-c100-box/01-case-back.png",
  "realme-c100i-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-c100i-box/01-case-back.png",
  "realme-c100x-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-c100x-box/01-case-back.png",
  "realme-c63-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-c63-box/01-case-back.png",
  "realme-c75x-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-c75x-box/01-case-back.png",
  "realme-c85-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-c85-pro-box/01-case-back.png",
  "realme-note-60x-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-note-60x-box/01-case-back.png",
  "realme-note-70-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-note-70-box/01-case-back.png",
  "realme-note-80-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/realme-note-80-box/01-case-back.png",
  "samsung-galaxy-a05-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a05-box/01-case-back.png",
  "samsung-galaxy-a06-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a06-box/01-case-back.png",
  "samsung-galaxy-a07-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a07-box/01-case-back.png",
  "samsung-galaxy-a08-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a08-box/01-case-back.png",
  "samsung-galaxy-a17-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a17-5g-box/01-case-back.png",
  "samsung-galaxy-a17-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a17-box/01-case-back.png",
  "samsung-galaxy-a18-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a18-box/01-case-back.png",
  "samsung-galaxy-a27-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a27-5g-box/01-case-back.png",
  "samsung-galaxy-a36-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a36-5g-box/01-case-back.png",
  "samsung-galaxy-a37-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a37-5g-box/01-case-back.png",
  "samsung-galaxy-a56-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a56-5g-box/01-case-back.png",
  "samsung-galaxy-a57-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a57-5g-box/01-case-back.png",
  "samsung-galaxy-s22-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s22-ultra-box/01-case-back.png",
  "samsung-galaxy-s23-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s23-ultra-box/01-case-back.png",
  "samsung-galaxy-s24-ultra-12gb-1tb-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s24-ultra-12gb-1tb-box/01-case-back.png",
  "samsung-galaxy-s24-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s24-ultra-box/01-case-back.png",
  "samsung-galaxy-s25-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s25-box/01-case-back.png",
  "samsung-galaxy-s25-fe-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s25-fe-box/01-case-back.png",
  "samsung-galaxy-s25-ultra-12gb-256gb-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s25-ultra-12gb-256gb-box/01-case-back.png",
  "samsung-galaxy-s26-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s26-box/01-case-back.png",
  "samsung-galaxy-s26-fe-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s26-fe-box/01-case-back.png",
  "samsung-galaxy-s26-plus-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s26-plus-box/01-case-back.png",
  "samsung-galaxy-s26-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s26-ultra-box/01-case-back.png",
  "samsung-galaxy-z-flip-4-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-flip-4-box/01-case-back.png",
  "samsung-galaxy-z-flip-5-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-flip-5-box/01-case-back.png",
  "samsung-galaxy-z-flip-6-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-flip-6-box/01-case-back.png",
  "samsung-galaxy-z-fold-4-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-fold-4-box/01-case-back.png",
  "samsung-galaxy-z-fold-5-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-fold-5-box/01-case-back.png",
  "samsung-galaxy-z-fold-6-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-fold-6-box/01-case-back.png",
  "sparx-neo-11-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/sparx-neo-11-box/01-case-back.png",
  "tecno-camon-50-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-camon-50-box/01-case-back.png",
  "tecno-camon-50-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-camon-50-pro-box/01-case-back.png",
  "tecno-camon-50-ultra-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-camon-50-ultra-5g-box/01-case-back.png",
  "tecno-phantom-v-flip-2-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-phantom-v-flip-2-5g-box/01-case-back.png",
  "tecno-pova-curve-2-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-pova-curve-2-5g-box/01-case-back.png",
  "tecno-spark-40-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-spark-40-box/01-case-back.png",
  "tecno-spark-40-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-spark-40-pro-box/01-case-back.png",
  "tecno-spark-40-pro-plus-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-spark-40-pro-plus-box/01-case-back.png",
  "tecno-spark-50-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-spark-50-box/01-case-back.png",
  "tecno-spark-50-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-spark-50-pro-box/01-case-back.png",
  "tecno-spark-7p-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-spark-7p-box/01-case-back.png",
  "tecno-spark-go-2-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-spark-go-2-box/01-case-back.png",
  "tecno-spark-go-3-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/tecno-spark-go-3-box/01-case-back.png",
  "vivo-v70-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-v70-box/01-case-back.png",
  "vivo-v70-fe-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/vivo-v70-fe-box/01-case-back.png",
  "vivo-v80-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-v80-box/01-case-back.png",
  "vivo-v80-lite-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/vivo-v80-lite-5g-box/01-case-back.png",
  "vivo-x-fold-5-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/vivo-x-fold-5-box/01-case-back.png",
  "vivo-x200-fe-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/vivo-x200-fe-box/01-case-back.png",
  "vivo-x300-fe-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/vivo-x300-fe-box/01-case-back.png",
  "vivo-x300-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/vivo-x300-pro-box/01-case-back.png",
  "vivo-y05-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-y05-box/01-case-back.png",
  "vivo-y05e-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-y05e-box/01-case-back.png",
  "vivo-y11d-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-y11d-box/01-case-back.png",
  "vivo-y11s-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-y11s-box/01-case-back.png",
  "vivo-y31d-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-y31d-box/01-case-back.png",
  "vivo-y32-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-y32-box/01-case-back.png",
  "vivo-y500-box": "https://daam-photos.qzm-daam.workers.dev/cases/vivo-y500-box/01-case-back.png",
  "xiaomi-14-box": "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-14-box/01-case-back.png",
  "xiaomi-17-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-17-ultra-box/01-case-back.png",
  "xiaomi-17t-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-17t-box/01-case-back.png",
  "xiaomi-17t-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-17t-pro-box/01-case-back.png",
  "xiaomi-mi-11x-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-mi-11x-pro-box/01-case-back.png",
  "xiaomi-mix-flip-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-mix-flip-box/01-case-back.png",
  "xiaomi-poco-c85-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-poco-c85-box/01-case-back.png",
  "xiaomi-poco-m8-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-poco-m8-5g-box/01-case-back.png",
  "xiaomi-poco-m8-pro-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-poco-m8-pro-5g-box/01-case-back.png",
  "xiaomi-poco-x8-pro-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-poco-x8-pro-5g-box/01-case-back.png",
  "xiaomi-redmi-13-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-13-box/01-case-back.png",
  "xiaomi-redmi-15-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-15-box/01-case-back.png",
  "xiaomi-redmi-15c-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-15c-box/01-case-back.png",
  "xiaomi-redmi-17-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-17-5g-box/01-case-back.png",
  "xiaomi-redmi-17-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-17-box/01-case-back.png",
  "xiaomi-redmi-a5-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-a5-box/01-case-back.png",
  "xiaomi-redmi-a7-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-a7-pro-box/01-case-back.png",
  "xiaomi-redmi-note-13-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-note-13-pro-box/01-case-back.png",
  "xiaomi-redmi-note-14-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-note-14-box/01-case-back.png",
  "xiaomi-redmi-note-14-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-note-14-pro-box/01-case-back.png",
  "xiaomi-redmi-note-14-pro-plus-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-note-14-pro-plus-box/01-case-back.png",
  "xiaomi-redmi-note-15-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-note-15-box/01-case-back.png",
  "xiaomi-redmi-note-15-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-note-15-pro-box/01-case-back.png",
  "xiaomi-redmi-note-15-pro-plus-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/xiaomi-redmi-note-15-pro-plus-box/01-case-back.png",
  "zte-blade-a35e-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-blade-a35e-box/01-case-back.png",
  "zte-nubia-a36-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-a36-box/01-case-back.png",
  "zte-nubia-a56-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-a56-box/01-case-back.png",
  "zte-nubia-a57-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-a57-box/01-case-back.png",
  "zte-nubia-air-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-air-pro-box/01-case-back.png",
  "zte-nubia-focus-pro-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-focus-pro-5g-box/01-case-back.png",
  "zte-nubia-neo-3-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-neo-3-5g-box/01-case-back.png",
  "zte-nubia-neo-5-max-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-neo-5-max-box/01-case-back.png",
  "zte-nubia-neo-5-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-neo-5-pro-box/01-case-back.png",
  "zte-nubia-redmagic-11-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-redmagic-11-pro-box/01-case-back.png",
  "zte-nubia-v60-design-8gb-256gb-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-v60-design-8gb-256gb-box/01-case-back.png",
  "zte-nubia-v80-max-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-v80-max-box/01-case-back.png",
  "zte-nubia-v80-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/zte-nubia-v80-pro-box/01-case-back.png",
};

/** The blank case picture for a store phone (by its slug), or null when none exists yet. */
export function caseTemplateFor(
  slug: string,
  templates: Readonly<Record<string, string>> = CASE_TEMPLATES,
): string | null {
  if (!Object.hasOwn(templates, slug)) return null;
  const url = templates[slug]?.trim();
  return url && isTemplateUrl(url) ? url : null;
}

/** Only https PNGs (transparency is needed), so a typo can't break the preview. */
export function isTemplateUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /\.png$/i.test(u.pathname);
  } catch {
    return false;
  }
}

/** Muse's photoreal lifestyle shots for the custom case page hero (2400×1600, no text). */
export const CASE_HERO_IMAGES: readonly string[] = [
  "https://daam-photos.qzm-daam.workers.dev/cases/hero/01-hero-cafe-floral.png",
  "https://daam-photos.qzm-daam.workers.dev/cases/hero/02-hero-street-bold.png",
  "https://daam-photos.qzm-daam.workers.dev/cases/hero/03-hero-flatlay-photo-prints.png",
  "https://daam-photos.qzm-daam.workers.dev/cases/hero/04-hero-campus-cricket.png",
];

/** Box around a template's case, in image pixels. */
export interface CaseBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * The smallest box holding every visible pixel (alpha above `threshold`) of RGBA image data, so
 * the design is laid out on the case itself and not on the empty margin around it. Null when the
 * image is fully transparent.
 */
export function alphaBounds(
  data: ArrayLike<number>,
  width: number,
  height: number,
  threshold = 8,
): CaseBox | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((data[(y * width + x) * 4 + 3] ?? 0) > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** Muse's photoreal shots of people in Pakistan using phones in cases (2400×1600, no text). */
export const CASE_SCENE_IMAGES: readonly {
  src: string;
  key: "lahore" | "cafe" | "campus" | "office";
}[] = [
  {
    src: "https://daam-photos.qzm-daam.workers.dev/cases/scenes/01-lahore-street.png",
    key: "lahore",
  },
  {
    src: "https://daam-photos.qzm-daam.workers.dev/cases/scenes/02-islamabad-cafe.png",
    key: "cafe",
  },
  { src: "https://daam-photos.qzm-daam.workers.dev/cases/scenes/03-university.png", key: "campus" },
  { src: "https://daam-photos.qzm-daam.workers.dev/cases/scenes/04-office.png", key: "office" },
];
