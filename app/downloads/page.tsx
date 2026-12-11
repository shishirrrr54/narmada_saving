import type { Metadata } from "next";
import { DownloadsPage } from "@/components/pages/DownloadsPage";

export const metadata: Metadata = {
  title: "Downloads",
  description:
    "Public forms and documents for members of Narmada Saving & Credit Co-operative Ltd..",
  alternates: { canonical: "/downloads" },
};

export default function Page() {
  return <DownloadsPage />;
}
