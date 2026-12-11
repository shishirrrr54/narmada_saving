import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/AboutPage";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = {
  title: "About the Cooperative",
  description:
    `Learn about ${siteConfig.name.en} in ${siteConfig.address.en}. Registration No. ${siteConfig.registrationNo}, Cooperative Code ${siteConfig.cooperativeCode}, PAN ${siteConfig.panNo}.`,
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <AboutPage />;
}
