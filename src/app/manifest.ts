import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} — private online tools`,
    short_name: "NETTIE.",
    description: SITE.description,
    start_url: "/",
    display: "standalone",
    background_color: "#F4F0E6",
    theme_color: "#141517",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
