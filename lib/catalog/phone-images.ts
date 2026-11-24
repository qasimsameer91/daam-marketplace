/**
 * Maps phone names to available catalog images in public/phones/.
 * Returns the image path or null if no image is available.
 */

const KNOWN_IMAGES: Record<string, string[]> = {
  samsung: [
    "galaxy-a10",
    "galaxy-a12",
    "galaxy-a14",
    "galaxy-a15",
    "galaxy-a16",
    "galaxy-a20",
    "galaxy-a30",
    "galaxy-a32",
    "galaxy-a50",
    "galaxy-a51",
    "galaxy-a52",
    "galaxy-a53-5g",
    "galaxy-a54-5g",
    "galaxy-a55-5g",
    "galaxy-a56-5g",
    "galaxy-f41",
    "galaxy-j1-2015",
    "galaxy-j2-2015",
    "galaxy-j3-2016",
    "galaxy-j5-2016",
    "galaxy-j7-2016",
    "galaxy-j7-prime",
    "galaxy-j8-2018",
    "galaxy-m32",
    "galaxy-note8",
    "galaxy-note9",
    "galaxy-note10-plus",
    "galaxy-note20-ultra",
    "galaxy-s7",
    "galaxy-s8",
    "galaxy-s9",
    "galaxy-s10",
    "galaxy-s20",
    "galaxy-s21",
    "galaxy-s22",
    "galaxy-s22-ultra",
    "galaxy-s23",
    "galaxy-s23-ultra",
    "galaxy-s24",
    "galaxy-s24-ultra",
    "galaxy-s25",
    "galaxy-s25-ultra",
    "galaxy-s26",
    "galaxy-s26-ultra",
    "galaxy-z-flip7",
    "galaxy-z-flip8",
    "galaxy-z-fold7",
    "galaxy-z-fold8",
  ],
  nokia: [
    "nokia-105-2023",
    "nokia-108-2024",
    "nokia-110-2022",
    "nokia-125-2024",
    "nokia-130-2023",
    "nokia-150-2023",
    "nokia-3210-4g-2024",
    "nokia-3310-2017",
  ],
  itel: [
    "itel-it2165",
    "itel-it2165-pro",
    "itel-it2166",
    "itel-it2210",
    "itel-it5032",
    "itel-it5200",
    "itel-it5262",
    "itel-muzik-400",
  ],
  qmobile: [
    "qmobile-boom600-cam",
    "qmobile-q100",
    "qmobile-q101",
    "qmobile-q17",
    "qmobile-q17-pro",
    "qmobile-q2165-music",
  ],
  digit: [
    "digit-4g-crown",
    "digit-4g-e2-pro",
    "digit-4g-e3-pro",
    "digit-4g-energy",
    "digit-4g-energy-max",
    "digit-4g-pro",
    "digit-4g-redone",
    "digit-4g-z1",
  ],
};

