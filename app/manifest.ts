import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pakfon — Mobile Prices in Pakistan",
    short_name: "Pakfon",
    description:
      "Buy and sell used, refurbished and new phones in Pakistan with PTA status, real condition and a fair price shown upfront.",
    start_url: "/en",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: "/brand/pakfon-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/pakfon-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/brand/pakfon-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
