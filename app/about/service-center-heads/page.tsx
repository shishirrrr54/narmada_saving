import type { Metadata } from "next";
import { TeamPage } from "@/components/pages/TeamPage";

export const metadata: Metadata = {
  title: "Office Heads",
  description:
    "Office heads of Narmada Saving & Credit Co-operative Ltd., Narmadeshor Tole, Bharatpur-15, Chitwan.",
  alternates: { canonical: "/about/service-center-heads" },
};

export default function Page() {
  return <TeamPage variant="heads" />;
}
