import type { Metadata } from "next";
import { EmiCalculatorPage } from "@/components/pages/EmiCalculatorPage";

export const metadata: Metadata = {
  title: "EMI Calculator",
  description:
    "Estimate monthly loan repayments with the illustrative EMI calculator. Enter the rate quoted by the cooperative.",
  alternates: { canonical: "/tools/emi-calculator" },
};

export default function Page() {
  return <EmiCalculatorPage />;
}
