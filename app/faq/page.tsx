import type { Metadata } from "next";
import { FaqPage } from "@/components/pages/FaqPage";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to common questions about membership, savings, loans and services at Narmada Saving & Credit Co-operative Ltd.",
  alternates: { canonical: "/faq" },
};

export default function Page() {
  return <FaqPage />;
}
