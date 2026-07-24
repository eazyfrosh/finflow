import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME} — Fictional Fintech Document Generator`,
    short_name: APP_NAME,
    description:
      "Design fictional fintech documents for UI/UX demos, testing, and education.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1020",
    theme_color: "#6366f1",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
