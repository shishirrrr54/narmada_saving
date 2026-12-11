import type { Metadata } from "next";
import { ChairmanPage } from "@/components/pages/ChairmanPage";

export const metadata: Metadata = {
  title: "Chairman's Message",
  description:
    "A message from the Chairperson of Narmada Saving & Credit Co-operative Ltd., Narmadeshor Tole, Bharatpur-15, Chitwan.",
  alternates: { canonical: "/about/chairman-message" },
};

export default function Page() {
  return <ChairmanPage />;
}
