import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/panel/"] },
      { userAgent: "GPTBot", allow: "/", disallow: ["/api/", "/panel/"] },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: ["/api/", "/panel/"] },
      { userAgent: "ChatGPT-User", allow: "/", disallow: ["/api/", "/panel/"] },
      { userAgent: "Google-Extended", allow: "/", disallow: ["/api/", "/panel/"] },
      { userAgent: "ClaudeBot", allow: "/", disallow: ["/api/", "/panel/"] },
      { userAgent: "PerplexityBot", allow: "/", disallow: ["/api/", "/panel/"] },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
