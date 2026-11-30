"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import logo from "@/public/logo.png";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
    { name: "Solutions", href: "/solutions" },
    { name: "Services", href: "/services" },
    { name: "Projects", href: "/projects" },
  ];

  return (
    <div className="fixed top-0 left-0 w-full z-50 pt-4">
      <div className="mx-auto max-w-7xl px-6">
        {/* Outer bar: transparent (original style) */}
        <div className="flex items-center justify-between max-lg:py-4 max-lg:bg-white/80 max-lg:backdrop-blur-md max-lg:border max-lg:border-slate-200 rounded-2xl px-6 text-slate-900">
          {/* Logo */}
          <Link
            href="/"
            aria-label="SolvItUp home"
            className="inline-flex items-center shrink-0"
          >
            <Image
              src={logo}
              alt="SolvItUp"
              width={2172}
              height={724}
              priority
              className="h-10 w-auto sm:h-12"
            />
          </Link>

          {/* Desktop Navigation: light glass only here */}
          <nav className="hidden md:flex w-full max-w-md items-center justify-center gap-8 rounded-xl border border-white/70 bg-gradient-to-r from-white/90 via-[#f4f6ff]/90 to-[#dfe6ff]/90 py-4 shadow-lg shadow-blue-600/10 backdrop-blur-[10px] max-lg:py-0">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-slate-700 transition-colors hover:text-blue-600"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Contact Button */}
          <div className="hidden md:block">
            <a
              href="/contact"
              className="rounded-full border border-blue-600 bg-blue-600 px-6 py-2 text-sm font-medium text-white shadow-lg shadow-blue-600/30 transition-all duration-300 hover:bg-transparent hover:text-blue-600"
            >
              Contact
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-slate-900"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        <div
          className={`
          md:hidden absolute top-24 left-6 right-6 p-6 rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-[#f4f6ff] to-[#dfe6ff] shadow-xl shadow-blue-600/10 backdrop-blur-xl transition-all duration-300 transform
          ${isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}
        `}
        >
          <div className="flex flex-col gap-6 text-center">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-lg text-slate-800 hover:text-blue-600"
              >
                {link.name}
              </a>
            ))}
            <a
              href="/contact"
              className="mt-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700"
            >
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
