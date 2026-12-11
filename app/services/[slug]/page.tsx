import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SchemeDetailPage } from "@/components/pages/SchemeDetailPage";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import { readSiteContent } from "@/lib/site-content-store";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return DEFAULT_SITE_CONTENT.schemes.map((scheme) => ({ slug: scheme.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { schemes } = await readSiteContent();
  const scheme = schemes.find((item) => item.slug === slug);
  if (!scheme) return { title: "Service not found" };
  return {
    title: scheme.title.en,
    description: `${scheme.summary.en} Narmada Saving & Credit Co-operative Ltd., Narmadeshor Tole, Bharatpur-15, Chitwan.`,
    alternates: { canonical: `/services/${scheme.slug}` },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { schemes } = await readSiteContent();
  const scheme = schemes.find((item) => item.slug === slug);
  if (!scheme) notFound();
  return <SchemeDetailPage slug={slug} />;
}
