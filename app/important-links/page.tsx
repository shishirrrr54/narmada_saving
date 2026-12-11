import type { Metadata } from "next";
import { ImportantLinksPage } from "@/components/pages/ImportantLinksPage";

export const metadata: Metadata = {
  title: "Important Links",
  description:
    "Regulators, government bodies and cooperative networks relevant to members of Narmada Saving & Credit Co-operative Ltd.",
  alternates: { canonical: "/important-links" },
};

export default function Page() {
  return <ImportantLinksPage />;
}