const imageSet = new Map<string, string>();
for (const [brand, slugs] of Object.entries(KNOWN_IMAGES)) {
  for (const slug of slugs) {
    imageSet.set(`${brand}/${slug}`, `/phones/${brand}/${slug}-front.webp`);
  }
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

type NameMapping = { pattern: RegExp; slug: string };

const SAMSUNG_MAPPINGS: NameMapping[] = [
  { pattern: /Galaxy S26 Ultra/i, slug: "galaxy-s26-ultra" },
  { pattern: /Galaxy S26 Plus/i, slug: "galaxy-s26" },
  { pattern: /Galaxy S26 FE/i, slug: "galaxy-s26" },
  { pattern: /Galaxy S26(?!\s)/i, slug: "galaxy-s26" },
  { pattern: /Galaxy S25 Ultra/i, slug: "galaxy-s25-ultra" },
  { pattern: /Galaxy S25 FE/i, slug: "galaxy-s25" },
  { pattern: /Galaxy S25(?!\s)/i, slug: "galaxy-s25" },
  { pattern: /Galaxy S24 Ultra/i, slug: "galaxy-s24-ultra" },
  { pattern: /Galaxy S24(?!\s)/i, slug: "galaxy-s24" },
  { pattern: /Galaxy S23 Ultra/i, slug: "galaxy-s23-ultra" },
  { pattern: /Galaxy S23(?!\s)/i, slug: "galaxy-s23" },
  { pattern: /Galaxy S22 Ultra/i, slug: "galaxy-s22-ultra" },
  { pattern: /Galaxy S22(?!\s)/i, slug: "galaxy-s22" },
  { pattern: /Galaxy S21/i, slug: "galaxy-s21" },
  { pattern: /Galaxy S20/i, slug: "galaxy-s20" },
  { pattern: /Galaxy S10/i, slug: "galaxy-s10" },
  { pattern: /Galaxy S9/i, slug: "galaxy-s9" },
  { pattern: /Galaxy S8/i, slug: "galaxy-s8" },
  { pattern: /Galaxy S7/i, slug: "galaxy-s7" },
  { pattern: /Galaxy Z Flip\s*8/i, slug: "galaxy-z-flip8" },
  { pattern: /Galaxy Z Flip\s*7/i, slug: "galaxy-z-flip7" },
  { pattern: /Galaxy Z Flip\s*[456]/i, slug: "galaxy-z-flip7" },
  { pattern: /Galaxy Z Fold\s*8/i, slug: "galaxy-z-fold8" },
  { pattern: /Galaxy Z Fold\s*7/i, slug: "galaxy-z-fold7" },
  { pattern: /Galaxy Z Fold\s*[456]/i, slug: "galaxy-z-fold7" },
  { pattern: /Galaxy Note\s*20 Ultra/i, slug: "galaxy-note20-ultra" },
  { pattern: /Galaxy Note\s*10/i, slug: "galaxy-note10-plus" },
  { pattern: /Galaxy Note\s*9/i, slug: "galaxy-note9" },
  { pattern: /Galaxy Note\s*8/i, slug: "galaxy-note8" },
  { pattern: /Galaxy A5[67]/i, slug: "galaxy-a56-5g" },
  { pattern: /Galaxy A55/i, slug: "galaxy-a55-5g" },
  { pattern: /Galaxy A54/i, slug: "galaxy-a54-5g" },
  { pattern: /Galaxy A53/i, slug: "galaxy-a53-5g" },
  { pattern: /Galaxy A52/i, slug: "galaxy-a52" },
  { pattern: /Galaxy A51/i, slug: "galaxy-a51" },
  { pattern: /Galaxy A50/i, slug: "galaxy-a50" },
  { pattern: /Galaxy A3[67]/i, slug: "galaxy-a32" },
  { pattern: /Galaxy A32/i, slug: "galaxy-a32" },
  { pattern: /Galaxy A30/i, slug: "galaxy-a30" },
  { pattern: /Galaxy A2[78]/i, slug: "galaxy-a20" },
  { pattern: /Galaxy A20/i, slug: "galaxy-a20" },
  { pattern: /Galaxy A1[678]/i, slug: "galaxy-a16" },
  { pattern: /Galaxy A15/i, slug: "galaxy-a15" },
  { pattern: /Galaxy A14/i, slug: "galaxy-a14" },
  { pattern: /Galaxy A12/i, slug: "galaxy-a12" },
  { pattern: /Galaxy A1[01]/i, slug: "galaxy-a10" },
  { pattern: /Galaxy A0[5678]/i, slug: "galaxy-a10" },
  { pattern: /Galaxy M32/i, slug: "galaxy-m32" },
  { pattern: /Galaxy F41/i, slug: "galaxy-f41" },
];

const NOKIA_MAPPINGS: NameMapping[] = [
  { pattern: /Nokia 105|Nokia 105 Classic/i, slug: "nokia-105-2023" },
  { pattern: /Nokia 106/i, slug: "nokia-105-2023" },
  { pattern: /Nokia 108/i, slug: "nokia-108-2024" },
  { pattern: /Nokia 110/i, slug: "nokia-110-2022" },
  { pattern: /Nokia 125/i, slug: "nokia-125-2024" },
  { pattern: /Nokia 130/i, slug: "nokia-130-2023" },
  { pattern: /Nokia 150/i, slug: "nokia-150-2023" },
  { pattern: /Nokia 3210/i, slug: "nokia-3210-4g-2024" },
  { pattern: /Nokia 3310/i, slug: "nokia-3310-2017" },
  { pattern: /HMD 102|HMD 105|HMD 106/i, slug: "nokia-105-2023" },
  { pattern: /HMD.*Barbie/i, slug: "nokia-3210-4g-2024" },
  { pattern: /HMD.*Aura/i, slug: "nokia-150-2023" },
  { pattern: /HMD.*Arc/i, slug: "nokia-150-2023" },
  { pattern: /Hmd 150/i, slug: "nokia-150-2023" },
  { pattern: /Nokia 5310/i, slug: "nokia-3310-2017" },
  { pattern: /Nokia 5710/i, slug: "nokia-3310-2017" },
  { pattern: /Nokia 6310/i, slug: "nokia-3210-4g-2024" },
  { pattern: /Nokia 230/i, slug: "nokia-150-2023" },
];

const ITEL_MAPPINGS: NameMapping[] = [
  { pattern: /it\s*2165\s*pro/i, slug: "itel-it2165-pro" },
  { pattern: /it\s*2165/i, slug: "itel-it2165" },
  { pattern: /it\s*2166/i, slug: "itel-it2166" },
  { pattern: /it\s*2210/i, slug: "itel-it2210" },
  { pattern: /it\s*2181/i, slug: "itel-it2166" },
  { pattern: /Muzik\s*400/i, slug: "itel-muzik-400" },
  { pattern: /Muzik\s*300/i, slug: "itel-muzik-400" },
  { pattern: /Power\s*450/i, slug: "itel-it5262" },
  { pattern: /Power\s*451/i, slug: "itel-it5262" },
  { pattern: /Power\s*80/i, slug: "itel-it5200" },
  { pattern: /itel\s*Flip/i, slug: "itel-it2166" },
  { pattern: /Magic\s*4/i, slug: "itel-it5032" },
  { pattern: /Neo\s*(R60|X30)/i, slug: "itel-it2210" },
  { pattern: /City\s*200/i, slug: "itel-it5200" },
  { pattern: /A100C?/i, slug: "itel-it5200" },
  { pattern: /A200/i, slug: "itel-it5200" },
  { pattern: /A300C/i, slug: "itel-it5200" },
  { pattern: /A50C/i, slug: "itel-it5200" },
  { pattern: /A100/i, slug: "itel-it5200" },
  { pattern: /Super\s*S26/i, slug: "itel-it5200" },
];

const QMOBILE_MAPPINGS: NameMapping[] = [
  { pattern: /Boom\s*600\s*Cam/i, slug: "qmobile-boom600-cam" },
  { pattern: /Boom\s*300\s*Cam/i, slug: "qmobile-boom600-cam" },
  { pattern: /Q100/i, slug: "qmobile-q100" },
  { pattern: /Q101/i, slug: "qmobile-q101" },
  { pattern: /Q17\s*Pro/i, slug: "qmobile-q17-pro" },
  { pattern: /Q17(?!\s*Pro)/i, slug: "qmobile-q17" },
  { pattern: /Q2165\s*Music/i, slug: "qmobile-q2165-music" },
  { pattern: /Q2165\s*Eco/i, slug: "qmobile-q2165-music" },
  { pattern: /q2165/i, slug: "qmobile-q2165-music" },
  { pattern: /Q150/i, slug: "qmobile-q101" },
  { pattern: /QPrime/i, slug: "qmobile-q17-pro" },
  { pattern: /QCrystal/i, slug: "qmobile-q17" },
  { pattern: /QHero/i, slug: "qmobile-q100" },
  { pattern: /QGuru/i, slug: "qmobile-q101" },
  { pattern: /QMagic/i, slug: "qmobile-q17" },
  { pattern: /QPhantom/i, slug: "qmobile-q17-pro" },
  { pattern: /E1000/i, slug: "qmobile-q100" },
  { pattern: /E4\s*2025/i, slug: "qmobile-q101" },
  { pattern: /Q5606/i, slug: "qmobile-q100" },
  { pattern: /Q6303/i, slug: "qmobile-q17-pro" },
  { pattern: /Boom\s*(100|200|400)/i, slug: "qmobile-boom600-cam" },
];

const BRAND_MAPPINGS: Record<string, NameMapping[]> = {
  samsung: SAMSUNG_MAPPINGS,
  nokia: NOKIA_MAPPINGS,
  itel: ITEL_MAPPINGS,
  qmobile: QMOBILE_MAPPINGS,
};

export function getPhoneImage(name: string, brand: string): string | null {
  const mappings = BRAND_MAPPINGS[brand];
  if (mappings) {
    for (const { pattern, slug } of mappings) {
      if (pattern.test(name)) {
        const path = imageSet.get(`${brand}/${slug}`);
        if (path) return path;
      }
    }
  }

  // Generic slug match for digit brand
  if (brand === "other") {
    const slug = slugify(name);
    for (const [key, path] of imageSet) {
      if (key.startsWith("digit/") && slug.includes(key.split("/")[1]!.replace("digit-", ""))) {
        return path;
      }
    }
  }

  // Direct slug attempt
  const directSlug = slugify(name.replace(/^(Samsung|Nokia|Itel|QMobile|Digit)\s*/i, ""));
  for (const [key, path] of imageSet) {
    if (key.endsWith(`/${brand}-${directSlug}`) || key.endsWith(`/${directSlug}`)) {
      return path;
    }
  }

  return `/phones/${brand}/${brand}-generic-front.webp`;
}
