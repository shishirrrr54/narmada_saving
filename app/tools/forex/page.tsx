import type { Metadata } from "next";
import { ForexPage } from "@/components/pages/ForexPage";
import { getForexRates } from "@/lib/forex";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Foreign Exchange Rates",
  description:
    "Foreign exchange buy and sell rates from Nepal Rastra Bank, with a saved snapshot fallback and an NPR converter.",
  alternates: { canonical: "/tools/forex" },
};

export default async function Page() {
  const initial = await getForexRates();
  return <ForexPage initial={initial} />;
}
