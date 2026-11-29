import Navbar from "@/layout/Navbar";
import Footer from "@/layout/Footer";
import Hero from "@/components/homepage/Hero";
import ReviewersSection from "@/components/reviews/ReviewersSection";
import About from "./home/About";
import Process from "./home/Process";
import CTA from "./home/CTA";
import Services from "./home/Services";
import Responsive from "./home/Responsive";
import Home from "./home/Home";

export default function Page() {
  return (
    <main className=" scrollbar-hide bg-black ">
      <Navbar />
      <div className="hidden md:block">
        <Hero />
      </div>
      <About />
      <Responsive className="hidden md:block"/>
      <Services />
      <Process />
      <CTA />
      <ReviewersSection />
      <Footer />
    </main>
  );
}