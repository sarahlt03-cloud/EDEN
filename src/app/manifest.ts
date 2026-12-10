import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EDEN",
    short_name: "EDEN",
    description: "Private multi-club management platform.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#d7ad45",
    icons: [
      {
        src: "/eden/eden-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/eden/eden-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/eden/eden-icon-1024.png",
        sizes: "1024x1024",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
