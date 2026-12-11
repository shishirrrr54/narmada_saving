import type { Metadata } from "next";
import { AnnualCalendarPage } from "@/components/pages/AnnualCalendarPage";

export const metadata: Metadata = {
  title: "Annual Calendar",
  description:
    "Browse the cooperative year in Bikram Sambat months and check official notices for confirmed events.",
  alternates: { canonical: "/annual-calendar" },
};

export default function Page() {
  return <AnnualCalendarPage />;
}
