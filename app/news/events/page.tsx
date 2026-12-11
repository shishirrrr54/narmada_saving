import type { Metadata } from "next";
import { EventsPage } from "@/components/pages/EventsPage";

export const metadata: Metadata = {
  title: "Upcoming Events",
  description:
    "Upcoming events and programmes from Narmada Saving & Credit Co-operative Ltd., Narmadeshor Tole, Bharatpur-15, Chitwan.",
  alternates: { canonical: "/news/events" },
};

export default function Page() {
  return <EventsPage />;
}
