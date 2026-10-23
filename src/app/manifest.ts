import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Abdul Rafay | Rafay Dev — Full-Stack Web Developer",
    short_name: "Rafay Dev",
    description: "Portfolio of Abdul Rafay (Rafay Dev), a Full-Stack Web Developer in Karachi, Pakistan.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0b",
    theme_color: "#0a0a0b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
