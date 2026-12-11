import type { Metadata } from "next";
import { ContactPage } from "@/components/pages/ContactPage";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    `Contact ${siteConfig.name.en} at ${siteConfig.address.en}. Call ${siteConfig.contact.phone} or email ${siteConfig.contact.email}.`,
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return <ContactPage />;
}
