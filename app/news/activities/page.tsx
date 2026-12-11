import type { Metadata } from "next";
import { NewsPage } from "@/components/pages/NewsPage";

export const metadata: Metadata = {
  title: "News and Activities",
  description:
    "News and activities from Narmada Saving & Credit Co-operative Ltd., Narmadeshor Tole, Bharatpur-15, Chitwan.",
  alternates: { canonical: "/news/activities" },
};

export default function Page() {
  return <NewsPage />;
}
