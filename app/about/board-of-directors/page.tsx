import type { Metadata } from "next";
import { TeamPage } from "@/components/pages/TeamPage";

export const metadata: Metadata = {
  title: "Board of Directors",
  description:
    "Board of Directors of Narmada Saving & Credit Co-operative Ltd., Narmadeshor Tole, Bharatpur-15, Chitwan.",
  alternates: { canonical: "/about/board-of-directors" },
};

export default function Page() {
  return <TeamPage variant="board" />;
}
