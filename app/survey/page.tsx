import type { Metadata } from "next";
import { SurveyPage } from "@/components/pages/SurveyPage";

export const metadata: Metadata = {
  title: "Member Survey and Grievance",
  description:
    "Share feedback or submit a grievance with Narmada Saving & Credit Co-operative Ltd. Submissions are handled confidentially.",
  alternates: { canonical: "/survey" },
};

export default function Page() {
  return <SurveyPage />;
}
