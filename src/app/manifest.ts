import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME}: Free Online Calculators & Converters`,
    short_name: SITE_NAME,
    description: "Free online calculators and converters for EMI, GST, income tax, salary, age, BMI, units and currency.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0a1440",
    lang: "en-IN",
    categories: ["finance", "utilities", "productivity"],
    icons: [
      { src: "/icon.png", sizes: "256x256", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
