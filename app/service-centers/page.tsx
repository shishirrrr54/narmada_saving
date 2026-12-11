import type { Metadata } from "next";
import { ServiceCentersPage } from "@/components/pages/ServiceCentersPage";

export const metadata: Metadata = {
  title: "Office",
  description:
    "Visit the Narmada Saving & Credit Co-operative Ltd. head office in Narmadeshor Tole, Bharatpur-15, Chitwan, Nepal.",
  alternates: { canonical: "/service-centers" },
};

export default function Page() {
  return <ServiceCentersPage />;
}
