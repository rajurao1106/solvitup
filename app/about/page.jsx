import React from "react";
import AboutSection from "../home/About";
import CTA from "../home/CTA";
import Navbar from "@/layout/Navbar";
import Services from "../home/Services";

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
