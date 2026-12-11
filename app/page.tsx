import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = {
  title: `${siteConfig.name.en} | Bharatpur-15, Chitwan`,
  description:
    `Member-owned saving and credit cooperative in ${siteConfig.address.en}. Established ${siteConfig.established}; Registration No. ${siteConfig.registrationNo}; Cooperative Code ${siteConfig.cooperativeCode}; PAN ${siteConfig.panNo}.`,
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomePage />;
}
