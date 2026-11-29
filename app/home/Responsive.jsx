"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Button1 from "@/components/ui/Button1";
import Navbar from "@/layout/Navbar";

export default function Responsive() {
  const frameRef = useRef(null);
  const [device, setDevice] = useState("Desktop");

  useEffect(() => {
    const frame = frameRef.current;

    // GSAP Timeline for Automatic Switching
    const tl = gsap.timeline({
      repeat: -1, // Infinite Loop
      defaults: { duration: 2, ease: "expo.inOut" },
      onUpdate: () => {
        // Current width ke hisaab se label update karein
        const w = frame.offsetWidth;
        if (w > 900) setDevice("Desktop (100%)");
        else if (w > 500) setDevice("Tablet (768px)");
        else setDevice("Mobile (375px)");
      },
    });

    // Animation Sequence
    tl.to(frame, { width: "768px", height: "80vh" }, "+=3") // Hold desktop for 3s then Tablet
      .to(frame, { width: "375px", height: "75vh" }, "+=3") // Hold tablet for 3s then Mobile
      .to(frame, { width: "100%", height: "90vh" }, "+=3"); // Back to Full Desktop

    return () => tl.kill();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[#f4f6ff] to-[#dfe6ff] flex flex-col items-center justify-center p-4 py-10 overflow-hidden font-sans">
      {/* Responsive Frame Container */}
      <h1 className="text-5xl text-slate-950 max-w-3xl mb-8 font-bold text-center">Pixel-Perfect Precision Across Every Screen and Device</h1>
      <div className="relative w-full flex-col flex justify-center items-center h-screen">
        <div
          ref={frameRef}
          className="relative bg-white rounded-2xl overflow-hidden border-[6px] border-slate-200 shadow-xl"
          style={{ width: "100%", height: "90vh" }}
        >
          {/* THE WEBSITE IFRAME */}
          <div className="w-full h-full bg-white pointer-events-none">
            {/* <Navbar/> */}
            <iframe
              src="/home"
              className="w-full h-full border-none"
              title="Sociowright Preview"
              loading="lazy"
            />
          </div>
        </div>
         <br />
      <Button1 button1="Our Projects"/>
      </div>
     
    </div>
  );
}
