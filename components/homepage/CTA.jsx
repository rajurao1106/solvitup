import React from "react";
import Image from "next/image";
import Button1 from "@/components/ui/Button1";

export default function CTA() {
  return (
    <section className="relative bg-white text-slate-900 overflow-hidden flex items-center min-h-[520px] sm:min-h-[650px] lg:min-h-[800px]">
      {/* --- Background Image Layer --- */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/homepage/CTA.png"
          alt="Mission Horizon"
          fill
          unoptimized
          className="object-cover object-bottom"
          priority
        />

        {/* Top white fade: blends with the Process section above */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 sm:h-52 bg-gradient-to-b from-white to-transparent" />

        {/* Bottom white fade: blends with the section below */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-44 bg-gradient-to-t from-white to-transparent" />
      </div>

      {/* --- Content Layer --- */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 pb-16 sm:pb-24 lg:pb-32 text-center">
        <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold max-lg:font-extrabold tracking-tight leading-tight mb-6 sm:mb-8 text-slate-900">
          Ready to launch <br />
          your next mission?
        </h2>

        <p className="text-slate-700 text-base sm:text-lg md:text-xl max-w-xl md:max-w-2xl mx-auto mb-10 sm:mb-14">
          Partner with our team to elevate your digital operations.
          <span className="hidden md:inline">
            {" "}We provide the tools, expertise, and support to move faster.
          </span>
        </p>

        {/* CTA Button */}
        <Button1 button1="Start your mission" />
      </div>
    </section>
  );
}