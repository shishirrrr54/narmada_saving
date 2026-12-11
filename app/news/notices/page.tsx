import type { Metadata } from "next";
import { NoticesPage } from "@/components/pages/NoticesPage";

export const metadata: Metadata = {
  title: "Notices",
  description:
    "Official notices and announcements from Narmada Saving & Credit Co-operative Ltd., Narmadeshor Tole, Bharatpur-15, Chitwan.",
  alternates: { canonical: "/news/notices" },
};

export default function Page() {
  return <NoticesPage />;
}
