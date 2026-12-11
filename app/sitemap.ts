import type { MetadataRoute } from "next";
import { schemes } from "@/lib/data";
import { notices } from "@/lib/content";
import { siteConfig } from "@/site.config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const now = new Date();

  const routes: {
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    lastModified?: Date;
  }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/about", priority: 0.9, changeFrequency: "monthly" },
    { path: "/about/chairman-message", priority: 0.6, changeFrequency: "yearly" },
    { path: "/about/board-of-directors", priority: 0.6, changeFrequency: "yearly" },
    { path: "/about/management", priority: 0.5, changeFrequency: "yearly" },
    { path: "/about/service-center-heads", priority: 0.5, changeFrequency: "yearly" },
    { path: "/services", priority: 0.9, changeFrequency: "monthly" },
    { path: "/rates", priority: 0.85, changeFrequency: "monthly" },
    { path: "/news/notices", priority: 0.8, changeFrequency: "weekly" },
    { path: "/news/activities", priority: 0.7, changeFrequency: "weekly" },
    { path: "/news/events", priority: 0.6, changeFrequency: "weekly" },
    { path: "/service-centers", priority: 0.8, changeFrequency: "monthly" },
    { path: "/gallery", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
    { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
    { path: "/survey", priority: 0.6, changeFrequency: "yearly" },
    { path: "/vendor-enlistment", priority: 0.6, changeFrequency: "yearly" },
    { path: "/downloads", priority: 0.6, changeFrequency: "monthly" },
    { path: "/important-links", priority: 0.5, changeFrequency: "yearly" },
    { path: "/annual-calendar", priority: 0.5, changeFrequency: "yearly" },
    { path: "/tools/emi-calculator", priority: 0.7, changeFrequency: "yearly" },
    { path: "/tools/forex", priority: 0.6, changeFrequency: "daily" },
    { path: "/tools/date-converter", priority: 0.7, changeFrequency: "yearly" },
  ];

  const serviceRoutes = schemes.map((scheme) => ({
    path: `/services/${scheme.slug}`,
    priority: 0.8,
    changeFrequency: "monthly" as const,
  }));

  const noticeRoutes = notices.map((notice) => ({
    path: `/news/notices/${notice.slug}`,
    priority: 0.6,
    changeFrequency: "monthly" as const,
    lastModified: new Date(notice.date),
  }));

  return [...routes, ...serviceRoutes, ...noticeRoutes].map((route) => ({
    url: `${base}${route.path}`,
    lastModified: "lastModified" in route ? route.lastModified : now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
