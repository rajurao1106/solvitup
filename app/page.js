import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/homepage/Hero";
import ReviewersSection from "@/components/reviews/ReviewersSection";
import About from "@/components/homepage/About";
import Process from "@/components/homepage/Process";
import CTA from "@/components/homepage/CTA";
import Services from "@/components/homepage/Services";

export default function Page() {
  return (
    <main className="scrollbar-hide bg-white">
      <Navbar />
      <div className="hidden md:block">
        <Hero />
      </div>
      <About />
      <Services />
      <Process />
      <CTA />
      <ReviewersSection />
      <Footer />
    </main>
  );
}