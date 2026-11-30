"use client";
import React from "react";
import { Bebas_Neue } from "next/font/google";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
});

export default function ContactPage() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-white via-[#f4f6ff] to-[#dfe6ff] px-6 py-14 text-slate-950">
      {/* Background glows (same blue glow as the homepage) */}
      <div className="pointer-events-none absolute -right-24 top-0 h-[600px] w-[600px] rounded-full bg-blue-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-[420px] w-[420px] rounded-full bg-blue-400/20 blur-3xl" />

      {/* Big watermark heading */}
      <div className="relative">
        <p
          className={`select-none text-center text-[22vw] leading-none md:text-[200px]
          bg-gradient-to-b from-blue-600/70 via-blue-500/20 to-transparent
          bg-clip-text text-transparent ${bebas.className}`}
        >
          CONTACT
        </p>
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="grid items-center gap-14 md:grid-cols-2">
          {/* LEFT SIDE — INFORMATION */}
          <div className="space-y-6">
            <h1 className="text-4xl font-medium leading-tight tracking-tight md:text-5xl">
              Let’s Build Your <br />
              <span className="text-blue-600">Digital Presence</span>
            </h1>

            <p className="max-w-md text-slate-600">
              We help startups and businesses design and develop fast, scalable,
              and conversion-focused websites.
            </p>

            {/* Info Points */}
            <div className="space-y-4 pt-4">
              <InfoPoint title="⚡ Fast Delivery">
                Clean code and quick turnaround.
              </InfoPoint>
              <InfoPoint title="🎯 Business-Focused">
                Websites built to convert visitors into clients.
              </InfoPoint>
              <InfoPoint title="💻 Modern Tech">
                React, Next.js, Tailwind, scalable architecture.
              </InfoPoint>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 pt-6 text-sm text-slate-600">
              <p>📧 hello@youragency.com</p>
              <p>📞 +1 (969) 819-8061</p>
            </div>
          </div>

          {/* RIGHT SIDE — FORM */}
          <div className="rounded-2xl border border-white/70 bg-gradient-to-br from-white/90 via-[#f4f6ff]/90 to-[#dfe6ff]/90 p-8 shadow-xl shadow-blue-600/10 backdrop-blur-[10px]">
            <form className="space-y-6">
              <Input label="Your Name" placeholder="John Doe" required />

              <Input
                label="Email Address"
                placeholder="john@company.com"
                type="email"
                required
              />

              <div>
                <label className="mb-2 block text-sm text-slate-600">
                  Project Type
                </label>
                <select required className={fieldClass}>
                  <option value="">Select</option>
                  <option>Website Development</option>
                  <option>E-commerce Website</option>
                  <option>Landing Page</option>
                  <option>Web App / SaaS</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-600">
                  Project Brief
                </label>
                <textarea
                  rows={4}
                  placeholder="Briefly describe your project..."
                  required
                  className={fieldClass}
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-blue-600 py-3 text-sm font-medium text-white shadow-lg shadow-blue-600/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-700"
              >
                Get Free Consultation
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Reusable Components */

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20";

function Input({ label, placeholder, type = "text", required }) {
  return (
    <div>
      <label className="mb-2 block text-sm text-slate-600">
        {label}
        {required && " *"}
      </label>
      <input
        type={type}
        required={required}
        placeholder={placeholder}
        className={fieldClass}
      />
    </div>
  );
}

function InfoPoint({ title, children }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white/70 p-4 backdrop-blur">
      <p className="font-medium text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-600">{children}</p>
    </div>
  );
}