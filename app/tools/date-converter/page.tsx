import type { Metadata } from "next";
import { DateConverterPage } from "@/components/pages/DateConverterPage";

export const metadata: Metadata = {
  title: "AD / BS Date Converter",
  description:
    "Convert between Bikram Sambat (BS) and Gregorian (AD) dates instantly with this free date converter.",
  alternates: { canonical: "/tools/date-converter" },
};

export default function Page() {
  return <DateConverterPage />;
}
