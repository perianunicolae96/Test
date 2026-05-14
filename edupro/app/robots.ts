import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://edupro.ro";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/invatare/", "/preturi", "/despre", "/autentificare", "/inregistrare"],
        disallow: ["/dashboard/", "/admin/", "/api/", "/_next/", "/private/"],
      },
      {
        userAgent: "GPTBot",
        disallow: ["/"],
      },
      {
        userAgent: "CCBot",
        disallow: ["/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
