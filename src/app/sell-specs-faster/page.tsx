import type { Metadata } from "next";
import { TestimonialLanding, landingMetadata } from "@/components/landing/TestimonialLanding";
import { LANDING_PAGES } from "@/data/landingPages";

const page = LANDING_PAGES["sell-specs-faster"];

export const metadata: Metadata = landingMetadata(page);

export default function Page() {
  return <TestimonialLanding page={page} />;
}
