import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chaindustry Blog",
    short_name: "Chaindustry",
    description: "Crypto and Web3, explained without the noise.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0716",
    theme_color: "#6810f2",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
