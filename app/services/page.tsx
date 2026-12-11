import type { Metadata } from "next";
import { ServicesPage } from "@/components/pages/ServicesPage";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Savings and loan services from Narmada Saving & Credit Co-operative Ltd., Narmadeshor Tole, Bharatpur-15, Chitwan.",
  alternates: { canonical: "/services" },
};

export default function Page() {
  return <ServicesPage />;
}
