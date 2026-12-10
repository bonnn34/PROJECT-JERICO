import type { Metadata } from "next";
import { PortfolioHome } from "@/components/portfolio-home";

export const metadata: Metadata = {
  title: "Professional portfolio",
  alternates: { canonical: "/portfolio" },
};

// Explicit career route; shares all content and omits the intro engine.
export default function PortfolioPage() {
  return <PortfolioHome career />;
}
