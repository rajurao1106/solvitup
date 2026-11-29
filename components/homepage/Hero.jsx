// components/homepage/Hero.jsx
import Image from "next/image";
import TrustedBy from "@/components/reviews/TrustedBy";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#f4f6ff] to-[#dfe6ff]">
      <div className="pointer-events-none absolute -right-24 top-0 h-[600px] w-[600px] rounded-full bg-blue-300/30 blur-3xl" />

      <div className="relative mx-auto grid min-h-[640px] max-w-7xl items-center gap-12 px-6 py-16 sm:px-10 lg:grid-cols-2 lg:py-24">
        {/* LEFT: text */}
        <div className="max-w-xl">
          <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
            Technology solutions that grow your business
          </p>
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight text-slate-950 sm:text-6xl lg:text-[3.3rem]">
            Your Business Problem.
            <br />
            Our Technology Solution.
            <br />
            <span className="text-blue-600">Real Growth.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-slate-600">
            Losing enquiries, drowning in manual work, or struggling with slow sales? We build fast,
            modern websites and smart digital tools that solve the problem at its root and turn
            visitors into paying customers. See your solution working in a free live demo before you
            commit.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700"
            >
              Get started <span aria-hidden="true">→</span>
            </a>
            <a
              href="#"
              className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white/70 px-5 py-3 text-sm font-medium text-slate-900 backdrop-blur transition hover:bg-white"
            >
              <span className="grid h-5 w-5 place-items-center rounded-full border border-blue-500">
                <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                  <path d="M1.5 0.8v6.4L7 4z" fill="#2563eb" />
                </svg>
              </span>
              Watch video
            </a>
          </div>

          {/* dynamic reviewers row: 2 latest reviewers + "+" button */}
          <TrustedBy />
        </div>

        {/* RIGHT: hero image */}
        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="absolute inset-4 -z-10 rounded-[2rem] bg-blue-500/30 blur-3xl" aria-hidden="true" />
          <Image
            src="/hero-dashboard.png"
            alt="Modern web development dashboard with code editor, website preview and tech stack icons"
            width={1536}
            height={1024}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-auto w-full rounded-[2rem]"
          />
        </div>
      </div>
    </section>
  );
}