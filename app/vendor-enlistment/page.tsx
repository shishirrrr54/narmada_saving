import type { Metadata } from "next";
import { VendorEnlistmentPage } from "@/components/pages/VendorEnlistmentPage";

export const metadata: Metadata = {
  title: "Vendor Enlistment",
  description:
    "Register your business interest as a supplier or service provider with Narmada Saving & Credit Co-operative Ltd.",
  alternates: { canonical: "/vendor-enlistment" },
};

export default function Page() {
  return <VendorEnlistmentPage />;
}
