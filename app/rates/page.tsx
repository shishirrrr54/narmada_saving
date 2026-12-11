import type { Metadata } from "next";
import { RatesPage } from "@/components/pages/RatesPage";

export const metadata: Metadata = {
  title: "Interest Rates",
  description:
    "Current saving, term deposit and loan interest rates offered by Narmada Saving & Credit Co-operative Ltd., Bharatpur-15, Chitwan.",
  alternates: { canonical: "/rates" },
};

export default function Page() {
  return <RatesPage />;
}
