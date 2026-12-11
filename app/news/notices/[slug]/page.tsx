import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoticeDetailPage } from "@/components/pages/NoticeDetailPage";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import { readSiteContent } from "@/lib/site-content-store";
import { siteConfig } from "@/site.config";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return DEFAULT_SITE_CONTENT.notices.map((notice) => ({ slug: notice.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { notices } = await readSiteContent();
  const notice = notices.find((item) => item.slug === slug);
  if (!notice) return { title: "Notice not found" };

  return {
    title: notice.title.en,
    description: notice.excerpt.en,
    alternates: { canonical: `/news/notices/${notice.slug}` },
    openGraph: {
      title: `${notice.title.en} · ${siteConfig.name.en}`,
      description: notice.excerpt.en,
      type: "article",
      publishedTime: notice.date,
      images: notice.image ? [{ url: notice.image }] : undefined,
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const { notices } = await readSiteContent();
  const notice = notices.find((item) => item.slug === slug);
  if (!notice) notFound();

  const ordered = [...notices].sort((a, b) => b.date.localeCompare(a.date));
  const index = ordered.findIndex((item) => item.id === notice.id);
  const previous = index >= 0 ? ordered[index + 1] ?? null : null;
  const next = index > 0 ? ordered[index - 1] : null;

  return (
    <NoticeDetailPage notice={notice} previous={previous} next={next} />
  );
}
