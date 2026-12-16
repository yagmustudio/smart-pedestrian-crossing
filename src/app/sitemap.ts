import type { MetadataRoute } from "next";
import { mainNav } from "@/content/navigation";
import { site } from "@/content/site";

/** Every page in the main navigation, as absolute URLs on `site.url`. */
export default function sitemap(): MetadataRoute.Sitemap {
  return mainNav.map((item) => ({
    url: new URL(item.href, site.url).toString(),
  }));
}
