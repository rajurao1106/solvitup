import React from "react";
import AboutSection from "@/components/homepage/About";
import CTA from "@/components/homepage/CTA";
import Navbar from "@/components/layout/Navbar";
import Services from "@/components/homepage/Services";

export default function page() {
  return (
    <div>
      <Navbar />
      <AboutSection />
      <Services />
      <CTA />
    </div>
  );
}
